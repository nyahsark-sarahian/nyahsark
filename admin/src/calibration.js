import {HttpError} from './http.js';

export const CALIBRATION_PUBLICATION_GUARDS = Object.freeze([
  'calibration_never_publish',
  'calibration_never_set_published_head',
  'calibration_never_insert_published_head'
]);

const normalizeTriggerSql = (value) => String(value || '').replace(/\s+/g, ' ').trim().toUpperCase();

const CALIBRATION_PUBLICATION_GUARD_CONTRACTS = Object.freeze({
  calibration_never_publish: Object.freeze({
    table: 'catalog_publish_commands',
    sql: normalizeTriggerSql(`CREATE TRIGGER calibration_never_publish
      BEFORE INSERT ON catalog_publish_commands
      BEGIN
        SELECT RAISE(ABORT,'CALIBRATION_NO_PUBLISH');
      END`)
  }),
  calibration_never_set_published_head: Object.freeze({
    table: 'catalog_artwork_heads',
    sql: normalizeTriggerSql(`CREATE TRIGGER calibration_never_set_published_head
      BEFORE UPDATE OF published_revision_id ON catalog_artwork_heads
      WHEN NEW.published_revision_id IS NOT NULL
      BEGIN
        SELECT RAISE(ABORT,'CALIBRATION_NO_PUBLISH');
      END`)
  }),
  calibration_never_insert_published_head: Object.freeze({
    table: 'catalog_artwork_heads',
    sql: normalizeTriggerSql(`CREATE TRIGGER calibration_never_insert_published_head
      BEFORE INSERT ON catalog_artwork_heads
      WHEN NEW.published_revision_id IS NOT NULL
      BEGIN
        SELECT RAISE(ABORT,'CALIBRATION_NO_PUBLISH');
      END`)
  })
});

export function calibrationMode(env = {}) {
  const value = env.CALIBRATION_MODE;
  if (value == null || value === '' || value === 'no') return false;
  if (value === 'yes') return true;
  throw new Error('CALIBRATION_MODE must be yes or no');
}

export async function verifyCalibrationPublicationGuards(database) {
  if (!database?.prepare) throw new Error('Calibration database is unavailable');
  for (const name of CALIBRATION_PUBLICATION_GUARDS) {
    const row = await database.prepare(
      "SELECT tbl_name,sql FROM sqlite_master WHERE type='trigger' AND name=?"
    ).bind(name).first();
    const expected = CALIBRATION_PUBLICATION_GUARD_CONTRACTS[name];
    if (row?.tbl_name !== expected.table || normalizeTriggerSql(row?.sql) !== expected.sql) {
      throw new Error('Calibration publication guards are unavailable or invalid');
    }
  }
}

export function assertPublicationAllowed(env = {}) {
  if (calibrationMode(env)) {
    throw new HttpError(409, 'Publication is disabled in the isolated calibration environment', {
      code: 'CALIBRATION_NO_PUBLISH'
    });
  }
}

export function assertCommerceAllowed(env = {}) {
  if (calibrationMode(env)) {
    throw new HttpError(409, 'Quote and checkout are disabled in the isolated calibration environment', {
      code: 'CALIBRATION_NO_CHECKOUT'
    });
  }
}
