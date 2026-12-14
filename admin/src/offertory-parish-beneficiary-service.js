import {HttpError} from './http.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const UNSAFE = /[\p{Cc}\p{Cs}]|[\u00ad\u200b-\u200f\u202a-\u202e\u2060-\u2064\u2066-\u206f\ufeff]/u;

function invalid(message) {
  throw new HttpError(400, message);
}

async function sha256Hex(value) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

function textField(value, label, {min = 1, max}) {
  if (typeof value !== 'string') invalid(`${label} is invalid`);
  let text;
  try { text = value.normalize('NFKC').trim().replace(/\s+/g, ' '); } catch { invalid(`${label} is invalid`); }
  if (Array.from(text).length < min || Array.from(text).length > max || UNSAFE.test(text)) {
    invalid(`${label} is invalid`);
  }
  return text;
}

function requireOwner(actor) {
  if (!actor?.subject || actor.subject !== actor.ownerSubject) {
    throw new HttpError(403, 'Owner authorization required');
  }
}

async function priorCommand(database, requestId, requestHash) {
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM offertory_parish_beneficiary_commands WHERE request_id=?'
  ).bind(requestId).first();
  if (!prior) return null;
  if (prior.request_hash !== requestHash) {
    throw new HttpError(409, 'Parish beneficiary retry conflicts with the original request');
  }
  return {...JSON.parse(prior.result_json), idempotent: true};
}

export async function createOffertoryParishBeneficiary(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Parish beneficiary verification is temporarily unavailable');
  }
  requireOwner(actor);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.parishId !== 'string' || !ID_PATTERN.test(input.parishId)) invalid('Parish is invalid');
  if (input.storefrontKey != null && input.storefrontKey !== 'CATHOLIC_CHRISTIAN') {
    throw new HttpError(403, 'Offertory parish beneficiaries are Catholic-only');
  }
  const parish = await database.prepare(
    'SELECT id,directory_status,country_code FROM offertory_parishes WHERE id=?'
  ).bind(input.parishId).first();
  if (!parish) throw new HttpError(404, 'Parish not found');
  if (parish.directory_status === 'UNVERIFIED' || parish.directory_status === 'SUSPENDED') {
    throw new HttpError(409, 'Unverified or suspended parishes cannot receive beneficiary accounts');
  }
  const legalName = textField(input.legalName, 'Legal name', {min: 1, max: 200});
  const countryCode = textField(input.countryCode || parish.country_code, 'Country', {min: 2, max: 2}).toUpperCase();
  if (!/^[A-Z]{2}$/.test(countryCode)) invalid('Country is invalid');
  const currencyCode = textField(input.currencyCode || 'USD', 'Currency', {min: 3, max: 3}).toUpperCase();
  if (!/^[A-Z]{3}$/.test(currencyCode)) invalid('Currency is invalid');
  const providerAccountRef = textField(input.providerAccountRef, 'Provider account reference', {min: 8, max: 120});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.offertory-parish-beneficiary.v1',
    parish_id: parish.id,
    legal_name: legalName,
    country_code: countryCode,
    currency_code: currencyCode,
    provider_account_ref: providerAccountRef,
    status: 'PENDING_APPROVAL',
    live_provider_onboarded: false,
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.offertory-parish-beneficiary-create.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const id = `offben-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `offbencmd-${(await sha256Hex(`${input.requestId}\ncreate`)).slice(0, 32)}`;
  const result = {
    beneficiary_id: id,
    parish_id: parish.id,
    legal_name: legalName,
    country_code: countryCode,
    currency_code: currencyCode,
    provider_account_ref: providerAccountRef,
    status: 'PENDING_APPROVAL',
    giving_eligible: false,
    live_provider_onboarded: false,
    faith_scope: 'CATHOLIC',
    notice: 'Beneficiary recorded pending approval. Live provider onboarding stays off.',
    content_hash: contentHash
  };
  try {
    await database.batch([
      database.prepare(
        `INSERT INTO offertory_parish_beneficiaries(
          id,parish_id,legal_name,country_code,currency_code,provider_account_ref,
          status,live_provider_onboarded,content_version,content_hash
        ) VALUES(?,?,?,?,?,?,'PENDING_APPROVAL',0,1,?)`
      ).bind(id, parish.id, legalName, countryCode, currencyCode, providerAccountRef, contentHash),
      database.prepare(
        `UPDATE offertory_parishes
         SET directory_status='GIVING_PENDING',giving_eligible=0
         WHERE id=? AND directory_status IN ('DIRECTORY_VERIFIED','GIVING_PENDING')`
      ).bind(parish.id),
      database.prepare(
        `INSERT INTO offertory_parish_beneficiary_commands(
          id,beneficiary_id,parish_id,request_id,request_hash,action,result_json
        ) VALUES(?,?,?,?,?,'CREATE_BENEFICIARY',?)`
      ).bind(commandId, id, parish.id, input.requestId, requestHash, JSON.stringify(result))
    ]);
  } catch (error) {
    if (String(error).includes('UNIQUE')) throw new HttpError(409, 'Provider receiving account already registered');
    throw error;
  }
  return {...result, idempotent: false};
}

export async function approveOffertoryParishBeneficiary(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Parish beneficiary verification is temporarily unavailable');
  }
  requireOwner(actor);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.beneficiaryId !== 'string' || !ID_PATTERN.test(input.beneficiaryId)) {
    invalid('Beneficiary is invalid');
  }
  const beneficiary = await database.prepare(
    `SELECT id,parish_id,status,provider_account_ref FROM offertory_parish_beneficiaries WHERE id=?`
  ).bind(input.beneficiaryId).first();
  if (!beneficiary) throw new HttpError(404, 'Beneficiary not found');
  if (beneficiary.status !== 'PENDING_APPROVAL') throw new HttpError(409, 'Only pending beneficiaries can be approved');
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.offertory-parish-beneficiary-approve.v1',
    beneficiary_id: beneficiary.id,
    status: 'APPROVED',
    live_provider_onboarded: false
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.offertory-parish-beneficiary-approve-cmd.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const commandId = `offbencmd-${(await sha256Hex(`${input.requestId}\napprove`)).slice(0, 32)}`;
  const result = {
    beneficiary_id: beneficiary.id,
    parish_id: beneficiary.parish_id,
    status: 'APPROVED',
    giving_eligible: false,
    live_provider_onboarded: false,
    notice: 'Beneficiary approved. Mark giving eligible in a separate command after checks.',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `UPDATE offertory_parish_beneficiaries
       SET status='APPROVED',content_hash=?,updated_at=unixepoch()
       WHERE id=? AND status='PENDING_APPROVAL'`
    ).bind(contentHash, beneficiary.id),
    database.prepare(
      `INSERT INTO offertory_parish_beneficiary_commands(
        id,beneficiary_id,parish_id,request_id,request_hash,action,result_json
      ) VALUES(?,?,?,?,?,'APPROVE_BENEFICIARY',?)`
    ).bind(commandId, beneficiary.id, beneficiary.parish_id, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function markOffertoryParishGivingEligible(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Parish beneficiary verification is temporarily unavailable');
  }
  requireOwner(actor);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.parishId !== 'string' || !ID_PATTERN.test(input.parishId)) invalid('Parish is invalid');
  if (input.liveProviderOnboarded === true) {
    throw new HttpError(409, 'Live provider onboarding is not authorized');
  }
  const parish = await database.prepare(
    'SELECT id,directory_status FROM offertory_parishes WHERE id=?'
  ).bind(input.parishId).first();
  if (!parish) throw new HttpError(404, 'Parish not found');
  if (parish.directory_status === 'UNVERIFIED') {
    throw new HttpError(409, 'Unverified parish cannot receive donations');
  }
  const beneficiary = await database.prepare(
    `SELECT id,status FROM offertory_parish_beneficiaries
     WHERE parish_id=? AND status='APPROVED'
     ORDER BY content_version DESC,id DESC LIMIT 1`
  ).bind(input.parishId).first();
  if (!beneficiary) throw new HttpError(409, 'Approved beneficiary and provider receiving account are required');
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.offertory-parish-giving-eligible.v1',
    parish_id: parish.id,
    beneficiary_id: beneficiary.id,
    directory_status: 'GIVING_ELIGIBLE',
    live_provider_onboarded: false
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.offertory-parish-giving-eligible-cmd.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const commandId = `offbencmd-${(await sha256Hex(`${input.requestId}\neligible`)).slice(0, 32)}`;
  const result = {
    parish_id: parish.id,
    beneficiary_id: beneficiary.id,
    directory_status: 'GIVING_ELIGIBLE',
    giving_eligible: true,
    live_provider_onboarded: false,
    notice: 'Parish marked giving-eligible locally. Live provider receiving stays unauthorized until approved.',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `UPDATE offertory_parishes
       SET directory_status='GIVING_ELIGIBLE',giving_eligible=1
       WHERE id=?`
    ).bind(parish.id),
    database.prepare(
      `INSERT INTO offertory_parish_beneficiary_commands(
        id,beneficiary_id,parish_id,request_id,request_hash,action,result_json
      ) VALUES(?,?,?,?,?,'MARK_GIVING_ELIGIBLE',?)`
    ).bind(commandId, beneficiary.id, parish.id, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function assertParishCanReceive(database, parishId) {
  if (!database?.prepare) throw new HttpError(503, 'Parish beneficiary verification is temporarily unavailable');
  if (typeof parishId !== 'string' || !ID_PATTERN.test(parishId)) invalid('Parish is invalid');
  const parish = await database.prepare(
    'SELECT id,directory_status,giving_eligible FROM offertory_parishes WHERE id=?'
  ).bind(parishId).first();
  if (!parish) throw new HttpError(404, 'Parish not found');
  if (parish.directory_status !== 'GIVING_ELIGIBLE' || parish.giving_eligible !== 1) {
    throw new HttpError(409, 'Unverified parish cannot receive donations');
  }
  const beneficiary = await database.prepare(
    `SELECT id FROM offertory_parish_beneficiaries WHERE parish_id=? AND status='APPROVED' LIMIT 1`
  ).bind(parishId).first();
  if (!beneficiary) throw new HttpError(409, 'Approved beneficiary and provider receiving account are required');
  return {
    parish_id: parish.id,
    can_receive: true,
    live_provider_onboarded: false
  };
}
