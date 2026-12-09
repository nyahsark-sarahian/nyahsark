import {redact} from './redact.js';

export function escapeHtml(value) {
  return String(value ?? '').replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
}

const LABELS = {
  available_to_buy: 'Available to buy',
  display_only: 'Display only',
  sold_out: 'Sold out',
  unpublished: 'Not published'
};

export function displayLabel(state) {
  return LABELS[state] || state;
}

function money(cents) {
  const amount = Number(cents);
  return Number.isFinite(amount) ? `$${(amount / 100).toFixed(2)}` : 'Not available';
}

function firstDefined(object, ...keys) {
  for (const key of keys) {
    if (object && object[key] !== undefined && object[key] !== null) return object[key];
  }
  return undefined;
}

function safeProviderText(value, fallback = 'not reported') {
  if (value === undefined || value === null || value === '') return fallback;
  const cleaned = redact(value);
  return typeof cleaned === 'string' ? cleaned : JSON.stringify(cleaned);
}

function selected(value, expected) {
  return value === expected ? ' selected' : '';
}

function layout({title, main}) {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex">
  <title>${escapeHtml(title)}</title>
  <link rel="icon" href="/nyahs-ark-logo.svg" type="image/svg+xml">
  <link rel="stylesheet" href="/market.css">
</head>
<body>
  <a class="skip" href="#main">Skip to content</a>
  <p class="banner">Synthetic local marketplace. Checkout is not activated. These listings are not published to the catalog.</p>
  <div class="topline">Religious art and devotional objects</div>
  <header>
    <nav class="wrap nav" aria-label="Main navigation">
      <a class="wordmark" href="/">Nyah's Ark</a>
      <div class="navlinks">
        <a href="/collection">Collection</a>
        <a href="/cart">Cart</a>
        <a href="/account/orders">Orders</a>
        <a href="/dashboard/maker">Maker studio</a>
        <a href="/dashboard/admin">Admin</a>
      </div>
    </nav>
  </header>
  <main id="main" class="wrap">${main}</main>
  <footer id="contact">
    <div class="wrap">
      <p>Contact Nyah's Ark: <a href="mailto:nyahsark@gmail.com">nyahsark@gmail.com</a>. This opens your email application. Nothing is sent automatically. Please do not email payment-card details.</p>
      <p><a href="/local/fixture-session">Open a synthetic fixture session</a></p>
    </div>
  </footer>
</body>
</html>`;
}

export function homePage() {
  return layout({
    title: "Nyah's Ark | Religious Art & Devotional Objects",
    main: `<section class="hero">
      <div>
        <p class="muted">A place for devotion</p>
        <h1>Art that carries <em>meaning.</em></h1>
        <p class="lead">A home for religious art and devotional objects, bringing craftsmanship, devotion, and beauty into everyday life.</p>
        <p><a class="button" href="/collection">Explore the collection</a></p>
      </div>
      <div class="logo-panel"><img src="/nyahs-ark-logo.svg" alt="Nyah's Ark logo: a purple gradient ark beneath a gold dove and above pink water" width="1433" height="1293"></div>
    </section>
    <section class="status"><p>United States makers, USD, and US shipping addresses are the only phase-one scope. This preview does not show a live registration, tax approval, or checkout.</p></section>`
  });
}

export function collectionPage(items, query) {
  const options = ['icon', 'statue', 'print', 'rosary', 'painting', 'liturgical'].map((category) =>
    `<option value="${category}"${query.category === category ? ' selected' : ''}>${category}</option>`).join('');
  const cards = items.map((item) => `<article class="card">
      <a href="/artwork/${escapeHtml(item.slug)}" aria-label="${escapeHtml(item.title)}"><img src="/media/synthetic/placeholder.svg" alt="${escapeHtml(item.alt)}"></a>
      <h2><a href="/artwork/${escapeHtml(item.slug)}">${escapeHtml(item.title)}</a></h2>
      <p>${escapeHtml(item.shopName)} · ${escapeHtml(displayLabel(item.display))}</p>
      <p>${money(item.priceCents)}</p>
    </article>`).join('') || '<p>No pieces match these filters.</p>';
  return layout({
    title: "Collection | Nyah's Ark",
    main: `<h1>The collection</h1>
    <form class="filters" method="get" action="/collection" aria-label="Collection filters">
      <label>Sort <select name="sort">
        <option value="sarah"${query.sort === 'sarah' ? ' selected' : ''}>Sarah's order</option>
        <option value="price_asc"${query.sort === 'price_asc' ? ' selected' : ''}>Price: low to high</option>
        <option value="price_desc"${query.sort === 'price_desc' ? ' selected' : ''}>Price: high to low</option>
      </select></label>
      <label>Availability <select name="availability">
        <option value="all">All</option>
        <option value="available"${query.availability === 'available' ? ' selected' : ''}>Available to buy</option>
        <option value="display"${query.availability === 'display' ? ' selected' : ''}>Display only</option>
        <option value="sold_out"${query.availability === 'sold_out' ? ' selected' : ''}>Sold out</option>
      </select></label>
      <label>Category <select name="category"><option value="">All categories</option>${options}</select></label>
      <button type="submit">Apply</button>
    </form>
    <div class="grid">${cards}</div>`
  });
}

export function artworkPage(item) {
  let action = '<button type="button" disabled>Sold out</button>';
  if (item.display === 'available_to_buy') {
    action = `<form method="post" action="/cart"><input type="hidden" name="listing" value="${escapeHtml(item.id)}"><label>Quantity <input name="quantity" type="number" min="1" max="${item.quantity}" value="1" required></label><button type="submit">Add to Cart</button></form>`;
  } else if (item.display === 'display_only') {
    action = '<a class="button" href="/#contact">Inquire About Piece</a>';
  }
  return layout({
    title: `${item.title} | Nyah's Ark`,
    main: `<article class="split">
      <img src="/media/synthetic/placeholder.svg" alt="${escapeHtml(item.alt)}">
      <div>
        <h1>${escapeHtml(item.title)}</h1>
        <p><a href="/makers/${escapeHtml(item.makerSlug)}">${escapeHtml(item.shopName)}</a> · ${escapeHtml(item.usState)}</p>
        <p>${escapeHtml(displayLabel(item.display))} · ${money(item.priceCents)}</p>
        <p>${escapeHtml(item.description)}</p>
        <h2>Devotional notes</h2>
        <p>${escapeHtml(item.notes)}</p>
        <dl>
          <dt>Condition</dt><dd>${escapeHtml(item.condition)}</dd>
          <dt>Dimensions</dt><dd>${item.length} × ${item.width} × ${item.height} mm</dd>
          <dt>Weight</dt><dd>${item.weight} g</dd>
          <dt>Shipping estimate</dt><dd>${money(item.shippingCents)} synthetic flat rate</dd>
          <dt>Return policy</dt><dd>${escapeHtml(item.returnPolicy)}</dd>
        </dl>
        ${action}
      </div>
    </article>`
  });
}

export function makerPage(maker, items) {
  const cards = items.map((item) => `<article class="card"><h2><a href="/artwork/${escapeHtml(item.slug)}">${escapeHtml(item.title)}</a></h2><p>${escapeHtml(displayLabel(item.display))}</p></article>`).join('');
  return layout({
    title: `${maker.shopName} | Nyah's Ark`,
    main: `<h1>${escapeHtml(maker.shopName)}</h1><p>${escapeHtml(maker.bio)}</p><p>Studio state: ${escapeHtml(maker.usState)}. Approval: ${escapeHtml(maker.approvalState)}.</p><div class="grid">${cards}</div>`
  });
}

export function cartPage(quote, message) {
  const groups = quote ? (quote.makers || quote.makerGroups || quote.groups || []) : [];
  const rows = groups.map((maker) => {
    const makerId = firstDefined(maker, 'makerId', 'maker_id', 'id');
    const lines = Array.isArray(maker.lines) ? maker.lines : [];
    const lineRows = lines.map((line) => {
      const listingId = firstDefined(line, 'listingId', 'listing_id', 'id');
      const quantity = Number(firstDefined(line, 'quantity')) || 1;
      const available = Number(firstDefined(line, 'availableQuantity', 'available_quantity', 'maxQuantity'));
      const maximum = Number.isSafeInteger(available) && available > 0 ? ` max="${available}"` : '';
      return `<li>
        <p><strong>${escapeHtml(line.title)}</strong> · listing <code>${escapeHtml(listingId)}</code> · ${quantity} × ${money(firstDefined(line, 'unitPriceCents', 'unit_price_cents'))}</p>
        <div class="filters">
          <form method="post" action="/cart">
            <input type="hidden" name="cartAction" value="update">
            <input type="hidden" name="listing" value="${escapeHtml(listingId)}">
            <label>Quantity <input name="quantity" type="number" min="1"${maximum} value="${quantity}" required></label>
            <button type="submit">Update quantity</button>
          </form>
          <form method="post" action="/cart">
            <input type="hidden" name="cartAction" value="remove">
            <input type="hidden" name="listing" value="${escapeHtml(listingId)}">
            <button type="submit">Remove ${escapeHtml(line.title)}</button>
          </form>
        </div>
      </li>`;
    }).join('') || '<li>No canonical lines were returned for this maker.</li>';
    return `<section class="panel" data-maker-id="${escapeHtml(makerId)}">
      <h2>${escapeHtml(maker.shopName || maker.shop_name || 'Maker group')}</h2>
      <p>Maker record <code>${escapeHtml(makerId)}</code></p>
      <ul>${lineRows}</ul>
      <p>Merchandise ${money(firstDefined(maker, 'merchandiseCents', 'merchandise_cents'))}. Shipping ${money(firstDefined(maker, 'shippingCents', 'shipping_cents'))}. Fixture tax ${money(firstDefined(maker, 'taxCents', 'tax_cents'))}. Commission ${money(firstDefined(maker, 'commissionCents', 'commission_cents'))}. Payout estimate ${money(firstDefined(maker, 'transferCents', 'transfer_cents'))}.</p>
    </section>`;
  }).join('');
  const hasLines = groups.some((maker) => Array.isArray(maker.lines) && maker.lines.length > 0);
  const clear = hasLines ? `<form method="post" action="/cart">
      <input type="hidden" name="cartAction" value="clear">
      <button type="submit">Clear cart</button>
    </form>` : '';
  const checkout = hasLines ? `<section class="status" role="alert" aria-labelledby="checkout-disabled-heading">
      <h2 id="checkout-disabled-heading">Checkout is disabled</h2>
      <p>This synthetic review records a blocked attempt only. It cannot charge a card, reserve inventory, transfer funds, or publish a listing.</p>
    </section>
    <form method="post" action="/checkout">
      <input type="hidden" name="idempotency" value="${escapeHtml(firstDefined(quote, 'idempotencyKey', 'idempotency_key'))}">
      <button type="submit">Record disabled checkout review</button>
    </form>` : '<p>The cart is empty.</p>';
  return layout({
    title: "Cart | Nyah's Ark",
    main: `<h1>Cart</h1>
    ${message ? `<p role="status">${escapeHtml(message)}</p>` : ''}
    ${rows}
    ${hasLines ? `<p>Total ${money(firstDefined(quote, 'totalCents', 'total_cents'))}. Processing-fee estimate ${money(firstDefined(quote, 'processingFeeEstimateCents', 'processing_fee_estimate_cents'))} is recorded separately and is not deducted. Fee bearer: ${escapeHtml(firstDefined(quote.policy || {}, 'bearer', 'feeBearer', 'fee_bearer') || 'not assigned')}.</p>` : ''}
    ${clear}
    ${checkout}`
  });
}

export function ordersPage(orders) {
  const blocks = orders.map((order) => `<article class="panel"><h2>Order ${escapeHtml(order.id)}</h2><p>${escapeHtml(order.paymentStatus)} · ${money(order.totalCents)}</p>${order.subs.map((sub) => `<h3>${escapeHtml(sub.shopName)}</h3><p>Items ${money(sub.merchandiseCents)}, shipping ${money(sub.shippingCents)}, tax ${money(sub.taxCents)}</p>${sub.tracking ? `<p><a href="${escapeHtml(sub.tracking)}">Tracking</a></p>` : ''}<form method="post" action="/account/returns"><input type="hidden" name="order" value="${escapeHtml(order.id)}"><input type="hidden" name="suborder" value="${escapeHtml(sub.id)}"><label>Help or return request <input name="reason" required maxlength="400"></label><button type="submit">Send to maker</button></form><p>Maker response window: 48 hours. Escalation is modeled locally and no message is sent.</p>`).join('')}</article>`).join('') || '<p>No synthetic orders for this session.</p>';
  return layout({title: "Orders | Nyah's Ark", main: `<h1>Your orders</h1>${blocks}`});
}

export function makerStudioPage(data) {
  const listings = (data.listings || []).map((item) => {
    const id = firstDefined(item, 'id', 'listingId', 'listing_id');
    const publicationState = firstDefined(item, 'publicationState', 'publication_state') || 'draft';
    const display = firstDefined(item, 'display', 'saleState', 'sale_state') || 'display_only';
    const allowedState = publicationState === 'draft' ? 'draft' : 'display_only';
    const disabled = id ? '' : ' disabled';
    return `<article class="panel">
      <h3>${escapeHtml(item.title || 'Untitled draft')}</h3>
      <p>Stable listing ID: <code>${escapeHtml(id || 'server-did-not-supply-id')}</code></p>
      <p>${escapeHtml(publicationState)} · ${escapeHtml(displayLabel(display))}</p>
      <form method="post" action="/dashboard/maker/listings/update">
        <input type="hidden" name="listing" value="${escapeHtml(id)}">
        <label>Allowed local listing state
          <select name="listingState" required>
            <option value="draft"${selected(allowedState, 'draft')}>Draft</option>
            <option value="display_only"${selected(allowedState, 'display_only')}>Display only / never for sale</option>
          </select>
        </label>
        <button type="submit"${disabled}>Save safe listing state</button>
      </form>
    </article>`;
  }).join('') || '<p>No listings belong to this maker.</p>';
  const orders = (data.suborders || []).map((sub) => {
    const id = firstDefined(sub, 'id', 'suborderId', 'suborder_id');
    return `<article class="panel">
      <h3>Suborder <code>${escapeHtml(id)}</code></h3>
      <p>${money(firstDefined(sub, 'transferCents', 'transfer_cents'))} transfer estimate · ${escapeHtml(firstDefined(sub, 'transferStatus', 'transfer_status'))}</p>
      <form method="post" action="/dashboard/maker/fulfillments">
        <input type="hidden" name="suborderId" value="${escapeHtml(id)}">
        <label>Synthetic tracking URL <input name="trackingUrl" type="url" required pattern="https://tracking\\.example\\.test/.*" placeholder="https://tracking.example.test/fixture/reference"></label>
        <button type="submit">Record tracking</button>
      </form>
    </article>`;
  }).join('') || '<p>No suborders belong to this maker.</p>';
  const capability = safeProviderText(data.capability, 'no verified capability');
  return layout({
    title: "Maker studio | Nyah's Ark",
    main: `<h1>Maker studio</h1>
    <section class="status" aria-labelledby="connect-status-heading">
      <h2 id="connect-status-heading">Synthetic Connect status</h2>
      <p>${escapeHtml(capability)}. A return URL does not prove completion. No provider account-link URL or credential is stored or shown.</p>
      <form method="post" action="/dashboard/maker/connect">
        <input type="hidden" name="adapter" value="local_mock">
        <button type="submit">Start safe local mock Connect flow</button>
      </form>
    </section>
    <h2>Create a synthetic draft</h2>
    <form class="panel" method="post" action="/dashboard/maker/listings/create">
      <input type="hidden" name="listingState" value="draft">
      <label>Title <input name="title" required maxlength="160"></label>
      <label>Slug <input name="slug" required maxlength="120" pattern="[a-z0-9]+(?:-[a-z0-9]+)*"></label>
      <label>Description <textarea name="description" required maxlength="2000"></textarea></label>
      <label>Devotional notes <textarea name="notes" required maxlength="2000"></textarea></label>
      <label>Category <select name="category" required><option value="icon">Icon</option><option value="statue">Statue</option><option value="print">Print</option><option value="rosary">Rosary</option><option value="painting">Painting</option><option value="liturgical">Liturgical</option></select></label>
      <label>Price, cents <input name="priceCents" type="number" min="1" max="100000000" required></label>
      <label>Synthetic flat shipping, cents <input name="shippingCents" type="number" min="0" max="100000000" required></label>
      <label>Weight, grams <input name="weightGrams" type="number" min="1" max="1000000" required></label>
      <label>Length, mm <input name="lengthMm" type="number" min="1" max="100000" required></label>
      <label>Width, mm <input name="widthMm" type="number" min="1" max="100000" required></label>
      <label>Height, mm <input name="heightMm" type="number" min="1" max="100000" required></label>
      <label>Fixture quantity <input name="quantity" type="number" min="0" max="1000000" value="0" required></label>
      <label>Local curation rank <input name="rank" type="number" min="1" max="1000000" value="999" required></label>
      <button type="submit">Create draft only</button>
    </form>
    <h2>Listings</h2><div>${listings}</div>
    <form method="post" action="/dashboard/maker/policy"><label>Return policy <textarea name="policy" required maxlength="500">${escapeHtml(data.returnPolicy)}</textarea></label><button type="submit">Save return policy</button></form>
    <h2>Suborders and tracking</h2><div>${orders}</div>`
  });
}

export function adminPage(data) {
  const reconciliationRows = data.providerReconciliation || data.reconciliation || [];
  const makers = (data.makers || []).map((maker) => {
    const id = firstDefined(maker, 'id', 'makerId', 'maker_id');
    const reconciliation = maker.reconciliation
      || (Array.isArray(reconciliationRows) ? reconciliationRows.find((row) => firstDefined(row, 'makerId', 'maker_id') === id) : reconciliationRows[id])
      || {};
    const status = firstDefined(reconciliation, 'status', 'applicationStatus', 'application_status')
      ?? firstDefined(maker, 'reconciliationStatus', 'reconciliation_status');
    const reason = firstDefined(reconciliation, 'reason', 'disabledReason', 'disabled_reason')
      ?? firstDefined(maker, 'reconciliationReason', 'reconciliation_reason');
    const approvalState = firstDefined(maker, 'approvalState', 'approval_state');
    const disabled = !id || approvalState === 'approved' ? ' disabled' : '';
    return `<li class="panel">
      <p><strong>${escapeHtml(maker.shopName || maker.shop_name)}</strong> · maker record <code>${escapeHtml(id || 'server-did-not-supply-id')}</code> · ${escapeHtml(approvalState)}</p>
      <p>Provider reconciliation: ${escapeHtml(safeProviderText(status))}. Redacted reason: ${escapeHtml(safeProviderText(reason))}.</p>
      <form method="post" action="/dashboard/admin/approve">
        <input type="hidden" name="maker" value="${escapeHtml(id)}">
        <button type="submit"${disabled}>${approvalState === 'approved' ? 'Already approved' : 'Approve this maker'}</button>
      </form>
    </li>`;
  }).join('') || '<li>No maker records are queued.</li>';
  const refundIdempotency = firstDefined(data, 'refundIdempotencyKey', 'refund_idempotency_key') || 'refund_local_admin_form_v1';
  return layout({
    title: "Admin | Nyah's Ark",
    main: `<h1>Platform admin</h1>
    <h2>Maker queue</h2><ul>${makers}</ul>
    <form method="post" action="/dashboard/admin/curation"><label>Listing <input name="listing" required></label><label>Sarah's order rank <input name="rank" type="number" min="1" required></label><button type="submit">Save curation rank</button></form>
    <h2>Draft commission policy</h2>
    <p class="status">This creates a draft only. It cannot activate, approve, or make a policy effective.</p>
    <form method="post" action="/dashboard/admin/commission">
      <input type="hidden" name="status" value="draft">
      <input type="hidden" name="feeBearer" value="maker">
      <input type="hidden" name="calculationBase" value="merchandise_plus_shipping">
      <p>Fee bearer: <strong>maker</strong>. Calculation base: <strong>merchandise plus shipping</strong>. Rounding: <strong>half up</strong>.</p>
      <label>Basis points <input name="basisPoints" type="number" min="0" max="10000" required></label>
      <label>Flat fee, cents <input name="flatCents" type="number" min="0" value="0" required></label>
      <label>Optional cap, cents <input name="capCents" type="number" min="0"></label>
      <button type="submit">Create draft commission policy</button>
    </form>
    <p><a href="/dashboard/admin/tax.csv">Download tax monitoring CSV</a>. This is not a legal determination.</p>
    <form method="post" action="/dashboard/admin/refund">
      <input type="hidden" name="idempotency" value="${escapeHtml(refundIdempotency)}">
      <label>Suborder <input name="suborder" required></label>
      <label>Merchandise cents <input name="merchandise" type="number" min="0" required></label>
      <label>Shipping cents <input name="shipping" type="number" min="0" value="0" required></label>
      <label>Tax cents <input name="tax" type="number" min="0" value="0" required></label>
      <button type="submit">Plan idempotent refund and reversal</button>
    </form>`
  });
}

export function mockConnectPage(data = {}) {
  const status = safeProviderText(firstDefined(data, 'status', 'applicationStatus', 'application_status'), 'ready for a synthetic result');
  const reason = safeProviderText(firstDefined(data, 'reason', 'disabledReason', 'disabled_reason'), 'none');
  return layout({
    title: "Local mock Connect | Nyah's Ark",
    main: `<h1>Local mock Connect</h1>
    <p class="status">This loopback-only fixture never opens a provider page, creates an account, collects identity data, or stores an account-link URL.</p>
    <p>Reconciliation status: ${escapeHtml(status)}. Redacted reason: ${escapeHtml(reason)}.</p>
    <form method="post" action="/local/mock-connect">
      <input type="hidden" name="flow" value="${escapeHtml(firstDefined(data, 'flow', 'flowToken', 'flow_token'))}">
      <button type="submit" name="result" value="eligible">Complete eligible synthetic event</button>
      <button type="submit" name="result" value="blocked">Complete blocked synthetic event</button>
    </form>
    <p><a href="/dashboard/maker">Return to maker studio</a></p>`
  });
}

export function fixturePage() {
  return layout({
    title: "Synthetic session | Nyah's Ark",
    main: `<h1>Synthetic fixture session</h1>
    <p>This creates a local session for a fixture person. It is not a login and it does not accept a password.</p>
    <form method="post" action="/local/fixture-session">
      <label>Fixture <select name="user">
        <option value="usr_buyer">Synthetic buyer</option>
        <option value="usr_olive">Synthetic maker Olive</option>
        <option value="usr_admin">Synthetic admin, assurance 1</option>
        <option value="usr_super">Synthetic superadmin, assurance 2</option>
      </select></label>
      <label>Assurance <select name="assurance"><option value="aal1">aal1</option><option value="aal2">aal2</option></select></label>
      <button type="submit">Open fixture session</button>
    </form>`
  });
}

export function messagePage(title, message) {
  return layout({title: `${title} | Nyah's Ark`, main: `<h1>${escapeHtml(title)}</h1><p role="status">${escapeHtml(message)}</p>`});
}

export {money};
