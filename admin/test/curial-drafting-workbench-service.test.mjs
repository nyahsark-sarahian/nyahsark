import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {
  addCurialDraftRevision,
  createCurialCheckFinding,
  createCurialDraft,
  openCurialMatter,
  publishCurialPrecedent,
  resolveCurialCheckFinding,
  searchCurialPrecedents
} from '../src/curial-drafting-workbench-service.js';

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

test('curial drafting keeps drafts unissued, precedents nonbinding, and findings human-resolved', async () => {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  const owner = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};

  const matter = await openCurialMatter(DB, {
    requestId: 'cdw-mat-0001',
    publicSlug: 'demo-rescript',
    title: 'Demo rescript matter',
    jurisdictionLabel: 'Demo diocese'
  }, owner);

  await assert.rejects(() => createCurialDraft(DB, {
    requestId: 'cdw-dft-bad',
    matterId: matter.matter_id,
    title: 'Issued draft',
    bodySummary: 'Pretend this is issued',
    representedAsIssued: true
  }, owner), /represented as issued/);

  const draft = await createCurialDraft(DB, {
    requestId: 'cdw-dft-0001',
    matterId: matter.matter_id,
    title: 'Working draft',
    bodySummary: 'Initial structured draft text.',
    authorSubject: 'drafter-subject-0001'
  }, owner);
  assert.equal(draft.represented_as_issued, false);
  assert.equal(draft.revision_number, 1);

  const revision = await addCurialDraftRevision(DB, {
    requestId: 'cdw-rev-0001',
    draftId: draft.draft_id,
    bodySummary: 'Second immutable revision.',
    authorSubject: 'drafter-subject-0001'
  }, owner);
  assert.equal(revision.revision_number, 2);

  await assert.rejects(() => publishCurialPrecedent(DB, {
    requestId: 'cdw-pre-bad',
    publicSlug: 'binding-case',
    title: 'Binding case',
    issuerLabel: 'Issuer',
    jurisdictionLabel: 'Demo',
    effectiveStatus: 'EFFECTIVE',
    snippetSummary: 'Snippet',
    bindingDetermination: true
  }, owner), /binding determination/);

  const precedent = await publishCurialPrecedent(DB, {
    requestId: 'cdw-pre-0001',
    publicSlug: 'demo-precedent',
    title: 'Demo precedent',
    issuerLabel: 'Holy See demo',
    jurisdictionLabel: 'Universal',
    effectiveStatus: 'EFFECTIVE',
    snippetSummary: 'Exact snippet with source locator.'
  }, owner);
  assert.equal(precedent.binding_determination, false);
  const found = await searchCurialPrecedents(DB, {q: 'Demo'});
  assert.equal(found.items.length, 1);

  const finding = await createCurialCheckFinding(DB, {
    requestId: 'cdw-fnd-0001',
    draftId: draft.draft_id,
    findingType: 'CITATION',
    findingSummary: 'Citation may be outdated.',
    evidenceSummary: 'Compared against published corpus version.'
  }, owner);
  const resolved = await resolveCurialCheckFinding(DB, {
    requestId: 'cdw-res-0001',
    findingId: finding.finding_id,
    status: 'DISMISSED'
  }, owner);
  assert.equal(resolved.status, 'DISMISSED');
});
