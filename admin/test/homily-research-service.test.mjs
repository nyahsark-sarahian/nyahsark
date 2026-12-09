import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {
  addHomilyPatristicPassage,
  addHomilyScripturePassage,
  createHomilyResearchPacket,
  publishHomilyPatristicWork,
  publishHomilyScriptureEdition,
  reviewHomilyContextEntry,
  searchHomilyPatristics,
  searchHomilyScripture
} from '../src/homily-research-service.js';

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

test('homily research keeps scripture non-invented, patristics qualified, and context/packets non-doctrinal', async () => {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  const owner = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};

  const edition = await publishHomilyScriptureEdition(DB, {
    requestId: 'hom-edt-0001',
    publicSlug: 'nabre-demo',
    title: 'NABRE demo',
    languageTag: 'en'
  }, owner);

  await assert.rejects(() => addHomilyScripturePassage(DB, {
    requestId: 'hom-scp-bad',
    editionId: edition.edition_id,
    citationLabel: 'Jn 1:1',
    verseText: 'Invented text',
    sourceLink: 'https://example.test/jn1',
    inventedOrConflated: true
  }, owner), /invent or silently conflate/);

  const scripture = await addHomilyScripturePassage(DB, {
    requestId: 'hom-scp-0001',
    editionId: edition.edition_id,
    citationLabel: 'Jn 1:1',
    lectionaryLabel: 'Christmas Day',
    verseText: 'In the beginning was the Word...',
    sourceLink: 'https://example.test/jn1'
  }, owner);
  const foundScripture = await searchHomilyScripture(DB, {q: 'Jn 1'});
  assert.equal(foundScripture.items.length, 1);

  const work = await publishHomilyPatristicWork(DB, {
    requestId: 'hom-pat-0001',
    publicSlug: 'augustine-tractates',
    authorLabel: 'Augustine',
    title: 'Tractates on John',
    editionLabel: 'Demo edition',
    translatorLabel: 'Demo translator',
    rightsClass: 'PUBLIC_DOMAIN'
  }, owner);
  const patristic = await addHomilyPatristicPassage(DB, {
    requestId: 'hom-pps-0001',
    workId: work.work_id,
    locatorLabel: 'Tractate 1.1',
    themeLabel: 'Incarnation',
    passageSummary: 'Reflection on the Word made flesh.',
    qualificationNote: 'Historical commentary, not magisterial text.'
  }, owner);
  const foundPatristic = await searchHomilyPatristics(DB, {q: 'Incarnation'});
  assert.equal(foundPatristic.items.length, 1);

  await assert.rejects(() => reviewHomilyContextEntry(DB, {
    requestId: 'hom-ctx-bad',
    publicSlug: 'demo-context',
    title: 'Historical setting',
    contextSummary: 'First-century Judea',
    sourceCitation: 'Demo handbook',
    limitationsSummary: 'Summary only',
    presentedAsDoctrine: true,
    humanReviewed: true
  }, owner), /presented as doctrine/);

  const context = await reviewHomilyContextEntry(DB, {
    requestId: 'hom-ctx-0001',
    publicSlug: 'demo-context',
    title: 'Historical setting',
    contextSummary: 'First-century Judea',
    sourceCitation: 'Demo handbook p. 12',
    limitationsSummary: 'Interpretive assistance only',
    humanReviewed: true
  }, owner);
  assert.equal(context.presented_as_doctrine, false);

  const packet = await createHomilyResearchPacket(DB, {
    requestId: 'hom-pkt-0001',
    publicSlug: 'christmas-packet',
    title: 'Christmas Day packet',
    scripturePassageId: scripture.passage_id,
    patristicPassageId: patristic.passage_id,
    contextEntryId: context.context_entry_id
  }, owner);
  assert.equal(packet.presented_as_doctrine, false);
  assert.equal(packet.status, 'REVIEWED');
});
