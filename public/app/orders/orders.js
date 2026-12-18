import {authorizedJson, paintSurface, renderJourneyState, requestId, requireSession} from '../journey.js';
import {
  buildReturnReviewRequest,
  classifyCustomerOperation,
  normalizeCustomerOrder,
  normalizeOrderReference,
  orderStateLabels
} from '../../order-service.js';

const lookupForm = document.getElementById('order-lookup');
const returnForm = document.getElementById('return-form');
const supportForm = document.getElementById('support-form');
const LOOKUP_RECOVERY_MESSAGE = 'The order lookup could not be confirmed. Submit the same reference again on this open page. No payment is taken.';
const REVIEW_RECOVERY_MESSAGE = 'The return review could not be confirmed. Choose Request human review again on this open page to recover the original request safely. No refund is taken.';
const SUPPORT_RECOVERY_MESSAGE = 'The in-app support message could not be confirmed. Send the same message again on this open page. No email is sent.';
const ENDED_MESSAGE = 'Access has ended. The order is unavailable or your authorization is not active. No private details are displayed.';
const returnAttempt = {signature: null, key: null, reference: null, state: 'idle', requestId: ''};
const supportAttempt = {requestId: '', state: 'idle'};
let currentOrder = null;
let currentSupport = null;

function money(cents, currency) {
  if (!Number.isSafeInteger(cents)) return 'Not yet available';
  try { return new Intl.NumberFormat('en-US', {style: 'currency', currency}).format(cents / 100); }
  catch { return 'Not yet available'; }
}

function resetReturnAttempt() {
  returnAttempt.signature = null;
  returnAttempt.key = null;
  returnAttempt.reference = null;
  returnAttempt.state = 'idle';
  returnAttempt.requestId = '';
}

function resetSupportAttempt() {
  supportAttempt.requestId = '';
  supportAttempt.state = 'idle';
  currentSupport = null;
}

function clearOrder() {
  currentOrder = null;
  resetReturnAttempt();
  resetSupportAttempt();
  const facts = document.getElementById('order-facts');
  const lines = document.getElementById('order-lines');
  if (facts) {
    facts.hidden = true;
    facts.replaceChildren();
  }
  if (lines) {
    lines.hidden = true;
    lines.replaceChildren();
  }
  if (returnForm) returnForm.hidden = true;
  const unavailable = document.getElementById('return-unavailable');
  if (unavailable) unavailable.hidden = true;
  const check = document.getElementById('operation-check');
  if (check) check.hidden = true;
  const shipment = document.getElementById('order-shipment');
  if (shipment) shipment.hidden = true;
  const confirmation = document.getElementById('order-confirmation');
  if (confirmation) confirmation.hidden = true;
  const thread = document.getElementById('support-thread');
  if (thread) thread.hidden = true;
  const messages = document.getElementById('support-messages');
  if (messages) {
    messages.hidden = true;
    messages.replaceChildren();
  }
  paintSurface(
    document.getElementById('operation-result'),
    'empty',
    'No return-review operation is open. Live refund no. Live email no.'
  );
}

function endedAccess(message = ENDED_MESSAGE) {
  clearOrder();
  paintSurface(document.getElementById('order-result'), 'empty', message);
  renderJourneyState('empty', message, (node) => {
    const heading = document.createElement('h2');
    heading.textContent = 'Access has ended';
    const copy = document.createElement('p');
    copy.textContent = message;
    node.append(heading, copy);
  });
}

function renderFacts(order) {
  const facts = document.getElementById('order-facts');
  const labels = orderStateLabels(order);
  const rows = [
    ['Order', order.order_reference],
    ['Payment', order.pending_not_paid || order.financial_state === 'PENDING'
      ? 'Payment pending — not paid'
      : labels.financial],
    ['Fulfillment', labels.fulfillment],
    ['Merchandise', money(order.merchandise_subtotal_cents, order.currency)],
    ['Shipping', money(order.shipping_cents, order.currency)],
    ['Tax', money(order.tax_cents, order.currency)],
    ['Total', money(order.total_cents, order.currency)],
    ['Recipient', [
      order.recipient.name_masked,
      order.recipient.email_masked,
      order.recipient.locality,
      order.recipient.region,
      order.recipient.country
    ].filter(Boolean).join(' · ') || 'Recipient details are not available in this view.'],
    ['Shipment', order.shipment.source_verified
      ? [order.shipment.carrier_display_name, order.shipment.tracking_reference_masked].filter(Boolean).join(' · ') || 'Verified shipment update'
      : 'No verified carrier or tracking update is available.'],
    ['Review', order.return_review.state === 'NONE'
      ? 'No return or correction review is recorded.'
      : `Current review state · ${order.return_review.state.toLowerCase().replaceAll('_', ' ')}`],
    ['Support', order.support.seller_display_name
      ? `${order.support.seller_display_name}. ${order.support.policy_summary}`
      : order.support.policy_summary || 'Seller support terms are not yet available.']
  ];
  facts.replaceChildren();
  for (const [term, value] of rows) {
    const dt = document.createElement('dt');
    dt.textContent = term;
    const dd = document.createElement('dd');
    dd.textContent = value;
    facts.append(dt, dd);
  }
  facts.hidden = false;
  const lines = document.getElementById('order-lines');
  lines.replaceChildren(...order.lines.map((line) => {
    const item = document.createElement('li');
    item.textContent = [
      line.title,
      line.option_summary,
      `${line.quantity} × ${money(line.line_total_cents, order.currency)}`,
      line.seller_display_name ? `Seller · ${line.seller_display_name}` : 'Seller information not published'
    ].filter(Boolean).join(' · ');
    return item;
  }));
  lines.hidden = false;
}

function showOrder(order) {
  currentOrder = order;
  resetReturnAttempt();
  const labels = orderStateLabels(order);
  const summary = `${order.order_reference}. ${labels.financial}. ${labels.fulfillment}. Live refund no. Live email no. Hebrew inventory no.`;
  paintSurface(document.getElementById('order-result'), 'ready', summary);
  renderFacts(order);
  if (returnForm) returnForm.hidden = !order.return_eligible;
  const unavailable = document.getElementById('return-unavailable');
  if (unavailable) unavailable.hidden = order.return_eligible;
  const thread = document.getElementById('support-thread');
  if (thread) thread.hidden = false;
  renderJourneyState('ready', 'Catholic order loaded.', (node) => {
    const heading = document.createElement('h2');
    heading.textContent = 'Catholic order';
    const copy = document.createElement('p');
    copy.textContent = summary;
    node.append(heading, copy);
  });
  void loadShipment(order.order_reference);
  void loadConfirmation(order.order_reference);
  void loadSupportCase(order.order_reference);
}

async function loadOrder(orderRef) {
  const reference = normalizeOrderReference(orderRef);
  if (!reference) {
    clearOrder();
    paintSurface(document.getElementById('order-result'), 'error', 'Enter a valid order reference. No private record was requested.');
    renderJourneyState('error', 'Enter a valid order reference. No private record was requested.');
    return;
  }
  paintSurface(document.getElementById('order-result'), 'loading', 'Loading the authorized Catholic order…');
  renderJourneyState('loading', 'Loading the authorized Catholic order…');
  const detail = await authorizedJson(
    `/api/app/orders/item?order_ref=${encodeURIComponent(reference)}`
  );
  if (!requireSession(detail.response, detail.payload)) return;
  if ([403, 404, 410].includes(detail.response.status)) {
    endedAccess();
    return;
  }
  if (!detail.response.ok) {
    clearOrder();
    const message = detail.payload?.error || LOOKUP_RECOVERY_MESSAGE;
    paintSurface(document.getElementById('order-result'), 'error', message);
    renderJourneyState('error', message);
    return;
  }
  const order = normalizeCustomerOrder(detail.payload);
  if (!order || order.order_reference !== reference) {
    clearOrder();
    paintSurface(document.getElementById('order-result'), 'error', LOOKUP_RECOVERY_MESSAGE);
    renderJourneyState('error', LOOKUP_RECOVERY_MESSAGE);
    return;
  }
  showOrder({
    ...order,
    pending_not_paid: detail.payload.pending_not_paid === true || order.financial_state === 'PENDING'
  });
}

function showOperation(reference, message, {check = false} = {}) {
  paintSurface(document.getElementById('operation-result'), 'ready', message);
  const copy = document.getElementById('operation-result-copy');
  if (copy) copy.textContent = `${reference || 'Reference not yet available'}. ${message}`;
  const checkButton = document.getElementById('operation-check');
  if (checkButton) checkButton.hidden = !check;
}

async function loadReturnQueue() {
  const panel = document.getElementById('review-queue');
  if (!panel) return;
  paintSurface(panel, 'loading', 'Loading Catholic return reviews…');
  const listed = await authorizedJson('/api/app/orders/return-reviews');
  if (!requireSession(listed.response, listed.payload)) return;
  if (listed.response.status === 403) {
    paintSurface(panel, 'empty', 'The review queue is for the owner. No refund is taken.');
    return;
  }
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Return reviews could not be loaded.');
    return;
  }
  paintSurface(
    panel,
    listed.payload.items?.length ? 'ready' : 'empty',
    listed.payload.items?.length
      ? `${listed.payload.items.map((item) => `${item.order_reference} ${item.state}`).join(', ')}. Live refund no. Live email no.`
      : 'No Catholic return review is waiting. A decision does not refund or email anyone.'
  );
}

document.getElementById('review-decision-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const {response, payload: result} = await authorizedJson('/api/app/orders/return-reviews/decision', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('return-decision'),
        review_id: form.elements.namedItem('review_id').value,
        decision: form.elements.namedItem('decision').value,
        decision_note: form.elements.namedItem('decision_note').value
      })
    });
    if (!requireSession(response, result)) return;
    paintSurface(
      document.getElementById('review-queue'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Decision recorded. No refund was taken and no email was sent.'
        : (result?.error || 'Return decision could not be recorded.')
    );
    if (response.ok) await loadReturnQueue();
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('return-review-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const state = form.elements.namedItem('state').value;
    const {response, payload} = await authorizedJson(`/api/app/orders/return-reviews/open?state=${encodeURIComponent(state)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('review-queue'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Visible return reviews read. The order and the note stay hidden. No refund is taken.'
        : (payload?.error || 'The visible return reviews could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('return-review-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload: result} = await authorizedJson(`/api/app/orders/return-reviews/command?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, result)) return;
    paintSurface(
      document.getElementById('review-queue'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Review request read. No refund was taken and no email was sent.'
        : (result?.error || 'The return review request could not be opened.')
    );
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('review-decision-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload: result} = await authorizedJson(`/api/app/orders/return-reviews/decision?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, result)) return;
    paintSurface(
      document.getElementById('review-queue'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Decision read. No refund was taken and no email was sent.'
        : (result?.error || 'The return decision could not be opened.')
    );
  } finally {
    submit.disabled = false;
  }
});

async function submitReturnReview(form) {
  if (!currentOrder || returnAttempt.state === 'unknown' || returnAttempt.state === 'processing') return;
  const values = new FormData(form);
  const body = buildReturnReviewRequest(currentOrder, {
    resolution: values.get('resolution'),
    details: values.get('details')
  }, returnAttempt);
  const validation = document.getElementById('return-validation');
  if (!body) {
    if (validation) validation.textContent = 'Choose a request type and enter at least 12 characters of supporting detail.';
    return;
  }
  if (validation) validation.textContent = '';
  if (!returnAttempt.requestId) returnAttempt.requestId = requestId('cordrev');
  returnAttempt.state = 'processing';
  const submit = document.getElementById('return-submit');
  if (submit) submit.disabled = true;
  try {
    const outcome = await authorizedJson('/api/app/orders/return-reviews', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({
        request_id: returnAttempt.requestId,
        order_ref: currentOrder.order_reference,
        expected_version: body.expected_version,
        resolution: body.resolution,
        details: body.details
      })
    });
    if (!requireSession(outcome.response, outcome.payload)) return;
    if (outcome.response.status === 409) {
      returnAttempt.state = 'conflict';
      paintSurface(document.getElementById('order-result'), 'error', 'This record has changed. Reload the current order before trying again.');
      renderJourneyState('error', 'This record has changed. Reload the current order before trying again.');
      return;
    }
    if ([403, 404, 410].includes(outcome.response.status)) {
      endedAccess();
      return;
    }
    if (outcome.response.status === 400) {
      returnAttempt.state = 'correction';
      returnAttempt.signature = null;
      returnAttempt.key = null;
      returnAttempt.requestId = '';
      if (validation) validation.textContent = outcome.payload?.error || 'Check the requested resolution and supporting details. Nothing was submitted.';
      return;
    }
    if (!outcome.response.ok) {
      returnAttempt.state = 'unknown';
      showOperation(returnAttempt.reference, REVIEW_RECOVERY_MESSAGE, {check: Boolean(returnAttempt.reference)});
      renderJourneyState('error', REVIEW_RECOVERY_MESSAGE);
      return;
    }
    const classified = classifyCustomerOperation(outcome.payload);
    if (classified.state === 'invalid') {
      returnAttempt.state = 'unknown';
      showOperation(returnAttempt.reference, REVIEW_RECOVERY_MESSAGE, {check: Boolean(returnAttempt.reference)});
      renderJourneyState('error', REVIEW_RECOVERY_MESSAGE);
      return;
    }
    returnAttempt.reference = classified.reference;
    returnAttempt.state = classified.state;
    const message = classified.state === 'received'
      ? 'The review request was received. This is not approval, a refund, or a shipment change. Live refund no. Live email no.'
      : classified.state === 'failed'
        ? 'The review request was not accepted. No return, refund, or shipment change occurred.'
        : 'The request is processing. Do not submit it again; check this same operation. Live refund no.';
    showOperation(classified.reference, message, {check: classified.state === 'processing'});
    if (submit) submit.disabled = classified.state === 'processing' || classified.state === 'unknown';
  } catch {
    returnAttempt.state = 'unknown';
    showOperation(returnAttempt.reference, REVIEW_RECOVERY_MESSAGE, {check: Boolean(returnAttempt.reference)});
    renderJourneyState('error', REVIEW_RECOVERY_MESSAGE);
  } finally {
    if (submit && returnAttempt.state !== 'processing' && returnAttempt.state !== 'unknown' && returnAttempt.state !== 'received') {
      submit.disabled = false;
    }
    if (submit && returnAttempt.state === 'correction') submit.disabled = false;
  }
}

async function checkOperation() {
  if (!returnAttempt.reference) return;
  const button = document.getElementById('operation-check');
  if (button) button.disabled = true;
  try {
    const detail = await authorizedJson(
      `/api/app/orders/operation?operation_reference=${encodeURIComponent(returnAttempt.reference)}`
    );
    if (!requireSession(detail.response, detail.payload)) return;
    if ([403, 404, 410].includes(detail.response.status)) {
      endedAccess();
      return;
    }
    if (!detail.response.ok) throw new Error('unknown');
    const classified = classifyCustomerOperation(detail.payload);
    if (classified.state === 'received') {
      returnAttempt.state = 'received';
      showOperation(classified.reference, 'The review request was received. It remains a review request, not approval or a refund.');
    } else if (classified.state === 'processing') {
      returnAttempt.state = 'processing';
      showOperation(classified.reference, 'The request is still processing. Do not submit another request.', {check: true});
    } else {
      throw new Error('unknown');
    }
  } catch {
    showOperation(returnAttempt.reference, REVIEW_RECOVERY_MESSAGE, {check: true});
    renderJourneyState('error', REVIEW_RECOVERY_MESSAGE);
  } finally {
    if (button) button.disabled = false;
  }
}

lookupForm?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const submit = lookupForm.querySelector('button[type="submit"]');
  if (submit) submit.disabled = true;
  try {
    await loadOrder(new FormData(lookupForm).get('order_ref'));
  } catch {
    clearOrder();
    paintSurface(document.getElementById('order-result'), 'error', LOOKUP_RECOVERY_MESSAGE);
    renderJourneyState('error', LOOKUP_RECOVERY_MESSAGE);
  } finally {
    if (submit) submit.disabled = false;
  }
});

returnForm?.addEventListener('submit', async (event) => {
  event.preventDefault();
  await submitReturnReview(returnForm);
});

document.getElementById('operation-check')?.addEventListener('click', () => {
  void checkOperation();
});

function renderSupportCase(payload) {
  currentSupport = payload && typeof payload === 'object' ? payload : null;
  const copy = document.getElementById('support-thread-copy');
  const messages = document.getElementById('support-messages');
  const subjectLabel = document.getElementById('support-subject-label');
  const subjectInput = document.getElementById('support-subject');
  const submit = document.getElementById('support-submit');
  const closed = currentSupport && (currentSupport.status === 'RESOLVED' || currentSupport.status === 'CLOSED');
  const open = currentSupport && currentSupport.status && currentSupport.status !== 'NONE';
  if (copy) {
    copy.textContent = !currentSupport || currentSupport.status === 'NONE'
      ? 'No Catholic support case is open for this order. Live email no. Live refund no.'
      : `Case ${currentSupport.status.toLowerCase().replaceAll('_', ' ')}. Live email no. Live refund no.`;
  }
  if (messages) {
    const items = Array.isArray(currentSupport?.messages) ? currentSupport.messages : [];
    messages.replaceChildren(...items.map((item) => {
      const row = document.createElement('li');
      row.textContent = `${item.author_role === 'STAFF' ? 'Staff' : 'You'} · ${item.body_summary || ''}`;
      return row;
    }));
    messages.hidden = items.length === 0;
  }
  if (subjectLabel) subjectLabel.hidden = Boolean(open);
  if (subjectInput) {
    subjectInput.required = !open;
    subjectInput.disabled = Boolean(open);
  }
  if (submit) submit.disabled = Boolean(closed);
}

async function loadShipment(orderRef) {
  const panel = document.getElementById('order-shipment');
  if (!panel) return;
  panel.hidden = false;
  const copy = document.getElementById('order-shipment-copy');
  const detail = await authorizedJson(
    `/api/app/orders/shipment?order_ref=${encodeURIComponent(orderRef)}`
  );
  if (!requireSession(detail.response, detail.payload)) return;
  if ([403, 404, 410].includes(detail.response.status)) {
    endedAccess();
    return;
  }
  if (!detail.response.ok || !detail.payload) {
    if (copy) copy.textContent = 'Shipment tracking is unavailable. Tracking numbers are not invented.';
    return;
  }
  if (detail.payload.carrier_api_called === true || detail.payload.live_carrier_tracking === true) {
    if (copy) copy.textContent = 'Shipment tracking is unavailable because a live carrier call was claimed.';
    return;
  }
  if (detail.payload.status === 'NONE') {
    if (copy) copy.textContent = 'No recorded Catholic shipment is open for this order. Tracking numbers are not invented. Live carrier tracking is off.';
    return;
  }
  if (copy) {
    copy.textContent = `${detail.payload.status}. ${detail.payload.carrier_code || 'Carrier recorded'} ${detail.payload.tracking_reference_masked || ''}. Live carrier tracking off.`;
  }
}

async function loadConfirmation(orderRef) {
  const panel = document.getElementById('order-confirmation');
  if (!panel) return;
  panel.hidden = false;
  const copy = document.getElementById('order-confirmation-copy');
  const detail = await authorizedJson(
    `/api/app/orders/confirmation?order_ref=${encodeURIComponent(orderRef)}`
  );
  if (!requireSession(detail.response, detail.payload)) return;
  if ([403, 404, 410].includes(detail.response.status)) {
    endedAccess();
    return;
  }
  if (!detail.response.ok || !detail.payload) {
    if (copy) copy.textContent = 'Order confirmation is unavailable. Live email no.';
    return;
  }
  if (detail.payload.live_email_sent === true) {
    if (copy) copy.textContent = 'Order confirmation is unavailable because a live email was claimed.';
    return;
  }
  if (detail.payload.status === 'NONE') {
    if (copy) copy.textContent = 'No confirmation is queued for this order. Live email no. Payment instrument data is not shown.';
    return;
  }
  if (copy) {
    copy.textContent = `${detail.payload.status}. ${detail.payload.payload_summary || 'Queued in the email outbox.'} Live email no.`;
  }
}

async function loadSupportCase(orderRef) {
  const thread = document.getElementById('support-thread');
  if (!thread) return;
  const detail = await authorizedJson(
    `/api/app/orders/support-case?order_ref=${encodeURIComponent(orderRef)}`
  );
  if (!requireSession(detail.response, detail.payload)) return;
  if ([403, 404, 410].includes(detail.response.status)) {
    endedAccess();
    return;
  }
  if (!detail.response.ok) {
    renderSupportCase({status: 'NONE', messages: []});
    return;
  }
  renderSupportCase(detail.payload);
}

async function submitSupport(form) {
  if (!currentOrder || supportAttempt.state === 'processing') return;
  const values = new FormData(form);
  const bodySummary = String(values.get('body_summary') || '').trim();
  const subjectSummary = String(values.get('subject_summary') || '').trim();
  const validation = document.getElementById('support-validation');
  const open = currentSupport && currentSupport.status && currentSupport.status !== 'NONE';
  if (!bodySummary || (!open && subjectSummary.length < 4)) {
    if (validation) validation.textContent = 'Enter a subject and message. Nothing was submitted.';
    return;
  }
  if (validation) validation.textContent = '';
  if (!supportAttempt.requestId) supportAttempt.requestId = requestId(open ? 'csupmsg' : 'csupcase');
  supportAttempt.state = 'processing';
  const submit = document.getElementById('support-submit');
  if (submit) submit.disabled = true;
  try {
    const path = open ? '/api/app/orders/support-cases/messages' : '/api/app/orders/support-cases';
    const body = open
      ? {request_id: supportAttempt.requestId, order_ref: currentOrder.order_reference, body_summary: bodySummary}
      : {
        request_id: supportAttempt.requestId,
        order_ref: currentOrder.order_reference,
        subject_summary: subjectSummary,
        body_summary: bodySummary
      };
    const outcome = await authorizedJson(path, {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify(body)
    });
    if (!requireSession(outcome.response, outcome.payload)) return;
    if ([403, 404, 410].includes(outcome.response.status)) {
      endedAccess();
      return;
    }
    if (outcome.response.status === 409) {
      supportAttempt.state = 'conflict';
      if (validation) validation.textContent = outcome.payload?.error || 'This case cannot accept another message.';
      return;
    }
    if (outcome.response.status === 400) {
      supportAttempt.state = 'correction';
      supportAttempt.requestId = '';
      if (validation) validation.textContent = outcome.payload?.error || 'Check the support message. Nothing was submitted.';
      return;
    }
    if (!outcome.response.ok) {
      supportAttempt.state = 'unknown';
      if (validation) validation.textContent = SUPPORT_RECOVERY_MESSAGE;
      return;
    }
    supportAttempt.state = 'received';
    supportAttempt.requestId = '';
    form.reset();
    await loadSupportCase(currentOrder.order_reference);
  } catch {
    supportAttempt.state = 'unknown';
    if (validation) validation.textContent = SUPPORT_RECOVERY_MESSAGE;
  } finally {
    if (submit && supportAttempt.state !== 'processing') submit.disabled = false;
  }
}

document.getElementById('support-message-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const messageStatus = document.getElementById('support-message-open-status');
  button.disabled = true;
  try {
    const selected = form.elements.status.value;
    const query = selected ? `?status=${encodeURIComponent(selected)}` : '';
    const {response, payload} = await authorizedJson(`/api/app/orders/support-cases/messages/open${query}`);
    if (!requireSession(response, payload)) return;
    if (messageStatus) {
      messageStatus.textContent = response.ok
        ? 'Stored support messages listed. The message stays hidden. No email was sent.'
        : (payload?.error || 'Stored support messages could not be listed.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('support-message-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/orders/support-cases/messages/command?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('staff-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Support message command read. The message stays hidden. No email was sent and no refund was taken.'
        : (payload?.error || 'The support message could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

supportForm?.addEventListener('submit', async (event) => {
  event.preventDefault();
  await submitSupport(supportForm);
});

async function loadEngravingList() {
  const panel = document.getElementById('engraving-list');
  if (!panel) return;
  paintSurface(panel, 'loading', 'Loading Catholic engraving limits…');
  const listed = await authorizedJson('/api/app/orders/engraving');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Engraving limits could not be loaded.');
    return;
  }
  const kind = listed.payload.state === 'empty' ? 'empty' : 'ready';
  paintSurface(
    panel,
    kind,
    kind === 'empty'
      ? 'No Catholic engraving limit is listed. This check does not place an order or take payment.'
      : `${listed.payload.items.map((item) => item.profile_code).join(', ')}. Payment stays off.`
  );
}

async function openEngraving(profileCode) {
  const panel = document.getElementById('engraving-history');
  paintSurface(panel, 'loading', 'Loading engraving limit…');
  const detail = await authorizedJson(
    `/api/app/orders/engraving/profile?profile_code=${encodeURIComponent(profileCode)}`
  );
  if (!requireSession(detail.response, detail.payload)) return;
  if (!detail.response.ok) {
    paintSurface(panel, 'error', detail.payload?.error || 'Engraving limit could not be loaded.');
    return;
  }
  paintSurface(
    panel,
    'ready',
    `${detail.payload.label}. Up to ${detail.payload.max_chars} characters. Payment stays off.`
  );
}

document.getElementById('engraving-validate-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const validationRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload: result} = await authorizedJson(`/api/app/orders/engraving/validate/command?request_id=${encodeURIComponent(validationRequestId)}`);
    if (!requireSession(response, result)) return;
    paintSurface(
      document.getElementById('engraving-history'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Validation command read. The inscription stays hidden. The saved profile command stays a profile.'
        : (result?.error || 'The validation command could not be opened.')
    );
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('engraving-validate-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const {response, payload: result} = await authorizedJson('/api/app/orders/engraving/validate', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('engraving-validate'),
        profile_code: form.elements.namedItem('profile_code').value,
        text: form.elements.namedItem('text').value
      })
    });
    if (!requireSession(response, result)) return;
    paintSurface(
      document.getElementById('engraving-history'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Engraving check recorded. No order was placed and no payment was taken.'
        : (result?.error || 'The engraving check could not be recorded.')
    );
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('review-escalation-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const stage = form.elements.namedItem('stage').value;
    const {response, payload} = await authorizedJson(`/api/app/orders/review-escalations/open?stage=${encodeURIComponent(stage)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('review-escalation-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Visible consultations read. The assessment and the note stay hidden. No listing is published.'
        : (payload?.error || 'The visible consultations could not be read.')
    );
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('review-escalation-list-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const assessmentId = form.elements.namedItem('assessment_id').value;
    const {response, payload: result} = await authorizedJson(`/api/app/orders/review-escalations?assessment_id=${encodeURIComponent(assessmentId)}`);
    if (!requireSession(response, result)) return;
    paintSurface(
      document.getElementById('review-escalation-list'),
      response.ok ? (result?.state === 'empty' ? 'empty' : 'ready') : 'error',
      response.ok
        ? (result?.state === 'empty'
          ? 'No consultation is recorded. The listing stays unpublished.'
          : 'Consultations are recorded. The listing stays unpublished and no payment was taken.')
        : (result?.error || 'The consultations could not be opened.')
    );
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('review-escalation-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const {response, payload: result} = await authorizedJson('/api/app/orders/review-escalations', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('review-escalation'),
        assessment_id: form.elements.namedItem('assessment_id').value,
        stage: form.elements.namedItem('stage').value,
        outcome: form.elements.namedItem('outcome').value,
        reviewer_role: form.elements.namedItem('reviewer_role').value,
        note: form.elements.namedItem('note').value
      })
    });
    if (!requireSession(response, result)) return;
    paintSurface(
      document.getElementById('review-escalation-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Consultation recorded. The listing stays unpublished and no payment was taken.'
        : (result?.error || 'The consultation could not be recorded.')
    );
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('review-escalation-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload: result} = await authorizedJson(`/api/app/orders/review-escalations?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, result)) return;
    paintSurface(
      document.getElementById('review-escalation-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Consultation opened. The note stays hidden and no payment was taken.'
        : (result?.error || 'The consultation could not be opened.')
    );
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('assessment-review-list-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const revisionId = form.elements.namedItem('revision_id').value;
    const {response, payload: result} = await authorizedJson(`/api/app/orders/assessments?revision_id=${encodeURIComponent(revisionId)}`);
    if (!requireSession(response, result)) return;
    paintSurface(
      document.getElementById('assessment-review-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Assessment opened. The listing stays unpublished and no payment was taken.'
        : (result?.error || 'The assessment could not be opened.')
    );
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('active-assessment-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const revisionId = form.elements.namedItem('revision_id').value;
    const {response, payload: result} = await authorizedJson(`/api/app/orders/assessments/active?revision_id=${encodeURIComponent(revisionId)}`);
    if (!requireSession(response, result)) return;
    paintSurface(
      document.getElementById('assessment-review-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Active assessment opened. The listing stays unpublished and no theological question was decided.'
        : (result?.error || 'The active assessment could not be opened.')
    );
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('assessment-review-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const {response, payload: result} = await authorizedJson('/api/app/orders/assessments/review', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('assessment-review'),
        assessment_id: form.elements.namedItem('assessment_id').value,
        decision: 'request_information',
        note: form.elements.namedItem('note').value
      })
    });
    if (!requireSession(response, result)) return;
    paintSurface(
      document.getElementById('assessment-review-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Information requested. The listing stays unpublished and no payment was taken.'
        : (result?.error || 'The information request could not be recorded.')
    );
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('assessment-review-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload: result} = await authorizedJson(`/api/app/orders/assessments/review?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, result)) return;
    paintSurface(
      document.getElementById('assessment-review-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Information request opened. The note stays hidden and no payment was taken.'
        : (result?.error || 'The information request could not be opened.')
    );
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('disclosure-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const revisionId = form.elements.namedItem('revision_id').value;
    const {response, payload: result} = await authorizedJson(`/api/app/orders/disclosures?revision_id=${encodeURIComponent(revisionId)}`);
    if (!requireSession(response, result)) return;
    paintSurface(
      document.getElementById('disclosure-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Seller disclosure opened. No theological question was decided and the listing stays unpublished.'
        : (result?.error || 'The disclosure could not be opened.')
    );
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('archive-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const {response, payload: result} = await authorizedJson('/api/app/orders/archive', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('draft-archive'),
        artwork_id: form.elements.namedItem('artwork_id').value,
        expected_version: Number(form.elements.namedItem('expected_version').value)
      })
    });
    if (!requireSession(response, result)) return;
    paintSurface(
      document.getElementById('archive-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Draft archived. The listing stays unpublished and no payment was taken.'
        : (result?.error || 'The draft could not be archived.')
    );
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('archive-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload: result} = await authorizedJson(`/api/app/orders/archive/recorded?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, result)) return;
    paintSurface(
      document.getElementById('archive-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored archive command read. The artwork stays hidden. No listing was published and no payment was taken.'
        : (result?.error || 'The stored archive command could not be read.')
    );
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('archive-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload: result} = await authorizedJson(`/api/app/orders/archive?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, result)) return;
    paintSurface(
      document.getElementById('archive-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Archived draft opened. The artwork id stays hidden and no payment was taken.'
        : (result?.error || 'The archived draft could not be opened.')
    );
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('restore-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const {response, payload: result} = await authorizedJson('/api/app/orders/archive/restore', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('draft-restore'),
        artwork_id: form.elements.namedItem('artwork_id').value,
        expected_version: Number(form.elements.namedItem('expected_version').value)
      })
    });
    if (!requireSession(response, result)) return;
    paintSurface(
      document.getElementById('archive-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Draft restored. The listing stays unpublished and no payment was taken.'
        : (result?.error || 'The draft could not be restored.')
    );
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('restore-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload: result} = await authorizedJson(`/api/app/orders/archive/restore/recorded?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, result)) return;
    paintSurface(
      document.getElementById('archive-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored restore command read. The artwork stays hidden. No listing was published and no payment was taken.'
        : (result?.error || 'The stored restore command could not be read.')
    );
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('restore-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload: result} = await authorizedJson(`/api/app/orders/archive/restore?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, result)) return;
    paintSurface(
      document.getElementById('archive-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Restored draft opened. No artwork id was shown and no payment was taken.'
        : (result?.error || 'The restored draft could not be opened.')
    );
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('preview-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const artworkId = form.elements.namedItem('artwork_id').value;
    const {response, payload: result} = await authorizedJson(`/api/app/orders/archive/preview?artwork_id=${encodeURIComponent(artworkId)}`);
    if (!requireSession(response, result)) return;
    paintSurface(
      document.getElementById('archive-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Draft readiness opened. The listing stays unpublished and no payment was taken.'
        : (result?.error || 'The draft readiness could not be opened.')
    );
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('draft-list-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const params = new URLSearchParams({status: form.elements.namedItem('status').value});
    const q = form.elements.namedItem('q').value.trim();
    if (q) params.set('q', q);
    const {response, payload: result} = await authorizedJson(`/api/app/orders/archive/list?${params.toString()}`);
    if (!requireSession(response, result)) return;
    paintSurface(
      document.getElementById('archive-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Draft list opened. Listings stay unpublished and no payment was taken.'
        : (result?.error || 'The draft list could not be opened.')
    );
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('draft-save-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const {response, payload: result} = await authorizedJson('/api/app/orders/archive/draft', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('draft-save'),
        client_id: form.elements.namedItem('client_id').value,
        title: form.elements.namedItem('title').value
      })
    });
    if (!requireSession(response, result)) return;
    paintSurface(
      document.getElementById('archive-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Draft saved. The listing stays unpublished and no payment was taken.'
        : (result?.error || 'The draft could not be saved.')
    );
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('draft-save-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload: result} = await authorizedJson(`/api/app/orders/archive/draft?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, result)) return;
    paintSurface(
      document.getElementById('archive-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Saved draft opened. The title stays hidden and no payment was taken.'
        : (result?.error || 'The saved draft could not be opened.')
    );
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('reconciliation-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const {response, payload: result} = await authorizedJson('/api/app/orders/reconciliation');
    if (!requireSession(response, result)) return;
    paintSurface(
      document.getElementById('archive-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Local readiness opened. No listing was published and no payment was taken.'
        : (result?.error || 'Local readiness could not be opened.')
    );
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('store-order-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const orderedArtworkIds = form.elements.namedItem('ordered_artwork_ids').value
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);
    const {response, payload: result} = await authorizedJson('/api/app/orders/store-order', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('store-order'),
        expected_version: Number(form.elements.namedItem('expected_version').value),
        ordered_artwork_ids: orderedArtworkIds
      })
    });
    if (!requireSession(response, result)) return;
    paintSurface(
      document.getElementById('archive-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Store order saved. No listing was published and no payment was taken.'
        : (result?.error || 'The store order could not be saved.')
    );
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('store-order-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload: result} = await authorizedJson(`/api/app/orders/store-order/recorded?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, result)) return;
    paintSurface(
      document.getElementById('archive-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored store order read. Artwork ids stay hidden. No listing was published and no payment was taken.'
        : (result?.error || 'The stored store order could not be read.')
    );
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('store-order-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload: result} = await authorizedJson(`/api/app/orders/store-order?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, result)) return;
    paintSurface(
      document.getElementById('archive-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Store order read opened. No artwork ids were shown and no payment was taken.'
        : (result?.error || 'The store order could not be read.')
    );
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('draft-check-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const {response, payload: result} = await authorizedJson('/api/app/orders/draft-check', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('draft-check'),
        offered_for_sale: form.elements.namedItem('offered_for_sale').checked === true
      })
    });
    if (!requireSession(response, result)) return;
    paintSurface(
      document.getElementById('archive-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Draft check opened. No title was saved, no listing was published, and no payment was taken.'
        : (result?.error || 'The draft could not be checked.')
    );
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('draft-check-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload: result} = await authorizedJson(`/api/app/orders/draft-check?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, result)) return;
    paintSurface(
      document.getElementById('archive-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Draft check read opened. No listing was published and no payment was taken.'
        : (result?.error || 'The draft check could not be read.')
    );
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('legacy-catalog-count-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const {response, payload: result} = await authorizedJson('/api/app/catalog/legacy-count');
    if (!requireSession(response, result)) return;
    paintSurface(
      document.getElementById('archive-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Private catalog count opened. No title was shown and no listing was published.'
        : (result?.error || 'The private catalog count could not be opened.')
    );
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('legacy-catalog-item-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const stableId = form.elements.namedItem('stable_id').value.trim();
    const {response, payload: result} = await authorizedJson(`/api/app/catalog/legacy-item?stable_id=${encodeURIComponent(stableId)}`);
    if (!requireSession(response, result)) return;
    paintSurface(
      document.getElementById('archive-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Private catalog row opened. No title was shown and no listing was published.'
        : (result?.error || 'The private catalog row could not be opened.')
    );
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('catalog-public-scope-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const {response, payload: result} = await authorizedJson('/api/app/catalog/public-scope?slug=catholic-christian');
    if (!requireSession(response, result)) return;
    paintSurface(
      document.getElementById('archive-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Catholic catalog scope opened. No goods were listed and no listing was published.'
        : (result?.error || 'The Catholic catalog scope could not be opened.')
    );
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('catalog-membership-count-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const {response, payload: result} = await authorizedJson('/api/app/catalog/membership-count?storefront_key=CATHOLIC_CHRISTIAN');
    if (!requireSession(response, result)) return;
    paintSurface(
      document.getElementById('archive-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Catholic catalog membership count opened. No title was shown and no listing was published.'
        : (result?.error || 'The Catholic catalog membership count could not be opened.')
    );
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('catalog-search-scope-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const {response, payload: result} = await authorizedJson('/api/app/catalog/search-scope?storefront_key=CATHOLIC_CHRISTIAN');
    if (!requireSession(response, result)) return;
    paintSurface(
      document.getElementById('archive-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Catholic catalog search scope opened. No goods were listed and no faith was inferred.'
        : (result?.error || 'The Catholic catalog search scope could not be opened.')
    );
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('commerce-storefront-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const {response, payload: result} = await authorizedJson('/api/app/orders/commerce-storefront?storefront_key=CATHOLIC_CHRISTIAN');
    if (!requireSession(response, result)) return;
    paintSurface(
      document.getElementById('archive-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Catholic commerce gate opened. No order was created and no payment was taken.'
        : (result?.error || 'The Catholic commerce gate could not be opened.')
    );
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('ai-budget-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const {response, payload: result} = await authorizedJson('/api/app/orders/ai-budget');
    if (!requireSession(response, result)) return;
    paintSurface(
      document.getElementById('archive-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? `Image budget opened. ${result.remaining_images} image requests remain. No model was called and no payment was taken.`
        : (result?.error || 'The image budget could not be opened.')
    );
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('ai-budget-policy-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const {response, payload: result} = await authorizedJson('/api/app/orders/ai-budget/policy');
    if (!requireSession(response, result)) return;
    paintSurface(
      document.getElementById('archive-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? `Image ceiling opened. ${result.monthly_image_cap} image requests are allowed this month. No model was called and no payment was taken.`
        : (result?.error || 'The image ceiling could not be opened.')
    );
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('ai-budget-month-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const {response, payload: result} = await authorizedJson('/api/app/orders/ai-budget/month');
    if (!requireSession(response, result)) return;
    paintSurface(
      document.getElementById('archive-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? `Image month opened for ${result.month_utc}. No model was called and no payment was taken.`
        : (result?.error || 'The image month could not be opened.')
    );
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('ai-assist-capabilities-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const {response, payload: result} = await authorizedJson('/api/app/orders/ai-assist/capabilities');
    if (!requireSession(response, result)) return;
    paintSurface(
      document.getElementById('archive-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Listing assist readiness opened. No model was called and no listing was published.'
        : (result?.error || 'Listing assist readiness could not be opened.')
    );
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('ai-budget-fail-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const {response, payload: result} = await authorizedJson('/api/app/orders/ai-budget/fail', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('ai-budget-fail'),
        reservation_id: form.elements.namedItem('reservation_id').value
      })
    });
    if (!requireSession(response, result)) return;
    paintSurface(
      document.getElementById('archive-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Image request closed as failed. No model was called and no payment was taken.'
        : (result?.error || 'The image request could not be closed.')
    );
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('ai-budget-fail-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload: result} = await authorizedJson(`/api/app/orders/ai-budget/fail?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, result)) return;
    paintSurface(
      document.getElementById('archive-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Failed image request opened. No model was called and no payment was taken.'
        : (result?.error || 'The failed image request could not be opened.')
    );
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('engraving-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const profileCode = form.elements.namedItem('profile_code').value;
    const {response, payload: result} = await authorizedJson('/api/app/orders/engraving/preview', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('engraving-check'),
        profile_code: profileCode,
        text: form.elements.namedItem('text').value
      })
    });
    if (!requireSession(response, result)) return;
    if (!response.ok) {
      paintSurface(document.getElementById('engraving-history'), 'error', result?.error || 'Engraving text could not be checked.');
      return;
    }
    paintSurface(
      document.getElementById('engraving-history'),
      'ready',
      `${result.status}. ${result.character_count} characters. Payment stays off. No order was placed.`
    );
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('engraving-profile-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const profileCode = form.elements.namedItem('profile_code').value;
    const {response, payload: result} = await authorizedJson('/api/app/orders/engraving', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('engraving-limit'),
        profile_code: profileCode,
        label: form.elements.namedItem('label').value,
        max_chars: Number(form.elements.namedItem('max_chars').value),
        allowed_charset: form.elements.namedItem('allowed_charset').value
      })
    });
    if (!requireSession(response, result)) return;
    if (!response.ok) {
      paintSurface(document.getElementById('engraving-history'), 'error', result?.error || 'Engraving limit could not be saved.');
      return;
    }
    await loadEngravingList();
    await openEngraving(profileCode);
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('engraving-profile-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload: result} = await authorizedJson(`/api/app/orders/engraving?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, result)) return;
    paintSurface(
      document.getElementById('engraving-history'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Engraving limit read. The label stays hidden and no order was placed.'
        : (result?.error || 'The engraving limit could not be opened.')
    );
  } finally {
    submit.disabled = false;
  }
});

async function loadApparelList() {
  const panel = document.getElementById('apparel-list');
  if (!panel) return;
  paintSurface(panel, 'loading', 'Loading Catholic apparel sizes…');
  const listed = await authorizedJson('/api/app/orders/apparel');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Apparel sizes could not be loaded.');
    return;
  }
  const kind = listed.payload.state === 'empty' ? 'empty' : 'ready';
  paintSurface(
    panel,
    kind,
    kind === 'empty'
      ? 'No Catholic apparel size is listed. This does not place an order or set a price.'
      : `${listed.payload.items.map((item) => item.option_code).join(', ')}. Payment stays off.`
  );
}

async function openApparel(optionCode) {
  const panel = document.getElementById('apparel-history');
  paintSurface(panel, 'loading', 'Loading apparel size…');
  const detail = await authorizedJson(
    `/api/app/orders/apparel/option?option_code=${encodeURIComponent(optionCode)}`
  );
  if (!requireSession(detail.response, detail.payload)) return;
  if (!detail.response.ok) {
    paintSurface(panel, 'error', detail.payload?.error || 'Apparel size could not be loaded.');
    return;
  }
  paintSurface(
    panel,
    'ready',
    `${detail.payload.label}. ${detail.payload.size_code} / ${detail.payload.color_code}. Payment stays off.`
  );
}

document.getElementById('apparel-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const {response, payload: result} = await authorizedJson('/api/app/orders/apparel/check', {
      method: 'POST',
      body: JSON.stringify({
        size_code: form.elements.namedItem('size_code').value,
        color_code: form.elements.namedItem('color_code').value
      })
    });
    if (!requireSession(response, result)) return;
    if (!response.ok) {
      paintSurface(document.getElementById('apparel-history'), 'error', result?.error || 'That size and color are unavailable.');
      return;
    }
    paintSurface(
      document.getElementById('apparel-history'),
      'ready',
      `${result.label}. Payment stays off. No order was placed.`
    );
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('apparel-option-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const optionCode = form.elements.namedItem('option_code').value;
    const {response, payload: result} = await authorizedJson('/api/app/orders/apparel', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('apparel-size'),
        option_code: optionCode,
        size_code: form.elements.namedItem('size_code').value,
        color_code: form.elements.namedItem('color_code').value,
        label: form.elements.namedItem('label').value
      })
    });
    if (!requireSession(response, result)) return;
    if (!response.ok) {
      paintSurface(document.getElementById('apparel-history'), 'error', result?.error || 'Apparel size could not be saved.');
      return;
    }
    await loadApparelList();
    await openApparel(optionCode);
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('apparel-option-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload: result} = await authorizedJson(`/api/app/orders/apparel?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, result)) return;
    paintSurface(
      document.getElementById('apparel-history'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Apparel size read. The label stays hidden and no order was placed.'
        : (result?.error || 'The apparel size could not be opened.')
    );
  } finally {
    submit.disabled = false;
  }
});

async function loadLeadTimes() {
  const panel = document.getElementById('lead-time-list');
  if (!panel) return;
  paintSurface(panel, 'loading', 'Loading Catholic manufacturing estimates…');
  const listed = await authorizedJson('/api/app/orders/lead-times');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Manufacturing estimates could not be loaded.');
    return;
  }
  const kind = listed.payload.state === 'empty' ? 'empty' : 'ready';
  paintSurface(
    panel,
    kind,
    kind === 'empty'
      ? 'No Catholic manufacturing estimate is listed. An estimate is not a delivery guarantee.'
      : `${listed.payload.items.map((item) => item.membership_id).join(', ')}. Not a shipment.`
  );
}

async function openLeadTime(membershipId) {
  const panel = document.getElementById('lead-time-history');
  paintSurface(panel, 'loading', 'Loading manufacturing estimate…');
  const detail = await authorizedJson(
    `/api/app/orders/lead-time?membership_id=${encodeURIComponent(membershipId)}`
  );
  if (!requireSession(detail.response, detail.payload)) return;
  if (!detail.response.ok) {
    paintSurface(panel, 'error', detail.payload?.error || 'Manufacturing estimate could not be loaded.');
    return;
  }
  const days = detail.payload.lead_time_days_estimate;
  paintSurface(
    panel,
    'ready',
    days == null
      ? 'No manufacturing estimate applies. Payment stays off. Not a shipment.'
      : `About ${days} days to make. Not a delivery guarantee. Payment stays off.`
  );
}

document.getElementById('lead-time-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  await openLeadTime(event.currentTarget.elements.namedItem('membership_id').value);
});

document.getElementById('lead-time-save-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const membershipId = form.elements.namedItem('membership_id').value;
    const {response, payload: result} = await authorizedJson('/api/app/orders/lead-times', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('lead-time'),
        membership_id: membershipId,
        stock_policy: 'MADE_TO_ORDER',
        lead_time_days_estimate: Number(form.elements.namedItem('lead_time_days_estimate').value)
      })
    });
    if (!requireSession(response, result)) return;
    if (!response.ok) {
      paintSurface(document.getElementById('lead-time-history'), 'error', result?.error || 'Manufacturing estimate could not be saved.');
      return;
    }
    await loadLeadTimes();
    await openLeadTime(membershipId);
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('stock-policy-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const membershipId = form.elements.namedItem('membership_id').value;
    const leadTime = form.elements.namedItem('lead_time_days_estimate').value;
    const body = {
      request_id: requestId('stock-policy'),
      membership_id: membershipId,
      stock_policy: form.elements.namedItem('stock_policy').value
    };
    if (leadTime !== '') body.lead_time_days_estimate = Number(leadTime);
    const {response, payload: result} = await authorizedJson('/api/app/orders/stock-policies', {
      method: 'POST',
      body: JSON.stringify(body)
    });
    if (!requireSession(response, result)) return;
    paintSurface(
      document.getElementById('lead-time-history'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stock policy saved. The membership stays unpublished. No payment was taken.'
        : (result?.error || 'Stock policy could not be saved.')
    );
    if (response.ok) {
      await loadLeadTimes();
      await openLeadTime(membershipId);
    }
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('stock-policy-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload: result} = await authorizedJson(`/api/app/orders/stock-policies?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, result)) return;
    paintSurface(
      document.getElementById('lead-time-history'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stock policy read. The membership stays unpublished. No payment was taken.'
        : (result?.error || 'The stock policy could not be opened.')
    );
  } finally {
    submit.disabled = false;
  }
});

async function loadProductKinds() {
  const panel = document.getElementById('product-kind-list');
  if (!panel) return;
  paintSurface(panel, 'loading', 'Loading Catholic product kinds…');
  const listed = await authorizedJson('/api/app/orders/product-kinds');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Product kinds could not be loaded.');
    return;
  }
  paintSurface(
    panel,
    listed.payload.items?.length ? 'ready' : 'empty',
    listed.payload.items?.length
      ? `${listed.payload.items.map((item) => item.kind_label).join(', ')}. Payment stays off.`
      : 'No Catholic product kind is listed. Payment stays off.'
  );
}

async function openProductKind(membershipId) {
  const panel = document.getElementById('product-kind-history');
  paintSurface(panel, 'loading', 'Loading membership kind…');
  const detail = await authorizedJson(
    `/api/app/orders/product-kind?membership_id=${encodeURIComponent(membershipId)}`
  );
  if (!requireSession(detail.response, detail.payload)) return;
  if (!detail.response.ok) {
    paintSurface(panel, 'error', detail.payload?.error || 'Membership kind could not be loaded.');
    return;
  }
  paintSurface(panel, 'ready', `${detail.payload.kind_label}. Payment stays off. No order was placed.`);
}

document.getElementById('product-kind-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/orders/product-kinds/command?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('product-kind-history'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Product kind command read. The membership and the kind label stay hidden. No payment was taken.'
        : (payload?.error || 'The product kind could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('product-kind-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  await openProductKind(event.currentTarget.elements.namedItem('membership_id').value);
});

document.getElementById('product-kind-save-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const membershipId = form.elements.namedItem('membership_id').value;
    const {response, payload: result} = await authorizedJson('/api/app/orders/product-kinds', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('product-kind'),
        membership_id: membershipId,
        kind_code: form.elements.namedItem('kind_code').value
      })
    });
    if (!requireSession(response, result)) return;
    if (!response.ok) {
      paintSurface(document.getElementById('product-kind-history'), 'error', result?.error || 'Product kind could not be saved.');
      return;
    }
    await openProductKind(membershipId);
  } finally {
    submit.disabled = false;
  }
});

async function loadVariants(kindCode) {
  const panel = document.getElementById('variant-list');
  if (!panel) return;
  paintSurface(panel, 'loading', 'Loading Catholic size and material labels…');
  const listed = await authorizedJson(
    `/api/app/orders/variants?kind_code=${encodeURIComponent(kindCode)}`
  );
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Labels could not be loaded.');
    return;
  }
  const kind = listed.payload.state === 'empty' ? 'empty' : 'ready';
  paintSurface(
    panel,
    kind,
    kind === 'empty'
      ? 'No Catholic size or material label is listed. Payment stays off.'
      : `${listed.payload.items.map((item) => item.label).join(', ')}. No price is selected.`
  );
}

async function openVariant(variantId) {
  const panel = document.getElementById('variant-history');
  paintSurface(panel, 'loading', 'Loading label…');
  const detail = await authorizedJson(
    `/api/app/orders/variant?variant_id=${encodeURIComponent(variantId)}`
  );
  if (!requireSession(detail.response, detail.payload)) return;
  if (!detail.response.ok) {
    paintSurface(panel, 'error', detail.payload?.error || 'Label could not be loaded.');
    return;
  }
  const size = detail.payload.size_label ? ` Size ${detail.payload.size_label}.` : '';
  const material = detail.payload.material_label ? ` Material ${detail.payload.material_label}.` : '';
  paintSurface(panel, 'ready', `${detail.payload.label}.${size}${material} Payment stays off.`);
}

document.getElementById('variant-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/orders/variants/command?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('variant-history'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Variant command read. The label, the size, the material, and the SKU stay hidden. No payment was taken.'
        : (payload?.error || 'The variant could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('variant-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  await loadVariants(event.currentTarget.elements.namedItem('kind_code').value);
});

document.getElementById('variant-save-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const kindCode = form.elements.namedItem('kind_code').value;
    const {response, payload: result} = await authorizedJson('/api/app/orders/variants', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('kind-variant'),
        kind_code: kindCode,
        variant_code: form.elements.namedItem('variant_code').value,
        label: form.elements.namedItem('label').value,
        size_label: form.elements.namedItem('size_label').value || null,
        material_label: form.elements.namedItem('material_label').value || null,
        sku_descriptor: form.elements.namedItem('sku_descriptor').value
      })
    });
    if (!requireSession(response, result)) return;
    if (!response.ok) {
      paintSurface(document.getElementById('variant-history'), 'error', result?.error || 'Label could not be saved.');
      return;
    }
    await loadVariants(kindCode);
    if (result.variant_id) await openVariant(result.variant_id);
  } finally {
    submit.disabled = false;
  }
});

async function loadBoundaries() {
  const panel = document.getElementById('boundary-list');
  if (!panel) return;
  paintSurface(panel, 'loading', 'Loading catalog boundaries…');
  const listed = await authorizedJson('/api/app/orders/boundaries');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Catalog boundaries could not be loaded.');
    return;
  }
  paintSurface(
    panel,
    listed.payload.items?.length ? 'ready' : 'empty',
    listed.payload.items?.length
      ? `${listed.payload.items.map((item) => item.boundary_code).join(', ')}. Faith is not inferred.`
      : 'No catalog boundary is listed.'
  );
}

document.getElementById('boundary-offertory-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const submit = event.currentTarget.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const {response, payload: result} = await authorizedJson('/api/app/orders/boundaries/catholic-only', {
      method: 'POST',
      body: JSON.stringify({request_id: requestId('offertory-boundary')})
    });
    if (!requireSession(response, result)) return;
    paintSurface(
      document.getElementById('boundary-history'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Offertory stays Catholic-only. Donor data stays out. No listing was published.'
        : (result?.error || 'Offertory boundary could not be checked.')
    );
  } finally {
    submit.disabled = false;
  }
});

async function loadPublicationTargets() {
  const panel = document.getElementById('target-list');
  if (!panel) return;
  paintSurface(panel, 'loading', 'Loading Catholic publication targets…');
  const listed = await authorizedJson('/api/app/orders/boundaries/publication-targets');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Publication targets could not be loaded.');
    return;
  }
  paintSurface(
    panel,
    listed.payload.items?.length ? 'ready' : 'empty',
    listed.payload.items?.length
      ? `${listed.payload.items.map((item) => item.artifact_id).join(', ')}. Faith is not inferred.`
      : 'No Catholic publication target is recorded. Faith is not inferred and a Hebrew target is not created.'
  );
}

document.getElementById('target-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const {response, payload: result} = await authorizedJson('/api/app/orders/boundaries/publication-target', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('publication-target'),
        artifact_id: form.elements.namedItem('artifact_id').value,
        catholic_target: true
      })
    });
    if (!requireSession(response, result)) return;
    paintSurface(
      document.getElementById('target-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Catholic target recorded. Faith was not inferred and nothing was published.'
        : (result?.error || 'Publication target could not be recorded.')
    );
    if (response.ok) await loadPublicationTargets();
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('target-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('target-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/orders/boundaries/publication-targets/open?catholic_approval_state=PENDING');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const states = new Set(['NONE', 'PENDING', 'APPROVED', 'REJECTED']);
    const safe = items?.every((item) => item?.catholic_target === true && item?.hebrew_target === false && states.has(item?.catholic_approval_state) && item?.hebrew_approval_state === 'NONE' && item?.separate_approvals_required === true && item?.faith_inferred === false && item?.listing_published === false && item?.catalog_published === false && item?.payment_executed === false && item?.public === false && item?.file_uploaded === false && item?.kyc_live === false && item?.emergency_dispatch === false && item?.live_email === false && item?.live_payment === false && item?.faith_scope === 'CATHOLIC');
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.live_email_sent === false && payload.hebrew_target === false && payload.listing_published === false && payload.identity_verification?.enabled === false
        ? 'Visible targets keep the artifact id hidden.'
        : (payload?.error || 'Visible targets could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('target-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload: result} = await authorizedJson(`/api/app/orders/boundaries/publication-target?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, result)) return;
    paintSurface(
      document.getElementById('target-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Catholic target read. The artifact id stays hidden and nothing was published.'
        : (result?.error || 'The publication target could not be opened.')
    );
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('boundary-market-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const submit = event.currentTarget.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const {response, payload: result} = await authorizedJson('/api/app/orders/boundaries/marketplace', {
      method: 'POST',
      body: JSON.stringify({request_id: requestId('marketplace-gate')})
    });
    if (!requireSession(response, result)) return;
    paintSurface(
      document.getElementById('boundary-history'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'The marketplace gate stays closed. No seller registration and no listing.'
        : (result?.error || 'Marketplace gate could not be checked.')
    );
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('boundary-market-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload: result} = await authorizedJson(`/api/app/orders/boundaries/marketplace?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, result)) return;
    paintSurface(
      document.getElementById('boundary-history'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Marketplace gate read. It stays closed, with no seller registration and no listing.'
        : (result?.error || 'The marketplace gate could not be opened.')
    );
  } finally {
    submit.disabled = false;
  }
});

async function loadDelays() {
  const panel = document.getElementById('delay-list');
  if (!panel) return;
  paintSurface(panel, 'loading', 'Loading Catholic promise delays…');
  const listed = await authorizedJson('/api/app/orders/delays');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Delay notices could not be loaded.');
    return;
  }
  paintSurface(
    panel,
    listed.payload.items?.length ? 'ready' : 'empty',
    listed.payload.items?.length
      ? `${listed.payload.items.length} open delay notice${listed.payload.items.length === 1 ? '' : 's'}. No email was sent.`
      : 'No Catholic promise delay is open. No email was sent.'
  );
}

document.getElementById('delay-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const {response, payload: result} = await authorizedJson('/api/app/orders/delays', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('mto-delay'),
        reservation_id: form.elements.namedItem('reservation_id').value,
        new_promise_date: form.elements.namedItem('new_promise_date').value,
        reason_code: form.elements.namedItem('reason_code').value
      })
    });
    if (!requireSession(response, result)) return;
    paintSurface(
      document.getElementById('delay-detail'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? `Promise moved to ${result.new_promise_date}. No email was sent and no money moved.`
        : (result?.error || 'Delay notice could not be recorded.')
    );
    if (response.ok) await loadDelays();
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('delay-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('delay-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/orders/delays/open?staff_task_status=OPEN');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const reasons = new Set(['MATERIAL_DELAY', 'CAPACITY_SHIFT', 'QUALITY_HOLD', 'CARRIER_DELAY']);
    const states = new Set(['OPEN', 'ACKNOWLEDGED', 'RESOLVED']);
    const datePattern = /^\d{4}-\d{2}-\d{2}$/;
    const safe = items?.every((item) => states.has(item?.staff_task_status) && reasons.has(item?.reason_code) && datePattern.test(item?.previous_promise_date || '') && datePattern.test(item?.new_promise_date || '') && item?.customer_notified === false && item?.money_moved === false && item?.live_email_sent === false && item?.faith_scope === 'CATHOLIC' && item?.public === false && item?.file_uploaded === false && item?.kyc_live === false && item?.emergency_dispatch === false && item?.live_email === false && item?.live_payment === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.live_email_sent === false && payload.customer_notified === false && payload.money_moved === false && payload.identity_verification?.enabled === false
        ? 'Visible delays keep the notice id hidden.'
        : (payload?.error || 'Visible delays could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('delay-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload: result} = await authorizedJson(`/api/app/orders/delays?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, result)) return;
    paintSurface(
      document.getElementById('delay-detail'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Delay notice read. The reservation stays hidden, no email was sent, and no money moved.'
        : (result?.error || 'The delay notice could not be opened.')
    );
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('delay-ack-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const {response, payload: result} = await authorizedJson('/api/app/orders/delays/acknowledge', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('mto-delay-ack'),
        notice_id: form.elements.namedItem('notice_id').value
      })
    });
    if (!requireSession(response, result)) return;
    paintSurface(
      document.getElementById('delay-detail'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Delay acknowledged in the app. The customer was not emailed.'
        : (result?.error || 'Delay could not be acknowledged.')
    );
    if (response.ok) await loadDelays();
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('delay-ack-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload: result} = await authorizedJson(`/api/app/orders/delays/acknowledge?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, result)) return;
    paintSurface(
      document.getElementById('delay-detail'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Acknowledgement read. The notice stays hidden, no email was sent, and no money moved.'
        : (result?.error || 'The acknowledgement could not be opened.')
    );
  } finally {
    submit.disabled = false;
  }
});

async function loadProofs() {
  const panel = document.getElementById('proof-list');
  if (!panel) return;
  paintSurface(panel, 'loading', 'Loading Catholic quote proofs…');
  const listed = await authorizedJson('/api/app/orders/proofs');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Quote proofs could not be loaded.');
    return;
  }
  paintSurface(
    panel,
    listed.payload.items?.length ? 'ready' : 'empty',
    listed.payload.items?.length
      ? `${listed.payload.items.length} quote proof${listed.payload.items.length === 1 ? '' : 's'}. No price is set.`
      : 'No Catholic quote proof is listed. No price is set.'
  );
}

document.getElementById('proof-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const text = form.elements.namedItem('personalization_text').value;
    const {response, payload: result} = await authorizedJson('/api/app/orders/proofs', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('quote-proof'),
        membership_id: form.elements.namedItem('membership_id').value,
        proof_kind: form.elements.namedItem('proof_kind').value,
        personalization_text: text || null,
        configuration: {note: 'catholic-proof'}
      })
    });
    if (!requireSession(response, result)) return;
    paintSurface(
      document.getElementById('proof-detail'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? `${result.proof_kind} proof submitted. No price is set and checkout stays off.`
        : (result?.error || 'Quote proof could not be submitted.')
    );
    if (response.ok) await loadProofs();
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('proof-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('proof-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/orders/proofs/open?status=SUBMITTED');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const kinds = new Set(['CUSTOM_ARTWORK', 'PERSONALIZED_GIFT', 'APPAREL', 'ENGRAVING', 'MEMORIAL_MARKER']);
    const states = new Set(['DRAFT', 'SUBMITTED', 'PRICED', 'APPROVED', 'REJECTED', 'EXPIRED']);
    const safe = items?.every((item) => states.has(item?.status) && kinds.has(item?.proof_kind) && typeof item?.cemetery_restriction_ack === 'boolean' && item?.checkout_allowed === false && item?.price_selected === false && item?.photo_uploaded === false && item?.order_placed === false && item?.faith_scope === 'CATHOLIC' && item?.public === false && item?.file_uploaded === false && item?.kyc_live === false && item?.emergency_dispatch === false && item?.live_email === false && item?.live_payment === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.live_email_sent === false && payload.price_selected === false && payload.photo_uploaded === false && payload.identity_verification?.enabled === false
        ? 'Visible proofs keep the personal note hidden.'
        : (payload?.error || 'Visible proofs could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('proof-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload: result} = await authorizedJson(`/api/app/orders/proofs?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, result)) return;
    paintSurface(
      document.getElementById('proof-detail'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Quote proof read. The inscription stays hidden, no price is set, and checkout stays off.'
        : (result?.error || 'The quote proof could not be opened.')
    );
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('proof-price-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const {response, payload: result} = await authorizedJson('/api/app/orders/proofs/price', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('quote-proof-price'),
        proof_id: form.elements.namedItem('proof_id').value,
        priced_cents: Number(form.elements.namedItem('priced_cents').value),
        lead_time_days: Number(form.elements.namedItem('lead_time_days').value)
      })
    });
    if (!requireSession(response, result)) return;
    paintSurface(
      document.getElementById('proof-detail'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Quote proof priced. The amount stays off this page, checkout stays off, and no payment was taken.'
        : (result?.error || 'Quote proof could not be priced.')
    );
    if (response.ok) await loadProofs();
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('proof-price-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload: result} = await authorizedJson(`/api/app/orders/proofs/price?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, result)) return;
    paintSurface(
      document.getElementById('proof-detail'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Priced proof read. The amount stays hidden, checkout stays off, and no payment was taken.'
        : (result?.error || 'The priced proof could not be opened.')
    );
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('proof-approve-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const {response, payload: result} = await authorizedJson('/api/app/orders/proofs/approve', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('quote-proof-approve'),
        proof_id: form.elements.namedItem('proof_id').value
      })
    });
    if (!requireSession(response, result)) return;
    paintSurface(
      document.getElementById('proof-detail'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Quote proof approved. The amount stays off this page. Checkout can use this proof. No payment was taken.'
        : (result?.error || 'Quote proof could not be approved.')
    );
    if (response.ok) await loadProofs();
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('proof-approve-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload: result} = await authorizedJson(`/api/app/orders/proofs/approve?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, result)) return;
    paintSurface(
      document.getElementById('proof-detail'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Approved proof read. The amount stays hidden and no payment was taken.'
        : (result?.error || 'The approved proof could not be opened.')
    );
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('proof-bind-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const {response, payload: result} = await authorizedJson('/api/app/orders/proofs/bind', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('quote-proof-bind'),
        proof_id: form.elements.namedItem('proof_id').value,
        checkout_context_id: form.elements.namedItem('checkout_context_id').value
      })
    });
    if (!requireSession(response, result)) return;
    paintSurface(
      document.getElementById('proof-detail'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Quote proof bound to checkout. The amount stays off this page and no payment was taken.'
        : (result?.error || 'Quote proof could not be bound.')
    );
    if (response.ok) await loadProofs();
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('proof-bind-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload: result} = await authorizedJson(`/api/app/orders/proofs/bind?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, result)) return;
    paintSurface(
      document.getElementById('proof-detail'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Bound proof read. The proof and the checkout stay hidden and no payment was taken.'
        : (result?.error || 'The bound proof could not be opened.')
    );
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('shipping-option-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const {response, payload: result} = await authorizedJson('/api/app/orders/shipping-options', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('shipping-option'),
        option_code: form.elements.namedItem('option_code').value,
        label: form.elements.namedItem('label').value,
        amount_cents: Number(form.elements.namedItem('amount_cents').value)
      })
    });
    if (!requireSession(response, result)) return;
    paintSurface(
      document.getElementById('proof-detail'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Shipping option saved. The amount stays off this page and no payment was taken.'
        : (result?.error || 'Shipping option could not be saved.')
    );
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('shipping-option-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload: result} = await authorizedJson(`/api/app/orders/shipping-options?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, result)) return;
    paintSurface(
      document.getElementById('proof-detail'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Shipping option read. The label and the amount stay hidden and no payment was taken.'
        : (result?.error || 'The shipping option could not be opened.')
    );
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('tax-profile-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const {response, payload: result} = await authorizedJson('/api/app/orders/tax-profiles', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('tax-profile'),
        region_code: form.elements.namedItem('region_code').value,
        rate_bps: Number(form.elements.namedItem('rate_bps').value)
      })
    });
    if (!requireSession(response, result)) return;
    paintSurface(
      document.getElementById('proof-detail'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Tax profile saved. The rate stays off this page and no payment was taken.'
        : (result?.error || 'Tax profile could not be saved.')
    );
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('tax-profile-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload: result} = await authorizedJson(`/api/app/orders/tax-profiles?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, result)) return;
    paintSurface(
      document.getElementById('proof-detail'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Tax profile read. The rate stays hidden and no payment was taken.'
        : (result?.error || 'The tax profile could not be opened.')
    );
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('checkout-context-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const {response, payload: result} = await authorizedJson('/api/app/orders/checkout-contexts', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('checkout-context'),
        cart_capability_digest: form.elements.namedItem('cart_capability_digest').value,
        shipping_option_id: form.elements.namedItem('shipping_option_id').value,
        tax_profile_id: form.elements.namedItem('tax_profile_id').value,
        merchandise_cents: Number(form.elements.namedItem('merchandise_cents').value)
      })
    });
    if (!requireSession(response, result)) return;
    paintSurface(
      document.getElementById('proof-detail'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Checkout opened. Merchandise, shipping, tax, and the total stay off this page. No payment was taken.'
        : (result?.error || 'Checkout could not be opened.')
    );
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('checkout-context-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload: result} = await authorizedJson(`/api/app/orders/checkout-contexts?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, result)) return;
    paintSurface(
      document.getElementById('proof-detail'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Checkout read. Merchandise, shipping, tax, and the total stay hidden. No payment was taken.'
        : (result?.error || 'The checkout could not be opened.')
    );
  } finally {
    submit.disabled = false;
  }
});

async function loadQueue() {
  const panel = document.getElementById('queue-list');
  if (!panel) return;
  paintSurface(panel, 'loading', 'Loading the Catholic made-to-order queue…');
  const listed = await authorizedJson('/api/app/orders/queue');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'The queue could not be loaded.');
    return;
  }
  paintSurface(
    panel,
    listed.payload.items?.length ? 'ready' : 'empty',
    listed.payload.items?.length
      ? `${listed.payload.items.length} reservation${listed.payload.items.length === 1 ? '' : 's'}. Stock counts stay hidden.`
      : 'No Catholic reservation is listed. Stock counts stay hidden.'
  );
}

document.getElementById('hold-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const {response, payload: result} = await authorizedJson('/api/app/orders/holds', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('mto-hold'),
        membership_id: form.elements.namedItem('membership_id').value,
        material_pool_id: form.elements.namedItem('material_pool_id').value,
        capacity_slot_id: form.elements.namedItem('capacity_slot_id').value,
        material_units: Number(form.elements.namedItem('material_units').value),
        capacity_units: Number(form.elements.namedItem('capacity_units').value)
      })
    });
    if (!requireSession(response, result)) return;
    paintSurface(
      document.getElementById('queue-detail'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Hold recorded. Counts stay hidden. No payment was taken.'
        : (result?.error || 'Hold could not be recorded.')
    );
    if (response.ok) await loadQueue();
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('hold-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload: result} = await authorizedJson(`/api/app/orders/holds?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, result)) return;
    paintSurface(
      document.getElementById('queue-detail'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Hold read. Counts stay hidden. No payment was taken.'
        : (result?.error || 'The hold could not be opened.')
    );
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('queue-release-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const {response, payload: result} = await authorizedJson('/api/app/orders/queue/release', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('mto-release'),
        reservation_id: form.elements.namedItem('reservation_id').value
      })
    });
    if (!requireSession(response, result)) return;
    paintSurface(
      document.getElementById('queue-detail'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? `Reservation ${result.status}. No money moved.`
        : (result?.error || 'Reservation could not be released.')
    );
    if (response.ok) await loadQueue();
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('queue-release-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload: result} = await authorizedJson(`/api/app/orders/queue/release?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, result)) return;
    paintSurface(
      document.getElementById('queue-detail'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Release read. No money moved and stock counts stay hidden.'
        : (result?.error || 'The release could not be opened.')
    );
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('queue-expire-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const {response, payload: result} = await authorizedJson('/api/app/orders/queue/expire', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('mto-expire'),
        reservation_id: form.elements.namedItem('reservation_id').value
      })
    });
    if (!requireSession(response, result)) return;
    paintSurface(
      document.getElementById('queue-detail'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'The hold expired. No money moved.'
        : (result?.error || 'Reservation could not expire.')
    );
    if (response.ok) await loadQueue();
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('material-pool-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const {response, payload: result} = await authorizedJson('/api/app/orders/materials', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('material-pool'),
        material_code: form.elements.namedItem('material_code').value,
        on_hand_units: Number(form.elements.namedItem('on_hand_units').value)
      })
    });
    if (!requireSession(response, result)) return;
    paintSurface(
      document.getElementById('material-detail'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Material code saved. Counts stay hidden. No payment was taken.'
        : (result?.error || 'Material code could not be saved.')
    );
    if (response.ok) await loadMaterials();
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('material-pool-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload: result} = await authorizedJson(`/api/app/orders/materials?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, result)) return;
    paintSurface(
      document.getElementById('material-detail'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Material code read. Counts stay hidden. No payment was taken.'
        : (result?.error || 'The material code could not be opened.')
    );
  } finally {
    submit.disabled = false;
  }
});

async function loadMaterials() {
  const panel = document.getElementById('material-list');
  if (!panel) return;
  paintSurface(panel, 'loading', 'Loading Catholic material codes…');
  const listed = await authorizedJson('/api/app/orders/materials');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Material codes could not be loaded.');
    return;
  }
  paintSurface(
    panel,
    listed.payload.items?.length ? 'ready' : 'empty',
    listed.payload.items?.length
      ? `${listed.payload.items.map((item) => item.material_code).join(', ')}. Counts stay hidden.`
      : 'No Catholic material code is listed. Counts stay hidden.'
  );
}

const engravingParams = new URLSearchParams(location.search);
if (document.getElementById('engraving-list')) {
  void loadEngravingList();
  if (engravingParams.get('profile_code')) void openEngraving(engravingParams.get('profile_code'));
}
if (document.getElementById('apparel-list')) {
  void loadApparelList();
  if (engravingParams.get('option_code')) void openApparel(engravingParams.get('option_code'));
}
if (document.getElementById('lead-time-list')) {
  void loadLeadTimes();
  if (engravingParams.get('membership_id')) void openLeadTime(engravingParams.get('membership_id'));
}
if (document.getElementById('product-kind-list')) void loadProductKinds();
if (document.getElementById('variant-list')) void loadVariants('ROSARY');
if (document.getElementById('boundary-list')) void loadBoundaries();
async function loadSupportQueue() {
  const panel = document.getElementById('support-queue');
  if (!panel) return;
  paintSurface(panel, 'loading', 'Loading Catholic support cases…');
  const listed = await authorizedJson('/api/app/orders/support-cases');
  if (!requireSession(listed.response, listed.payload)) return;
  if (listed.response.status === 403) {
    paintSurface(panel, 'empty', 'The support queue is for the owner. No email is sent.');
    return;
  }
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Support cases could not be loaded.');
    return;
  }
  paintSurface(
    panel,
    listed.payload.items?.length ? 'ready' : 'empty',
    listed.payload.items?.length
      ? `${listed.payload.items.map((item) => `${item.order_ref} ${item.status}`).join(', ')}. Live email no. Live refund no.`
      : 'No Catholic support case is waiting. Resolving a case does not email anyone or move money.'
  );
}

document.getElementById('support-resolve-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const {response, payload: result} = await authorizedJson('/api/app/orders/support-cases/resolve', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('support-resolve'),
        case_id: form.elements.namedItem('case_id').value,
        resolution_note: form.elements.namedItem('resolution_note').value
      })
    });
    if (!requireSession(response, result)) return;
    paintSurface(
      document.getElementById('support-queue'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Support case resolved. No email was sent and no refund was taken.'
        : (result?.error || 'Support case could not be resolved.')
    );
    if (response.ok) await loadSupportQueue();
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('support-resolve-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload: result} = await authorizedJson(`/api/app/orders/support-cases/resolve?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, result)) return;
    paintSurface(
      document.getElementById('support-queue'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Resolution read. The note stays hidden. No email was sent and no refund was taken.'
        : (result?.error || 'The resolution could not be opened.')
    );
  } finally {
    submit.disabled = false;
  }
});

if (document.getElementById('review-queue')) void loadReturnQueue();
async function loadStaffOrders() {
  const panel = document.getElementById('staff-list');
  if (!panel) return;
  paintSurface(panel, 'loading', 'Loading Catholic fulfillment…');
  const listed = await authorizedJson('/api/app/orders/staff');
  if (!requireSession(listed.response, listed.payload)) return;
  if (listed.response.status === 403) {
    paintSurface(panel, 'empty', 'The fulfillment queue is for the owner. No refund is taken.');
    return;
  }
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Fulfillment could not be loaded.');
    return;
  }
  paintSurface(
    panel,
    listed.payload.items?.length ? 'ready' : 'empty',
    listed.payload.items?.length
      ? `${listed.payload.items.map((item) => `${item.order_reference} ${item.fulfillment_state}`).join(', ')}. Live email no. Live refund no.`
      : 'No Catholic fulfillment row is open. A status change does not email anyone or move money.'
  );
}

document.getElementById('staff-fulfillment-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload: result} = await authorizedJson(`/api/app/orders/staff/fulfillment/recorded?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, result)) return;
    paintSurface(
      document.getElementById('staff-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored fulfillment audit read. The order and the note stay hidden. No email was sent and no refund was taken.'
        : (result?.error || 'The stored fulfillment audit could not be read.')
    );
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('staff-fulfillment-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/orders/staff/fulfillment/command?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('staff-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Fulfillment command read. The order and the note stay hidden. No email was sent and no refund was taken.'
        : (payload?.error || 'The fulfillment command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('staff-fulfillment-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const {response, payload: result} = await authorizedJson('/api/app/orders/staff/fulfillment', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('staff-fulfillment'),
        order_ref: form.elements.namedItem('order_ref').value,
        expected_version: Number(form.elements.namedItem('expected_version').value),
        fulfillment_state: form.elements.namedItem('fulfillment_state').value,
        note: form.elements.namedItem('note').value,
        staff_role: 'OWNER'
      })
    });
    if (!requireSession(response, result)) return;
    paintSurface(
      document.getElementById('staff-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Fulfillment recorded. No email was sent and no refund was taken.'
        : (result?.error || 'Fulfillment could not be recorded.')
    );
    if (response.ok) await loadStaffOrders();
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('confirmation-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const confirmationStatus = document.getElementById('confirmation-open-status');
  button.disabled = true;
  try {
    const selected = form.elements.status.value;
    const query = selected ? `?status=${encodeURIComponent(selected)}` : '';
    const {response, payload} = await authorizedJson(`/api/app/orders/confirmations/open${query}`);
    if (!requireSession(response, payload)) return;
    if (confirmationStatus) {
      confirmationStatus.textContent = response.ok
        ? 'Stored confirmations listed. The order stays hidden. No email was sent.'
        : (payload?.error || 'Stored confirmations could not be listed.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('confirmation-queue-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const {response, payload: result} = await authorizedJson('/api/app/orders/confirmations', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('confirmation'),
        order_ref: form.elements.namedItem('order_ref').value
      })
    });
    if (!requireSession(response, result)) return;
    const panel = document.getElementById('order-confirmation');
    const copy = document.getElementById('order-confirmation-copy');
    if (panel) panel.hidden = false;
    if (copy) {
      copy.textContent = response.ok
        ? `${result.status}. Queued in the email outbox. No email was sent and no price is shown.`
        : (result?.error || 'Confirmation could not be queued.');
    }
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('confirmation-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload: result} = await authorizedJson(`/api/app/orders/confirmations?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, result)) return;
    const panel = document.getElementById('order-confirmation');
    const copy = document.getElementById('order-confirmation-copy');
    if (panel) panel.hidden = false;
    if (copy) {
      copy.textContent = response.ok
        ? 'Confirmation read. Queued in the email outbox. No email was sent and no price is shown.'
        : (result?.error || 'The confirmation could not be opened.');
    }
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('confirmation-retry-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload: result} = await authorizedJson(`/api/app/orders/confirmations/retry?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, result)) return;
    const panel = document.getElementById('order-confirmation');
    const copy = document.getElementById('order-confirmation-copy');
    if (panel) panel.hidden = false;
    if (copy) {
      copy.textContent = response.ok
        ? 'Confirmation retry read. Still in the email outbox. No email was sent and no price is shown.'
        : (result?.error || 'The confirmation retry could not be opened.');
    }
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('refund-request-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const refundStatus = document.getElementById('refund-request-open-status');
  button.disabled = true;
  try {
    const selected = form.elements.status.value;
    const query = selected ? `?status=${encodeURIComponent(selected)}` : '';
    const {response, payload} = await authorizedJson(`/api/app/orders/refunds/open${query}`);
    if (!requireSession(response, payload)) return;
    if (refundStatus) {
      refundStatus.textContent = response.ok
        ? 'Stored refund requests listed. The reason and the amounts stay hidden. No refund was taken.'
        : (payload?.error || 'Stored refund requests could not be listed.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('support-case-record-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const caseStatus = document.getElementById('support-case-record-open-status');
  button.disabled = true;
  try {
    const selected = form.elements.status.value;
    const query = selected ? `?status=${encodeURIComponent(selected)}` : '';
    const {response, payload} = await authorizedJson(`/api/app/orders/support-cases/records/open${query}`);
    if (!requireSession(response, payload)) return;
    if (caseStatus) {
      caseStatus.textContent = response.ok
        ? 'Stored cases listed. The subject and the order stay hidden. No email was sent.'
        : (payload?.error || 'Stored cases could not be listed.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('owner-support-case-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const {response, payload: result} = await authorizedJson('/api/app/orders/support-cases/open', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('owner-case'),
        order_ref: form.elements.namedItem('order_ref').value,
        subject_summary: form.elements.namedItem('subject_summary').value
      })
    });
    if (!requireSession(response, result)) return;
    paintSurface(
      document.getElementById('staff-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Support case opened in the app. No customer message was added, no email was sent, and no refund was made.'
        : (result?.error || 'Support case could not be opened.')
    );
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('owner-case-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload: result} = await authorizedJson(`/api/app/orders/support-cases/open?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, result)) return;
    paintSurface(
      document.getElementById('staff-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Owner case read. The subject stays hidden. No customer message was added, no email was sent, and no refund was made.'
        : (result?.error || 'The owner case could not be opened.')
    );
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('support-case-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload: result} = await authorizedJson(`/api/app/orders/support-cases?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, result)) return;
    paintSurface(
      document.getElementById('support-queue'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Support case read. The message stays hidden. No email was sent and no refund was made.'
        : (result?.error || 'The support case could not be opened.')
    );
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('staff-support-note-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const {response, payload: result} = await authorizedJson('/api/app/orders/support-cases/staff-notes', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('staff-note'),
        case_id: form.elements.namedItem('case_id').value,
        body_summary: form.elements.namedItem('body_summary').value
      })
    });
    if (!requireSession(response, result)) return;
    paintSurface(
      document.getElementById('staff-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Staff note added in the app. No email was sent and no refund was made.'
        : (result?.error || 'Staff note could not be added.')
    );
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('staff-note-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload: result} = await authorizedJson(`/api/app/orders/support-cases/staff-notes?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, result)) return;
    paintSurface(
      document.getElementById('staff-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Staff note read. The note stays hidden. No email was sent and no refund was made.'
        : (result?.error || 'The staff note could not be opened.')
    );
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('shipment-message-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const {response, payload: result} = await authorizedJson('/api/app/orders/support-cases/shipment-messages', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('shipment-message'),
        case_id: form.elements.namedItem('case_id').value,
        order_ref: form.elements.namedItem('order_ref').value,
        tracking_reference: form.elements.namedItem('tracking_reference').value,
        body_summary: form.elements.namedItem('body_summary').value
      })
    });
    if (!requireSession(response, result)) return;
    paintSurface(
      document.getElementById('staff-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Shipment message added in the app. No email was sent and no refund was made.'
        : (result?.error || 'Shipment message could not be added.')
    );
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('shipment-message-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload: result} = await authorizedJson(`/api/app/orders/support-cases/shipment-messages?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, result)) return;
    paintSurface(
      document.getElementById('staff-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Shipment message read. The message and the tracking number stay hidden. No email was sent and no refund was made.'
        : (result?.error || 'The shipment message could not be opened.')
    );
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('shipment-case-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const {response, payload: result} = await authorizedJson('/api/app/orders/support-cases/shipment-cases', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('shipment-case'),
        order_ref: form.elements.namedItem('order_ref').value,
        tracking_reference: form.elements.namedItem('tracking_reference').value,
        subject_summary: form.elements.namedItem('subject_summary').value
      })
    });
    if (!requireSession(response, result)) return;
    paintSurface(
      document.getElementById('staff-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Shipment case opened in the app. No email was sent and no refund was made.'
        : (result?.error || 'Shipment case could not be opened.')
    );
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('shipment-case-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload: result} = await authorizedJson(`/api/app/orders/support-cases/shipment-cases?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, result)) return;
    paintSurface(
      document.getElementById('staff-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Shipment case read. The subject and the tracking number stay hidden. No email was sent and no refund was made.'
        : (result?.error || 'The shipment case could not be opened.')
    );
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('shipment-intake-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const {response, payload: result} = await authorizedJson('/api/app/orders/support-cases/shipment-intake', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('shipment-intake'),
        order_ref: form.elements.namedItem('order_ref').value,
        tracking_reference: form.elements.namedItem('tracking_reference').value,
        subject_summary: form.elements.namedItem('subject_summary').value,
        body_summary: form.elements.namedItem('body_summary').value
      })
    });
    if (!requireSession(response, result)) return;
    paintSurface(
      document.getElementById('staff-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Shipment intake opened in the app. No email was sent and no refund was made.'
        : (result?.error || 'Shipment intake could not be opened.')
    );
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('shipment-intake-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload: result} = await authorizedJson(`/api/app/orders/support-cases/shipment-intake?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, result)) return;
    paintSurface(
      document.getElementById('staff-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Shipment intake read. The message and the tracking number stay hidden. No email was sent and no refund was made.'
        : (result?.error || 'The shipment intake could not be opened.')
    );
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('shipment-lookup-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const {response, payload: result} = await authorizedJson('/api/app/orders/support-cases/shipment-lookup', {
      method: 'POST',
      body: JSON.stringify({
        case_id: form.elements.namedItem('case_id').value,
        order_ref: form.elements.namedItem('order_ref').value,
        tracking_reference: form.elements.namedItem('tracking_reference').value
      })
    });
    if (!requireSession(response, result)) return;
    paintSurface(
      document.getElementById('staff-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Shipment case checked in the app. No carrier was called, no email was sent, and no refund was made.'
        : (result?.error || 'Shipment case could not be checked.')
    );
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('order-snapshot-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const snapshotStatus = document.getElementById('order-snapshot-open-status');
  button.disabled = true;
  try {
    const selected = form.elements.status.value;
    const query = selected ? `?status=${encodeURIComponent(selected)}` : '';
    const {response, payload} = await authorizedJson(`/api/app/orders/snapshots/open${query}`);
    if (!requireSession(response, payload)) return;
    if (snapshotStatus) {
      snapshotStatus.textContent = response.ok
        ? 'Stored orders listed. The order and the amounts stay hidden. Nothing was charged.'
        : (payload?.error || 'Stored orders could not be listed.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('order-snapshot-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const {response, payload: result} = await authorizedJson('/api/app/orders/snapshots', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('order-snapshot'),
        order_ref: form.elements.namedItem('order_ref').value,
        customer_subject: form.elements.namedItem('customer_subject').value,
        line_title: form.elements.namedItem('line_title').value,
        quantity: Number(form.elements.namedItem('quantity').value)
      })
    });
    if (!requireSession(response, result)) return;
    paintSurface(
      document.getElementById('staff-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? `${result.order_reference} recorded as pending. No payment was taken and no price is shown.`
        : (result?.error || 'Pending order could not be recorded.')
    );
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('order-snapshot-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload: result} = await authorizedJson(`/api/app/orders/snapshots?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, result)) return;
    paintSurface(
      document.getElementById('staff-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Pending order read. No payment was taken and no price is shown.'
        : (result?.error || 'The pending order could not be opened.')
    );
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('staff-export-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/orders/staff/export/recorded?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('staff-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored staff export audit read. The order list stays hidden. No email was sent and no refund was taken.'
        : (payload?.error || 'The stored staff export audit could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('staff-export-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/orders/staff/export/command?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('staff-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Staff export command read. The order list stays hidden. No email was sent and no price is shown.'
        : (payload?.error || 'The staff export could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('staff-audit-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const auditStatus = document.getElementById('staff-audit-open-status');
  button.disabled = true;
  try {
    const selected = form.elements.status.value;
    const query = selected ? `?status=${encodeURIComponent(selected)}` : '';
    const {response, payload} = await authorizedJson(`/api/app/orders/staff/audit/open${query}`);
    if (!requireSession(response, payload)) return;
    if (auditStatus) {
      auditStatus.textContent = response.ok
        ? 'Stored staff exports listed. The note stays hidden. No email was sent.'
        : (payload?.error || 'Stored staff exports could not be listed.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('staff-export-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const {response, payload: result} = await authorizedJson('/api/app/orders/staff/export', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('staff-export'),
        staff_role: 'OWNER'
      })
    });
    if (!requireSession(response, result)) return;
    paintSurface(
      document.getElementById('staff-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? `Export recorded for ${result.item_count} Catholic orders. No file was emailed and no price is shown.`
        : (result?.error || 'Export could not be recorded.')
    );
  } finally {
    submit.disabled = false;
  }
});

if (document.getElementById('support-queue')) void loadSupportQueue();
document.getElementById('shipment-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload: result} = await authorizedJson(`/api/app/orders/shipments/command?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, result)) return;
    paintSurface(
      document.getElementById('shipment-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? `${result.status}. ${result.carrier_code} ${result.tracking_reference_masked}. Live carrier tracking is off.`
        : (result?.error || 'The shipment command could not be opened.')
    );
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('shipment-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const status = form.elements.namedItem('status').value;
    const {response, payload} = await authorizedJson(`/api/app/orders/shipments/open?status=${encodeURIComponent(status)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('shipment-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Visible shipments read. The order and the tracking number stay hidden. No carrier is called.'
        : (payload?.error || 'The visible shipments could not be read.')
    );
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('shipment-list-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const orderRef = form.elements.namedItem('order_ref').value;
    const {response, payload: result} = await authorizedJson(
      `/api/app/orders/shipments?order_ref=${encodeURIComponent(orderRef)}`
    );
    if (!requireSession(response, result)) return;
    const items = Array.isArray(result?.items) ? result.items : [];
    paintSurface(
      document.getElementById('shipment-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? (items.length
          ? items.map((item) => `${item.status}. ${item.carrier_code} ${item.tracking_reference_masked}`).join(' ')
          : 'No recorded shipment is open for this order. Live carrier tracking is off.')
        : (result?.error || 'Shipments could not be read.')
    );
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('shipment-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const {response, payload: result} = await authorizedJson('/api/app/orders/shipments', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('shipment-record'),
        order_ref: form.elements.namedItem('order_ref').value,
        carrier_code: form.elements.namedItem('carrier_code').value,
        tracking_reference: form.elements.namedItem('tracking_reference').value
      })
    });
    if (!requireSession(response, result)) return;
    paintSurface(
      document.getElementById('order-shipment'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? `Shipment recorded. Masked tracking ${result.tracking_reference_masked}. Live carrier tracking is off.`
        : (result?.error || 'Shipment could not be recorded.')
    );
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('shipment-record-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const {response, payload: result} = await authorizedJson('/api/app/orders/shipment-records', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('support-shipment'),
        order_ref: form.elements.namedItem('order_ref').value,
        carrier_code: form.elements.namedItem('carrier_code').value,
        tracking_reference: form.elements.namedItem('tracking_reference').value
      })
    });
    if (!requireSession(response, result)) return;
    paintSurface(
      document.getElementById('order-shipment'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Support shipment recorded. No carrier was called, no email was sent, and no refund was made.'
        : (result?.error || 'Support shipment could not be recorded.')
    );
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('shipment-record-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload: result} = await authorizedJson(`/api/app/orders/shipment-records?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, result)) return;
    paintSurface(
      document.getElementById('order-shipment'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? `Support shipment read. Masked tracking ${result.tracking_reference_masked}. No carrier was called, no email was sent, and no refund was made.`
        : (result?.error || 'The support shipment could not be opened.')
    );
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('shipment-status-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const {response, payload: result} = await authorizedJson('/api/app/orders/shipment-status', {
      method: 'POST',
      body: JSON.stringify({
        order_ref: form.elements.namedItem('order_ref').value,
        tracking_reference: form.elements.namedItem('tracking_reference').value
      })
    });
    if (!requireSession(response, result)) return;
    paintSurface(
      document.getElementById('order-shipment'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? `Recorded shipment is ${result.status}. No carrier was called, no email was sent, and no refund was made.`
        : (result?.error || 'Recorded shipment could not be checked.')
    );
  } finally {
    submit.disabled = false;
  }
});

if (document.getElementById('staff-list')) void loadStaffOrders();
if (document.getElementById('target-list')) void loadPublicationTargets();
if (document.getElementById('delay-list')) void loadDelays();
if (document.getElementById('proof-list')) void loadProofs();
if (document.getElementById('queue-list')) void loadQueue();

document.getElementById('work-date-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const {response, payload: result} = await authorizedJson('/api/app/orders/work-dates', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('work-date'),
        work_date: form.elements.namedItem('work_date').value,
        capacity_units: Number(form.elements.namedItem('capacity_units').value)
      })
    });
    if (!requireSession(response, result)) return;
    paintSurface(
      document.getElementById('work-date-detail'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Work date saved. Capacity counts stay hidden. No payment was taken.'
        : (result?.error || 'Work date could not be saved.')
    );
    if (response.ok) await loadWorkDates();
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('work-date-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload: result} = await authorizedJson(`/api/app/orders/work-dates?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, result)) return;
    paintSurface(
      document.getElementById('work-date-detail'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Work date read. Capacity counts stay hidden. No payment was taken.'
        : (result?.error || 'The work date could not be opened.')
    );
  } finally {
    submit.disabled = false;
  }
});

async function loadWorkDates() {
  const panel = document.getElementById('work-date-list');
  if (!panel) return;
  paintSurface(panel, 'loading', 'Loading Catholic work dates…');
  const listed = await authorizedJson('/api/app/orders/work-dates');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Work dates could not be loaded.');
    return;
  }
  paintSurface(
    panel,
    listed.payload.items?.length ? 'ready' : 'empty',
    listed.payload.items?.length
      ? `${listed.payload.items.map((item) => item.work_date).join(', ')}. Capacity counts stay hidden.`
      : 'No Catholic work date is listed. Capacity counts stay hidden.'
  );
}

if (document.getElementById('material-list')) void loadMaterials();
if (document.getElementById('work-date-list')) void loadWorkDates();
