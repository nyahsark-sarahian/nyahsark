import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {
  addFormationReadingItem,
  checkinFormationGoal,
  createEncryptedFormationEntry,
  createFormationGoal,
  pauseOrCompleteFormationGoal,
  sealFormationEntry,
  updateFormationReadingProgress
} from '../src/spiritual-formation-journal-service.js';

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
        for (const statement of statements) out.push(await statement.run());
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

test('formation journal keeps ciphertext-only entries, private reading, and non-punitive goals', async () => {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  const owner = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};
  const stranger = {subject: 'stranger-subject-01', ownerSubject: 'owner-subject-0001'};

  await assert.rejects(() => createEncryptedFormationEntry(DB, {
    requestId: 'frm-ent-bad',
    plaintext: 'secret prayer notes',
    ciphertextBlob: 'Y2lwaGVydGV4dC1ibG9iLTAwMDE=',
    keyEnvelope: 'ZW52ZWxvcGUtMDAwMQ=='
  }, owner), /Plaintext journal content/);

  const entry = await createEncryptedFormationEntry(DB, {
    requestId: 'frm-ent-0001',
    ciphertextBlob: 'Y2lwaGVydGV4dC1ibG9iLTAwMDE=',
    keyEnvelope: 'ZW52ZWxvcGUtMDAwMQ=='
  }, owner);
  assert.equal(entry.plaintext_retained, false);
  assert.equal(entry.server_can_read_plaintext, false);
  assert.equal(entry.status, 'ACTIVE');

  const sealed = await sealFormationEntry(DB, {
    requestId: 'frm-seal-0001',
    entryId: entry.entry_id
  }, owner);
  assert.equal(sealed.sealed, true);
  assert.equal(sealed.status, 'SEALED');

  await assert.rejects(() => sealFormationEntry(DB, {
    requestId: 'frm-seal-bad',
    entryId: entry.entry_id
  }, stranger), /not found/);

  await assert.rejects(() => addFormationReadingItem(DB, {
    requestId: 'frm-rdg-bad',
    title: 'Introduction to the Devout Life',
    sourceLabel: 'St. Francis de Sales',
    publicMetadataLeaked: true
  }, owner), /public metadata/);

  const reading = await addFormationReadingItem(DB, {
    requestId: 'frm-rdg-0001',
    title: 'Introduction to the Devout Life',
    sourceLabel: 'St. Francis de Sales',
    privateNoteSummary: 'Private queue only'
  }, owner);
  assert.equal(reading.public_metadata_leaked, false);
  assert.equal(reading.status, 'QUEUED');

  const progress = await updateFormationReadingProgress(DB, {
    requestId: 'frm-prg-0001',
    readingItemId: reading.reading_item_id,
    progressPercent: 40
  }, owner);
  assert.equal(progress.progress_percent, 40);
  assert.equal(progress.reading_status, 'IN_PROGRESS');

  await assert.rejects(() => createFormationGoal(DB, {
    requestId: 'frm-gol-bad',
    title: 'Daily examen',
    goalSummary: 'Practice nightly examen',
    spiritualState: 'advanced'
  }, owner), /Spiritual state inference/);

  const goal = await createFormationGoal(DB, {
    requestId: 'frm-gol-0001',
    title: 'Daily examen',
    goalSummary: 'Practice nightly examen'
  }, owner);
  assert.equal(goal.punitive_streak, false);
  assert.equal(goal.spiritual_state_inferred, false);

  const checkin = await checkinFormationGoal(DB, {
    requestId: 'frm-chk-0001',
    goalId: goal.goal_id,
    checkinSummary: 'Completed examen on Monday'
  }, owner);
  assert.equal(checkin.status, 'RECORDED');

  const completed = await pauseOrCompleteFormationGoal(DB, {
    requestId: 'frm-sts-0001',
    goalId: goal.goal_id,
    status: 'COMPLETED'
  }, owner);
  assert.equal(completed.status, 'COMPLETED');
  assert.equal(completed.punitive_streak, false);
});
