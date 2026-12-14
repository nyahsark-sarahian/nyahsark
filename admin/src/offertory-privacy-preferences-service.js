import {HttpError} from './http.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const SUBJECT_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,119}$/;
const VISIBILITY = new Set(['PRIVATE', 'PARISH_VISIBLE', 'PUBLIC_ANONYMOUS']);
const CHANNELS = new Set(['IN_APP', 'NONE']);
const CONSENT_VERSION = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,39}$/;
const UNSAFE = /[\p{Cc}\p{Cs}]|[\u00ad\u200b-\u200f\u202a-\u202e\u2060-\u2064\u2066-\u206f\ufeff]/u;
const DEFAULT_CONSENT = 'offertory-privacy-v1';

function invalid(message) {
  throw new HttpError(400, message);
}

async function sha256Hex(value) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

function subject(value) {
  if (typeof value !== 'string' || !SUBJECT_PATTERN.test(value) || UNSAFE.test(value)) {
    invalid('Account subject is invalid');
  }
  return value;
}

function boolFlag(value, label) {
  if (value === true || value === 1) return 1;
  if (value === false || value === 0 || value == null) return 0;
  invalid(`${label} is invalid`);
}

function requireActor(actor, accountSubject) {
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject && actor.subject !== accountSubject) {
    throw new HttpError(403, 'Donor authorization required');
  }
}

function assertCatholicScope(input) {
  if (input?.storefrontKey != null && input.storefrontKey !== 'CATHOLIC_CHRISTIAN') {
    throw new HttpError(403, 'Offertory privacy preferences are Catholic-only');
  }
  if (input?.faithScope != null && input.faithScope !== 'CATHOLIC') {
    throw new HttpError(403, 'Offertory privacy preferences are Catholic-only');
  }
}

function rowToResult(row) {
  return {
    account_subject: row.account_subject,
    privacy_visibility: row.privacy_visibility,
    channel_preference: row.channel_preference,
    directory_display: row.directory_display === 1,
    marketing_opt_in: row.marketing_opt_in === 1,
    export_consent: row.export_consent === 1,
    consent_version: row.consent_version,
    content_version: Number(row.content_version),
    faith_scope: 'CATHOLIC',
    live_email_enabled: false,
    live_email_sent: false,
    updated_at: Number(row.updated_at),
    content_hash: row.content_hash
  };
}

async function priorCommand(database, requestId, requestHash) {
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM offertory_privacy_preference_commands WHERE request_id=?'
  ).bind(requestId).first();
  if (!prior) return null;
  if (prior.request_hash !== requestHash) {
    throw new HttpError(409, 'Privacy preference retry conflicts with the original request');
  }
  return {...JSON.parse(prior.result_json), idempotent: true};
}

export async function getOffertoryPrivacyPreferences(database, accountSubject, actor = {}) {
  if (!database?.prepare) throw new HttpError(503, 'Offertory privacy preferences are temporarily unavailable');
  const subjectValue = subject(accountSubject);
  requireActor(actor, subjectValue);
  const row = await database.prepare(
    `SELECT account_subject,privacy_visibility,channel_preference,directory_display,marketing_opt_in,
            export_consent,consent_version,content_version,content_hash,updated_at
     FROM offertory_privacy_preferences WHERE account_subject=?`
  ).bind(subjectValue).first();
  if (!row) {
    return {
      account_subject: subjectValue,
      privacy_visibility: 'PRIVATE',
      channel_preference: 'IN_APP',
      directory_display: false,
      marketing_opt_in: false,
      export_consent: false,
      consent_version: DEFAULT_CONSENT,
      content_version: 0,
      faith_scope: 'CATHOLIC',
      live_email_enabled: false,
      live_email_sent: false,
      exists: false
    };
  }
  return {...rowToResult(row), exists: true};
}

export async function updateOffertoryPrivacyPreferences(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Offertory privacy preferences are temporarily unavailable');
  }
  assertCatholicScope(input);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  const accountSubject = subject(input.accountSubject || actor?.subject);
  requireActor(actor, accountSubject);
  if (!VISIBILITY.has(input.privacyVisibility)) invalid('Privacy visibility is invalid');
  if (!CHANNELS.has(input.channelPreference || 'IN_APP')) invalid('Channel preference is invalid');
  const channel = input.channelPreference || 'IN_APP';
  const directoryDisplay = boolFlag(input.directoryDisplay, 'Directory display');
  const marketingOptIn = boolFlag(input.marketingOptIn, 'Marketing opt-in');
  const exportConsent = boolFlag(input.exportConsent, 'Export consent');
  const consentVersion = typeof input.consentVersion === 'string' && CONSENT_VERSION.test(input.consentVersion)
    ? input.consentVersion
    : DEFAULT_CONSENT;
  if (Number.isInteger(input?.expectedVersion) && input.expectedVersion < 0) invalid('Expected version is invalid');
  const existing = await database.prepare(
    'SELECT content_version FROM offertory_privacy_preferences WHERE account_subject=?'
  ).bind(accountSubject).first();
  const earlyPrior = await database.prepare(
    'SELECT request_hash,result_json FROM offertory_privacy_preference_commands WHERE request_id=?'
  ).bind(input.requestId).first();
  if (!earlyPrior && Number.isInteger(input?.expectedVersion)) {
    const current = existing ? Number(existing.content_version) : 0;
    if (current !== input.expectedVersion) {
      throw new HttpError(409, 'Privacy preference version conflict');
    }
  }
  const nextVersion = existing ? Number(existing.content_version) + 1 : 1;
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.offertory-privacy-preferences.v1',
    account_subject: accountSubject,
    privacy_visibility: input.privacyVisibility,
    channel_preference: channel,
    directory_display: directoryDisplay === 1,
    marketing_opt_in: marketingOptIn === 1,
    export_consent: exportConsent === 1,
    consent_version: consentVersion,
    expected_version: Number.isInteger(input?.expectedVersion) ? input.expectedVersion : null,
    faith_scope: 'CATHOLIC',
    live_email_enabled: false
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.offertory-privacy-update.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const commandId = `offertory-priv-${(await sha256Hex(`${input.requestId}\nupdate`)).slice(0, 32)}`;
  const result = {
    account_subject: accountSubject,
    privacy_visibility: input.privacyVisibility,
    channel_preference: channel,
    directory_display: directoryDisplay === 1,
    marketing_opt_in: marketingOptIn === 1,
    export_consent: exportConsent === 1,
    consent_version: consentVersion,
    content_version: nextVersion,
    faith_scope: 'CATHOLIC',
    live_email_enabled: false,
    live_email_sent: false,
    directory_enforced: directoryDisplay === 1,
    marketing_enforced: marketingOptIn === 1,
    export_enforced: exportConsent === 1,
    content_hash: contentHash
  };
  const statements = [];
  if (existing) {
    statements.push(database.prepare(
      `UPDATE offertory_privacy_preferences
       SET privacy_visibility=?,channel_preference=?,directory_display=?,marketing_opt_in=?,
           export_consent=?,consent_version=?,content_version=?,content_hash=?,updated_at=unixepoch()
       WHERE account_subject=?`
    ).bind(
      input.privacyVisibility, channel, directoryDisplay, marketingOptIn, exportConsent,
      consentVersion, nextVersion, contentHash, accountSubject
    ));
  } else {
    statements.push(database.prepare(
      `INSERT INTO offertory_privacy_preferences(
        account_subject,privacy_visibility,channel_preference,directory_display,marketing_opt_in,
        export_consent,consent_version,content_version,content_hash
      ) VALUES(?,?,?,?,?,?,?,?,?)`
    ).bind(
      accountSubject, input.privacyVisibility, channel, directoryDisplay, marketingOptIn,
      exportConsent, consentVersion, nextVersion, contentHash
    ));
  }
  statements.push(database.prepare(
    `INSERT INTO offertory_privacy_preference_commands(
      id,account_subject,request_id,request_hash,action,result_json
    ) VALUES(?,?,?,?,'UPDATE_PRIVACY',?)`
  ).bind(commandId, accountSubject, input.requestId, requestHash, JSON.stringify(result)));
  await database.batch(statements);
  return {...result, idempotent: false};
}

export async function revokeOffertoryPrivacyConsents(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Offertory privacy preferences are temporarily unavailable');
  }
  assertCatholicScope(input);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  const accountSubject = subject(input.accountSubject || actor?.subject);
  requireActor(actor, accountSubject);
  const existing = await database.prepare(
    'SELECT content_version,consent_version FROM offertory_privacy_preferences WHERE account_subject=?'
  ).bind(accountSubject).first();
  const nextVersion = existing ? Number(existing.content_version) + 1 : 1;
  const consentVersion = existing?.consent_version || DEFAULT_CONSENT;
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.offertory-privacy-preferences.v1',
    account_subject: accountSubject,
    privacy_visibility: 'PRIVATE',
    channel_preference: 'NONE',
    directory_display: false,
    marketing_opt_in: false,
    export_consent: false,
    consent_version: consentVersion,
    faith_scope: 'CATHOLIC',
    live_email_enabled: false,
    revoked: true
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.offertory-privacy-revoke.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const commandId = `offertory-priv-${(await sha256Hex(`${input.requestId}\nrevoke`)).slice(0, 32)}`;
  const result = {
    account_subject: accountSubject,
    privacy_visibility: 'PRIVATE',
    channel_preference: 'NONE',
    directory_display: false,
    marketing_opt_in: false,
    export_consent: false,
    consent_version: consentVersion,
    content_version: nextVersion,
    faith_scope: 'CATHOLIC',
    live_email_enabled: false,
    live_email_sent: false,
    directory_enforced: false,
    marketing_enforced: false,
    export_enforced: false,
    revoked: true,
    notice: 'Directory, marketing, and export consents revoked. Live email stays off.',
    content_hash: contentHash
  };
  const statements = [];
  if (existing) {
    statements.push(database.prepare(
      `UPDATE offertory_privacy_preferences
       SET privacy_visibility='PRIVATE',channel_preference='NONE',directory_display=0,marketing_opt_in=0,
           export_consent=0,content_version=?,content_hash=?,updated_at=unixepoch()
       WHERE account_subject=?`
    ).bind(nextVersion, contentHash, accountSubject));
  } else {
    statements.push(database.prepare(
      `INSERT INTO offertory_privacy_preferences(
        account_subject,privacy_visibility,channel_preference,directory_display,marketing_opt_in,
        export_consent,consent_version,content_version,content_hash
      ) VALUES(?,'PRIVATE','NONE',0,0,0,?,?,?)`
    ).bind(accountSubject, consentVersion, nextVersion, contentHash));
  }
  statements.push(database.prepare(
    `INSERT INTO offertory_privacy_preference_commands(
      id,account_subject,request_id,request_hash,action,result_json
    ) VALUES(?,?,?,?,'REVOKE_PRIVACY',?)`
  ).bind(commandId, accountSubject, input.requestId, requestHash, JSON.stringify(result)));
  await database.batch(statements);
  return {...result, idempotent: false};
}
