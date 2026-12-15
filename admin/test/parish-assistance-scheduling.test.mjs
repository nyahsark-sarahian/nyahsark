import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {publishParishAssistanceTaxonomy} from '../src/parish-assistance-taxonomy-service.js';
import {
  createParishTaxonomyIntakeDraft,
  submitParishTaxonomyIntake
} from '../src/parish-assistance-taxonomy-intake-service.js';
import {
  acceptParishTaxonomyAppointment,
  proposeParishTaxonomyAppointment
} from '../src/parish-assistance-scheduling-service.js';

const migrationNames = readdirSync(new URL('../migrations/', import.meta.url))
  .filter((name) => /^\d{4}_.+\.sql$/.test(name)).sort();
const migrationSql = Object.fromEntries(migrationNames.map((name) => [
  name, readFileSync(new URL(`../migrations/${name}`, import.meta.url), 'utf8')
]));

function d1(sqlite) {
  const statement = (sql, values = []) => ({
    bind(...next) { return statement(sql, next); },
    run() {
      const meta = sqlite.prepare(sql).run(...values);
      return {meta: {changes: Number(meta.changes), last_row_id: Number(meta.lastInsertRowid)}};
    },
    first() { return sqlite.prepare(sql).get(...values) ?? null; },
    all() { return {results: sqlite.prepare(sql).all(...values)}; }
  });
  return {
    prepare(sql) { return statement(sql); },
    async batch(statements) {
      sqlite.exec('BEGIN IMMEDIATE');
      try {
        const out = [];
        for (const item of statements) out.push(await item.run());
        sqlite.exec('COMMIT');
        return out;
      } catch (error) {
        sqlite.exec('ROLLBACK');
        throw error;
      }
    },
    async exec(sql) { sqlite.exec(sql); return {count: 0}; }
  };
}

test('taxonomy appointment propose queues in-app notice; accept is idempotent; live email stays off', async () => {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  const owner = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};
  const taxonomy = await publishParishAssistanceTaxonomy(DB, {
    requestId: 'parish-tax-sched-0001',
    versionLabel: 'sched-ten-v1'
  }, owner);
  const category = taxonomy.categories.find((c) => c.stable_code === 'GENERAL_PASTORAL');
  const draft = await createParishTaxonomyIntakeDraft(DB, {
    requestId: 'parish-intake-sched-0001',
    taxonomyCategoryId: category.category_id,
    summary: 'Need pastoral appointment'
  }, owner);
  await submitParishTaxonomyIntake(DB, {
    requestId: 'parish-intake-sched-submit-0001',
    intakeRequestId: draft.intake_request_id
  }, owner);

  const start = 1_800_000_000;
  const proposed = await proposeParishTaxonomyAppointment(DB, {
    requestId: 'parish-sched-propose-0001',
    intakeRequestId: draft.intake_request_id,
    proposedStartAt: start,
    timezone: 'America/New_York'
  }, owner);
  assert.equal(proposed.status, 'PROPOSED');
  assert.equal(proposed.live_email_sent, false);
  assert.equal(proposed.notice_queued, true);
  assert.equal(proposed.idempotent, false);

  const replay = await proposeParishTaxonomyAppointment(DB, {
    requestId: 'parish-sched-propose-0001',
    intakeRequestId: draft.intake_request_id,
    proposedStartAt: start,
    timezone: 'America/New_York'
  }, owner);
  assert.equal(replay.idempotent, true);
  assert.equal(replay.appointment_id, proposed.appointment_id);

  await assert.rejects(
    () => proposeParishTaxonomyAppointment(DB, {
      requestId: 'parish-sched-propose-conflict-0001',
      intakeRequestId: draft.intake_request_id,
      proposedStartAt: start,
      timezone: 'America/New_York'
    }, owner),
    (error) => error.status === 409
  );

  const accepted = await acceptParishTaxonomyAppointment(DB, {
    requestId: 'parish-sched-accept-0001',
    appointmentId: proposed.appointment_id
  }, owner);
  assert.equal(accepted.status, 'ACCEPTED');
  assert.equal(accepted.live_email_sent, false);

  const acceptReplay = await acceptParishTaxonomyAppointment(DB, {
    requestId: 'parish-sched-accept-0001',
    appointmentId: proposed.appointment_id
  }, owner);
  assert.equal(acceptReplay.idempotent, true);

  const notice = await DB.prepare(
    'SELECT status,live_email_sent,channel FROM parish_taxonomy_notice_outbox WHERE appointment_id=?'
  ).bind(proposed.appointment_id).first();
  assert.equal(notice.channel, 'IN_APP');
  assert.equal(notice.live_email_sent, 0);
});
