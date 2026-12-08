import test from 'node:test';
import assert from 'node:assert/strict';
import {createLocalSession, memoryStorage} from '../../shared/session.mjs';
import {createOffertoryApi} from '../src/client.mjs';
import {createOffertoryShell} from '../src/shell.mjs';
import {createLocalOffertoryApi} from '../dev-api.mjs';

async function liveShell() {
  const api = await createLocalOffertoryApi();
  const client = createOffertoryApi({
    baseUrl: 'http://offertory.local',
    fetchImpl: (url, init) => api.handle(new Request(url, init))
  });
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  const shell = createOffertoryShell({client, session});
  return {api, shell};
}

test('Offertory local session stub never uses website identity', () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  assert.equal(session.getSession(), null);
  assert.throws(() => session.signIn({displayName: '  '}), /display name/i);
  const started = session.signIn({displayName: 'Pat Donor'});
  assert.equal(started.stub, true);
  assert.equal(started.identity_worker, false);
  assert.equal(started.website_auth, false);
  assert.equal(started.charged, false);
  assert.equal(started.live_email, false);
  assert.equal(started.display_name, 'Pat Donor');
  assert.match(started.subject, /^local-offertory-/);
  session.signOut();
  assert.equal(session.getSession(), null);
});

test('Offertory shell signs in, lists the sandbox parish, and records an uncharged give-intent', async () => {
  const {api, shell} = await liveShell();
  try {
    shell.setDisplayName('Pat Donor');
    const signedIn = shell.signIn();
    assert.equal(signedIn.route, 'directory');
    assert.equal(signedIn.session.stub, true);

    const directory = await shell.searchParishes();
    assert.ok(directory.parishes.length >= 1);
    const parish = directory.parishes.find((item) => item.public_slug === 'local-sandbox-parish');
    assert.ok(parish);
    assert.equal(parish.faith_scope, 'CATHOLIC');
    assert.equal(parish.giving_eligible, true);
    assert.match(parish.source_label, /not a live parish/i);

    const give = await shell.openParish(parish.public_slug);
    assert.equal(give.route, 'give');
    assert.ok(give.funds.length >= 1);
    assert.equal(give.funds[0].public_code, 'general');

    shell.setAmountText('25.00');
    const confirmation = await shell.submitGiveIntent();
    assert.equal(confirmation.route, 'confirmation');
    assert.equal(confirmation.confirmation.charged, false);
    assert.equal(confirmation.confirmation.payment_attempted, false);
    assert.equal(confirmation.confirmation.email_sent, false);
    assert.equal(confirmation.confirmation.live_email, false);
    assert.equal(confirmation.confirmation.commerce_checkout, false);
    assert.match(confirmation.confirmation.donor_reference, /^NA-DON-[0-9a-f]{24}$/);
    assert.match(confirmation.confirmation.notice, /No email was sent/i);
    assert.equal(confirmation.app_store_submit, false);
    assert.equal(confirmation.website_listed, false);
  } finally {
    api.close();
  }
});

test('Offertory client posts only allowed uncharged intent fields', async () => {
  const {api} = await liveShell();
  try {
    const seen = [];
    const client = createOffertoryApi({
      baseUrl: 'http://offertory.local',
      fetchImpl: async (url, init) => {
        seen.push({url: String(url), init});
        return api.handle(new Request(url, init));
      }
    });
    const funds = await client.listFunds('local-sandbox-parish');
    const result = await client.createDonationIntent({
      requestId: 'ofr-test0001',
      fundId: funds.items[0].fund_id,
      amountCents: 1000
    });
    const posted = JSON.parse(seen.at(-1).init.body);
    assert.deepEqual(Object.keys(posted).sort(), ['amount_cents', 'fund_id', 'request_id']);
    assert.equal(posted.donor_subject, undefined);
    assert.equal(result.charged, false);
    assert.equal(result.payment_attempted, false);
  } finally {
    api.close();
  }
});

test('Offertory shell rejects a charged API response', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  const client = {
    async listParishes() { return {items: []}; },
    async getParish() { return {public_slug: 'x', giving_eligible: true}; },
    async listFunds() { return {items: [{fund_id: 'offertory-fund-aaaaaaaa', public_code: 'general'}]}; },
    async createDonationIntent() {
      return {charged: true, payment_attempted: true, donor_reference: 'NA-DON-000000000000000000000000'};
    }
  };
  const shell = createOffertoryShell({client, session});
  await shell.openParish('local-sandbox-parish');
  await assert.rejects(() => shell.submitGiveIntent(), /refused a charged/);
});
