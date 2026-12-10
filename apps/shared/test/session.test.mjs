import test from 'node:test';
import assert from 'node:assert/strict';
import {createLocalSession, memoryStorage, SESSION_TTL_MS} from '../session.mjs';
import {SESSION_EXPIRED, isAuthFailure} from '../session-guard.mjs';

test('local session expires and clears storage', () => {
  let now = 1_000;
  const storage = memoryStorage();
  const session = createLocalSession({
    appId: 'offertory',
    storage,
    now: () => now,
    ttlMs: 1_000
  });
  const started = session.signIn({displayName: 'Pat Donor'});
  assert.equal(started.expired, false);
  assert.equal(started.expires_at, 2_000);
  assert.equal(session.getSession().display_name, 'Pat Donor');
  now = 2_000;
  assert.equal(session.getSession(), null);
  assert.equal(storage.getItem('nyahsark.native.session.v1.offertory'), null);
});

test('local session without expires_at is treated as expired', () => {
  const storage = memoryStorage({
    'nyahsark.native.session.v1.offertory': JSON.stringify({
      app_id: 'offertory',
      stub: true,
      display_name: 'Pat Donor'
    })
  });
  const session = createLocalSession({appId: 'offertory', storage});
  assert.equal(session.getSession(), null);
});

test('default session ttl is twelve hours', () => {
  const now = 10_000;
  const session = createLocalSession({
    appId: 'rosary',
    storage: memoryStorage(),
    now: () => now
  });
  const started = session.signIn({displayName: 'Maria'});
  assert.equal(started.expires_at, now + SESSION_TTL_MS);
});

test('auth failure helper maps 401 to session expired copy', () => {
  const error = new Error('Authentication required');
  error.status = 401;
  assert.equal(isAuthFailure(error), true);
  assert.match(SESSION_EXPIRED, /expired/i);
});
