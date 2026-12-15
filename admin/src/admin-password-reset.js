import {schemaProofIncludesAdminPasswordReset} from './schema.js';

export class AdminPasswordResetError extends Error {
  constructor(status, message, code) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = {code};
  }
}

let readyDatabase;
const SCHEMA_SENTINEL = 'admin_password_reset_schema_v1';

async function passwordResetSchemaReady(binding) {
  const row = await binding.prepare(
    `SELECT 1 AS ready FROM sqlite_master
     WHERE type='index' AND name=? AND tbl_name='admin_password_resets'`
  ).bind(SCHEMA_SENTINEL).first();
  return row?.ready === 1;
}

export async function ensureAdminPasswordResetSchema(databaseBinding, schema, schemaProof) {
  const binding = database(databaseBinding);
  if (readyDatabase === binding) return;
  if (typeof schema !== 'string' || !schema.trim()) {
    throw new AdminPasswordResetError(500, 'Password change state is unavailable', 'password_change_state');
  }
  if (schemaProofIncludesAdminPasswordReset(binding, schemaProof)) {
    readyDatabase = binding;
    return;
  }
  if (await passwordResetSchemaReady(binding)) {
    readyDatabase = binding;
    return;
  }
  if (typeof binding.exec !== 'function') {
    throw new AdminPasswordResetError(500, 'Password change state is unavailable', 'password_change_state');
  }
  await binding.exec(schema);
  if (!await passwordResetSchemaReady(binding)) {
    throw new AdminPasswordResetError(500, 'Password change state is unavailable', 'password_change_state');
  }
  readyDatabase = binding;
}

export function resetAdminPasswordResetSchemaForTest() {
  readyDatabase = undefined;
}

function database(database) {
  if (!database?.prepare) throw new AdminPasswordResetError(500, 'Password change state is unavailable', 'password_change_state');
  return database;
}

function updatedAt(value) {
  const timestamp = Date.parse(value || '');
  if (!Number.isFinite(timestamp)) {
    throw new AdminPasswordResetError(401, 'Verified administrator password sign-in required', 'identity_updated_at');
  }
  return timestamp;
}

function changed(result) {
  return Number(result?.meta?.changes ?? result?.changes ?? 0);
}

export async function getAdminPasswordReset(databaseBinding, subject) {
  const row = await database(databaseBinding).prepare(
    'SELECT required, observed_updated_at FROM admin_password_resets WHERE subject=?'
  ).bind(subject).first();
  return Object.freeze({
    required: row?.required === 1,
    observedUpdatedAt: typeof row?.observed_updated_at === 'string' ? row.observed_updated_at : null
  });
}

export async function observeAdminPasswordReset(databaseBinding, subject, identityUpdatedAt) {
  updatedAt(identityUpdatedAt);
  const result = await database(databaseBinding).prepare(
    'UPDATE admin_password_resets SET observed_updated_at=? WHERE subject=? AND required=1'
  ).bind(identityUpdatedAt, subject).run();
  if (changed(result) !== 1) {
    throw new AdminPasswordResetError(409, 'Password change state changed; sign in again', 'password_change_state_conflict');
  }
  return Object.freeze({required: true});
}

export function assertAdminPasswordResetCleared(reset) {
  if (reset?.required === true) {
    throw new AdminPasswordResetError(403, 'Password change required', 'password_change_required');
  }
}

export async function completeAdminPasswordReset(databaseBinding, subject, identityUpdatedAt) {
  const reset = await getAdminPasswordReset(databaseBinding, subject);
  if (!reset.required) return Object.freeze({complete: true});
  const observedAt = updatedAt(reset.observedUpdatedAt);
  const currentUpdatedAt = updatedAt(identityUpdatedAt);
  if (currentUpdatedAt <= observedAt) {
    throw new AdminPasswordResetError(409, 'Password change was not detected', 'password_change_not_detected');
  }
  const result = await database(databaseBinding).prepare(
    "UPDATE admin_password_resets SET required=0, completed_at=datetime('now') WHERE subject=? AND required=1 AND observed_updated_at=?"
  ).bind(subject, reset.observedUpdatedAt).run();
  if (changed(result) !== 1) {
    throw new AdminPasswordResetError(409, 'Password change state changed; sign in again', 'password_change_state_conflict');
  }
  return Object.freeze({complete: true});
}
