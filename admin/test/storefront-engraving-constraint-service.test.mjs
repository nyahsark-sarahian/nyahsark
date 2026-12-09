import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {
  upsertEngravingConstraintProfile,
  validateEngravingText
} from '../src/storefront-engraving-constraint-service.js';

const migrationNames = readdirSync(new URL('../migrations/', import.meta.url))
  .filter((name) => /^\d{4}_.+\.sql$/.test(name)).sort();
const migrationSql = Object.fromEntries(migrationNames.map((name) => [
  name, readFileSync(new URL(`../migrations/${name}`, import.meta.url), 'utf8')
]));
const OWNER = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};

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

test('Catholic engraving constraints reject oversize and invalid characters without payment', async () => {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));

  const profile = await upsertEngravingConstraintProfile(DB, {
    requestId: 'eng-prof-0001',
    profileCode: 'cross-line',
    label: 'Cross single line',
    maxChars: 24,
    allowedCharset: 'LATIN_BASIC'
  }, OWNER);
  assert.equal(profile.max_chars, 24);
  assert.equal(profile.payment_executed, false);

  const accepted = await validateEngravingText(DB, {
    requestId: 'eng-val-0001',
    profileCode: 'cross-line',
    text: 'In loving memory'
  }, OWNER);
  assert.equal(accepted.status, 'ACCEPTED');
  assert.equal(accepted.character_count, 16);

  await assert.rejects(() => validateEngravingText(DB, {
    requestId: 'eng-val-long-0001',
    profileCode: 'cross-line',
    text: 'This engraving text is definitely too long for the profile'
  }, OWNER), /exceeds the allowed character limit/);

  await assert.rejects(() => validateEngravingText(DB, {
    requestId: 'eng-val-charset-0001',
    profileCode: 'cross-line',
    text: 'Memory ♥'
  }, OWNER), /outside the allowed charset/);
});
