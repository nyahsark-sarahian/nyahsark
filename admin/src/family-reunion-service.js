import {HttpError} from './http.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const SUBJECT_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,119}$/;
const UNSAFE = /[\p{Cc}\p{Cs}]|[\u00ad\u200b-\u200f\u202a-\u202e\u2060-\u2064\u2066-\u206f\ufeff]/u;

function invalid(message) {
  throw new HttpError(400, message);
}

async function sha256Hex(value) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

function subject(value) {
  if (typeof value !== 'string' || !SUBJECT_PATTERN.test(value) || UNSAFE.test(value)) invalid('Account subject is invalid');
  return value;
}

function textField(value, label, {min = 1, max}) {
  if (typeof value !== 'string') invalid(`${label} is invalid`);
  let text;
  try { text = value.normalize('NFKC').trim().replace(/\s+/g, ' '); } catch { invalid(`${label} is invalid`); }
  if (Array.from(text).length < min || Array.from(text).length > max || UNSAFE.test(text)) invalid(`${label} is invalid`);
  return text;
}

async function requireActiveMembership(database, familyId, accountSubject) {
  const row = await database.prepare(
    `SELECT id,role,status FROM family_memberships WHERE family_id=? AND account_subject=?`
  ).bind(familyId, accountSubject).first();
  if (!row || row.status !== 'ACTIVE') throw new HttpError(403, 'Family membership authorization required');
  return row;
}

async function priorCommand(database, requestId, requestHash) {
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM family_reunion_commands WHERE request_id=?'
  ).bind(requestId).first();
  if (!prior) return null;
  if (prior.request_hash !== requestHash) throw new HttpError(409, 'Family reunion retry conflicts with the original request');
  return {...JSON.parse(prior.result_json), idempotent: true};
}

export async function createFamilyReunion(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Family reunions are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.familyId !== 'string' || !ID_PATTERN.test(input.familyId)) invalid('Family is invalid');
  const creator = subject(input.createdBySubject || actor.subject);
  if (actor.subject !== actor.ownerSubject && actor.subject !== creator) {
    throw new HttpError(403, 'Family reunion authorization required');
  }
  if (actor.subject !== actor.ownerSubject) await requireActiveMembership(database, input.familyId, creator);
  const title = textField(input.title, 'Title', {min: 1, max: 160});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.family-reunion.v1',
    family_id: input.familyId,
    title,
    created_by_subject: creator,
    status: 'PLANNING'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.family-reunion-create.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const reunionId = `fam-reu-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `fam-reucmd-${(await sha256Hex(`${input.requestId}\ncreate`)).slice(0, 32)}`;
  const result = {
    reunion_id: reunionId,
    family_id: input.familyId,
    title,
    created_by_subject: creator,
    status: 'PLANNING',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO family_reunions(id,family_id,title,created_by_subject,status,content_hash)
       VALUES(?,?,?,?,'PLANNING',?)`
    ).bind(reunionId, input.familyId, title, creator, contentHash),
    database.prepare(
      `INSERT INTO family_reunion_commands(id,family_id,reunion_id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,?,?,'CREATE_REUNION',?)`
    ).bind(commandId, input.familyId, reunionId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function proposeFamilyReunionLocation(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Family reunions are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.reunionId !== 'string' || !ID_PATTERN.test(input.reunionId)) invalid('Reunion is invalid');
  const proposer = subject(input.proposedBySubject || actor.subject);
  if (actor.subject !== actor.ownerSubject && actor.subject !== proposer) {
    throw new HttpError(403, 'Family reunion authorization required');
  }
  const reunion = await database.prepare(
    `SELECT id,family_id,status FROM family_reunions WHERE id=?`
  ).bind(input.reunionId).first();
  if (!reunion || reunion.status !== 'PLANNING') throw new HttpError(404, 'Family reunion not found');
  if (actor.subject !== actor.ownerSubject) await requireActiveMembership(database, reunion.family_id, proposer);
  const locationLabel = textField(input.locationLabel, 'Location label', {min: 1, max: 160});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.family-reunion-location.v1',
    reunion_id: reunion.id,
    family_id: reunion.family_id,
    proposed_by_subject: proposer,
    location_label: locationLabel,
    status: 'OPEN'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.family-reunion-propose.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const proposalId = `fam-loc-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `fam-reucmd-${(await sha256Hex(`${input.requestId}\npropose`)).slice(0, 32)}`;
  const result = {
    proposal_id: proposalId,
    reunion_id: reunion.id,
    family_id: reunion.family_id,
    location_label: locationLabel,
    proposed_by_subject: proposer,
    status: 'OPEN',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO family_reunion_location_proposals(
        id,reunion_id,family_id,proposed_by_subject,location_label,status,content_hash
      ) VALUES(?,?,?,?,?,'OPEN',?)`
    ).bind(proposalId, reunion.id, reunion.family_id, proposer, locationLabel, contentHash),
    database.prepare(
      `INSERT INTO family_reunion_commands(id,family_id,reunion_id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,?,?,'PROPOSE_LOCATION',?)`
    ).bind(commandId, reunion.family_id, reunion.id, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function voteFamilyReunionLocation(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Family reunions are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.proposalId !== 'string' || !ID_PATTERN.test(input.proposalId)) invalid('Proposal is invalid');
  if (!['FOR', 'AGAINST', 'ABSTAIN'].includes(input.voteValue)) invalid('Vote is invalid');
  const voter = subject(input.voterSubject || actor.subject);
  if (actor.subject !== actor.ownerSubject && actor.subject !== voter) {
    throw new HttpError(403, 'Family reunion authorization required');
  }
  const proposal = await database.prepare(
    `SELECT id,reunion_id,family_id,status FROM family_reunion_location_proposals WHERE id=?`
  ).bind(input.proposalId).first();
  if (!proposal || proposal.status !== 'OPEN') throw new HttpError(404, 'Location proposal not found');
  if (actor.subject !== actor.ownerSubject) await requireActiveMembership(database, proposal.family_id, voter);
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.family-reunion-vote.v1',
    proposal_id: proposal.id,
    reunion_id: proposal.reunion_id,
    voter_subject: voter,
    vote_value: input.voteValue
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.family-reunion-vote-cmd.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const voteId = `fam-vote-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `fam-reucmd-${(await sha256Hex(`${input.requestId}\nvote`)).slice(0, 32)}`;
  const result = {
    vote_id: voteId,
    proposal_id: proposal.id,
    reunion_id: proposal.reunion_id,
    voter_subject: voter,
    vote_value: input.voteValue,
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO family_reunion_votes(id,reunion_id,proposal_id,voter_subject,vote_value,content_hash)
       VALUES(?,?,?,?,?,?)`
    ).bind(voteId, proposal.reunion_id, proposal.id, voter, input.voteValue, contentHash),
    database.prepare(
      `INSERT INTO family_reunion_commands(id,family_id,reunion_id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,?,?,'VOTE',?)`
    ).bind(commandId, proposal.family_id, proposal.reunion_id, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function rsvpFamilyReunion(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Family reunions are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.reunionId !== 'string' || !ID_PATTERN.test(input.reunionId)) invalid('Reunion is invalid');
  if (!['YES', 'NO', 'MAYBE'].includes(input.response)) invalid('RSVP response is invalid');
  if (!Number.isSafeInteger(input.guestCount ?? 1) || (input.guestCount ?? 1) < 1 || (input.guestCount ?? 1) > 50) {
    invalid('Guest count is invalid');
  }
  const accountSubject = subject(input.accountSubject || actor.subject);
  if (actor.subject !== actor.ownerSubject && actor.subject !== accountSubject) {
    throw new HttpError(403, 'Family reunion authorization required');
  }
  const reunion = await database.prepare(
    `SELECT id,family_id,status FROM family_reunions WHERE id=?`
  ).bind(input.reunionId).first();
  if (!reunion || reunion.status === 'CANCELLED') throw new HttpError(404, 'Family reunion not found');
  if (actor.subject !== actor.ownerSubject) await requireActiveMembership(database, reunion.family_id, accountSubject);
  const guestCount = input.guestCount ?? 1;
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.family-reunion-rsvp.v1',
    reunion_id: reunion.id,
    account_subject: accountSubject,
    response: input.response,
    guest_count: guestCount
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.family-reunion-rsvp-cmd.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const rsvpId = `fam-rsvp-${(await sha256Hex(`${reunion.id}\n${accountSubject}`)).slice(0, 32)}`;
  const commandId = `fam-reucmd-${(await sha256Hex(`${input.requestId}\nrsvp`)).slice(0, 32)}`;
  const result = {
    rsvp_id: rsvpId,
    reunion_id: reunion.id,
    account_subject: accountSubject,
    response: input.response,
    guest_count: guestCount,
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO family_reunion_rsvps(id,reunion_id,account_subject,response,guest_count,content_hash)
       VALUES(?,?,?,?,?,?)
       ON CONFLICT(reunion_id,account_subject) DO UPDATE SET
         response=excluded.response,
         guest_count=excluded.guest_count,
         content_hash=excluded.content_hash`
    ).bind(rsvpId, reunion.id, accountSubject, input.response, guestCount, contentHash),
    database.prepare(
      `INSERT INTO family_reunion_commands(id,family_id,reunion_id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,?,?,'RSVP',?)`
    ).bind(commandId, reunion.family_id, reunion.id, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function listOwnerFamilyReunionRsvps(database, actor) {
  if (!database?.prepare) throw new HttpError(503, 'Family reunion RSVPs are temporarily unavailable');
  if (!actor?.subject || actor.subject !== actor.ownerSubject) {
    throw new HttpError(403, 'Owner authorization required');
  }
  const rows = await database.prepare(
    `SELECT id,response,guest_count
     FROM family_reunion_rsvps
     WHERE account_subject=?
     ORDER BY created_at DESC,id ASC
     LIMIT 50`
  ).bind(actor.subject).all();
  return {
    items: (rows?.results ?? rows ?? []).map((row) => ({
      rsvp_id: row.id,
      status: row.response,
      guest_count: Number(row.guest_count)
    }))
  };
}
