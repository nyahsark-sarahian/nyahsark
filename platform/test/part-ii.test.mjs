import assert from 'node:assert/strict';
import test from 'node:test';
import {migrate, openDatabase} from '../src/db.js';
import {PARTS} from '../src/part-ii.js';
import {createApp} from '../src/server.js';
import {seed} from '../src/seed.js';

const NOW = 1764115200;
const KEY = Buffer.alloc(32, 7).toString('base64');
const PRIVATE = 'private local note for the journal shelf';

function context() {
  const db = openDatabase();
  migrate(db);
  seed(db, NOW);
  const app = createApp(db, {
    EXECUTION_ENVIRONMENT: 'local',
    PLATFORM_ORIGIN: 'http://127.0.0.1:8792',
    JOURNAL_KEY_B64: KEY
  }, {now: () => NOW});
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
  return {status: response.status, text: await response.text(), headers: response.headers};
}

function sessionFrom(response) {
  const match = (response.headers.get('set-cookie') || '').match(/ark_session=([a-f0-9]{64})/);
  assert.ok(match);
  return match[1];
}

test('parts 10 through 50 stay local, station-aware, and unsent', async () => {
  assert.equal(PARTS.length, 41);
  assert.equal(new Set(PARTS.map((item) => item.n)).size, 41);
  const {db, app} = context();
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM part_library').get().n, 82);
  const priest = sessionFrom(await call(app, '/local/enter', {method: 'POST', form: {label: 'Local Priest', station: 'priest'}}));
  for (const item of PARTS) {
    const saved = await call(app, `/tools/${item.slug}`, {
      method: 'POST',
      cookie: priest,
      form: {action: 'part_submit', part: String(item.n), slug: item.slug, title: `Note ${item.n}`, detail: item.n === 16 || item.n === 44 ? PRIVATE : `Local detail ${item.n}`}
    });
    assert.equal(saved.status, 303, item.slug);
  }
  const rows = db.prepare('SELECT part, detail, status, sent FROM part_entries ORDER BY part').all();
  assert.equal(rows.length, 41);
  assert.ok(rows.every((row) => row.sent === 0));
  for (const item of PARTS) {
    const row = rows.find((entry) => entry.part === item.n);
    assert.equal(row.status, item.status);
  }
  const journal = rows.filter((row) => row.part === 16 || row.part === 44);
  assert.equal(journal.length, 2);
  assert.ok(journal.every((row) => !row.detail.includes(PRIVATE) && row.detail.includes('"v":1')));
  const journalPage = await call(app, '/tools/journal', {cookie: priest});
  assert.equal(journalPage.status, 200);
  assert.ok(journalPage.text.includes(PRIVATE));
  const agnostic = sessionFrom(await call(app, '/local/enter', {method: 'POST', form: {label: 'Local Guest', station: 'agnostic'}}));
  const blocked = await call(app, '/tools/tribunal', {
    method: 'POST',
    cookie: agnostic,
    form: {action: 'part_submit', part: '21', slug: 'tribunal', title: 'Case note', detail: 'This must not be stored'}
  });
  assert.equal(blocked.status, 403);
  assert.match(blocked.text, /station_blocked/);
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM part_entries WHERE user_id != (SELECT id FROM users WHERE station = ?)').get('priest').n, 0);
  const guide = await call(app, '/guide?q=adoration', {cookie: priest});
  assert.match(guide.text, /\/tools\/adoration/);
  const hidden = await call(app, '/guide?q=adoration', {cookie: agnostic});
  assert.doesNotMatch(hidden.text, /\/tools\/adoration/);
  const closed = await call(app, '/tools/tribunal', {cookie: agnostic});
  assert.match(closed.text, /another station/);
});
