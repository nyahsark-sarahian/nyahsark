import {HttpError} from './http.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const SUBJECT_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,119}$/;
const UNSAFE = /[\p{Cc}\p{Cs}]|[\u00ad\u200b-\u200f\u202a-\u202e\u2060-\u2064\u2066-\u206f\ufeff]/u;
const SNAPSHOT_STATUSES = new Set(['HEALTHY', 'DEGRADED', 'ROLLBACK_READY']);
const ALERT_KINDS = new Set(['ACCESS', 'ISOLATION', 'ROLLBACK', 'PRIVACY', 'UNAUTHORIZED']);
const RELIGION_KEYS = new Set([
  'religion', 'faith', 'denomination', 'religious_affiliation', 'religious_profile',
  'faith_inferred', 'religiousProfiling', 'religious_profiling'
]);

function invalid(message) {
  throw new HttpError(400, message);
}

async function sha256Hex(value) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

function requireActor(actor) {
  if (!actor?.subject || !SUBJECT_PATTERN.test(actor.subject) || UNSAFE.test(actor.subject)) {
    throw new HttpError(401, 'Authentication required');
  }
  return actor.subject;
}

function requireOwner(actor) {
  const subject = requireActor(actor);
  if (actor.subject !== actor.ownerSubject) {
    throw new HttpError(403, 'Owner authorization required');
  }
  return subject;
}

function isOwner(actor) {
  return Boolean(actor?.subject && actor.subject === actor.ownerSubject);
}

function refuseHebrewGoods(storefrontKey) {
  if (storefrontKey && storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'catholic-christian') {
    throw new HttpError(403, 'Hebrew/Jewish goods are not available');
  }
}

function refuseLiveAndProfile(input) {
  if (input?.liveEmailSent === true || input?.live_email_sent === true || input?.sendEmail === true) {
    invalid('Live email stays off');
  }
  if (input?.liveDeployExecuted === true || input?.live_deploy_executed === true) {
    invalid('Live deploy stays off');
  }
  if (input?.livePaymentExecuted === true || input?.live_payment_executed === true) {
    invalid('Live payment stays off');
  }
  if (input?.skipSelector === true || input?.skip_selector === true) {
    invalid('Storefront choice never skips the dual-entry page');
  }
  if (input?.catholicOnlyRoot === true || input?.catholic_only_root === true) {
    invalid('Rollback retains dual entry');
  }
  if (input?.religiousProfiling === true || input?.religious_profiling === true) {
    invalid('Religious profiling stays off');
  }
  if (input?.faithInferred === true || input?.faith_inferred === true) {
    invalid('Faith is never inferred');
  }
  if (input?.photo === true || input?.image === true || input?.file === true) {
    invalid('Photos stay off');
  }
  if (input && typeof input === 'object') {
    for (const key of Object.keys(input)) {
      if (RELIGION_KEYS.has(key) && input[key] !== false && input[key] !== 0 && input[key] != null) {
        invalid('Religious profiling stays off');
      }
    }
  }
}

function requestId(value) {
  if (typeof value !== 'string' || !ID_PATTERN.test(value)) invalid('Request is invalid');
  return value;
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

function flag(value, fallback = false) {
  if (value == null) return fallback;
  if (value === true || value === 1) return true;
  if (value === false || value === 0) return false;
  invalid('Preference is invalid');
}

async function priorCommand(database, id, requestHash) {
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM commerce_privacy_health_commands WHERE request_id=?'
  ).bind(id).first();
  if (!prior) return null;
  if (prior.request_hash !== requestHash) {
    throw new HttpError(409, 'Privacy health retry conflicts with the original request');
  }
  return {...JSON.parse(prior.result_json), idempotent: true};
}

async function commitCommand(database, statements, id, requestHash) {
  try {
    await database.batch(statements);
    return null;
  } catch (error) {
    if (!String(error).includes('UNIQUE') && !String(error).includes('CHECK')) {
      const replay = await priorCommand(database, id, requestHash);
      if (replay) return replay;
      throw error;
    }
    const replay = await priorCommand(database, id, requestHash);
    if (replay) return replay;
    throw error;
  }
}

function preferencePayload(row) {
  return {
    preference_id: row.id,
    account_self: true,
    marketing_opt_in: row.marketing_opt_in === 1 || row.marketing_opt_in === true,
    directory_opt_in: row.directory_opt_in === 1 || row.directory_opt_in === true,
    reduced_motion_pref: row.reduced_motion_pref === 1 || row.reduced_motion_pref === true,
    last_storefront_preference: row.last_storefront_preference || null,
    skip_selector: false,
    never_skips_root: true,
    faith_inferred: false,
    religious_profile: false,
    live_email_sent: false,
    data_minimized: true
  };
}

function defaultPreferences() {
  return {
    preference_id: null,
    account_self: true,
    marketing_opt_in: false,
    directory_opt_in: false,
    reduced_motion_pref: false,
    last_storefront_preference: null,
    skip_selector: false,
    never_skips_root: true,
    faith_inferred: false,
    religious_profile: false,
    live_email_sent: false,
    data_minimized: true,
    state: 'empty'
  };
}

export function accessibilityContract() {
  return {
    state: 'ready',
    skip_link: true,
    keyboard_available: true,
    no_js_choices: true,
    reduced_motion_honored: true,
    never_skips_root: true,
    rtl_bidi_isolated: true,
    mobile_layout: true,
    unauthorized_cross_store: 'refused',
    religious_profiling: false,
    faith_inferred: false,
    live_email_sent: false,
    live_deploy_executed: false,
    hebrew_goods_invented: false
  };
}

export async function getPrivacyPreferences(database, actor) {
  if (!database?.prepare) throw new HttpError(503, 'Privacy preferences are temporarily unavailable');
  const subject = requireActor(actor);
  const row = await database.prepare(
    `SELECT id,marketing_opt_in,directory_opt_in,reduced_motion_pref,last_storefront_preference,
            skip_selector,faith_inferred,religious_profile,live_email_sent
     FROM commerce_privacy_preferences WHERE account_subject=?`
  ).bind(subject).first();
  if (!row) return defaultPreferences();
  return {...preferencePayload(row), state: 'ready'};
}

export async function setPrivacyPreferences(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Privacy preferences are temporarily unavailable');
  }
  const subject = requireActor(actor);
  refuseHebrewGoods(input?.storefrontKey || input?.storefront_key);
  refuseLiveAndProfile(input);
  const id = requestId(input?.requestId);
  const marketing = flag(input?.marketingOptIn ?? input?.marketing_opt_in, false);
  const directory = flag(input?.directoryOptIn ?? input?.directory_opt_in, false);
  const reducedMotion = flag(input?.reducedMotionPref ?? input?.reduced_motion_pref, false);
  let lastStore = input?.lastStorefrontPreference ?? input?.last_storefront_preference ?? null;
  if (lastStore === '') lastStore = null;
  if (lastStore != null) {
    if (lastStore === 'HEBREW_JEWISH' || lastStore === 'hebrew-jewish') {
      throw new HttpError(403, 'Hebrew/Jewish goods are not available');
    }
    if (lastStore !== 'CATHOLIC_CHRISTIAN' && lastStore !== 'catholic-christian') {
      invalid('Last storefront preference is invalid');
    }
    lastStore = 'CATHOLIC_CHRISTIAN';
  }
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.privacy-preferences.v1',
    marketing_opt_in: marketing,
    directory_opt_in: directory,
    reduced_motion_pref: reducedMotion,
    last_storefront_preference: lastStore,
    skip_selector: false
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.privacy-preferences-set.v1',
    request_id: id,
    content_hash: contentHash,
    actor: subject
  }));
  const replay = await priorCommand(database, id, requestHash);
  if (replay) return replay;
  const preferenceId = `cpriv-${(await sha256Hex(`${subject}\nprivacy`)).slice(0, 32)}`;
  const commandId = `cphcmd-${(await sha256Hex(`${id}\nset`)).slice(0, 32)}`;
  const result = {
    preference_id: preferenceId,
    account_self: true,
    marketing_opt_in: marketing,
    directory_opt_in: directory,
    reduced_motion_pref: reducedMotion,
    last_storefront_preference: lastStore,
    skip_selector: false,
    never_skips_root: true,
    faith_inferred: false,
    religious_profile: false,
    live_email_sent: false,
    data_minimized: true,
    state: 'ready'
  };
  const committed = await commitCommand(database, [
    database.prepare(
      `INSERT INTO commerce_privacy_preferences(
        id,account_subject,marketing_opt_in,directory_opt_in,reduced_motion_pref,
        last_storefront_preference,skip_selector,faith_inferred,religious_profile,
        live_email_sent,content_hash
      ) VALUES(?,?,?,?,?,?,0,0,0,0,?)
      ON CONFLICT(account_subject) DO UPDATE SET
        marketing_opt_in=excluded.marketing_opt_in,
        directory_opt_in=excluded.directory_opt_in,
        reduced_motion_pref=excluded.reduced_motion_pref,
        last_storefront_preference=excluded.last_storefront_preference,
        content_hash=excluded.content_hash,
        updated_at=unixepoch()`
    ).bind(
      preferenceId,
      subject,
      marketing ? 1 : 0,
      directory ? 1 : 0,
      reducedMotion ? 1 : 0,
      lastStore,
      contentHash
    ),
    database.prepare(
      `INSERT INTO commerce_privacy_health_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'SET_PREFERENCES',?)`
    ).bind(commandId, id, requestHash, JSON.stringify(result))
  ], id, requestHash);
  if (committed) return committed;
  return {...result, idempotent: false};
}

export async function revokePrivacyPreferences(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Privacy preferences are temporarily unavailable');
  }
  const subject = requireActor(actor);
  refuseHebrewGoods(input?.storefrontKey || input?.storefront_key);
  refuseLiveAndProfile(input);
  const id = requestId(input?.requestId);
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.privacy-preferences-revoke.v1',
    marketing_opt_in: false,
    directory_opt_in: false,
    last_storefront_preference: null,
    skip_selector: false
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.privacy-preferences-revoke.v1',
    request_id: id,
    content_hash: contentHash,
    actor: subject
  }));
  const replay = await priorCommand(database, id, requestHash);
  if (replay) return replay;
  const existing = await database.prepare(
    'SELECT id,reduced_motion_pref FROM commerce_privacy_preferences WHERE account_subject=?'
  ).bind(subject).first();
  const preferenceId = existing?.id || `cpriv-${(await sha256Hex(`${subject}\nprivacy`)).slice(0, 32)}`;
  const reducedMotion = existing?.reduced_motion_pref === 1;
  const commandId = `cphcmd-${(await sha256Hex(`${id}\nrevoke`)).slice(0, 32)}`;
  const result = {
    preference_id: preferenceId,
    account_self: true,
    marketing_opt_in: false,
    directory_opt_in: false,
    reduced_motion_pref: reducedMotion,
    last_storefront_preference: null,
    skip_selector: false,
    never_skips_root: true,
    faith_inferred: false,
    religious_profile: false,
    live_email_sent: false,
    data_minimized: true,
    state: 'ready',
    revoked: true
  };
  const committed = await commitCommand(database, [
    database.prepare(
      `INSERT INTO commerce_privacy_preferences(
        id,account_subject,marketing_opt_in,directory_opt_in,reduced_motion_pref,
        last_storefront_preference,skip_selector,faith_inferred,religious_profile,
        live_email_sent,content_hash
      ) VALUES(?,?,0,0,?,NULL,0,0,0,0,?)
      ON CONFLICT(account_subject) DO UPDATE SET
        marketing_opt_in=0,
        directory_opt_in=0,
        last_storefront_preference=NULL,
        content_hash=excluded.content_hash,
        updated_at=unixepoch()`
    ).bind(preferenceId, subject, reducedMotion ? 1 : 0, contentHash),
    database.prepare(
      `INSERT INTO commerce_privacy_health_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'REVOKE_PREFERENCES',?)`
    ).bind(commandId, id, requestHash, JSON.stringify(result))
  ], id, requestHash);
  if (committed) return committed;
  return {...result, idempotent: false};
}

function defaultHealthStatus(owner) {
  return {
    state: 'ready',
    status: 'HEALTHY',
    recorded: false,
    religious_profiling: false,
    faith_inferred: false,
    live_deploy_executed: false,
    live_email_sent: false,
    live_payment_executed: false,
    dual_entry_retained: true,
    catholic_only_root: false,
    hebrew_goods_invented: false,
    can_record: owner,
    owner
  };
}

export async function getHealthStatus(database, actor) {
  if (!database?.prepare) throw new HttpError(503, 'Production health is temporarily unavailable');
  requireActor(actor);
  const owner = isOwner(actor);
  const row = await database.prepare(
    `SELECT id,status,summary,religious_profiling,faith_inferred,live_deploy_executed,
            live_email_sent,live_payment_executed,dual_entry_retained,catholic_only_root,created_at
     FROM commerce_health_snapshots ORDER BY created_at DESC LIMIT 1`
  ).first();
  if (!row) return defaultHealthStatus(owner);
  return {
    state: 'ready',
    snapshot_id: row.id,
    status: row.status,
    summary: row.summary,
    recorded: true,
    recorded_at: Number(row.created_at),
    religious_profiling: false,
    faith_inferred: false,
    live_deploy_executed: false,
    live_email_sent: false,
    live_payment_executed: false,
    dual_entry_retained: true,
    catholic_only_root: false,
    hebrew_goods_invented: false,
    can_record: owner,
    owner
  };
}

export async function recordHealthSnapshot(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Production health is temporarily unavailable');
  }
  const subject = requireOwner(actor);
  refuseHebrewGoods(input?.storefrontKey || input?.storefront_key);
  refuseLiveAndProfile(input);
  const id = requestId(input?.requestId);
  const status = typeof input?.status === 'string' ? input.status.trim().toUpperCase() : '';
  if (!SNAPSHOT_STATUSES.has(status)) invalid('Health status is invalid');
  const summary = textField(input?.summary, 'Summary', {min: 1, max: 240});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.health-snapshot.v1',
    status,
    summary,
    religious_profiling: false,
    live_deploy_executed: false
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.health-snapshot-record.v1',
    request_id: id,
    content_hash: contentHash,
    actor: subject
  }));
  const replay = await priorCommand(database, id, requestHash);
  if (replay) return replay;
  const snapshotId = `chsnap-${(await sha256Hex(id)).slice(0, 32)}`;
  const commandId = `cphcmd-${(await sha256Hex(`${id}\nsnapshot`)).slice(0, 32)}`;
  const result = {
    snapshot_id: snapshotId,
    status,
    summary,
    recorded: true,
    religious_profiling: false,
    faith_inferred: false,
    live_deploy_executed: false,
    live_email_sent: false,
    live_payment_executed: false,
    dual_entry_retained: true,
    catholic_only_root: false,
    hebrew_goods_invented: false,
    state: 'ready'
  };
  const committed = await commitCommand(database, [
    database.prepare(
      `INSERT INTO commerce_health_snapshots(
        id,account_subject,status,summary,religious_profiling,faith_inferred,
        live_deploy_executed,live_email_sent,live_payment_executed,dual_entry_retained,
        catholic_only_root,content_hash
      ) VALUES(?,?,?,?,0,0,0,0,0,1,0,?)`
    ).bind(snapshotId, subject, status, summary, contentHash),
    database.prepare(
      `INSERT INTO commerce_privacy_health_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'RECORD_SNAPSHOT',?)`
    ).bind(commandId, id, requestHash, JSON.stringify(result))
  ], id, requestHash);
  if (committed) return committed;
  return {...result, idempotent: false};
}

export async function recordHealthAlert(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Production health is temporarily unavailable');
  }
  const subject = requireOwner(actor);
  refuseHebrewGoods(input?.storefrontKey || input?.storefront_key);
  refuseLiveAndProfile(input);
  const id = requestId(input?.requestId);
  const kind = typeof input?.kind === 'string' ? input.kind.trim().toUpperCase() : '';
  if (!ALERT_KINDS.has(kind)) invalid('Alert kind is invalid');
  const summary = textField(input?.summary, 'Summary', {min: 1, max: 240});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.health-alert.v1',
    kind,
    summary,
    religious_profiling: false,
    live_email_sent: false
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.health-alert-record.v1',
    request_id: id,
    content_hash: contentHash,
    actor: subject
  }));
  const replay = await priorCommand(database, id, requestHash);
  if (replay) return replay;
  const alertId = `chalert-${(await sha256Hex(id)).slice(0, 32)}`;
  const commandId = `cphcmd-${(await sha256Hex(`${id}\nalert`)).slice(0, 32)}`;
  const result = {
    alert_id: alertId,
    kind,
    summary,
    religious_profiling: false,
    faith_inferred: false,
    live_email_sent: false,
    live_deploy_executed: false,
    state: 'ready'
  };
  const committed = await commitCommand(database, [
    database.prepare(
      `INSERT INTO commerce_health_alerts(
        id,account_subject,kind,summary,religious_profiling,faith_inferred,
        live_email_sent,live_deploy_executed,content_hash
      ) VALUES(?,?,?,?,0,0,0,0,?)`
    ).bind(alertId, subject, kind, summary, contentHash),
    database.prepare(
      `INSERT INTO commerce_privacy_health_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'RECORD_ALERT',?)`
    ).bind(commandId, id, requestHash, JSON.stringify(result))
  ], id, requestHash);
  if (committed) return committed;
  return {...result, idempotent: false};
}

export async function listHealthAlerts(database, actor) {
  if (!database?.prepare) throw new HttpError(503, 'Production health is temporarily unavailable');
  requireOwner(actor);
  const rows = await database.prepare(
    `SELECT id,kind,summary,created_at FROM commerce_health_alerts ORDER BY created_at DESC LIMIT 20`
  ).all();
  const items = (rows.results || []).map((row) => ({
    alert_id: row.id,
    kind: row.kind,
    summary: row.summary,
    recorded_at: Number(row.created_at),
    religious_profiling: false,
    live_email_sent: false
  }));
  return {
    state: items.length ? 'ready' : 'empty',
    items,
    religious_profiling: false,
    live_email_sent: false
  };
}

export async function getHealthAlert(database, alertId, actor) {
  if (!database?.prepare) throw new HttpError(503, 'Production health is temporarily unavailable');
  requireOwner(actor);
  if (typeof alertId !== 'string' || !ID_PATTERN.test(alertId)) invalid('Alert is invalid');
  const row = await database.prepare(
    `SELECT id,kind,summary,created_at FROM commerce_health_alerts WHERE id=?`
  ).bind(alertId).first();
  if (!row) throw new HttpError(404, 'Health alert not found');
  return {
    state: 'ready',
    alert_id: row.id,
    kind: row.kind,
    summary: row.summary,
    recorded_at: Number(row.created_at),
    religious_profiling: false,
    faith_inferred: false,
    live_email_sent: false,
    live_deploy_executed: false
  };
}

export async function recordRollbackSmoke(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Production health is temporarily unavailable');
  }
  const subject = requireOwner(actor);
  refuseHebrewGoods(input?.storefrontKey || input?.storefront_key);
  refuseLiveAndProfile(input);
  const id = requestId(input?.requestId);
  const summary = textField(
    input?.summary || 'Dual-entry rollback smoke retains both choices. Live deploy stays off.',
    'Summary',
    {min: 1, max: 240}
  );
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.rollback-smoke.v1',
    dual_entry_retained: true,
    catholic_only_root: false,
    live_deploy_executed: false,
    summary
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.rollback-smoke-record.v1',
    request_id: id,
    content_hash: contentHash,
    actor: subject
  }));
  const replay = await priorCommand(database, id, requestHash);
  if (replay) return replay;
  const smokeId = `chsmoke-${(await sha256Hex(id)).slice(0, 32)}`;
  const commandId = `cphcmd-${(await sha256Hex(`${id}\nrollback`)).slice(0, 32)}`;
  const result = {
    smoke_id: smokeId,
    dual_entry_retained: true,
    catholic_only_root: false,
    live_deploy_executed: false,
    live_email_sent: false,
    religious_profiling: false,
    summary,
    state: 'ready'
  };
  const committed = await commitCommand(database, [
    database.prepare(
      `INSERT INTO commerce_rollback_smokes(
        id,account_subject,dual_entry_retained,catholic_only_root,live_deploy_executed,
        live_email_sent,religious_profiling,summary,content_hash
      ) VALUES(?,?,1,0,0,0,0,?,?)`
    ).bind(smokeId, subject, summary, contentHash),
    database.prepare(
      `INSERT INTO commerce_privacy_health_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'RECORD_ROLLBACK_SMOKE',?)`
    ).bind(commandId, id, requestHash, JSON.stringify(result))
  ], id, requestHash);
  if (committed) return committed;
  return {...result, idempotent: false};
}

export async function getRollbackSmoke(database, actor) {
  if (!database?.prepare) throw new HttpError(503, 'Production health is temporarily unavailable');
  requireOwner(actor);
  const row = await database.prepare(
    `SELECT id,summary,created_at FROM commerce_rollback_smokes ORDER BY created_at DESC LIMIT 1`
  ).first();
  if (!row) {
    return {
      state: 'empty',
      dual_entry_retained: true,
      catholic_only_root: false,
      live_deploy_executed: false,
      live_email_sent: false,
      religious_profiling: false
    };
  }
  return {
    state: 'ready',
    smoke_id: row.id,
    summary: row.summary,
    recorded_at: Number(row.created_at),
    dual_entry_retained: true,
    catholic_only_root: false,
    live_deploy_executed: false,
    live_email_sent: false,
    religious_profiling: false
  };
}

export async function listHealthSnapshots(database, actor) {
  if (!database?.prepare) throw new HttpError(503, 'Production health is temporarily unavailable');
  const subject = requireOwner(actor);
  const rows = await database.prepare(
    `SELECT id,status,summary,dual_entry_retained
     FROM commerce_health_snapshots
     WHERE account_subject=?
     ORDER BY created_at DESC,id ASC
     LIMIT 50`
  ).bind(subject).all();
  return {
    religious_profiling: false,
    faith_inferred: false,
    live_deploy_executed: false,
    live_email_sent: false,
    live_payment_executed: false,
    dual_entry_retained: true,
    catholic_only_root: false,
    items: (rows?.results ?? rows ?? []).map((row) => ({
      snapshot_id: row.id,
      status: row.status,
      summary: row.summary,
      religious_profiling: false,
      faith_inferred: false,
      live_deploy_executed: false,
      live_email_sent: false,
      live_payment_executed: false,
      dual_entry_retained: Number(row.dual_entry_retained) === 1,
      catholic_only_root: false
    }))
  };
}

export async function listRollbackSmokes(database, actor) {
  if (!database?.prepare) throw new HttpError(503, 'Production health is temporarily unavailable');
  const subject = requireOwner(actor);
  const rows = await database.prepare(
    `SELECT id,summary,dual_entry_retained,catholic_only_root,live_deploy_executed,live_email_sent,religious_profiling
     FROM commerce_rollback_smokes
     WHERE account_subject=?
     ORDER BY created_at DESC,id ASC
     LIMIT 50`
  ).bind(subject).all();
  return {
    dual_entry_retained: true,
    catholic_only_root: false,
    live_deploy_executed: false,
    live_email_sent: false,
    religious_profiling: false,
    faith_inferred: false,
    payment_executed: false,
    items: (rows?.results ?? rows ?? []).map((row) => ({
      smoke_id: row.id,
      summary: row.summary,
      dual_entry_retained: Number(row.dual_entry_retained) === 1,
      catholic_only_root: false,
      live_deploy_executed: false,
      live_email_sent: false,
      religious_profiling: false
    }))
  };
}
