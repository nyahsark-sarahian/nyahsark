import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {
  createLocalReviewIntent,
  deterministicOrderReviewFixtures,
  localIntentKindForException,
  normalizeOrderReview,
} from './common.js';

test('deterministic order fixtures cover return, correction, and refund review without live records', () => {
  const fixtures = deterministicOrderReviewFixtures();
  assert.deepEqual(fixtures.map((order) => order.order_number), ['DEMO-1001', 'DEMO-1002', 'DEMO-1003']);
  assert.deepEqual(fixtures.map((order) => order.service_exception.kind), ['return', 'correction', 'refund']);
  assert.ok(fixtures.every((order) => order.ui_fixture === true));
  assert.ok(fixtures.every((order) => /not an actual charge/i.test(order.payment_status)));
  assert.notEqual(fixtures[0], deterministicOrderReviewFixtures()[0]);
});

test('order review adapter bounds fields and masks direct customer details', () => {
  const model = normalizeOrderReview({
    id: 'order-123',
    order_number: 'ORDER-123\u0007',
    payment_status: 'paid',
    fulfillment_status: 'processing',
    total_cents: 3499,
    delivery: {
      service_reference: 'Ground',
      address: {recipient: 'Private Person', line1: '1 Private Street', city: 'Detroit', region: 'MI', country_code: 'US'},
    },
    provider_reference: 'provider-secret',
    lines: [{title: 'Artwork', configuration_label: 'Framed', quantity: 2}],
  });
  assert.equal(model.orderNumber, 'ORDER-123');
  assert.equal(model.customerSummary, 'Masked in this review');
  assert.equal(model.shippingSummary, 'Ground');
  assert.equal(model.totalCents, 3499);
  assert.deepEqual(model.lines[0], {title: 'Artwork', configuration: 'Framed', quantity: 2});
  const serialized = JSON.stringify(model);
  assert.doesNotMatch(serialized, /Private Person|Private Street|provider-secret/);
});

test('recorded exception state wins over fixture defaults and remains review-only data', () => {
  const model = normalizeOrderReview({
    id: 'recorded-order',
    order_number: 'RECORDED-1',
    service_exception: {
      kind: 'refund',
      reason: 'Damaged item',
      requested_action: 'Review partial refund',
      amount_cents: 1200,
      evidence: 'Photo reviewed by an authorized operator.',
      approval: 'Pending authorized approval',
    },
  });
  assert.equal(model.exception.source, 'recorded');
  assert.equal(model.exception.kind, 'refund');
  assert.equal(model.exception.amountCents, 1200);
  assert.equal(localIntentKindForException(model.exception.kind), 'refund_review');
});

test('local review intent requires a bounded note and explicit no-execution acknowledgement', () => {
  assert.deepEqual(createLocalReviewIntent({kind: '', note: 'long enough', confirmed: true}), {
    valid: false,
    field: 'intent_type',
    message: 'Choose a return, correction, or refund review intent.',
  });
  assert.equal(createLocalReviewIntent({kind: 'return_review', note: 'short', confirmed: true}).field, 'intent_note');
  assert.equal(createLocalReviewIntent({kind: 'correction_review', note: 'Authorized review note', confirmed: false}).field, 'intent_confirm');
  const result = createLocalReviewIntent({
    orderNumber: 'ORDER-123',
    kind: 'refund_review',
    note: 'Review the recorded evidence before any separately authorized action.',
    confirmed: true,
  });
  assert.equal(result.valid, true);
  assert.deepEqual(result.intent, {
    orderNumber: 'ORDER-123',
    kind: 'refund_review',
    note: 'Review the recorded evidence before any separately authorized action.',
    mode: 'local_review_only',
    persisted: false,
    executesExternalAction: false,
  });
});

test('order exception UI has no refund endpoint and retains canonical email-only account entry', () => {
  const html = readFileSync(new URL('./admin.html', import.meta.url), 'utf8');
  const javascript = readFileSync(new URL('./admin.js', import.meta.url), 'utf8');
  const common = readFileSync(new URL('./common.js', import.meta.url), 'utf8');
  const styles = readFileSync(new URL('./styles.css', import.meta.url), 'utf8');
  const adapter = common.slice(common.indexOf('const ORDER_REVIEW_INTENT_TYPES'));
  const intentHandler = javascript.slice(
    javascript.indexOf("$('#order-review-intent-form').addEventListener"),
    javascript.indexOf("$('#order-review-dialog').addEventListener('close'")
  );

  assert.match(html, /id="order-review-dialog"/);
  assert.match(html, /REVIEW ONLY · NO RETURN, CORRECTION OR REFUND IS EXECUTED/);
  assert.match(html, /Record review intent locally/);
  assert.match(html, /does not execute or authorize a return, correction or refund/i);
  assert.match(html, /id="sign-in"/);
  assert.match(html, /<label>Email<input name="email" type="email"/);
  assert.doesNotMatch(html, /Username or email/i);
  assert.match(html, /id="mfa-verification" hidden/);
  assert.match(html, /id="password-change-panel" hidden/);
  assert.match(javascript, /deterministicOrderReviewFixtures\(\)/);
  assert.match(javascript, /Nothing was sent, persisted, authorized or executed/);
  assert.doesNotMatch(intentHandler, /sendJSON|\bapi\(|fetch\(|privateFetch|XMLHttpRequest/);
  assert.doesNotMatch(adapter, /sendJSON|\bapi\(|fetch\(|privateFetch|XMLHttpRequest|\/api\//);
  assert.doesNotMatch(`${html}\n${adapter}\n${intentHandler}`, /issue refund|execute refund|refund-command|\/refunds?\b/i);
  assert.match(styles, /#order-review-dialog/);
  assert.match(styles, /@media\(max-width:560px\)[\s\S]*?\.order-review-actions button\{inline-size:100%\}/);
});

test('Catholic return-review queue is human review only and never executes a refund', () => {
  const html = readFileSync(new URL('./admin.html', import.meta.url), 'utf8');
  const javascript = readFileSync(new URL('./admin.js', import.meta.url), 'utf8');
  assert.match(html, /id="return-review-queue"/);
  assert.match(html, /Human review only/);
  assert.match(javascript, /\/api\/admin\/commerce\/return-reviews/);
  assert.match(javascript, /\/api\/admin\/commerce\/return-reviews\/decide/);
  assert.match(javascript, /No refund was executed/);
  assert.doesNotMatch(javascript, /execute_refund:\s*true/);
  assert.doesNotMatch(html, /execute refund|issue refund/i);
});

test('Catholic support-case queue is in-app only and never emails or refunds', () => {
  const html = readFileSync(new URL('./admin.html', import.meta.url), 'utf8');
  const javascript = readFileSync(new URL('./admin.js', import.meta.url), 'utf8');
  assert.match(html, /id="support-case-queue"/);
  assert.match(html, /In-app thread only/);
  assert.match(javascript, /\/api\/admin\/commerce\/support-cases/);
  assert.match(javascript, /\/api\/admin\/commerce\/support-cases\/messages/);
  assert.match(javascript, /\/api\/admin\/commerce\/support-cases\/resolve/);
  assert.match(javascript, /No email was sent/);
  assert.doesNotMatch(javascript, /live_email_sent:\s*true/);
  assert.doesNotMatch(html, /send email|issue refund/i);
});

test('Catholic staff-order queue filters origin, never moves storefront, and never refunds', () => {
  const html = readFileSync(new URL('./admin.html', import.meta.url), 'utf8');
  const javascript = readFileSync(new URL('./admin.js', import.meta.url), 'utf8');
  assert.match(html, /id="staff-order-queue"/);
  assert.match(html, /immutable Catholic storefront origin/);
  assert.match(javascript, /\/api\/admin\/commerce\/staff-orders/);
  assert.match(javascript, /\/api\/admin\/commerce\/staff-orders\/fulfillment/);
  assert.match(javascript, /\/api\/admin\/commerce\/staff-orders\/export/);
  assert.match(javascript, /Storefront origin was not moved/);
  assert.doesNotMatch(javascript, /execute_refund:\s*true/);
  assert.doesNotMatch(html, /execute refund|issue refund/i);
});
