import {randomBytes} from 'node:crypto';
import {issueSession} from '../src/auth.js';
import {openDatabase, migrate} from '../src/db.js';
import {SEED_NOW, seed} from '../src/seed.js';
import {createApp} from '../src/server.js';

export function keyB64() {
  return Buffer.from(randomBytes(32)).toString('base64');
}

export function context(now = SEED_NOW + 30) {
  const sqlite = openDatabase();
  migrate(sqlite);
  seed(sqlite, SEED_NOW);
  const current = keyB64();
  const previous = keyB64();
  const env = {
    EXECUTION_ENVIRONMENT: 'local',
    LOCAL_SYNTHETIC_DEMO: 'yes',
    MARKETPLACE_ORIGIN: 'http://127.0.0.1:8791',
    RATE_LIMIT: '500',
    SENSITIVE_DATA_KEY_ID: 'local-test-1',
    SENSITIVE_DATA_KEYS_JSON: JSON.stringify({'local-test-1': current, 'local-test-0': previous}),
    WEBHOOK_SECRET: `whsec_${randomBytes(18).toString('hex')}`
  };
  let clock = now;
  const app = createApp(sqlite, env, {now: () => clock});
  return {
    sqlite, env, app, now: () => clock, setNow(value) { clock = value; },
    login(user, assurance = 'aal1') { return issueSession(sqlite, {userId: user, assurance, now: clock}); }
  };
}

export async function call(ctx, path, {method = 'GET', session = null, json = null, form = null, headers = {}} = {}) {
  const head = new Headers(headers);
  head.set('origin', ctx.env.MARKETPLACE_ORIGIN);
  head.set('x-local-client', 'test');
  if (session) head.set('cookie', `mp_session=${session.token}`);
  let body;
  if (json) {
    head.set('content-type', 'application/json');
    head.set('accept', 'application/json');
    head.set('x-marketplace-intent', 'mutate');
    body = JSON.stringify(json);
  } else if (form) {
    head.set('content-type', 'application/x-www-form-urlencoded');
    body = new URLSearchParams(form).toString();
  }
  const response = await ctx.app.fetch(new Request(`http://127.0.0.1:8791${path}`, {method, headers: head, body}));
  const text = await response.text();
  const type = response.headers.get('content-type') || '';
  return {status: response.status, headers: response.headers, text, payload: type.includes('json') ? JSON.parse(text) : null};
}
