import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {createOffertoryParish} from '../src/offertory-parish-service.js';
import {createOffertoryFund} from '../src/offertory-donation-intent-service.js';
import {
  createAnonymousOffertoryDonationIntent,
  getAnnualContributionStatement,
  getPublicDonationConfirmation,
  listPublicOffertoryFunds
} from '../src/offertory-anonymous-giving-service.js';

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

async function givingFixture() {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  const actor = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};
  const parish = await createOffertoryParish(DB, {
    requestId: 'offertory-parish-anon-0001',
    publicSlug: 'st-mark-anonymous',
    displayName: 'St. Mark Catholic Church',
    city: 'Brooklyn',
    region: 'NY',
    countryCode: 'US',
    directoryStatus: 'GIVING_ELIGIBLE',
    sourceLabel: 'Diocesan anonymous-giving fixture',
    sourceAsOf: 1_900_000_000
  }, actor);
  const fund = await createOffertoryFund(DB, {
    requestId: 'offertory-fund-anon-0001',
    parishId: parish.parish_id,
    publicCode: 'general',
    displayName: 'General Offertory'
  }, actor);
  return {sqlite, DB, parish, fund};
}

function leakKeys(payload) {
  return JSON.stringify(payload);
}

test('OFF-T09 anonymous donor identifiers stay unique, uncharged, and identity-free', async () => {
  const {DB, fund} = await givingFixture();
  const first = await createAnonymousOffertoryDonationIntent(DB, {
    requestId: 'offertory-anon-intent-0001',
    fundId: fund.fund_id,
    amountCents: 2500
  });
  const second = await createAnonymousOffertoryDonationIntent(DB, {
    requestId: 'offertory-anon-intent-0002',
    fundId: fund.fund_id,
    amountCents: 4000
  });
  assert.equal(first.status, 'INTENT_RECORDED');
  assert.equal(first.charged, false);
  assert.equal(first.payment_attempted, false);
  assert.equal(first.commerce_checkout, false);
  assert.equal(first.visibility, 'ANONYMOUS');
  assert.match(first.donor_reference, /^NA-DON-[0-9a-f]{24}$/);
  assert.notEqual(first.donor_reference, second.donor_reference);
  assert.equal(Object.hasOwn(first, 'donor_subject'), false);
  assert.equal(/donor_subject|"email"|given_name|family_name|@/.test(leakKeys(first)), false);
  const replay = await createAnonymousOffertoryDonationIntent(DB, {
    requestId: 'offertory-anon-intent-0001',
    fundId: fund.fund_id,
    amountCents: 2500
  });
  assert.equal(replay.idempotent, true);
  assert.equal(replay.donor_reference, first.donor_reference);
  assert.equal(replay.charged, false);
  await assert.rejects(() => createAnonymousOffertoryDonationIntent(DB, {
    requestId: 'offertory-anon-intent-0001',
    fundId: fund.fund_id,
    amountCents: 9999
  }), (error) => error.status === 409);
});

test('OFF-T15 confirmation outbox stays in-app, unsent, and idempotent', async () => {
  const {DB, fund} = await givingFixture();
  const created = await createAnonymousOffertoryDonationIntent(DB, {
    requestId: 'offertory-anon-confirm-0001',
    fundId: fund.fund_id,
    amountCents: 1800
  });
  const confirmation = await getPublicDonationConfirmation(DB, created.donor_reference);
  assert.equal(confirmation.donor_reference, created.donor_reference);
  assert.equal(confirmation.channel, 'IN_APP');
  assert.equal(confirmation.email_sent, false);
  assert.equal(confirmation.live_email, false);
  assert.equal(confirmation.charged, false);
  assert.equal(confirmation.payment_attempted, false);
  assert.match(confirmation.notice, /No email was sent/);
  assert.equal(Object.hasOwn(confirmation, 'donor_subject'), false);
  assert.equal(/donor_subject|email@|given_name/.test(leakKeys(confirmation)), false);
  const replay = await createAnonymousOffertoryDonationIntent(DB, {
    requestId: 'offertory-anon-confirm-0001',
    fundId: fund.fund_id,
    amountCents: 1800
  });
  const replayed = await getPublicDonationConfirmation(DB, replay.donor_reference);
  assert.equal(replayed.confirmation_id, confirmation.confirmation_id);
  assert.equal(replayed.email_sent, false);
  await assert.rejects(() => getPublicDonationConfirmation(DB, 'NA-DON-ffffffffffffffffffffffff'), (error) => error.status === 404);
});

test('OFF-T16 annual statements are not payment receipts or tax substantiation', async () => {
  const {DB, fund} = await givingFixture();
  const created = await createAnonymousOffertoryDonationIntent(DB, {
    requestId: 'offertory-anon-statement-0001',
    fundId: fund.fund_id,
    amountCents: 5000
  });
  const year = new Date().getUTCFullYear();
  const statement = await getAnnualContributionStatement(DB, created.donor_reference, year);
  assert.equal(statement.is_payment_receipt, false);
  assert.equal(statement.is_tax_substantiation, false);
  assert.equal(statement.charged, false);
  assert.match(statement.disclaimer, /not a payment receipt/i);
  assert.match(statement.disclaimer, /not tax substantiation/i);
  assert.equal(statement.items.length, 1);
  assert.equal(statement.items[0].amount_cents, 5000);
  assert.equal(Object.hasOwn(statement, 'donor_subject'), false);
  assert.equal(/donor_subject/.test(leakKeys(statement)), false);
  const replay = await getAnnualContributionStatement(DB, created.donor_reference, year);
  assert.equal(replay.idempotent, true);
  assert.equal(replay.statement_id, statement.statement_id);
  await assert.rejects(
    () => getAnnualContributionStatement(DB, 'NA-DON-aaaaaaaaaaaaaaaaaaaaaaaa', year),
    (error) => error.status === 404
  );
});

test('public Offertory funds stay Catholic and omit donor identity', async () => {
  const {DB, parish, fund} = await givingFixture();
  const listed = await listPublicOffertoryFunds(DB, parish.public_slug);
  assert.equal(listed.faith_scope, 'CATHOLIC');
  assert.equal(listed.items.length, 1);
  assert.equal(listed.items[0].fund_id, fund.fund_id);
  assert.equal(listed.items[0].public_code, 'general');
  assert.equal(/donor_subject|email/.test(leakKeys(listed)), false);
});

test('Offertory screens cover empty, loading, error, and success copy', () => {
  const root = new URL('../../public/offertory/', import.meta.url);
  const pages = {
    give: readFileSync(new URL('give/index.html', root), 'utf8'),
    confirmation: readFileSync(new URL('confirmation/index.html', root), 'utf8'),
    statements: readFileSync(new URL('statements/index.html', root), 'utf8'),
    announcements: readFileSync(new URL('announcements/index.html', root), 'utf8'),
    calendar: readFileSync(new URL('calendar/index.html', root), 'utf8'),
    schedules: readFileSync(new URL('schedules/index.html', root), 'utf8')
  };
  // Loading copy lives in the HTML shell; empty/error/success lines are set by the page scripts.
  const scripts = {
    give: readFileSync(new URL('give/give.js', root), 'utf8'),
    confirmation: readFileSync(new URL('confirmation/confirmation.js', root), 'utf8'),
    statements: readFileSync(new URL('statements/statements.js', root), 'utf8'),
    announcements: readFileSync(new URL('announcements/announcements.js', root), 'utf8'),
    calendar: readFileSync(new URL('calendar/calendar.js', root), 'utf8'),
    schedules: readFileSync(new URL('schedules/schedules.js', root), 'utf8')
  };
  assert.match(pages.give, /Loading parish funds/);
  assert.match(scripts.give, /Choose a giving-eligible Catholic parish/);
  assert.match(scripts.give, /could not be recorded/);
  assert.match(pages.confirmation, /Loading confirmation/);
  assert.match(scripts.confirmation, /could not be loaded/);
  assert.match(pages.confirmation, /No email is sent/);
  assert.match(pages.statements, /not a payment receipt/);
  assert.match(pages.statements, /not tax substantiation/);
  assert.match(scripts.statements, /could not be loaded/);
  assert.match(pages.announcements, /Loading announcements/);
  assert.match(scripts.announcements, /No published announcements/);
  assert.match(pages.calendar, /Loading calendar/);
  assert.match(scripts.calendar, /No published calendar events/);
  assert.match(pages.schedules, /Loading schedule/);
  assert.match(scripts.schedules, /No Mass or confession times/);
  for (const html of Object.values(pages)) {
    assert.match(html, /Catholic only/);
    assert.equal(html.includes('hebrew-jewish'), false);
  }
});
