import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DELEGATION_AUTHORITY_BASES,
  DELEGATION_CONSENT_VERSION,
  DELEGATION_RELATIONSHIPS,
  LOCAL_FIXTURE_REQUESTER_REF,
  buildDelegationPayload,
  validateDelegationPayload
} from '../src/delegation-policy.mjs';

test('Parish on-behalf delegation stays synthetic and does not dispatch', () => {
  assert.ok(DELEGATION_RELATIONSHIPS.some((item) => item.value === 'FAMILY'));
  assert.ok(DELEGATION_AUTHORITY_BASES.some((item) => item.value === 'DIRECT_PERMISSION'));
  const payload = buildDelegationPayload({
    delegationOperationId: 'pas-delegation-0001',
    subjectRef: 'PA-SUBJECT-LOCAL-0001',
    categoryId: 'parish-cat-aaaaaaaa',
    subcategoryId: 'homebound',
    relationship: 'FAMILY',
    authorityBasis: 'DIRECT_PERMISSION',
    delegationScope: 'SUBMIT_ONLY',
    delegationExpiry: 'AFTER_SUBMISSION',
    authorityConfirmed: true
  });
  assert.equal(payload.requesterRef, LOCAL_FIXTURE_REQUESTER_REF);
  assert.equal(payload.synthetic, true);
  assert.equal(payload.consent.version, DELEGATION_CONSENT_VERSION);
  assert.deepEqual(validateDelegationPayload(payload), {});
});
