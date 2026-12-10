import {authorizedJson, paintSurface, renderJourneyState, requestId, requireSession} from '../journey.js';

const checkoutForm = document.getElementById('checkout-form');
const quoteForm = document.getElementById('quote-form');
const catalogPanel = document.getElementById('catalog-panel');
const checkoutHistory = document.getElementById('checkout-history');
const switchPanel = document.getElementById('switch-panel');

function lineList(lines) {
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
        lower.addEventListener('click', async () => {
          lower.disabled = true;
          try {
            const {response, payload} = await authorizedJson('/api/app/cart/lines/quantity', {
              method: 'POST',
              body: JSON.stringify({
                request_id: requestId('member-line-qty-down'),
                line_id: line.line_id,
                quantity: quantity - 1
              })
            });
            if (!requireSession(response, payload)) return;
            if (!response.ok) {
              renderJourneyState('error', payload?.error || 'The cart quantity could not be updated.');
              return;
            }
            await loadCart();
          } finally {
            lower.disabled = false;
          }
        });
        item.append(lower);
      }
      if (quantity < 99) {
        const raise = document.createElement('button');
        raise.type = 'button';
        raise.className = 'button light';
        raise.textContent = 'Increase quantity';
        raise.addEventListener('click', async () => {
          raise.disabled = true;
          try {
            const {response, payload} = await authorizedJson('/api/app/cart/lines/quantity', {
              method: 'POST',
              body: JSON.stringify({
                request_id: requestId('member-line-qty'),
                line_id: line.line_id,
                quantity: quantity + 1
              })
            });
            if (!requireSession(response, payload)) return;
            if (!response.ok) {
              renderJourneyState('error', payload?.error || 'The cart quantity could not be updated.');
              return;
            }
            await loadCart();
          } finally {
            raise.disabled = false;
          }
        });
        item.append(raise);
      }
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'button light';
      remove.textContent = 'Remove from cart';
      remove.addEventListener('click', async () => {
        remove.disabled = true;
        try {
          const {response, payload} = await authorizedJson('/api/app/cart/lines/remove', {
            method: 'POST',
            body: JSON.stringify({
              request_id: requestId('member-line-rm'),
              line_id: line.line_id
            })
          });
          if (!requireSession(response, payload)) return;
          if (!response.ok) {
            renderJourneyState('error', payload?.error || 'The cart line could not be removed.');
            return;
          }
          await loadCart();
        } finally {
          remove.disabled = false;
        }
      });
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
        button.addEventListener('click', async () => {
          const detail = await authorizedJson(
            `/api/app/catalog/item?membership_id=${encodeURIComponent(item.membership_id)}`
          );
          const node = document.getElementById('catalog-detail');
          if (!node) return;
          node.hidden = false;
          node.textContent = detail.response.ok
            ? `${detail.payload.public_title}. Hebrew inventory: no.`
            : (detail.payload?.error || 'Catalog item could not be loaded.');
        });
        const add = document.createElement('button');
        add.type = 'button';
        add.className = 'button';
        add.textContent = 'Add to Catholic cart';
        add.addEventListener('click', async () => {
          add.disabled = true;
          try {
            const added = await authorizedJson('/api/app/cart/lines', {
              method: 'POST',
              body: JSON.stringify({
                request_id: requestId('member-line-add'),
                membership_id: item.membership_id
              })
            });
            if (!requireSession(added.response, added.payload)) return;
            if (!added.response.ok) {
              renderJourneyState('error', added.payload?.error || 'The catalog item could not be added.');
              return;
            }
            await loadCart();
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
    node.append(heading, lineList(payload.lines || []));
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
    const kind = payload.state === 'empty' ? 'empty' : 'ready';
    paintSurface(
      document.getElementById('quote-result'),
      kind,
      `Charged no. Live payment no. Hebrew inventory no. Lines: ${(payload.lines || []).length}.`
    );
    renderJourneyState(kind, 'Sandbox quote loaded. No payment taken.', (node) => {
      const heading = document.createElement('h2');
      heading.textContent = 'Sandbox quote';
      const copy = document.createElement('p');
      copy.textContent = `Charged: no. Live payment: no. Hebrew inventory: no. Lines: ${(payload.lines || []).length}.`;
      node.append(heading, copy);
    });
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
    const {response, payload} = await authorizedJson('/api/app/checkout', {
      method: 'POST',
      body: JSON.stringify({request_id: requestId('member-checkout')})
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(document.getElementById('checkout-receipt'), 'error', payload?.error || 'Sandbox checkout was not recorded.');
      renderJourneyState('error', payload?.error || 'Sandbox checkout was not recorded.');
      return;
    }
    await loadCart();
    if (payload.checkout_id) await openReceipt(payload.checkout_id);
  } catch {
    paintSurface(document.getElementById('checkout-receipt'), 'error', 'Sandbox checkout was not recorded.');
    renderJourneyState('error', 'Sandbox checkout was not recorded.');
  } finally {
    button.disabled = false;
  }
});

loadCart();
