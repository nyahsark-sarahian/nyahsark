import {authorizedJson, paintSurface, renderJourneyState, requestId, requireSession} from '../journey.js';
import {createSandboxCartAddClient} from './sandbox-cart-add.js';
import {createSandboxCheckoutClient} from './sandbox-checkout.js';
import {createSandboxCartQuantityClient} from './sandbox-cart-quantity.js';
import {createSandboxCartRemoveClient} from './sandbox-cart-remove.js';

const checkoutForm = document.getElementById('checkout-form');
const quoteForm = document.getElementById('quote-form');
const catalogPanel = document.getElementById('catalog-panel');
const checkoutHistory = document.getElementById('checkout-history');
const switchPanel = document.getElementById('switch-panel');
const controlList = document.getElementById('control-list');
const controlStockForm = document.getElementById('control-stock-form');
const controlReserveForm = document.getElementById('control-reserve-form');
const controlQuoteForm = document.getElementById('control-quote-form');
const controlEventForm = document.getElementById('control-event-form');
const controlRecoveryForm = document.getElementById('control-recovery-form');
const controlReconcileForm = document.getElementById('control-reconcile-form');
const sandboxCartAddClient = createSandboxCartAddClient({request: authorizedJson});
const sandboxCheckoutClient = createSandboxCheckoutClient({request: authorizedJson});
const sandboxCartQuantityClient = createSandboxCartQuantityClient({request: authorizedJson});
const sandboxCartRemoveClient = createSandboxCartRemoveClient({request: authorizedJson});
const CART_ADD_RECOVERY_MESSAGE = 'The cart addition could not be confirmed. Choose Add to Catholic cart again for that same item on this open page to recover the original request safely.';
const CART_ADD_REFRESH_MESSAGE = 'The cart addition was confirmed, but the cart workspace could not be refreshed. The confirmed line is shown below; reload this page to refresh the workspace.';
const CHECKOUT_RECOVERY_MESSAGE = 'The sandbox checkout could not be confirmed. Choose Record sandbox checkout again on this open page to recover the original request safely. No payment is taken.';
const CHECKOUT_REFRESH_MESSAGE = 'The sandbox checkout was confirmed, but the cart workspace could not be refreshed. The receipt below remains authoritative; reload this page to refresh the workspace.';
const CART_QUANTITY_RECOVERY_MESSAGE = 'The cart quantity change could not be confirmed. Choose the same quantity button again on this open page to recover the original request safely.';
const CART_QUANTITY_REFRESH_MESSAGE = 'The cart quantity change was confirmed, but the cart workspace could not be refreshed. The confirmed line is shown below; reload this page to refresh the workspace.';
const CART_REMOVE_RECOVERY_MESSAGE = 'The cart removal could not be confirmed. Choose Remove from cart again on this open page to recover the same request safely.';
const CART_REMOVE_REFRESH_MESSAGE = 'The cart line is confirmed absent, but the cart workspace could not be refreshed. Reload this page to refresh the workspace.';

async function changeQuantity(button, lineId, quantity) {
  button.disabled = true;
  try {
    const outcome = await sandboxCartQuantityClient.submit(lineId, quantity);
    if (outcome.state === 'stale') return;
    if (outcome.state === 'correction') {
      renderJourneyState('error', 'The cart line or requested quantity is invalid. Reload the cart and try again.');
      return;
    }
    if (outcome.state === 'rejected') {
      if (!requireSession(outcome.response, outcome.payload)) return;
      renderJourneyState('error', outcome.payload?.error || 'The cart quantity could not be updated.');
      return;
    }
    if (outcome.state !== 'confirmed') {
      paintSurface(document.getElementById('line-detail'), 'error', CART_QUANTITY_RECOVERY_MESSAGE);
      renderJourneyState('error', CART_QUANTITY_RECOVERY_MESSAGE);
      return;
    }
    const confirmed = `${outcome.receipt.title} × ${outcome.receipt.quantity}. Charged no. Live payment no. Hebrew inventory no.`;
    paintSurface(document.getElementById('line-detail'), 'ready', confirmed);
    try {
      await loadCart();
      await openLine(outcome.receipt.line_id);
    } catch {
      paintSurface(document.getElementById('line-detail'), 'ready', confirmed);
      renderJourneyState('error', CART_QUANTITY_REFRESH_MESSAGE);
    }
  } catch {
    paintSurface(document.getElementById('line-detail'), 'error', CART_QUANTITY_RECOVERY_MESSAGE);
    renderJourneyState('error', CART_QUANTITY_RECOVERY_MESSAGE);
  } finally {
    button.disabled = false;
  }
}

async function removeCartLine(button, lineId, cartId) {
  button.disabled = true;
  try {
    const outcome = await sandboxCartRemoveClient.submit(lineId, cartId);
    if (outcome.state === 'stale') return;
    if (outcome.state === 'correction') {
      renderJourneyState('error', 'The cart or line identity is invalid. Reload the cart and try again.');
      return;
    }
    if (outcome.state === 'rejected') {
      if (!requireSession(outcome.response, outcome.payload)) return;
      renderJourneyState('error', outcome.payload?.error || 'The cart line could not be removed.');
      return;
    }
    if (outcome.state !== 'confirmed' && outcome.state !== 'confirmed_absent') {
      paintSurface(document.getElementById('line-detail'), 'error', CART_REMOVE_RECOVERY_MESSAGE);
      renderJourneyState('error', CART_REMOVE_RECOVERY_MESSAGE);
      return;
    }
    const confirmed = outcome.state === 'confirmed'
      ? `Removed ${outcome.receipt.line_id} from the Catholic cart. Hebrew inventory was not changed.`
      : `Cart line ${outcome.line_id} is confirmed absent from the Catholic cart. Hebrew inventory was not changed.`;
    paintSurface(document.getElementById('line-detail'), 'ready', confirmed);
    try {
      await loadCart();
      paintSurface(document.getElementById('line-detail'), 'ready', confirmed);
    } catch {
      paintSurface(document.getElementById('line-detail'), 'ready', confirmed);
      renderJourneyState('error', CART_REMOVE_REFRESH_MESSAGE);
    }
  } catch {
    paintSurface(document.getElementById('line-detail'), 'error', CART_REMOVE_RECOVERY_MESSAGE);
    renderJourneyState('error', CART_REMOVE_RECOVERY_MESSAGE);
  } finally {
    button.disabled = false;
  }
}

function lineList(lines, cartId) {
  const list = document.createElement('ul');
  for (const line of lines) {
    const item = document.createElement('li');
    const copy = document.createElement('p');
    copy.textContent = `${line.title || line.artwork_id || line.line_id || 'Catholic line'} × ${line.quantity || 1}`;
    item.append(copy);
    if (line.line_id) {
      const quantity = Number(line.quantity || 1);
      const open = document.createElement('button');
      open.type = 'button';
      open.className = 'button light';
      open.textContent = 'Open line';
      open.addEventListener('click', () => openLine(line.line_id));
      item.append(open);
      if (quantity > 1) {
        const lower = document.createElement('button');
        lower.type = 'button';
        lower.className = 'button light';
        lower.textContent = 'Decrease quantity';
        lower.setAttribute('aria-describedby', 'cart-quantity-recovery');
        lower.setAttribute('aria-controls', 'line-detail');
        lower.addEventListener('click', () => changeQuantity(lower, line.line_id, quantity - 1));
        item.append(lower);
      }
      if (quantity < 99) {
        const raise = document.createElement('button');
        raise.type = 'button';
        raise.className = 'button light';
        raise.textContent = 'Increase quantity';
        raise.setAttribute('aria-describedby', 'cart-quantity-recovery');
        raise.setAttribute('aria-controls', 'line-detail');
        raise.addEventListener('click', () => changeQuantity(raise, line.line_id, quantity + 1));
        item.append(raise);
      }
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'button light';
      remove.textContent = 'Remove from cart';
      remove.setAttribute('aria-describedby', 'cart-remove-recovery');
      remove.setAttribute('aria-controls', 'line-detail');
      remove.addEventListener('click', () => removeCartLine(remove, line.line_id, cartId));
      item.append(remove);
    }
    list.append(item);
  }
  return list;
}

function fillList(node, items, emptyText, label) {
  if (!node) return;
  node.replaceChildren();
  if (!items.length) {
    const row = document.createElement('li');
    row.textContent = emptyText;
    node.append(row);
    return;
  }
  for (const item of items) node.append(label(item));
}

async function loadSidePanels() {
  const catalog = await authorizedJson('/api/app/catalog');
  if (catalog.response.ok && catalogPanel) {
    catalogPanel.hidden = false;
    fillList(
      document.getElementById('catalog-list'),
      catalog.payload.items || [],
      'No published Catholic memberships yet.',
      (item) => {
        const row = document.createElement('li');
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'button light';
        button.textContent = item.public_title;
        button.addEventListener('click', () => openCatalogItem(item.membership_id));
        const add = document.createElement('button');
        add.type = 'button';
        add.className = 'button';
        add.textContent = 'Add to Catholic cart';
        add.setAttribute('aria-describedby', 'cart-line-recovery');
        add.setAttribute('aria-controls', 'line-detail');
        add.addEventListener('click', async () => {
          add.disabled = true;
          try {
            const outcome = await sandboxCartAddClient.submit(item.membership_id);
            if (outcome.state === 'stale') return;
            if (outcome.state === 'correction') {
              renderJourneyState('error', 'The catalog item identity is invalid. Refresh the catalog and try again.');
              return;
            }
            if (outcome.state === 'rejected') {
              if (!requireSession(outcome.response, outcome.payload)) return;
              renderJourneyState('error', outcome.payload?.error || 'The catalog item could not be added.');
              return;
            }
            if (outcome.state !== 'confirmed') {
              paintSurface(document.getElementById('line-detail'), 'error', CART_ADD_RECOVERY_MESSAGE);
              renderJourneyState('error', CART_ADD_RECOVERY_MESSAGE);
              return;
            }
            const confirmed = `${outcome.receipt.title} × ${outcome.receipt.quantity}. Charged no. Live payment no. Hebrew inventory no.`;
            paintSurface(document.getElementById('line-detail'), 'ready', confirmed);
            try {
              await loadCart();
              await openLine(outcome.receipt.line_id);
            } catch {
              paintSurface(document.getElementById('line-detail'), 'ready', confirmed);
              renderJourneyState('error', CART_ADD_REFRESH_MESSAGE);
            }
          } catch {
            paintSurface(document.getElementById('line-detail'), 'error', CART_ADD_RECOVERY_MESSAGE);
            renderJourneyState('error', CART_ADD_RECOVERY_MESSAGE);
          } finally {
            add.disabled = false;
          }
        });
        row.append(button, add);
        return row;
      }
    );
  }
  const switched = await authorizedJson('/api/app/cart/switch');
  if (switched.response.ok && switchPanel) {
    switchPanel.hidden = false;
    const notice = document.getElementById('switch-notice');
    if (notice) notice.textContent = switched.payload.notice;
  }
  await loadControls();
document.getElementById('checkout-context-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const contextStatus = document.getElementById('checkout-context-open-status');
  button.disabled = true;
  try {
    const selected = form.elements.status.value;
    const query = selected ? `?status=${encodeURIComponent(selected)}` : '';
    const {response, payload} = await authorizedJson(`/api/app/orders/checkout-contexts/open${query}`);
    if (!requireSession(response, payload)) return;
    if (contextStatus) {
      contextStatus.textContent = response.ok
        ? 'Stored checkout contexts listed. The amounts stay hidden. Nothing is charged.'
        : (payload?.error || 'Stored checkout contexts could not be listed.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('checkout-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('checkout-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/checkouts/open?status=SANDBOX_RECORDED');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'SANDBOX_RECORDED' && item?.storefront_key === 'CATHOLIC_CHRISTIAN' && Number.isInteger(item?.line_count) && item.line_count >= 0 && typeof item?.checkout_ready === 'boolean' && item?.receipt === true && item?.charged === false && item?.live_payment === false && item?.hebrew_inventory === false && item?.public === false && item?.file_uploaded === false && item?.kyc_live === false && item?.emergency_dispatch === false && item?.live_email === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.live_email_sent === false && payload.charged === false && payload.live_payment === false && payload.identity_verification?.enabled === false
        ? 'Visible checkouts keep the titles hidden.'
        : (payload?.error || 'Visible checkouts could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

  const history = await authorizedJson('/api/app/checkouts');
  if (history.response.ok && checkoutHistory) {
    checkoutHistory.hidden = false;
    fillList(
      document.getElementById('checkout-list'),
      history.payload.items || [],
      'No sandbox checkouts recorded.',
      (item) => {
        const row = document.createElement('li');
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'button light';
        const recorded = item.created_at ? new Date(item.created_at * 1000).toLocaleString() : 'recorded';
        const ready = item.checkout_ready ? 'ready' : 'empty cart';
        button.textContent = `${item.status} · ${ready} · charged no · lines ${item.line_count} · ${recorded}`;
        button.addEventListener('click', () => openReceipt(item.checkout_id));
        row.append(button);
        return row;
      }
    );
  }
}

function receiptCopy(payload) {
  const titles = (payload.lines || []).map((line) => line.title || line.membership_id).filter(Boolean).join(', ');
  const recorded = payload.recorded_at ? new Date(payload.recorded_at * 1000).toLocaleString() : 'recorded';
  return `${payload.status} · charged no · live payment no · Hebrew inventory no · ${payload.checkout_ready ? 'ready' : 'empty cart'} · ${payload.line_count} lines · ${recorded}. ${titles || 'No catalog titles recorded.'}`;
}

function controlCopy(item) {
  if (item.sku_code) {
    return `${item.sku_code} · on hand ${item.on_hand_units} · reserved ${item.reserved_units} · Hebrew goods no`;
  }
  if (item.reservation_id && item.status) {
    return `Reservation ${item.status} × ${item.quantity}. Live payment no.`;
  }
  if (item.quote_id) {
    return `${item.configuration_label} · ${item.total_cents} cents · charged no`;
  }
  if (item.kind) {
    return `${item.kind} · tracking invented no · live payment no`;
  }
  if (item.run_id) {
    return `${item.storefront_key} ${item.status} · reserved ${item.reserved_units} · Hebrew goods no`;
  }
  return item.control_id;
}

async function openControl(controlId) {
  const panel = document.getElementById('control-detail');
  paintSurface(panel, 'loading', 'Loading stock control…');
  const detail = await authorizedJson(
    `/api/app/cart/controls/item?control_id=${encodeURIComponent(controlId)}`
  );
  if (!requireSession(detail.response, detail.payload)) return;
  if (!detail.response.ok) {
    paintSurface(panel, 'error', detail.payload?.error || 'Stock control could not be loaded.');
    return;
  }
  paintSurface(panel, 'ready', controlCopy(detail.payload));
}

async function loadControls() {
  const listed = await authorizedJson('/api/app/cart/controls');
  if (!listed.response.ok) return;
  [
    controlStockForm,
    controlReserveForm,
    controlQuoteForm,
    controlEventForm,
    controlRecoveryForm,
    controlReconcileForm
  ].forEach((form) => { if (form) form.hidden = false; });
  if (controlList) {
    controlList.hidden = false;
    const copy = document.getElementById('control-list-copy');
    if (copy) {
      copy.textContent = listed.payload.merge_performed
        ? 'Unexpected merge.'
        : 'Catholic and Hebrew cart contexts are preserved separately. Hebrew/Jewish goods are not invented.';
    }
    fillList(
      document.getElementById('control-items'),
      [
        ...(listed.payload.skus || []),
        ...(listed.payload.reservations || []),
        ...(listed.payload.quotes || []),
        ...(listed.payload.events || []),
        ...(listed.payload.reconciliations || [])
      ],
      'No shared-stock controls recorded.',
      (item) => {
        const row = document.createElement('li');
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'button light';
        button.textContent = controlCopy(item);
        button.addEventListener('click', () => openControl(item.control_id));
        row.append(button);
        return row;
      }
    );
  }
}

async function loadQuote() {
  const panel = document.getElementById('quote-result');
  paintSurface(panel, 'loading', 'Loading sandbox quote…');
  const detail = await authorizedJson('/api/app/cart/quote');
  if (!requireSession(detail.response, detail.payload)) return;
  if (!detail.response.ok) {
    paintSurface(panel, 'error', detail.payload?.error || 'Sandbox quote could not be loaded.');
    return;
  }
  const kind = detail.payload.state === 'empty' ? 'empty' : 'ready';
  paintSurface(
    panel,
    kind,
    `Charged no. Live payment no. Hebrew inventory no. Lines: ${(detail.payload.lines || []).length}.`
  );
}

async function openCatalogItem(membershipId) {
  const panel = document.getElementById('catalog-detail');
  paintSurface(panel, 'loading', 'Loading published Catholic catalog item…');
  const detail = await authorizedJson(
    `/api/app/catalog/item?membership_id=${encodeURIComponent(membershipId)}`
  );
  if (!requireSession(detail.response, detail.payload)) return;
  if (!detail.response.ok) {
    paintSurface(panel, 'error', detail.payload?.error || 'Catalog item could not be loaded.');
    return;
  }
  paintSurface(
    panel,
    'ready',
    `${detail.payload.public_title}. Hebrew inventory: no. Live payment: no.`
  );
  const tagMembership = document.querySelector('#tag-form [name="membership_id"]');
  if (tagMembership) tagMembership.value = membershipId;
  await loadSubjectTags(membershipId);
}

async function loadSubjectTags(membershipId) {
  const panel = document.getElementById('tag-list');
  if (!panel || !membershipId) return;
  paintSurface(panel, 'loading', 'Loading Catholic subject labels…');
  const listed = await authorizedJson(
    `/api/app/catalog/tags?membership_id=${encodeURIComponent(membershipId)}`
  );
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Subject labels could not be loaded.');
    return;
  }
  const labels = (listed.payload.tags || []).map((tag) => tag.label);
  paintSurface(
    panel,
    labels.length ? 'ready' : 'empty',
    labels.length
      ? `${labels.join(', ')}. Hebrew inventory: no.`
      : 'No Catholic subject label is listed. Hebrew/Jewish goods are not created here.'
  );
}

async function openLine(lineId) {
  const panel = document.getElementById('line-detail');
  paintSurface(panel, 'loading', 'Loading Catholic cart line…');
  const detail = await authorizedJson(
    `/api/app/cart/lines?line_id=${encodeURIComponent(lineId)}`
  );
  if (!requireSession(detail.response, detail.payload)) return;
  if (!detail.response.ok) {
    paintSurface(panel, 'error', detail.payload?.error || 'Cart line could not be loaded.');
    return;
  }
  paintSurface(
    panel,
    'ready',
    `${detail.payload.title || detail.payload.membership_id} × ${detail.payload.quantity}. Charged no. Live payment no. Hebrew inventory no.`
  );
}

async function openReceipt(checkoutId) {
  const panel = document.getElementById('checkout-receipt');
  paintSurface(panel, 'loading', 'Loading sandbox receipt…');
  const detail = await authorizedJson(
    `/api/app/checkout?checkout_id=${encodeURIComponent(checkoutId)}`
  );
  if (!requireSession(detail.response, detail.payload)) return;
  if (!detail.response.ok) {
    paintSurface(panel, 'error', detail.payload?.error || 'Checkout receipt could not be loaded.');
    return;
  }
  paintSurface(panel, 'ready', receiptCopy(detail.payload));
}

async function loadCart() {
  renderJourneyState('loading', 'Loading your Catholic cart…');
  const {response, payload} = await authorizedJson('/api/app/cart');
  if (!requireSession(response, payload)) return;
  if (response.status === 403) {
    checkoutForm.hidden = true;
    quoteForm.hidden = true;
    renderJourneyState('error', payload?.error || 'Buyer permission required for this cart.');
    return;
  }
  if (!response.ok) {
    checkoutForm.hidden = true;
    quoteForm.hidden = true;
    renderJourneyState('error', payload?.error || 'The Catholic cart could not be loaded.');
    return;
  }
  checkoutForm.hidden = false;
  quoteForm.hidden = false;
  await loadSidePanels();
  await loadQuote();
  if (payload.state === 'empty') {
    renderJourneyState('empty', 'Your Catholic server cart has no lines.', (node) => {
      const heading = document.createElement('h2');
      heading.textContent = 'Empty Catholic cart';
      const copy = document.createElement('p');
      copy.textContent = `Cart ${payload.cart_id} is store-scoped to Catholic/Christian. Hebrew/Jewish inventory is not created here.`;
      node.append(heading, copy);
    });
    return;
  }
  renderJourneyState('ready', 'Catholic cart loaded.', (node) => {
    const heading = document.createElement('h2');
    heading.textContent = 'Catholic cart';
    node.append(heading, lineList(payload.lines || [], payload.cart_id));
  });
  const params = new URLSearchParams(location.search);
  if (params.get('line_id')) await openLine(params.get('line_id'));
  if (params.get('checkout_id')) await openReceipt(params.get('checkout_id'));
}

quoteForm?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const button = quoteForm.querySelector('button[type="submit"]');
  button.disabled = true;
  renderJourneyState('loading', 'Requesting sandbox quote…');
  try {
    const {response, payload} = await authorizedJson('/api/app/cart/quote', {
      method: 'POST',
      body: JSON.stringify({request_id: requestId('member-quote')})
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(document.getElementById('quote-result'), 'error', payload?.error || 'Sandbox quote was not created.');
      renderJourneyState('error', payload?.error || 'Sandbox quote was not created.');
      return;
    }
    await loadCart();
    await loadQuote();
  } catch {
    renderJourneyState('error', 'Sandbox quote was not created.');
  } finally {
    button.disabled = false;
  }
});

checkoutForm?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const button = checkoutForm.querySelector('button[type="submit"]');
  button.disabled = true;
  renderJourneyState('loading', 'Recording sandbox checkout…');
  try {
    const outcome = await sandboxCheckoutClient.submit();
    if (outcome.state === 'stale') return;
    if (outcome.state === 'rejected') {
      if (!requireSession(outcome.response, outcome.payload)) return;
      const message = outcome.payload?.error || 'Sandbox checkout was not recorded.';
      paintSurface(document.getElementById('checkout-receipt'), 'error', message);
      renderJourneyState('error', message);
      return;
    }
    if (outcome.state !== 'confirmed') {
      paintSurface(document.getElementById('checkout-receipt'), 'error', CHECKOUT_RECOVERY_MESSAGE);
      renderJourneyState('error', CHECKOUT_RECOVERY_MESSAGE);
      return;
    }
    const receiptPanel = document.getElementById('checkout-receipt');
    paintSurface(receiptPanel, 'ready', receiptCopy(outcome.receipt));
    try {
      await loadCart();
      paintSurface(receiptPanel, 'ready', receiptCopy(outcome.receipt));
    } catch {
      renderJourneyState('error', CHECKOUT_REFRESH_MESSAGE);
    }
  } catch {
    paintSurface(document.getElementById('checkout-receipt'), 'error', CHECKOUT_RECOVERY_MESSAGE);
    renderJourneyState('error', CHECKOUT_RECOVERY_MESSAGE);
  } finally {
    button.disabled = false;
  }
});

controlStockForm?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const button = controlStockForm.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const data = new FormData(controlStockForm);
    const {response, payload} = await authorizedJson('/api/app/cart/controls', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('member-cctrl-seed'),
        sku_code: String(data.get('sku_code') || ''),
        on_hand_units: Number(data.get('on_hand_units'))
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(document.getElementById('control-detail'), 'error', payload?.error || 'SKU could not be seeded.');
      return;
    }
    paintSurface(document.getElementById('control-detail'), 'ready', controlCopy(payload));
    await loadControls();
  } finally {
    button.disabled = false;
  }
});

document.getElementById('control-seed-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/cart/controls/recorded?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('control-detail'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored stock seed read. The SKU stays hidden. No payment was taken and no Hebrew goods were created.'
        : (payload?.error || 'The stored stock seed could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('control-seed-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/cart/controls/command?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('control-detail'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stock seed command read. The SKU stays hidden. No payment was taken.'
        : (payload?.error || 'The stock seed could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('control-reserve-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/cart/controls/reserve/recorded?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('control-detail'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored stock reservation read. The SKU stays hidden. No payment was taken and no Hebrew goods were created.'
        : (payload?.error || 'The stored stock reservation could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('control-reserve-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/cart/controls/reserve/command?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('control-detail'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stock reserve command read. The SKU stays hidden. No payment was taken.'
        : (payload?.error || 'The stock reserve could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

controlReserveForm?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const button = controlReserveForm.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const data = new FormData(controlReserveForm);
    const {response, payload} = await authorizedJson('/api/app/cart/controls/reserve', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('member-cctrl-rsv'),
        sku_id: String(data.get('sku_id') || ''),
        quantity: Number(data.get('quantity'))
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(document.getElementById('control-detail'), 'error', payload?.error || 'Stock could not be reserved.');
      return;
    }
    paintSurface(document.getElementById('control-detail'), 'ready', controlCopy(payload));
    await loadControls();
  } finally {
    button.disabled = false;
  }
});

document.getElementById('configuration-quote-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const quoteStatus = document.getElementById('configuration-quote-open-status');
  button.disabled = true;
  try {
    const selected = form.elements.status.value;
    const query = selected ? `?status=${encodeURIComponent(selected)}` : '';
    const {response, payload} = await authorizedJson(`/api/app/cart/controls/quotes/open${query}`);
    if (!requireSession(response, payload)) return;
    if (quoteStatus) {
      quoteStatus.textContent = response.ok
        ? 'Stored quotes listed. The label and the amounts stay hidden. Nothing was charged.'
        : (payload?.error || 'Stored quotes could not be listed.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('control-quote-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/cart/controls/quote/command?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('control-detail'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Configuration quote command read. The label stays hidden. No payment was taken.'
        : (payload?.error || 'The configuration quote could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

controlQuoteForm?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const button = controlQuoteForm.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const data = new FormData(controlQuoteForm);
    const {response, payload} = await authorizedJson('/api/app/cart/controls/quote', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('member-cctrl-quote'),
        sku_id: String(data.get('sku_id') || ''),
        configuration_label: String(data.get('configuration_label') || ''),
        merchandise_cents: Number(data.get('merchandise_cents'))
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(document.getElementById('control-detail'), 'error', payload?.error || 'Configuration quote was not created.');
      return;
    }
    paintSurface(document.getElementById('control-detail'), 'ready', controlCopy(payload));
    await loadControls();
  } finally {
    button.disabled = false;
  }
});

document.getElementById('control-event-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/cart/controls/event/recorded?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('control-detail'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored provider event read. The reservation and the provider key stay hidden. No payment was taken and no carrier was called.'
        : (payload?.error || 'The stored provider event could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('control-event-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/cart/controls/event/command?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('control-detail'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Provider event command read. The reservation stays hidden. No payment was taken.'
        : (payload?.error || 'The provider event could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

controlEventForm?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const button = controlEventForm.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const data = new FormData(controlEventForm);
    const {response, payload} = await authorizedJson('/api/app/cart/controls/event', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('member-cctrl-event'),
        reservation_id: String(data.get('reservation_id') || ''),
        kind: String(data.get('kind') || ''),
        provider_event_key: String(data.get('provider_event_key') || '')
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(document.getElementById('control-detail'), 'error', payload?.error || 'Provider event was not recorded.');
      return;
    }
    paintSurface(document.getElementById('control-detail'), 'ready', controlCopy(payload));
    await loadControls();
  } finally {
    button.disabled = false;
  }
});

document.getElementById('control-recovery-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/cart/controls/recovery/recorded?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('control-detail'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored recovery event read. The reservation and the provider key stay hidden. No payment was taken and no carrier was called.'
        : (payload?.error || 'The stored recovery event could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('control-recovery-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/cart/controls/recovery/command?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('control-detail'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Recovery command read. The reservation stays hidden. No tracking was invented.'
        : (payload?.error || 'The recovery could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

controlRecoveryForm?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const button = controlRecoveryForm.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const data = new FormData(controlRecoveryForm);
    const {response, payload} = await authorizedJson('/api/app/cart/controls/recovery', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('member-cctrl-recov'),
        reservation_id: String(data.get('reservation_id') || ''),
        kind: String(data.get('kind') || ''),
        provider_event_key: String(data.get('provider_event_key') || '')
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(document.getElementById('control-detail'), 'error', payload?.error || 'Recovery was not recorded.');
      return;
    }
    paintSurface(document.getElementById('control-detail'), 'ready', controlCopy(payload));
    await loadControls();
  } finally {
    button.disabled = false;
  }
});

document.getElementById('control-reconcile-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/cart/controls/reconcile/recorded?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('control-detail'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored reconciliation read. The run stays hidden. No payment was taken and no Hebrew goods were created.'
        : (payload?.error || 'The stored reconciliation could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('control-reconcile-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/cart/controls/reconcile/command?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('control-detail'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Reconciliation command read. Carts stay separate. No payment was taken.'
        : (payload?.error || 'The reconciliation could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('checkout-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/checkout/command?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('checkout-receipt'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Sandbox checkout command read. The lines stay hidden. No payment was taken.'
        : (payload?.error || 'The sandbox checkout could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('cart-quantity-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/cart/lines/quantity/command?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('line-detail'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Cart quantity command read. The line and the title stay hidden. No payment was taken.'
        : (payload?.error || 'The quantity change could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

controlReconcileForm?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const button = controlReconcileForm.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const data = new FormData(controlReconcileForm);
    const {response, payload} = await authorizedJson('/api/app/cart/controls/reconcile', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('member-cctrl-recon'),
        storefront_key: String(data.get('storefront_key') || 'CATHOLIC_CHRISTIAN')
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(document.getElementById('control-detail'), 'error', payload?.error || 'Reconciliation did not run.');
      return;
    }
    paintSurface(document.getElementById('control-detail'), 'ready', controlCopy(payload));
    await loadControls();
  } finally {
    button.disabled = false;
  }
});

async function loadRetention() {
  const panel = document.getElementById('retention-list');
  if (!panel) return;
  paintSurface(panel, 'loading', 'Loading Catholic cart retention marks…');
  const listed = await authorizedJson('/api/app/cart/retention');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Retention marks could not be loaded.');
    return;
  }
  paintSurface(
    panel,
    listed.payload.items?.length ? 'ready' : 'empty',
    listed.payload.items?.length
      ? `${listed.payload.items.length} Catholic retention mark${listed.payload.items.length === 1 ? '' : 's'}. The other cart stays. No payment.`
      : 'No Catholic cart has been marked expired. The other cart stays. No payment.'
  );
}

document.getElementById('retention-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const {response, payload: result} = await authorizedJson('/api/app/cart/retention', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('cart-retention'),
        as_of: Number(form.elements.namedItem('as_of').value)
      })
    });
    if (!requireSession(response, result)) return;
    if (!response.ok) {
      paintSurface(document.getElementById('retention-detail'), 'error', result?.error || 'Retention mark could not be saved.');
      return;
    }
    paintSurface(
      document.getElementById('retention-detail'),
      'ready',
      `Marked ${result.expired_count} Catholic cart${result.expired_count === 1 ? '' : 's'}. The other cart stays. Rows were not deleted.`
    );
    await loadRetention();
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('retention-mark-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload: result} = await authorizedJson(`/api/app/cart/retention/mark/recorded?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, result)) return;
    paintSurface(
      document.getElementById('retention-detail'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored retention mark read. The cart id stays hidden and no payment was taken.'
        : (result?.error || 'The stored retention mark could not be read.')
    );
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('retention-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload: result} = await authorizedJson(`/api/app/cart/retention/recorded?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, result)) return;
    paintSurface(
      document.getElementById('retention-detail'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored retention run read. Cart ids stay hidden, the other cart stays, and no payment was taken.'
        : (result?.error || 'The stored retention run could not be read.')
    );
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('retention-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload: result} = await authorizedJson(`/api/app/cart/retention?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, result)) return;
    paintSurface(
      document.getElementById('retention-detail'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Retention mark read. Cart ids stay hidden, the other cart stays, and no payment was taken.'
        : (result?.error || 'The retention mark could not be opened.')
    );
  } finally {
    submit.disabled = false;
  }
});

async function loadSwitchChecks() {
  const panel = document.getElementById('switch-check-list');
  if (!panel) return;
  paintSurface(panel, 'loading', 'Loading cart switch checks…');
  const listed = await authorizedJson('/api/app/cart/switch/checks');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Switch checks could not be loaded.');
    return;
  }
  paintSurface(
    panel,
    listed.payload.items?.length ? 'ready' : 'empty',
    listed.payload.items?.length
      ? `${listed.payload.items.length} switch check${listed.payload.items.length === 1 ? '' : 's'}. The other cart stays. No goods were created.`
      : 'No switch check is recorded. The other cart stays. No goods are created.'
  );
}

document.getElementById('tag-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  const membershipId = form.elements.namedItem('membership_id').value;
  submit.disabled = true;
  try {
    const {response, payload: result} = await authorizedJson('/api/app/catalog/tags', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('subject-tags'),
        membership_id: membershipId,
        tags: form.elements.namedItem('tags').value
      })
    });
    if (!requireSession(response, result)) return;
    paintSurface(
      document.getElementById('tag-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Subject labels saved. No payment was taken.'
        : (result?.error || 'Subject labels could not be saved.')
    );
    if (response.ok) await loadSubjectTags(membershipId);
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('tag-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload: result} = await authorizedJson(`/api/app/catalog/tags?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, result)) return;
    paintSurface(
      document.getElementById('tag-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Subject labels read. The wording stays hidden and no payment was taken.'
        : (result?.error || 'The subject labels could not be opened.')
    );
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('switch-check-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const submit = event.currentTarget.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const {response, payload: result} = await authorizedJson('/api/app/cart/switch/checks', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('cart-switch-check'),
        from_storefront_key: 'CATHOLIC_CHRISTIAN',
        to_storefront_key: 'HEBREW_JEWISH'
      })
    });
    if (!requireSession(response, result)) return;
    paintSurface(
      document.getElementById('switch-check-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'The other cart stays. No goods were created and no payment was taken.'
        : (result?.error || 'Switch check could not be recorded.')
    );
    if (response.ok) await loadSwitchChecks();
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('switch-check-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('switch-check-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/cart/switch/checks/open?to_storefront_key=HEBREW_JEWISH');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const storefronts = new Set(['CATHOLIC_CHRISTIAN', 'HEBREW_JEWISH']);
    const safe = items?.every((item) => storefronts.has(item?.from_storefront_key) && storefronts.has(item?.to_storefront_key) && item?.other_cart_preserved === true && item?.merge_performed === false && item?.discard_performed === false && item?.hebrew_inventory === false && item?.goods_invented === false && item?.public === false && item?.file_uploaded === false && item?.kyc_live === false && item?.emergency_dispatch === false && item?.live_email === false && item?.live_payment === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.live_email_sent === false && payload.merge_performed === false && payload.goods_invented === false && payload.identity_verification?.enabled === false
        ? 'Visible switch checks keep the other cart.'
        : (payload?.error || 'Visible switch checks could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('switch-check-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload: result} = await authorizedJson(`/api/app/cart/switch/checks?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, result)) return;
    paintSurface(
      document.getElementById('switch-check-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Switch check read. The other cart stays. No Hebrew goods were created and no payment was taken.'
        : (result?.error || 'The switch check could not be opened.')
    );
  } finally {
    submit.disabled = false;
  }
});

async function loadCatalogOrder() {
  const panel = document.getElementById('catalog-order-list');
  if (!panel) return;
  paintSurface(panel, 'loading', 'Loading the Catholic catalog order…');
  const listed = await authorizedJson('/api/app/catalog/order');
  if (!requireSession(listed.response, listed.payload)) return;
  if (listed.response.status === 403) {
    paintSurface(panel, 'empty', 'Owner only. Catholic catalog order. No payment is taken.');
    return;
  }
  const items = listed.payload.items || [];
  paintSurface(
    panel,
    listed.response.ok && items.length ? 'ready' : (listed.response.ok ? 'empty' : 'error'),
    listed.response.ok
      ? (items.length
        ? items.map((item) => `${item.store_position}. ${item.public_title}`).join(', ') + '. No payment is taken.'
        : 'No Catholic catalog order is open. Titles stay in their saved order. No payment is taken and Hebrew/Jewish goods are not invented.')
      : (listed.payload?.error || 'Catalog order could not be loaded.')
  );
}

document.getElementById('catalog-order-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const {response, payload: result} = await authorizedJson('/api/app/catalog/order', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('catalog-order'),
        membership_id: form.elements.namedItem('membership_id').value,
        place_before: form.elements.namedItem('place_before').value,
        expected_version: Number(form.elements.namedItem('expected_version').value),
        note: form.elements.namedItem('note').value
      })
    });
    if (!requireSession(response, result)) return;
    paintSurface(
      document.getElementById('catalog-order-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Catholic catalog order saved. No payment was taken.'
        : (result?.error || 'Catalog order could not be saved.')
    );
    if (response.ok) await loadCatalogOrder();
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('catalog-order-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload: result} = await authorizedJson(`/api/app/catalog/order?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, result)) return;
    paintSurface(
      document.getElementById('catalog-order-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Catalog move read. Titles stay hidden. No Hebrew goods were created and no payment was taken.'
        : (result?.error || 'The catalog move could not be opened.')
    );
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('catalog-lifecycle-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const {response, payload: result} = await authorizedJson('/api/app/catalog/lifecycle', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('catalog-lifecycle'),
        membership_id: form.elements.namedItem('membership_id').value,
        action: form.elements.namedItem('action').value,
        expected_state: form.elements.namedItem('expected_state').value,
        expected_content_version: Number(form.elements.namedItem('expected_content_version').value),
        expected_content_hash: form.elements.namedItem('expected_content_hash').value,
        note: form.elements.namedItem('note').value
      })
    });
    if (!requireSession(response, result)) return;
    paintSurface(
      document.getElementById('catalog-order-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? `Lifecycle saved. ${result.from_state} to ${result.to_state}. No payment was taken.`
        : (result?.error || 'Lifecycle could not be saved.')
    );
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('catalog-lifecycle-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload: result} = await authorizedJson(`/api/app/catalog/lifecycle?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, result)) return;
    paintSurface(
      document.getElementById('catalog-order-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Lifecycle read. The title was not published. No payment was taken.'
        : (result?.error || 'The lifecycle change could not be opened.')
    );
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('catalog-seo-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const {response, payload: result} = await authorizedJson('/api/app/catalog/seo', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('catalog-seo'),
        membership_id: form.elements.namedItem('membership_id').value,
        expected_content_version: Number(form.elements.namedItem('expected_content_version').value),
        expected_content_hash: form.elements.namedItem('expected_content_hash').value,
        seo_title: form.elements.namedItem('seo_title').value,
        meta_description: form.elements.namedItem('meta_description').value
      })
    });
    if (!requireSession(response, result)) return;
    paintSurface(
      document.getElementById('catalog-order-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? `Search text saved at version ${result.seo_version}. The title stays unpublished. No payment was taken.`
        : (result?.error || 'Search text could not be saved.')
    );
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('catalog-seo-update-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const {response, payload: result} = await authorizedJson('/api/app/catalog/seo', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('catalog-seo-update'),
        membership_id: form.elements.namedItem('membership_id').value,
        expected_content_version: Number(form.elements.namedItem('expected_content_version').value),
        expected_content_hash: form.elements.namedItem('expected_content_hash').value,
        expected_seo_version: Number(form.elements.namedItem('expected_seo_version').value),
        expected_seo_hash: form.elements.namedItem('expected_seo_hash').value,
        seo_title: form.elements.namedItem('seo_title').value,
        meta_description: form.elements.namedItem('meta_description').value
      })
    });
    if (!requireSession(response, result)) return;
    paintSurface(
      document.getElementById('catalog-order-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? `Search text revised to version ${result.seo_version}. The title stays unpublished. No payment was taken.`
        : (result?.error || 'Search text could not be revised.')
    );
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('catalog-seo-event-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload: result} = await authorizedJson(`/api/app/catalog/seo/recorded?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, result)) return;
    paintSurface(
      document.getElementById('catalog-order-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored search-text event read. The wording stays hidden. The catalog stays unpublished and no payment was taken.'
        : (result?.error || 'The stored search-text event could not be read.')
    );
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('catalog-seo-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload: result} = await authorizedJson(`/api/app/catalog/seo?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, result)) return;
    paintSurface(
      document.getElementById('catalog-order-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Search text read. The wording stays hidden. The catalog stays unpublished and no payment was taken.'
        : (result?.error || 'The search text could not be opened.')
    );
  } finally {
    submit.disabled = false;
  }
});

loadCart();
if (document.getElementById('catalog-order-list')) void loadCatalogOrder();
if (document.getElementById('retention-list')) void loadRetention();
if (document.getElementById('switch-check-list')) void loadSwitchChecks();
