import assert from 'node:assert/strict';
import test from 'node:test';
import {migrate, openDatabase} from '../src/db.js';
import {createApp} from '../src/server.js';
import {seed} from '../src/seed.js';

const NOW = 1764115200;

function context() {
  const db = openDatabase();
  migrate(db);
  seed(db, NOW);
  const app = createApp(db, {EXECUTION_ENVIRONMENT: 'local', PLATFORM_ORIGIN: 'http://127.0.0.1:8792'}, {now: () => NOW});
  return {db, app};
}

async function call(app, path, {method = 'GET', form, cookie} = {}) {
  const headers = {origin: 'http://127.0.0.1:8792'};
  if (cookie) headers.cookie = `ark_session=${cookie}`;
  let body;
  if (form) {
    body = new URLSearchParams(form);
    headers['content-type'] = 'application/x-www-form-urlencoded';
  }
  const response = await app.fetch(new Request(`http://127.0.0.1:8792${path}`, {method, headers, body}));
  return {status: response.status, text: await response.text(), headers: response.headers, location: response.headers.get('location')};
}

function sessionFrom(response) {
  const cookie = response.headers.get('set-cookie') || '';
  const match = cookie.match(/ark_session=([a-f0-9]{64})/);
  assert.ok(match, cookie);
  return match[1];
}

test('Part I pages persist local records and keep every live gate closed', async () => {
  const {db, app} = context();
  assert.throws(() => db.prepare('UPDATE feature_gates SET enabled = 1').run(), /gates_immutable/);
  assert.equal(db.prepare('SELECT COUNT(DISTINCT name) AS n FROM service_categories').get().n, 10);
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM mercy_works').get().n, 14);
  assert.equal(db.prepare('SELECT MAX(purchasable) AS n FROM products').get().n, 0);

  const entered = await call(app, '/local/enter', {method: 'POST', form: {label: 'Local Member', station: 'congregant'}});
  assert.equal(entered.status, 303);
  const cookie = sessionFrom(entered);
  const home = await call(app, '/platform', {cookie});
  assert.match(home.text, /Offertory/);
  assert.match(home.text, /Project Vault/);

  const italy = await call(app, '/offertory?country=IT', {cookie});
  assert.match(italy.text, /Sant Andrea Fixture Parish/);
  assert.equal((await call(app, '/offertory', {method: 'POST', cookie, form: {action: 'join_parish', parish_id: 'parish_mary', home: 'yes'}})).status, 303);
  assert.equal((await call(app, '/offertory', {method: 'POST', cookie, form: {action: 'budget', year: '2025', cap_cents: '5000'}})).status, 303);
  assert.equal((await call(app, '/offertory', {method: 'POST', cookie, form: {
    action: 'donate', parish_id: 'parish_mary', fund_id: 'fund_mary_general', campaign_id: 'camp_mary_roof', amount_cents: '2500', cadence: 'monthly', anonymous: 'yes'
  }})).status, 303);
  assert.equal((await call(app, '/offertory', {method: 'POST', cookie, form: {
    action: 'donate', parish_id: 'parish_mary', amount_cents: '3000', cadence: 'once'
  }})).status, 400);
  const donation = db.prepare('SELECT * FROM donations').get();
  assert.equal(donation.executed, 0);
  assert.equal(donation.status, 'pledged_not_charged');
  assert.equal(donation.anonymous, 1);
  const schedule = db.prepare('SELECT * FROM gift_schedules').get();
  assert.equal((await call(app, '/offertory', {method: 'POST', cookie, form: {action: 'stop_schedule', schedule_id: schedule.id}})).status, 303);
  assert.equal(db.prepare('SELECT active FROM gift_schedules WHERE id = ?').get(schedule.id).active, 0);
  assert.equal((await call(app, '/offertory', {method: 'POST', cookie, form: {action: 'memorial', parish_id: 'parish_mary', honoree: 'Fixture Honoree', amount_cents: '1000'}})).status, 303);
  assert.equal((await call(app, '/offertory', {method: 'POST', cookie, form: {action: 'legacy', kind: 'bequest', note: 'A local question only'}})).status, 303);
  const statement = await call(app, '/offertory/statement.csv', {cookie});
  assert.match(statement.text, /No contribution was charged/);
  assert.match(statement.text, /2500/);
  const offertory = await call(app, '/offertory', {cookie});
  assert.match(offertory.text, /St\. Mary Fixture Parish/);
  assert.match(offertory.text, /Choir practice/);

  assert.equal((await call(app, '/rosary', {method: 'POST', cookie, form: {action: 'register_rosary', serial: 'SR-FIXTURE-1'}})).status, 303);
  const device = db.prepare('SELECT * FROM rosary_devices').get();
  assert.equal(device.connected, 0);
  assert.equal((await call(app, '/rosary', {method: 'POST', cookie, form: {action: 'lighting', device_id: device.id, lighting_intent: 'pray'}})).status, 303);
  assert.equal(db.prepare('SELECT lighting_sent, connected FROM rosary_devices').get().lighting_sent, 0);
  assert.equal((await call(app, '/rosary', {method: 'POST', cookie, form: {action: 'prayer_group', name: 'Evening decade', kind: 'private'}})).status, 303);
  const group = db.prepare('SELECT * FROM prayer_groups').get();
  assert.equal((await call(app, '/rosary', {method: 'POST', cookie, form: {action: 'pray', mystery: 'joyful', group_id: group.id}})).status, 303);
  assert.equal((await call(app, '/rosary', {method: 'POST', cookie, form: {action: 'reminder', when_label: 'Sunday evening'}})).status, 303);
  assert.equal(db.prepare('SELECT delivered FROM prayer_reminders').get().delivered, 0);
  assert.equal(db.prepare('SELECT live FROM prayer_participation').get().live, 0);

  assert.equal((await call(app, '/myworks', {method: 'POST', cookie, form: {action: 'mercy_request', kind: 'Anointing', detail: 'Local request only', urgent: 'yes', for_other: 'yes'}})).status, 303);
  assert.equal(db.prepare('SELECT contacted FROM mercy_requests').get().contacted, 0);
  assert.equal((await call(app, '/myworks', {method: 'POST', cookie, form: {action: 'intention', body: 'For the parish'}})).status, 303);
  assert.equal((await call(app, '/myworks', {method: 'POST', cookie, form: {action: 'volunteer', work_id: 'work_1'}})).status, 303);
  assert.equal((await call(app, '/myworks', {method: 'POST', cookie, form: {action: 'question', body: 'What is a novena'}})).status, 303);
  assert.equal(db.prepare('SELECT status FROM theology_questions').get().status, 'queued_for_human');
  assert.match((await call(app, '/myworks', {cookie})).text, /not an interview with a real religious/);

  assert.equal((await call(app, '/family', {method: 'POST', cookie, form: {action: 'create_family', name: 'Fixture Family'}})).status, 303);
  const family = db.prepare('SELECT * FROM families').get();
  assert.equal((await call(app, '/family', {method: 'POST', cookie, form: {action: 'family_member', family_id: family.id, display: 'Ada Fixture', relation: 'parent', memorial: 'yes'}})).status, 303);
  assert.equal((await call(app, '/family', {method: 'POST', cookie, form: {action: 'family_media', family_id: family.id, kind: 'record', title: 'Baptism note', pointer: 'local-record'}})).status, 303);
  assert.equal((await call(app, '/family', {method: 'POST', cookie, form: {action: 'family_event', family_id: family.id, title: 'Reunion', event_date: '2026-08-01'}})).status, 303);
  const event = db.prepare('SELECT * FROM family_events').get();
  assert.equal((await call(app, '/family', {method: 'POST', cookie, form: {action: 'rsvp', event_id: event.id, answer: 'yes'}})).status, 303);
  assert.equal((await call(app, '/family', {method: 'POST', cookie, form: {action: 'expense', event_id: event.id, title: 'Hall', amount_cents: '1001'}})).status, 303);
  const expense = db.prepare('SELECT * FROM family_expenses').get();
  assert.equal(expense.executed, 0);
  assert.equal(expense.share_cents + expense.remainder_cents, 1001);
  assert.equal((await call(app, '/family', {method: 'POST', cookie, form: {action: 'post', family_id: family.id, body: 'Family news'}})).status, 303);
  const post = db.prepare('SELECT * FROM family_posts').get();
  assert.equal((await call(app, '/family', {method: 'POST', cookie, form: {action: 'comment', post_id: post.id, body: 'See you there'}})).status, 303);
  assert.equal((await call(app, '/family', {method: 'POST', cookie, form: {action: 'ballot', family_id: family.id, question: 'Where shall we meet', period: '2026-H2'}})).status, 303);
  const ballot = db.prepare('SELECT * FROM family_ballots').get();
  assert.equal((await call(app, '/family', {method: 'POST', cookie, form: {action: 'vote', ballot_id: ballot.id, choice: 'Parish hall'}})).status, 303);
  assert.equal((await call(app, '/family', {method: 'POST', cookie, form: {action: 'vote', ballot_id: ballot.id, choice: 'Park'}})).status, 303);
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM family_votes').get().n, 1);

  const product = db.prepare(`SELECT id FROM products WHERE seller_kind = 'maker'`).get();
  assert.equal((await call(app, '/commerce?category=rosary&saint=Rosary&max=5000', {cookie})).status, 200);
  assert.equal((await call(app, '/commerce', {method: 'POST', cookie, form: {action: 'add_cart', product_id: product.id, quantity: '2'}})).status, 303);
  assert.equal((await call(app, '/commerce', {method: 'POST', cookie, form: {action: 'checkout'}})).status, 303);
  const order = db.prepare('SELECT * FROM orders').get();
  assert.equal(order.status, 'intent_not_charged');
  assert.equal(order.checkout_activated, 0);
  assert.equal(db.prepare('SELECT status FROM shipments WHERE order_id = ?').get(order.id).status, 'not_shipped');
  assert.equal(db.prepare('SELECT seller_label FROM order_lines').get().seller_label, 'Olive Fixture Studio');
  assert.equal((await call(app, '/commerce', {method: 'POST', cookie, form: {action: 'support', topic: 'Order', body: 'Where is the intent'}})).status, 303);
  assert.equal(db.prepare('SELECT sent FROM support_tickets').get().sent, 0);

  assert.equal((await call(app, '/artisans', {method: 'POST', cookie, form: {action: 'artisan_profile', abilities: 'Large shapes and short steps', coach_label: 'Coach Fixture'}})).status, 303);
  assert.equal((await call(app, '/artisans', {method: 'POST', cookie, form: {action: 'assessment', summary: 'Can follow a three-step panel'}})).status, 303);
  assert.equal((await call(app, '/artisans', {method: 'POST', cookie, form: {action: 'assignment', title: 'Panel one', steps: 'Outline. Color. Review.', progress: '40'}})).status, 303);
  assert.equal((await call(app, '/artisans', {method: 'POST', cookie, form: {action: 'hours', work_date: '2026-11-26', minutes: '90'}})).status, 303);
  assert.equal(db.prepare('SELECT status FROM earnings').get().status, 'recorded_not_paid');

  assert.match((await call(app, '/makers/olive-fixture', {cookie})).text, /Olive Fixture Studio/);
  assert.equal((await call(app, '/makers', {method: 'POST', cookie, form: {action: 'open_shop', shop_name: 'Member Fixture Shop', slug: 'member-fixture'}})).status, 303);
  assert.equal((await call(app, '/makers', {method: 'POST', cookie, form: {action: 'wholesale', shop_slug: 'olive-fixture', note: 'Parish order of twenty rosaries'}})).status, 303);

  assert.equal((await call(app, '/assist', {method: 'POST', cookie, form: {action: 'assist', category_id: 'svc_1', detail: 'Home visit request', when_label: 'Tuesday afternoon', for_other: 'yes'}})).status, 303);
  const assistance = db.prepare('SELECT * FROM assistance_requests').get();
  assert.equal(assistance.contacted, 0);
  assert.equal(assistance.status, 'scheduled_local');
  assert.match((await call(app, '/assist', {cookie})).text, /not contacted/);

  assert.equal((await call(app, '/vault', {method: 'POST', cookie, form: {action: 'vault_project', name: 'Sarahian Rosary'}})).status, 303);
  const folder = db.prepare('SELECT * FROM vault_folders').get();
  assert.equal((await call(app, '/vault', {method: 'POST', cookie, form: {action: 'vault_document', folder_id: folder.id, title: 'Firmware note', body: 'Version one'}})).status, 303);
  const document = db.prepare('SELECT * FROM vault_documents').get();
  assert.equal((await call(app, '/vault', {method: 'POST', cookie, form: {action: 'vault_revise', document_id: document.id, body: 'Version two'}})).status, 303);
  assert.equal(db.prepare('SELECT version, approval FROM vault_documents').get().version, 2);
  assert.equal((await call(app, '/vault', {method: 'POST', cookie, form: {action: 'vault_approve', document_id: document.id, approval: 'approved_local'}})).status, 303);
  assert.equal((await call(app, '/vault', {method: 'POST', cookie, form: {action: 'vault_archive', document_id: document.id}})).status, 303);
  const found = await call(app, '/vault?q=Firmware', {cookie});
  assert.match(found.text, /Firmware note/);
  const docPage = await call(app, `/vault/documents/${document.id}`, {cookie});
  assert.match(docPage.text, /Version two/);
  assert.equal((await call(app, '/vault/documents/doc_missing', {cookie})).status, 404);

  const storefront = await call(app, '/');
  assert.equal(storefront.status, 200);
  assert.match(storefront.text, /href="\/platform"/);
});
