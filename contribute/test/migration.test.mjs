import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {ROLES} from '../src/constants.js';

const root = new URL('../migrations/', import.meta.url);
const apply = readFileSync(new URL('0001_contributor_qualification.sql', root), 'utf8');
const rollback = readFileSync(new URL('0001_contributor_qualification_rollback.sql', root), 'utf8');
const upgrade = readFileSync(new URL('0002_session_authority.sql', root), 'utf8');
const upgradeRollback = readFileSync(new URL('0002_session_authority_rollback.sql', root), 'utf8');

function open() {
  const db = new DatabaseSync(':memory:');
  db.exec('PRAGMA foreign_keys = ON');
  return db;
}

test('fresh install and rollback leave no contributor tables', () => {
  const db = open();
  db.exec(apply);
  const tables = db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'").all().map((row) => row.name);
  assert.ok(tables.includes('applications'));
  assert.ok(tables.includes('admin_profiles'));
  assert.equal(db.prepare("SELECT enabled FROM feature_gates WHERE gate_key = 'deployment'").get().enabled, 0);
  db.exec(rollback);
  const left = db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'").all();
  assert.equal(left.length, 0);
  db.exec(apply);
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM skills').get().n, 14);
});

test('schema has no prohibited plaintext columns and productive assignment cannot be active', () => {
  assert.doesNotMatch(apply, /\b(ssn|ein|selfie|embedding|totp_seed|password_hash|payout_token)\b/i);
  const db = open();
  db.exec(apply);
  assert.throws(() => db.prepare("INSERT INTO assignments(id, task_id, team_id, applicant_id, status, created_at) VALUES ('a', 'task_pending', 'missing', NULL, 'active', '2026-11-26T00:00:00.000Z')").run(), /CHECK|constraint|active/i);
  assert.throws(() => db.prepare("UPDATE feature_gates SET enabled = 1 WHERE gate_key = 'deployment'").run(), /CHECK|constraint/i);
});

test('illegal application transition and last superadmin are enforced by the database', () => {
  const db = open();
  db.exec(apply);
  const now = '2026-11-26T00:00:00.000Z';
  db.prepare('INSERT INTO applicants(id, provider_subject, status, created_at) VALUES (?, ?, ?, ?)').run('apl_test', 'sub_test', 'synthetic_local', now);
  db.prepare(`INSERT INTO applications(id, organization_id, applicant_id, version, state, project_interest, created_at, updated_at)
    VALUES ('app_test', 'org_pending', 'apl_test', 1, 'draft', 'sarahian_rosary', ?, ?)`).run(now, now);
  assert.throws(() => db.prepare(`INSERT INTO application_state_events(
      id, application_id, prior_state, next_state, expected_version, actor_type, actor_id, reason_code, note, created_at, correlation_id, rules_version, idempotency_key
    ) VALUES ('evt_bad', 'app_test', 'draft', 'approved', 1, 'system', 'system', 'nope', '', ?, 'cor', 'rules', 'idem')`).run(now), /productive_work_gate|illegal_transition|ABORT/i);
  db.prepare(`INSERT INTO admin_profiles(id, provider_subject, display_alias, login_type, must_change_password, status, created_at, updated_at)
    VALUES ('adm_test', 'sub_admin', 'only.admin', 'email', 1, 'bootstrap_local', ?, ?)`).run(now, now);
  db.prepare("INSERT INTO admin_role_bindings(id, profile_id, role, project_scope, created_at) VALUES ('rol_test', 'adm_test', 'superadmin', '', ?)").run(now);
  assert.throws(() => db.prepare("DELETE FROM admin_role_bindings WHERE id = 'rol_test'").run(), /last_superadmin|ABORT/i);
  db.prepare(`INSERT INTO audit_events(
    seq, id, created_at, actor_type, actor_id, action, resource_type, resource_id, outcome, reason_code,
    assurance, correlation_id, environment, prev_hash, event_hash
  ) VALUES (1, 'aud_test', ?, 'system', 'system', 'probe', 'application', 'app_test', 'ok', 'probe', 'none', 'cor', 'local', '', 'abc')`).run(now);
  assert.throws(() => db.prepare("UPDATE audit_events SET outcome = 'tamper' WHERE seq = 1").run(), /append_only|ABORT/i);
  assert.throws(() => db.prepare("DELETE FROM audit_events WHERE seq = 1").run(), /append_only|ABORT/i);
});

test('session authority migration constrains roles and rolls back to the prior shape', () => {
  for (const role of ROLES) assert.match(upgrade, new RegExp(`'${role}'`));
  const db = open();
  db.exec(apply);
  const now = '2026-11-26T00:00:00.000Z';
  db.prepare(`INSERT INTO admin_profiles(id, provider_subject, display_alias, login_type, must_change_password, status, created_at, updated_at)
    VALUES ('adm_test', 'sub_admin', 'only.admin', 'email', 1, 'bootstrap_local', ?, ?)`).run(now, now);
  db.prepare("INSERT INTO admin_role_bindings(id, profile_id, role, project_scope, created_at) VALUES ('rol_test', 'adm_test', 'superadmin', '', ?)").run(now);
  db.prepare(`INSERT INTO local_auth_sessions(
    id, token_hash, actor_type, subject, profile_id, role, assurance, auth_time, revoked, synthetic, created_at
  ) VALUES ('ses_old', 'hash', 'admin', 'sub_admin', 'adm_test', 'superadmin', 'aal2_totp', ?, 0, 1, ?)`).run(now, now);
  db.exec(upgrade);
  const columns = db.prepare('PRAGMA table_info(local_auth_sessions)').all().map((row) => row.name);
  assert.ok(columns.includes('purpose'));
  assert.ok(columns.includes('expires_at'));
  assert.ok(columns.includes('idle_expires_at'));
  const upgraded = db.prepare('SELECT purpose, expires_at, auth_time FROM local_auth_sessions WHERE id = ?').get('ses_old');
  assert.equal(upgraded.purpose, 'admin_access');
  assert.equal(upgraded.expires_at, upgraded.auth_time);
  assert.throws(() => db.prepare(`INSERT INTO local_auth_sessions(
    id, token_hash, actor_type, subject, profile_id, role, assurance, auth_time, purpose,
    expires_at, idle_expires_at, last_seen_at, single_use, revoked, synthetic, created_at
  ) VALUES ('ses_bad', 'hash2', 'admin', 'sub_admin', 'adm_test', 'root', 'aal2_totp', ?, 'admin_access', ?, ?, ?, 0, 0, 1, ?)`).run(now, now, now, now, now), /CHECK|constraint/i);
  assert.throws(() => db.prepare(`INSERT INTO local_auth_sessions(
    id, token_hash, actor_type, subject, profile_id, role, assurance, auth_time, purpose,
    expires_at, idle_expires_at, last_seen_at, single_use, revoked, synthetic, created_at
  ) VALUES ('ses_mismatch', 'hash3', 'admin', 'other_subject', 'adm_test', 'superadmin', 'aal2_totp', ?, 'admin_access', ?, ?, ?, 0, 0, 1, ?)`).run(now, now, now, now, now), /subject_profile_mismatch|ABORT/i);
  assert.throws(() => db.prepare("INSERT INTO admin_role_bindings(id, profile_id, role, project_scope, created_at) VALUES ('rol_bad', 'adm_test', 'root', '', ?)").run(now), /unknown_role|constraint|ABORT/i);
  db.exec(upgradeRollback);
  const profileColumns = db.prepare('PRAGMA table_info(admin_profiles)').all().map((row) => row.name);
  assert.equal(profileColumns.includes('bootstrap_closed'), false);
  db.exec(rollback);
  assert.equal(db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'").all().length, 0);
  db.exec(apply);
  db.exec(upgrade);
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM skills').get().n, 14);
  assert.equal(db.prepare("SELECT enabled FROM feature_gates WHERE gate_key = 'productive_work_assignment'").get().enabled, 0);
});
