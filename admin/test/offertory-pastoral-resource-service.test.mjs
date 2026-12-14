import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {createOffertoryParish} from '../src/offertory-parish-service.js';
import {
  createPastoralResource,
  getPublicPastoralResource,
  listPastoralRequests,
  listPublicPastoralResources,
  publishPastoralResource,
  queueUnchargedMemorialGift,
  submitPastoralRequest
} from '../src/offertory-pastoral-resource-service.js';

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

async function setup() {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  const owner = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};
  const parish = await createOffertoryParish(DB, {
    requestId: 'offertory-parish-pastoral-0001', publicSlug: 'holy-family-nyc', displayName: 'Holy Family Parish',
    city: 'New York', region: 'NY', countryCode: 'US', directoryStatus: 'GIVING_ELIGIBLE',
    sourceLabel: 'Diocesan directory fixture', sourceAsOf: 1_900_000_000
  }, owner);
  return {DB, owner, parish};
}

test('pastoral resources publish funeral estate cemetery and bequest material without legal or product claims', async () => {
  const {DB, owner} = await setup();
  const draft = await createPastoralResource(DB, {
    requestId: 'offertory-resource-0001',
    category: 'FUNERAL_MEMORIAL',
    publicSlug: 'funeral-planning-overview',
    title: 'Funeral and memorial planning overview',
    summary: 'Catholic funeral planning topics for families.',
    body: 'Speak with your parish about funeral Mass options. This is not legal advice.'
  }, owner);
  assert.equal(draft.status, 'DRAFT');
  assert.equal(draft.legal_advice, false);
  assert.equal(draft.product_sale, false);
  const published = await publishPastoralResource(DB, {
    requestId: 'offertory-resource-publish-0001',
    resourceId: draft.resource_id,
    expectedVersion: 1
  }, owner);
  assert.equal(published.status, 'PUBLISHED');
  const listed = await listPublicPastoralResources(DB, {category: 'FUNERAL_MEMORIAL'});
  assert.equal(listed.items.length, 1);
  assert.match(listed.notice, /not legal advice/i);
  const opened = await getPublicPastoralResource(DB, 'funeral-planning-overview');
  assert.equal(opened.resource_id, draft.resource_id);
  await assert.rejects(() => createPastoralResource(DB, {
    requestId: 'offertory-resource-0002',
    category: 'NOT_A_CATEGORY',
    publicSlug: 'bad',
    title: 'Bad',
    summary: 'Bad',
    body: 'Bad'
  }, owner), (error) => error.status === 400);
});

test('pastoral and sacramental requests stay human-routed without dispatch or email channels', async () => {
  const {DB, parish} = await setup();
  await assert.rejects(() => submitPastoralRequest(DB, {
    requestId: 'offertory-pastoral-req-0001',
    requestKind: 'PASTORAL',
    summary: 'Need a conversation with a priest',
    preferredContact: 'EMAIL',
    anonymousToken: 'NA-REQ-aaaaaaaaaaaaaaaaaaaaaaaa'
  }), (error) => error.status === 400);
  const submitted = await submitPastoralRequest(DB, {
    requestId: 'offertory-pastoral-req-0002',
    requestKind: 'SACRAMENTAL',
    parishId: parish.parish_id || parish.id,
    summary: 'Request Confession appointment guidance',
    anonymousToken: 'NA-REQ-bbbbbbbbbbbbbbbbbbbbbbbb'
  });
  assert.equal(submitted.request_kind, 'SACRAMENTAL');
  assert.equal(submitted.dispatch_promised, false);
  assert.equal(submitted.emergency_dispatch, false);
  assert.equal(submitted.preferred_contact, 'IN_APP');
  const listed = await listPastoralRequests(DB, {
    anonymousToken: 'NA-REQ-bbbbbbbbbbbbbbbbbbbbbbbb'
  });
  assert.equal(listed.items.length, 1);
  const replay = await submitPastoralRequest(DB, {
    requestId: 'offertory-pastoral-req-0002',
    requestKind: 'SACRAMENTAL',
    parishId: parish.parish_id || parish.id,
    summary: 'Request Confession appointment guidance',
    anonymousToken: 'NA-REQ-bbbbbbbbbbbbbbbbbbbbbbbb'
  });
  assert.equal(replay.idempotent, true);
});

test('memorial gift intents stay uncharged and never claim a tax receipt', async () => {
  const {DB, owner, parish} = await setup();
  const draft = await createPastoralResource(DB, {
    requestId: 'offertory-resource-mem-0001',
    category: 'FUNERAL_MEMORIAL',
    publicSlug: 'memorial-gifts',
    title: 'Memorial gifts',
    summary: 'Uncharged memorial gift intents.',
    body: 'Memorial gifts remain uncharged until a payment provider is bound.'
  }, owner);
  await publishPastoralResource(DB, {
    requestId: 'offertory-resource-mem-publish-0001',
    resourceId: draft.resource_id,
    expectedVersion: 1
  }, owner);
  const gift = await queueUnchargedMemorialGift(DB, {
    requestId: 'offertory-memorial-0001',
    parishId: parish.parish_id || parish.id,
    resourceId: draft.resource_id,
    memorialName: 'In memory of Jane Doe',
    amountCents: 2500,
    donorReference: 'NA-DON-cccccccccccccccccccccccc'
  });
  assert.equal(gift.status, 'UNCHARGED_QUEUED');
  assert.equal(gift.payment_executed, false);
  assert.equal(gift.tax_receipt, false);
  assert.match(gift.notice, /not a tax receipt/i);
});
