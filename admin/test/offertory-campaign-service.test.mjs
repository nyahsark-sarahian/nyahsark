import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {createOffertoryParish} from '../src/offertory-parish-service.js';
import {createOffertoryDonationIntent, createOffertoryFund} from '../src/offertory-donation-intent-service.js';
import {
  changeOffertoryCampaign,
  createOffertoryCampaign,
  listOffertoryCampaigns,
  listPublicOffertoryCampaigns
} from '../src/offertory-campaign-service.js';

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

test('offertory campaigns report honest pledged-versus-received progress', async () => {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  const owner = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};
  const donor = {subject: 'donor-subject-camp-0001', ownerSubject: owner.ownerSubject};
  const parish = await createOffertoryParish(DB, {
    requestId: 'offertory-parish-camp-0001',
    publicSlug: 'st-anne-campaign',
    displayName: 'St. Anne Catholic Church',
    city: 'Albany',
    region: 'NY',
    countryCode: 'US',
    directoryStatus: 'GIVING_ELIGIBLE',
    sourceLabel: 'Diocesan giving fixture',
    sourceAsOf: 1_900_000_000
  }, owner);
  const pendingParish = await createOffertoryParish(DB, {
    requestId: 'offertory-parish-camp-0002',
    publicSlug: 'st-joseph-pending',
    displayName: 'St. Joseph Catholic Church',
    city: 'Utica',
    region: 'NY',
    countryCode: 'US',
    directoryStatus: 'DIRECTORY_VERIFIED',
    sourceLabel: 'Diocesan directory fixture',
    sourceAsOf: 1_900_000_000
  }, owner);
  const fund = await createOffertoryFund(DB, {
    requestId: 'offertory-fund-camp-0001', parishId: parish.parish_id, publicCode: 'roof', displayName: 'Roof Repair'
  }, owner);
  const fund2 = await createOffertoryFund(DB, {
    requestId: 'offertory-fund-camp-0002', parishId: parish.parish_id, publicCode: 'hall', displayName: 'Parish Hall'
  }, owner);

  const base = {requestId: 'offertory-camp-create-0001', fundId: fund.fund_id, publicCode: 'Roof-Fund', title: 'New Roof', goalCents: 500000};
  await assert.rejects(() => createOffertoryCampaign(DB, base, donor), (error) => error.status === 403);
  await assert.rejects(() => createOffertoryCampaign(DB, {...base, goalCents: 9999}, owner), (error) => error.status === 400);
  await assert.rejects(() => createOffertoryCampaign(DB, {...base, goalCents: 1000.5}, owner), (error) => error.status === 400);
  await assert.rejects(() => createOffertoryCampaign(DB, {...base, publicCode: 'Bad Code!'}, owner), (error) => error.status === 400);
  await assert.rejects(() => createOffertoryCampaign(DB, {...base, title: ' '}, owner), (error) => error.status === 400);
  await assert.rejects(() => createOffertoryCampaign(DB, {...base, fundId: 'offertory-fund-missing-0001'}, owner), (error) => error.status === 404);

  const campaign = await createOffertoryCampaign(DB, base, owner);
  assert.equal(campaign.status, 'DRAFT');
  assert.equal(campaign.version, 1);
  assert.equal(campaign.public_code, 'roof-fund');
  assert.equal(campaign.pledged_cents, 0);
  assert.equal(campaign.received_cents, 0);
  assert.equal(campaign.received_basis, 'NO_PAYMENTS_PROCESSED');
  assert.equal(campaign.payments_processed, false);
  const replay = await createOffertoryCampaign(DB, base, owner);
  assert.equal(replay.idempotent, true);
  assert.equal(replay.campaign_id, campaign.campaign_id);
  await assert.rejects(() => createOffertoryCampaign(DB, {...base, goalCents: 600000}, owner), (error) => error.status === 409);
  // One campaign per fund; one code per parish.
  await assert.rejects(() => createOffertoryCampaign(DB, {...base, requestId: 'offertory-camp-create-0002', publicCode: 'other'}, owner), (error) => error.status === 409);
  await assert.rejects(() => createOffertoryCampaign(DB, {...base, requestId: 'offertory-camp-create-0003', fundId: fund2.fund_id}, owner), (error) => error.status === 409);

  // Drafts are not public.
  assert.equal((await listPublicOffertoryCampaigns(DB, 'st-anne-campaign')).items.length, 0);

  await assert.rejects(() => changeOffertoryCampaign(DB, {
    requestId: 'offertory-camp-change-0000', campaignId: campaign.campaign_id, expectedVersion: 1, action: 'ACTIVATE'
  }, donor), (error) => error.status === 403);
  const active = await changeOffertoryCampaign(DB, {
    requestId: 'offertory-camp-change-0001', campaignId: campaign.campaign_id, expectedVersion: 1, action: 'ACTIVATE'
  }, owner);
  assert.equal(active.status, 'ACTIVE');
  assert.equal(active.version, 2);
  const activeReplay = await changeOffertoryCampaign(DB, {
    requestId: 'offertory-camp-change-0001', campaignId: campaign.campaign_id, expectedVersion: 1, action: 'ACTIVATE'
  }, owner);
  assert.equal(activeReplay.idempotent, true);
  await assert.rejects(() => changeOffertoryCampaign(DB, {
    requestId: 'offertory-camp-change-0002', campaignId: campaign.campaign_id, expectedVersion: 1, action: 'CHANGE_GOAL', goalCents: 700000
  }, owner), (error) => error.status === 409 && error.details.code === 'CAMPAIGN_VERSION_CONFLICT' && error.details.current_version === 2);
  await assert.rejects(() => changeOffertoryCampaign(DB, {
    requestId: 'offertory-camp-change-0003', campaignId: campaign.campaign_id, expectedVersion: 2, action: 'ACTIVATE'
  }, owner), (error) => error.status === 409);

  // Pledges from uncharged intents count; nothing is ever "received".
  for (const [index, cents] of [[1, 25000], [2, 75000]]) {
    await createOffertoryDonationIntent(DB, {
      requestId: `offertory-camp-intent-000${index}`, fundId: fund.fund_id, donorSubject: `donor-subject-camp-000${index}`, amountCents: cents
    }, owner);
  }
  await createOffertoryDonationIntent(DB, {
    requestId: 'offertory-camp-intent-0009', fundId: fund2.fund_id, donorSubject: 'donor-subject-camp-0009', amountCents: 99999
  }, owner);
  const progress = await listPublicOffertoryCampaigns(DB, 'st-anne-campaign');
  assert.equal(progress.items.length, 1);
  assert.equal(progress.items[0].goal_cents, 500000);
  assert.equal(progress.items[0].pledged_cents, 100000);
  assert.equal(progress.items[0].intent_count, 2);
  assert.equal(progress.items[0].percent_pledged, 20);
  assert.equal(progress.items[0].received_cents, 0);
  assert.equal(progress.items[0].received_basis, 'NO_PAYMENTS_PROCESSED');
  assert.equal(progress.payments_processed, false);
  assert.equal(JSON.stringify(progress).includes('donor-subject'), false);
  assert.equal(JSON.stringify(progress).includes('fund_id'), false);

  const regoal = await changeOffertoryCampaign(DB, {
    requestId: 'offertory-camp-change-0004', campaignId: campaign.campaign_id, expectedVersion: 2, action: 'CHANGE_GOAL', goalCents: 200000
  }, owner);
  assert.equal(regoal.percent_pledged, 50);
  assert.equal(regoal.version, 3);
  await assert.rejects(() => changeOffertoryCampaign(DB, {
    requestId: 'offertory-camp-change-0005', campaignId: campaign.campaign_id, expectedVersion: 3, action: 'CHANGE_GOAL', goalCents: 50
  }, owner), (error) => error.status === 400);

  const closed = await changeOffertoryCampaign(DB, {
    requestId: 'offertory-camp-change-0006', campaignId: campaign.campaign_id, expectedVersion: 3, action: 'CLOSE'
  }, owner);
  assert.equal(closed.status, 'CLOSED');
  assert.equal((await listPublicOffertoryCampaigns(DB, 'st-anne-campaign')).items.length, 0);
  await assert.rejects(() => changeOffertoryCampaign(DB, {
    requestId: 'offertory-camp-change-0007', campaignId: campaign.campaign_id, expectedVersion: 4, action: 'ACTIVATE'
  }, owner), (error) => error.status === 409);
  await assert.rejects(() => changeOffertoryCampaign(DB, {
    requestId: 'offertory-camp-change-0008', campaignId: 'offertory-campaign-missing-01', expectedVersion: 1, action: 'CLOSE'
  }, owner), (error) => error.status === 404);

  // Unknown, malformed, and non-public parishes are not found.
  await assert.rejects(() => listPublicOffertoryCampaigns(DB, 'no-such-parish'), (error) => error.status === 404);
  await assert.rejects(() => listPublicOffertoryCampaigns(DB, 'Bad Slug'), (error) => error.status === 404);
  assert.equal((await listPublicOffertoryCampaigns(DB, 'st-joseph-pending')).items.length, 0);
  assert.equal(pendingParish.giving_eligible, false);

  // The owner list shows every status, in version-stable form.
  const all = await listOffertoryCampaigns(DB, parish.parish_id);
  assert.equal(all.items.length, 1);
  assert.equal(all.items[0].status, 'CLOSED');
  await assert.rejects(() => listOffertoryCampaigns(DB, ''), (error) => error.status === 400);

  const events = sqlite.prepare('SELECT version,action FROM offertory_campaign_events WHERE campaign_id=? ORDER BY version').all(campaign.campaign_id);
  assert.deepEqual(events.map((event) => event.action), ['CREATE', 'ACTIVATE', 'CHANGE_GOAL', 'CLOSE']);
  assert.throws(() => sqlite.prepare("UPDATE offertory_campaign_events SET action='CLOSE'").run(), /OFFERTORY_CAMPAIGN_EVENT_IMMUTABLE/);
  assert.throws(() => sqlite.prepare('DELETE FROM offertory_campaign_events').run(), /OFFERTORY_CAMPAIGN_EVENT_IMMUTABLE/);
  assert.throws(() => sqlite.prepare('DELETE FROM offertory_campaigns').run(), /OFFERTORY_CAMPAIGN_RETAINED/);
  assert.throws(() => sqlite.prepare("UPDATE offertory_campaigns SET status='ACTIVE',version=version+1").run(), /OFFERTORY_CAMPAIGN_CLOSED/);
});

test('offertory campaign database refuses payment flags and illegal moves', async () => {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  const hash = 'a'.repeat(64);
  sqlite.prepare(
    `INSERT INTO offertory_parishes(id,public_slug,display_name,city,region,country_code,directory_status,source_label,source_as_of,giving_eligible,content_hash)
     VALUES('parish-fixture-01','fixture-parish','Fixture','City','NY','US','GIVING_ELIGIBLE','fixture',1,1,?)`
  ).run(hash);
  sqlite.prepare(`INSERT INTO offertory_funds(id,parish_id,public_code,display_name,status,content_hash) VALUES('fund-fixture-0001','parish-fixture-01','general','General','ACTIVE',?)`).run(hash);
  assert.throws(() => sqlite.prepare(
    `INSERT INTO offertory_campaigns(id,parish_id,fund_id,public_code,title,goal_cents,status,payments_processed,content_hash)
     VALUES('campaign-fixture-1','parish-fixture-01','fund-fixture-0001','roof','Roof',20000,'ACTIVE',1,?)`
  ).run(hash), /CHECK|constraint/i);
  sqlite.prepare(
    `INSERT INTO offertory_campaigns(id,parish_id,fund_id,public_code,title,goal_cents,status,content_hash)
     VALUES('campaign-fixture-1','parish-fixture-01','fund-fixture-0001','roof','Roof',20000,'ACTIVE',?)`
  ).run(hash);
  assert.throws(() => sqlite.prepare("UPDATE offertory_campaigns SET status='DRAFT',version=version+1").run(), /OFFERTORY_CAMPAIGN_STATUS_TRANSITION/);
  assert.throws(() => sqlite.prepare("UPDATE offertory_campaigns SET fund_id='x',version=version+1").run(), /OFFERTORY_CAMPAIGN_IMMUTABLE_FIELD/);
  assert.throws(() => sqlite.prepare('UPDATE offertory_campaigns SET goal_cents=goal_cents+1').run(), /OFFERTORY_CAMPAIGN_VERSION/);
});
