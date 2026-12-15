import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {
  createMyWorksMercyOpportunity,
  createMyWorksVolunteerSignup
} from '../src/myworks-mercy-opportunity-service.js';
import {
  getMyWorksOpportunityPublic,
  listMyWorksOpportunityPublic,
  publishMyWorksOpportunityPublic,
  withdrawMyWorksOpportunityPublic
} from '../src/myworks-opportunity-public-service.js';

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

async function readyDatabase() {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  return {sqlite, DB};
}

const owner = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};

async function createOpportunity(DB, {requestId, publicSlug, title}) {
  return createMyWorksMercyOpportunity(DB, {
    requestId,
    publicSlug,
    title,
    workCategory: 'CORPORAL',
    summary: `${title} with parish partners.`,
    capacity: 12
  }, owner);
}

test('public opportunity list publishes OPEN rows without volunteer or accommodation leak', async () => {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  const owner = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};

  const empty = await listMyWorksOpportunityPublic(DB);
  assert.equal(empty.items.length, 0);
  assert.equal(empty.volunteer_subjects_exposed, false);

  const corporal = await createMyWorksMercyOpportunity(DB, {
    requestId: 'mw-opp-public-create-0001',
    publicSlug: 'feed-the-hungry-sandbox',
    title: 'Feed the hungry sandbox',
    workCategory: 'CORPORAL',
    summary: 'Prepare meals with parish partners.',
    capacity: 12
  }, owner);
  const spiritual = await createMyWorksMercyOpportunity(DB, {
    requestId: 'mw-opp-public-create-0002',
    publicSlug: 'comfort-the-sorrowful-sandbox',
    title: 'Comfort the sorrowful sandbox',
    workCategory: 'SPIRITUAL',
    summary: 'Companion visits by appointment.',
    capacity: 6
  }, owner);

  await assert.rejects(() => publishMyWorksOpportunityPublic(DB, {
    requestId: 'mw-opp-public-ai-0001',
    opportunityId: corporal.opportunity_id,
    aiEligibilityDetermination: true
  }, owner), (error) => error.status === 400);

  const published = await publishMyWorksOpportunityPublic(DB, {
    requestId: 'mw-opp-public-publish-0001',
    opportunityId: corporal.opportunity_id
  }, owner);
  assert.equal(published.status, 'PUBLISHED');
  assert.equal(published.volunteer_subjects_exposed, false);
  assert.equal(published.accommodation_notes_exposed, false);
  assert.equal(published.live_payment_executed, false);

  await publishMyWorksOpportunityPublic(DB, {
    requestId: 'mw-opp-public-publish-0002',
    opportunityId: spiritual.opportunity_id
  }, owner);
  await createMyWorksVolunteerSignup(DB, {
    requestId: 'mw-opp-public-signup-0001',
    opportunityId: corporal.opportunity_id,
    volunteerSubject: 'volunteer-subject-0001'
  }, owner);

  const listed = await listMyWorksOpportunityPublic(DB, {workCategory: 'CORPORAL'});
  assert.equal(listed.items.length, 1);
  assert.equal(listed.items[0].public_slug, 'feed-the-hungry-sandbox');
  assert.equal(listed.items[0].signup_count, 1);
  assert.equal(listed.items[0].seats_remaining, 11);
  assert.equal('volunteer_subject' in listed.items[0], false);
  assert.equal('accommodation_note' in listed.items[0], false);

  const detail = await getMyWorksOpportunityPublic(DB, 'feed-the-hungry-sandbox');
  assert.equal(detail.opportunity_id, corporal.opportunity_id);
  assert.equal(detail.signup_count, 1);

  const withdrawn = await withdrawMyWorksOpportunityPublic(DB, {
    requestId: 'mw-opp-public-withdraw-0001',
    opportunityId: corporal.opportunity_id
  }, owner);
  assert.equal(withdrawn.status, 'WITHDRAWN');
  const after = await listMyWorksOpportunityPublic(DB, {workCategory: 'CORPORAL'});
  assert.equal(after.items.length, 0);
  await assert.rejects(
    () => getMyWorksOpportunityPublic(DB, 'feed-the-hungry-sandbox'),
    (error) => error.status === 404
  );
});

test('publish and withdraw adopt an exact concurrent command winner after an atomic loser rollback', async (t) => {
  const {sqlite, DB} = await readyDatabase();
  t.after(() => sqlite.close());
  const opportunity = await createOpportunity(DB, {
    requestId: 'mw-opp-race-create-0001',
    publicSlug: 'concurrent-publication-sandbox',
    title: 'Concurrent publication sandbox'
  });
  const publishInput = {
    requestId: 'mw-opp-race-publish-0001',
    opportunityId: opportunity.opportunity_id
  };
  let publishWinner;
  let publishInjected = false;
  const publishRacer = {
    prepare(sql) { return DB.prepare(sql); },
    async batch(statements) {
      if (!publishInjected) {
        publishInjected = true;
        publishWinner = await publishMyWorksOpportunityPublic(DB, publishInput, owner);
      }
      return DB.batch(statements);
    }
  };

  const publishReplay = await publishMyWorksOpportunityPublic(publishRacer, publishInput, owner);
  assert.equal(publishWinner.idempotent, false);
  assert.deepEqual(publishReplay, {...publishWinner, idempotent: true});
  assert.equal(sqlite.prepare(
    'SELECT COUNT(*) AS count FROM myworks_opportunity_public_listings WHERE opportunity_id=?'
  ).get(opportunity.opportunity_id).count, 1);
  assert.equal(sqlite.prepare(
    "SELECT COUNT(*) AS count FROM myworks_opportunity_public_commands WHERE action='PUBLISH_PUBLIC'"
  ).get().count, 1);

  const withdrawInput = {
    requestId: 'mw-opp-race-withdraw-0001',
    opportunityId: opportunity.opportunity_id
  };
  let withdrawWinner;
  let withdrawInjected = false;
  const withdrawRacer = {
    prepare(sql) { return DB.prepare(sql); },
    async batch(statements) {
      if (!withdrawInjected) {
        withdrawInjected = true;
        withdrawWinner = await withdrawMyWorksOpportunityPublic(DB, withdrawInput, owner);
      }
      return DB.batch(statements);
    }
  };

  const withdrawReplay = await withdrawMyWorksOpportunityPublic(withdrawRacer, withdrawInput, owner);
  assert.equal(withdrawWinner.idempotent, false);
  assert.deepEqual(withdrawReplay, {...withdrawWinner, idempotent: true});
  assert.equal(sqlite.prepare(
    'SELECT status FROM myworks_opportunity_public_listings WHERE opportunity_id=?'
  ).get(opportunity.opportunity_id).status, 'WITHDRAWN');
  assert.equal(sqlite.prepare(
    "SELECT COUNT(*) AS count FROM myworks_opportunity_public_commands WHERE action='WITHDRAW_PUBLIC'"
  ).get().count, 1);
});

test('publish rejects a concurrent changed-key winner and rolls back the losing listing', async (t) => {
  const {sqlite, DB} = await readyDatabase();
  t.after(() => sqlite.close());
  const losingOpportunity = await createOpportunity(DB, {
    requestId: 'mw-opp-race-create-loser-0001',
    publicSlug: 'changed-key-loser-sandbox',
    title: 'Changed key loser sandbox'
  });
  const winningOpportunity = await createOpportunity(DB, {
    requestId: 'mw-opp-race-create-winner-0001',
    publicSlug: 'changed-key-winner-sandbox',
    title: 'Changed key winner sandbox'
  });
  const reusedRequestId = 'mw-opp-race-reused-key-0001';
  const losingInput = {
    requestId: reusedRequestId,
    opportunityId: losingOpportunity.opportunity_id
  };
  let injected = false;
  const racingDB = {
    prepare(sql) { return DB.prepare(sql); },
    async batch(statements) {
      if (!injected) {
        injected = true;
        await publishMyWorksOpportunityPublic(DB, {
          requestId: reusedRequestId,
          opportunityId: winningOpportunity.opportunity_id
        }, owner);
      }
      return DB.batch(statements);
    }
  };

  await assert.rejects(
    () => publishMyWorksOpportunityPublic(racingDB, losingInput, owner),
    (error) => {
      assert.equal(error.status, 409);
      assert.equal(error.message, 'MyWorks public opportunity retry conflicts with the original request');
      return true;
    }
  );
  assert.equal(sqlite.prepare(
    'SELECT COUNT(*) AS count FROM myworks_opportunity_public_listings WHERE opportunity_id=?'
  ).get(losingOpportunity.opportunity_id).count, 0);
  assert.equal(sqlite.prepare(
    'SELECT COUNT(*) AS count FROM myworks_opportunity_public_listings WHERE opportunity_id=?'
  ).get(winningOpportunity.opportunity_id).count, 1);
  assert.equal(sqlite.prepare(
    'SELECT COUNT(*) AS count FROM myworks_opportunity_public_commands WHERE request_id=?'
  ).get(reusedRequestId).count, 1);
});

test('publish preserves a generic batch failure when no concurrent command committed', async (t) => {
  const {sqlite, DB} = await readyDatabase();
  t.after(() => sqlite.close());
  const opportunity = await createOpportunity(DB, {
    requestId: 'mw-opp-failure-create-0001',
    publicSlug: 'batch-failure-sandbox',
    title: 'Batch failure sandbox'
  });
  const batchFailure = new Error('simulated D1 batch failure');
  const failingDB = {
    prepare(sql) { return DB.prepare(sql); },
    async batch() { throw batchFailure; }
  };

  await assert.rejects(
    () => publishMyWorksOpportunityPublic(failingDB, {
      requestId: 'mw-opp-failure-publish-0001',
      opportunityId: opportunity.opportunity_id
    }, owner),
    (error) => error === batchFailure
  );
  assert.equal(sqlite.prepare(
    'SELECT COUNT(*) AS count FROM myworks_opportunity_public_listings WHERE opportunity_id=?'
  ).get(opportunity.opportunity_id).count, 0);
  assert.equal(sqlite.prepare(
    "SELECT COUNT(*) AS count FROM myworks_opportunity_public_commands WHERE action='PUBLISH_PUBLIC'"
  ).get().count, 0);
});
