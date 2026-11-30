import assert from 'node:assert/strict';
import test from 'node:test';
import {requireSupabase} from '../src/auth.js';

const subject = '11111111-1111-4111-8111-111111111111';
const token = 'header.payload.signature';
const baseClaims = () => ({
  iss: 'https://calibration.supabase.co/auth/v1',
  sub: subject,
  aud: 'authenticated',
  role: 'authenticated',
  aal: 'aal2',
  amr: [{method: 'totp'}, {method: 'password'}],
  exp: Math.floor(Date.now() / 1000) + 300
});
const env = {
  SUPABASE_URL: 'https://calibration.supabase.co',
  SARAH_AUTH_SUB: subject
};

function request(value = token) {
  return new Request('https://ai-calibration.nyahsark.com/api/admin/artworks', {
    headers: value ? {Authorization: `Bearer ${value}`} : {}
  });
}

function client({claims = baseClaims(), user = {
  id: subject,
  email_confirmed_at: '2026-11-26T00:00:00Z',
  factors: [{factor_type: 'totp', status: 'verified'}]
}} = {}) {
  return {
    auth: {
      async getClaims() { return {data: {claims}, error: null}; },
      async getUser() { return {data: {user}, error: null}; }
    }
  };
}

test('only the configured, confirmed administrator identity is accepted', async () => {
  assert.deepEqual(await requireSupabase(request(), env, client()), {subject});
  for (const candidate of [
    {claims: {...baseClaims(), sub: '22222222-2222-4222-8222-222222222222'}},
    {claims: {...baseClaims(), exp: Math.floor(Date.now() / 1000) - 1}},
    {claims: {...baseClaims(), aud: 'anon'}},
    {claims: {...baseClaims(), aal: 'aal1'}},
    {claims: {...baseClaims(), amr: [{method: 'otp'}]}},
    {claims: {...baseClaims(), amr: [{method: 'password'}]}},
    {claims: {...baseClaims(), amr: [{method: 'otp'}, {method: 'password'}]}},
    {user: {id: subject, email_confirmed_at: null, factors: [{factor_type: 'totp', status: 'verified'}]}},
    {user: {id: subject, email_confirmed_at: '2026-11-26T00:00:00Z', is_anonymous: true, factors: [{factor_type: 'totp', status: 'verified'}]}},
    {user: {id: subject, email_confirmed_at: '2026-11-26T00:00:00Z', factors: []}},
    {user: {
      id: subject,
      email_confirmed_at: '2026-11-26T00:00:00Z',
      factors: [
        {factor_type: 'totp', status: 'verified'},
        {factor_type: 'totp', status: 'verified'}
      ]
    }}
  ]) {
    await assert.rejects(
      () => requireSupabase(request(), env, client(candidate)),
      (error) => error.status === 401 && error.message === 'Verified administrator password and authenticator sign-in required'
    );
  }
});

test('missing and malformed credentials fail closed without echoing token material', async () => {
  for (const value of [null, 'token with spaces', 'secret-bearer-value!']) {
    await assert.rejects(
      () => requireSupabase(request(value), env, client()),
      (error) => error.status === 401
        && error.message === 'Verified administrator password and authenticator sign-in required'
        && !error.message.includes('secret-bearer-value')
    );
  }
});
