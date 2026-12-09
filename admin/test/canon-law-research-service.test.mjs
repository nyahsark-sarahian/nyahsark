import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {
  addCanonProvision,
  createCanonIssueFlag,
  disposeCanonIssueFlag,
  listCanonJurisprudence,
  openCanonResearchMatter,
  publishCanonJurisprudence,
  publishCanonSource,
  searchCanonLaw
} from '../src/canon-law-research-service.js';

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

test('canon law search stays verified, private jurisprudence stays compartmented, and flags are never findings', async () => {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  const owner = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};

  const source = await publishCanonSource(DB, {
    requestId: 'can-src-0001',
    publicSlug: 'cic-demo',
    title: 'Code of Canon Law demo',
    jurisdictionLabel: 'Latin Church',
    versionLabel: '1983-demo'
  }, owner);
  await addCanonProvision(DB, {
    requestId: 'can-prv-0001',
    sourceId: source.source_id,
    citationLabel: 'c. 515',
    topicLabel: 'parish',
    snippetSummary: 'A parish is a certain community of the Christian faithful...'
  }, owner);

  const search = await searchCanonLaw(DB, {
    requestId: 'can-run-0001',
    q: 'parish',
    jurisdictionLabel: 'Latin Church'
  }, owner);
  assert.equal(search.result_count, 1);
  assert.equal(search.items[0].citation_label, 'c. 515');

  await publishCanonJurisprudence(DB, {
    requestId: 'can-jur-0001',
    publicSlug: 'licensed-decision',
    tribunalLabel: 'Demo Rota',
    decisionDateLabel: '2020-01-15',
    proceduralPosture: 'definitive sentence summary',
    stableLocator: 'rota-demo-2020-001',
    treatmentSummary: 'Licensed summary only.',
    accessClass: 'LICENSED'
  }, owner);
  await publishCanonJurisprudence(DB, {
    requestId: 'can-jur-0002',
    publicSlug: 'private-decision',
    tribunalLabel: 'Local tribunal',
    decisionDateLabel: '2021-03-01',
    proceduralPosture: 'interlocutory',
    stableLocator: 'private-demo-001',
    treatmentSummary: 'Compartmented private decision.',
    accessClass: 'PRIVATE'
  }, owner);

  const publicList = await listCanonJurisprudence(DB, {});
  assert.equal(publicList.items.length, 1);
  assert.equal(publicList.items[0].access_class, 'LICENSED');
  const privateList = await listCanonJurisprudence(DB, {includePrivate: true});
  assert.equal(privateList.items.length, 2);

  const matter = await openCanonResearchMatter(DB, {
    requestId: 'can-mat-0001',
    publicSlug: 'demo-matter',
    title: 'Demo compliance review',
    documentVersionLabel: 'v1'
  }, owner);

  await assert.rejects(() => createCanonIssueFlag(DB, {
    requestId: 'can-flg-bad',
    matterId: matter.matter_id,
    issueSummary: 'Potential issue',
    evidenceSummary: 'Cited provision',
    isFinding: true
  }, owner), /never findings/);

  const flag = await createCanonIssueFlag(DB, {
    requestId: 'can-flg-0001',
    matterId: matter.matter_id,
    issueSummary: 'Potential parish-statute mismatch',
    evidenceSummary: 'Compared against c. 515 snippet'
  }, owner);
  assert.equal(flag.is_finding, false);

  const disposed = await disposeCanonIssueFlag(DB, {
    requestId: 'can-dsp-0001',
    flagId: flag.flag_id,
    status: 'DISMISSED'
  }, owner);
  assert.equal(disposed.status, 'DISMISSED');
  assert.equal(disposed.is_finding, false);
});
