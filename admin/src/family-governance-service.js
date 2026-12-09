import {HttpError} from './http.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const SUBJECT_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,119}$/;
const UNSAFE = /[\p{Cc}\p{Cs}]|[\u00ad\u200b-\u200f\u202a-\u202e\u2060-\u2064\u2066-\u206f\ufeff]/u;
const SIX_MONTHS_SECONDS = 15552000;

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
    'SELECT request_hash,result_json FROM family_governance_commands WHERE request_id=?'
  ).bind(requestId).first();
  if (!prior) return null;
  if (prior.request_hash !== requestHash) throw new HttpError(409, 'Family governance retry conflicts with the original request');
  return {...JSON.parse(prior.result_json), idempotent: true};
}

export async function submitFamilyProposal(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Family proposals are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.familyId !== 'string' || !ID_PATTERN.test(input.familyId)) invalid('Family is invalid');
  const submitter = subject(input.submittedBySubject || actor.subject);
  if (actor.subject !== actor.ownerSubject && actor.subject !== submitter) {
    throw new HttpError(403, 'Family proposal authorization required');
  }
  if (actor.subject !== actor.ownerSubject) await requireActiveMembership(database, input.familyId, submitter);
  const title = textField(input.title, 'Title', {min: 1, max: 160});
  const bodySummary = textField(input.bodySummary, 'Proposal summary', {min: 1, max: 800});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.family-proposal.v1',
    family_id: input.familyId,
    submitted_by_subject: submitter,
    title,
    body_summary: bodySummary,
    status: 'OPEN'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.family-proposal-submit.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const proposalId = `fam-prop-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `fam-govcmd-${(await sha256Hex(`${input.requestId}\nproposal`)).slice(0, 32)}`;
  const result = {
    proposal_id: proposalId,
    family_id: input.familyId,
    submitted_by_subject: submitter,
    title,
    body_summary: bodySummary,
    status: 'OPEN',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO family_proposals(id,family_id,submitted_by_subject,title,body_summary,status,content_hash)
       VALUES(?,?,?,?,?,'OPEN',?)`
    ).bind(proposalId, input.familyId, submitter, title, bodySummary, contentHash),
    database.prepare(
      `INSERT INTO family_governance_commands(id,family_id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,?,'SUBMIT_PROPOSAL',?)`
    ).bind(commandId, input.familyId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function openFamilyBallot(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Family ballots are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.familyId !== 'string' || !ID_PATTERN.test(input.familyId)) invalid('Family is invalid');
  if (!Array.isArray(input?.proposalIds) || !input.proposalIds.length || input.proposalIds.length > 20) {
    invalid('Ballot proposals are invalid');
  }
  for (const proposalId of input.proposalIds) {
    if (typeof proposalId !== 'string' || !ID_PATTERN.test(proposalId)) invalid('Ballot proposal id is invalid');
  }
  if (actor.subject !== actor.ownerSubject) await requireActiveMembership(database, input.familyId, actor.subject);
  const title = textField(input.title, 'Ballot title', {min: 1, max: 160});
  const now = Math.floor(Date.now() / 1000);
  const opensAt = Number.isSafeInteger(input.opensAt) ? input.opensAt : now;
  const closesAt = Number.isSafeInteger(input.closesAt) ? input.closesAt : (opensAt + SIX_MONTHS_SECONDS);
  if (opensAt < 1 || closesAt <= opensAt || (closesAt - opensAt) > (SIX_MONTHS_SECONDS + 86400)) {
    invalid('Ballot window is invalid');
  }
  const uniqueProposalIds = [...new Set(input.proposalIds)].sort();
  for (const proposalId of uniqueProposalIds) {
    const proposal = await database.prepare(
      `SELECT id,family_id,status FROM family_proposals WHERE id=?`
    ).bind(proposalId).first();
    if (!proposal || proposal.family_id !== input.familyId || proposal.status !== 'OPEN') {
      throw new HttpError(404, 'Family proposal not found');
    }
  }
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.family-ballot.v1',
    family_id: input.familyId,
    title,
    opens_at: opensAt,
    closes_at: closesAt,
    proposal_ids: uniqueProposalIds,
    status: 'OPEN'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.family-ballot-open.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const ballotId = `fam-bal-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `fam-govcmd-${(await sha256Hex(`${input.requestId}\nballot`)).slice(0, 32)}`;
  const result = {
    ballot_id: ballotId,
    family_id: input.familyId,
    title,
    opens_at: opensAt,
    closes_at: closesAt,
    proposal_ids: uniqueProposalIds,
    status: 'OPEN',
    content_hash: contentHash
  };
  const statements = [
    database.prepare(
      `INSERT INTO family_ballots(id,family_id,title,opens_at,closes_at,status,content_hash)
       VALUES(?,?,?,?,?,'OPEN',?)`
    ).bind(ballotId, input.familyId, title, opensAt, closesAt, contentHash)
  ];
  for (const proposalId of uniqueProposalIds) {
    statements.push(database.prepare(
      `INSERT INTO family_ballot_proposals(ballot_id,proposal_id,family_id) VALUES(?,?,?)`
    ).bind(ballotId, proposalId, input.familyId));
    statements.push(database.prepare(
      `UPDATE family_proposals SET status='BALLOTED' WHERE id=? AND status='OPEN'`
    ).bind(proposalId));
  }
  statements.push(database.prepare(
    `INSERT INTO family_governance_commands(id,family_id,request_id,request_hash,action,result_json)
     VALUES(?,?,?,?,'OPEN_BALLOT',?)`
  ).bind(commandId, input.familyId, input.requestId, requestHash, JSON.stringify(result)));
  await database.batch(statements);
  return {...result, idempotent: false};
}

export async function castFamilyBallotVote(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Family ballots are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.ballotId !== 'string' || !ID_PATTERN.test(input.ballotId)) invalid('Ballot is invalid');
  if (typeof input?.proposalId !== 'string' || !ID_PATTERN.test(input.proposalId)) invalid('Proposal is invalid');
  if (!['FOR', 'AGAINST', 'ABSTAIN'].includes(input.voteValue)) invalid('Vote is invalid');
  const voter = subject(input.voterSubject || actor.subject);
  if (actor.subject !== actor.ownerSubject && actor.subject !== voter) {
    throw new HttpError(403, 'Family ballot authorization required');
  }
  const ballot = await database.prepare(
    `SELECT id,family_id,status,opens_at,closes_at FROM family_ballots WHERE id=?`
  ).bind(input.ballotId).first();
  if (!ballot || ballot.status !== 'OPEN') throw new HttpError(404, 'Family ballot not found');
  const now = Math.floor(Date.now() / 1000);
  if (now < ballot.opens_at || now > ballot.closes_at) invalid('Ballot is outside its voting window');
  if (actor.subject !== actor.ownerSubject) await requireActiveMembership(database, ballot.family_id, voter);
  const linked = await database.prepare(
    `SELECT proposal_id FROM family_ballot_proposals WHERE ballot_id=? AND proposal_id=?`
  ).bind(input.ballotId, input.proposalId).first();
  if (!linked) throw new HttpError(404, 'Ballot proposal not found');
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.family-ballot-vote.v1',
    ballot_id: ballot.id,
    proposal_id: input.proposalId,
    voter_subject: voter,
    vote_value: input.voteValue
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.family-ballot-vote-cmd.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const voteId = `fam-bvote-${(await sha256Hex(`${input.requestId}\n${voter}`)).slice(0, 32)}`;
  const commandId = `fam-govcmd-${(await sha256Hex(`${input.requestId}\nvote`)).slice(0, 32)}`;
  const result = {
    vote_id: voteId,
    ballot_id: ballot.id,
    proposal_id: input.proposalId,
    voter_subject: voter,
    vote_value: input.voteValue,
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO family_ballot_votes(id,ballot_id,proposal_id,voter_subject,vote_value,content_hash)
       VALUES(?,?,?,?,?,?)
       ON CONFLICT(ballot_id,proposal_id,voter_subject) DO UPDATE SET
         vote_value=excluded.vote_value,
         content_hash=excluded.content_hash`
    ).bind(voteId, ballot.id, input.proposalId, voter, input.voteValue, contentHash),
    database.prepare(
      `INSERT INTO family_governance_commands(id,family_id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,?,'CAST_VOTE',?)`
    ).bind(commandId, ballot.family_id, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}
