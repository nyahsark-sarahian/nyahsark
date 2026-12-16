import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {register} from 'node:module';
import {DatabaseSync} from 'node:sqlite';
import {resetSchemaReadinessForTest} from '../src/schema.js';
import {
  getArtisanApplication,
  listArtisanApplications,
  reviewArtisanApplication
} from '../src/artisan-application-service.js';

register(new URL('./sql-text-loader.mjs', import.meta.url));
const entrypoint = await import('../src/entrypoint.js');
const {resetEntrypointReadinessForTest} = entrypoint;

const origin = 'https://nyahsark.com';

function database() {
  const sqlite = new DatabaseSync(':memory:');
  sqlite.exec(readFileSync(new URL('../migrations/0001_legacy_inventory.sql', import.meta.url), 'utf8'));
  sqlite.exec(readFileSync(new URL('../migrations/0002_private_image_objects.sql', import.meta.url), 'utf8'));
  const wrap = (sql, values = []) => ({
    bind(...next) { return wrap(sql, next.map((value) => value instanceof ArrayBuffer ? new Uint8Array(value) : value)); },
    run() {
      const meta = sqlite.prepare(sql).run(...values);
      return {meta: {changes: Number(meta.changes), last_row_id: Number(meta.lastInsertRowid)}};
    },
    first() { return sqlite.prepare(sql).get(...values) ?? null; },
    all() { return {results: sqlite.prepare(sql).all(...values)}; }
  });
  return {
    sqlite,
    DB: {
      prepare(sql) { return wrap(sql); },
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
    }
  };
}

function environment(DB) {
  return {
    STAGING_ENABLED: 'yes',
    STOREFRONT_ORIGIN: origin,
    ADMIN_ORIGIN: 'https://thearkadmin.nyahsark.com',
    SARAH_AUTH_SUB: 'owner-subject-0001',
    ARTISAN_CONTACT_KEY: 'local-artisan-contact-key-000000000000',
    DB
  };
}

function inquiry(body, {ip = '203.0.113.10', originHeader = origin} = {}) {
  const headers = {'content-type': 'application/json'};
  if (originHeader) headers.Origin = originHeader;
  if (ip) headers['CF-Connecting-IP'] = ip;
  return new Request(origin + '/api/artisans/applications', {
    method: 'POST',
    headers,
    body: JSON.stringify(body)
  });
}

function sampleBody(requestId = 'artisan-request-00000001') {
  return {
    request_id: requestId,
    contact: 'applicant@example.com',
    preferred_language: 'en',
    communication_preference: 'email',
    interests: ['painting', 'studio support'],
    accommodations_note: 'Large buttons help me.',
    consent_version: 'artisan-inquiry-consent-v1'
  };
}

test('artisan inquiry stores encrypted contact once and rejects a changed retry', async () => {
  resetSchemaReadinessForTest();
  resetEntrypointReadinessForTest();
  const {sqlite, DB} = database();
  const env = environment(DB);
  const body = sampleBody();
  const first = await entrypoint.default.fetch(inquiry(body), env);
  assert.equal(first.status, 201);
  const created = await first.json();
  assert.equal(created.status, 'RECEIVED');
  assert.equal(created.idempotent, false);

  const stored = sqlite.prepare('SELECT contact_ciphertext,interests_json,status FROM artisan_applications WHERE id=?').get(created.application_id);
  assert.equal(stored.status, 'RECEIVED');
  assert.equal(Buffer.from(stored.contact_ciphertext).includes(Buffer.from('applicant@example.com')), false);
  assert.equal(JSON.parse(stored.interests_json).includes('painting'), true);

  const replay = await entrypoint.default.fetch(inquiry(body), env);
  assert.equal(replay.status, 200);
  assert.equal((await replay.json()).idempotent, true);

  const conflict = await entrypoint.default.fetch(inquiry({...body, contact: 'other@example.com'}), env);
  assert.equal(conflict.status, 409);
  assert.equal(sqlite.prepare('SELECT count(*) AS n FROM artisan_applications').get().n, 1);
});

test('artisan inquiry does not encrypt contact with SARAH_AUTH_SUB when ARTISAN_CONTACT_KEY is missing', async () => {
  resetSchemaReadinessForTest();
  resetEntrypointReadinessForTest();
  const {sqlite, DB} = database();
  const env = environment(DB);
  delete env.ARTISAN_CONTACT_KEY;
  const response = await entrypoint.default.fetch(inquiry({
    request_id: 'artisan-request-no-key-0001',
    contact: 'applicant@example.com',
    preferred_language: 'en',
    communication_preference: 'email',
    interests: ['painting'],
    accommodations_note: '',
    consent_version: 'artisan-inquiry-consent-v1'
  }), env);
  assert.equal(response.status, 503);
  assert.equal((await response.json()).error, 'Artisan inquiry is temporarily unavailable');
  assert.equal(sqlite.prepare('SELECT count(*) AS n FROM artisan_applications').get().n, 0);
});

test('artisan inquiry rejects a foreign origin and extra fields', async () => {
  resetSchemaReadinessForTest();
  resetEntrypointReadinessForTest();
  const {sqlite, DB} = database();
  const env = environment(DB);
  const foreign = await entrypoint.default.fetch(inquiry(sampleBody('artisan-request-origin-0001'), {
    originHeader: 'https://evil.example'
  }), env);
  assert.equal(foreign.status, 403);
  const missing = await entrypoint.default.fetch(inquiry(sampleBody('artisan-request-origin-0002'), {
    originHeader: ''
  }), env);
  assert.equal(missing.status, 403);
  const extra = await entrypoint.default.fetch(inquiry({
    ...sampleBody('artisan-request-extra-0001'),
    track: 'spam'
  }), env);
  assert.equal(extra.status, 400);
  assert.equal(sqlite.prepare('SELECT count(*) AS n FROM artisan_applications').get().n, 0);
});

test('artisan inquiry honeypot does not persist contact and rate-limits one IP', async () => {
  resetSchemaReadinessForTest();
  resetEntrypointReadinessForTest();
  const {sqlite, DB} = database();
  const env = environment(DB);
  const trapped = await entrypoint.default.fetch(inquiry({
    ...sampleBody('artisan-request-honey-0001'),
    website: 'https://spam.example'
  }), env);
  assert.equal(trapped.status, 200);
  const trappedBody = await trapped.json();
  assert.equal(trappedBody.status, 'RECEIVED');
  assert.equal(trappedBody.idempotent, true);
  assert.equal(sqlite.prepare('SELECT count(*) AS n FROM artisan_applications').get().n, 0);

  for (let index = 1; index <= 4; index += 1) {
    const response = await entrypoint.default.fetch(inquiry(sampleBody(`artisan-request-rate-000${index}`)), env);
    assert.equal(response.status, 201, index);
  }
  const limited = await entrypoint.default.fetch(inquiry(sampleBody('artisan-request-rate-0005')), env);
  assert.equal(limited.status, 429);
  assert.equal(limited.headers.get('retry-after') == null, false);
  assert.match((await limited.json()).error, /Wait before sending another/);
  assert.equal(sqlite.prepare('SELECT count(*) AS n FROM artisan_applications').get().n, 4);

  const otherIp = await entrypoint.default.fetch(inquiry(sampleBody('artisan-request-rate-peer01'), {
    ip: '198.51.100.20'
  }), env);
  assert.equal(otherIp.status, 201);
});

test('owner reviews artisan inquiries without decrypting contact', async () => {
  resetSchemaReadinessForTest();
  resetEntrypointReadinessForTest();
  const {sqlite, DB} = database();
  const env = environment(DB);
  const created = await entrypoint.default.fetch(inquiry(sampleBody('artisan-request-review-0001')), env);
  assert.equal(created.status, 201);
  const application = await created.json();
  const owner = {subject: env.SARAH_AUTH_SUB, ownerSubject: env.SARAH_AUTH_SUB};
  const maker = {subject: 'maker-subject-0001', ownerSubject: env.SARAH_AUTH_SUB};
  await assert.rejects(() => listArtisanApplications(DB, maker), (error) => error.status === 403);
  await assert.rejects(
    () => listArtisanApplications(DB, owner, {storefront_key: 'HEBREW_JEWISH'}),
    (error) => error.status === 403
  );
  const listed = await listArtisanApplications(DB, owner);
  assert.equal(listed.state, 'ready');
  assert.equal(listed.contact_revealed, false);
  assert.equal(listed.items[0].application_id, application.application_id);
  assert.equal(listed.items[0].contact_encrypted, true);
  assert.equal(listed.items[0].contact_revealed, false);
  assert.equal('contact_ciphertext' in listed.items[0], false);
  const detail = await getArtisanApplication(DB, application.application_id, owner);
  assert.equal(detail.contact_revealed, false);
  assert.equal(detail.status, 'RECEIVED');
  await assert.rejects(
    () => reviewArtisanApplication(DB, {
      requestId: 'artisan-review-mail-0001',
      applicationId: application.application_id,
      status: 'UNDER_REVIEW',
      live_email_sent: true
    }, owner),
    (error) => error.status === 400
  );
  const reviewed = await reviewArtisanApplication(DB, {
    requestId: 'artisan-review-under-0001',
    applicationId: application.application_id,
    status: 'UNDER_REVIEW',
    note: 'Human review recorded. Contact stays encrypted.'
  }, owner);
  assert.equal(reviewed.status, 'UNDER_REVIEW');
  assert.equal(reviewed.contact_revealed, false);
  assert.equal(reviewed.idempotent, false);
  const replay = await reviewArtisanApplication(DB, {
    requestId: 'artisan-review-under-0001',
    applicationId: application.application_id,
    status: 'UNDER_REVIEW'
  }, owner);
  assert.equal(replay.idempotent, true);
  await assert.rejects(
    () => reviewArtisanApplication(DB, {
      requestId: 'artisan-review-under-0001',
      applicationId: application.application_id,
      status: 'ACCEPTED'
    }, owner),
    (error) => error.status === 409
  );
  const stored = sqlite.prepare('SELECT status,contact_ciphertext FROM artisan_applications WHERE id=?').get(application.application_id);
  assert.equal(stored.status, 'UNDER_REVIEW');
  assert.equal(Buffer.from(stored.contact_ciphertext).includes(Buffer.from('applicant@example.com')), false);
});
