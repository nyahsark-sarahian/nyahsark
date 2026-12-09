import {AGREEMENT_VERSION} from './constants.js';
import {acceptEvent, addFulfillment, createListingDraft, createLocalOrder, newId, openReturn, setSaleState} from './engine.js';

export const SEED_NOW = 1764115200;

const USERS = [
  ['usr_buyer', 'Synthetic Buyer', 0],
  ['usr_other', 'Synthetic Buyer Two', 0],
  ['usr_olive', 'Synthetic Maker Olive', 1],
  ['usr_willow', 'Synthetic Maker Willow', 1],
  ['usr_cedar', 'Synthetic Maker Cedar', 1],
  ['usr_linen', 'Synthetic Maker Linen', 1],
  ['usr_admin', 'Synthetic Admin', 1],
  ['usr_super', 'Synthetic Superadmin', 1]
];

const ROLES = {
  usr_buyer: ['BUYER'],
  usr_other: ['BUYER'],
  usr_olive: ['MAKER'],
  usr_willow: ['MAKER'],
  usr_cedar: ['MAKER'],
  usr_linen: ['MAKER'],
  usr_admin: ['ADMIN'],
  usr_super: ['SUPERADMIN']
};

const MAKERS = [
  ['mk_olive', 'usr_olive', 'Synthetic Studio Olive', 'studio-olive', 'CA', 'approved', 'fixture_olive_connect', 'Synthetic returns within a local fixture window.'],
  ['mk_willow', 'usr_willow', 'Synthetic Studio Willow', 'studio-willow', 'OR', 'approved', 'fixture_willow_connect', 'Synthetic willow return policy.'],
  ['mk_cedar', 'usr_cedar', 'Synthetic Studio Cedar', 'studio-cedar', 'NY', 'pending', 'fixture_cedar_connect', 'Pending maker. No public sales.'],
  ['mk_linen', 'usr_linen', 'Synthetic Studio Linen', 'studio-linen', 'TX', 'approved', 'fixture_linen_connect', 'Blocked capability fixture.']
];

const LISTINGS = [
  ['lst_icon', 'mk_olive', 'usr_olive', 'Fixture Icon', 'fixture-icon', 'icon', 'published', 'available_to_buy', 12000, 800, 3, 1, 'A synthetic icon for the local gallery.'],
  ['lst_statue', 'mk_olive', 'usr_olive', 'Fixture Statue', 'fixture-statue', 'statue', 'published', 'display_only', 80000, 0, 1, 2, 'Displayed only. Not offered for sale.'],
  ['lst_print', 'mk_olive', 'usr_olive', 'Fixture Print', 'fixture-print', 'print', 'published', 'available_to_buy', 4500, 600, 0, 3, 'Published with no remaining quantity.'],
  ['lst_rosary', 'mk_willow', 'usr_willow', 'Fixture Rosary', 'fixture-rosary', 'rosary', 'published', 'available_to_buy', 2800, 500, 4, 4, 'A synthetic rosary from a second studio.'],
  ['lst_painting', 'mk_willow', 'usr_willow', 'Fixture Painting', 'fixture-painting', 'painting', 'published', 'available_to_buy', 64000, 2000, 1, 5, 'A synthetic painting.'],
  ['lst_liturgical', 'mk_linen', 'usr_linen', 'Fixture Vessel', 'fixture-vessel', 'liturgical', 'published', 'display_only', 15000, 1000, 1, 6, 'Visible while maker capability is blocked.']
];

function paidEvent(id, orderId, total) {
  return {
    id, type: 'checkout.session.completed', livemode: false, created: SEED_NOW,
    data: {object: {
      id: `cs_fixture_${orderId}`,
      payment_intent: `pi_fixture_${orderId}`,
      charge: `ch_fixture_${orderId}`,
      livemode: false,
      payment_status: 'paid',
      currency: 'usd',
      amount_total: total,
      metadata: {order_id: orderId, mode: 'sandbox', transfer_group: `tg_${orderId}`}
    }}
  };
}

export function seed(sqlite, now = SEED_NOW) {
  const insertUser = sqlite.prepare('INSERT INTO users(id, subject, display_label, status, created_at) VALUES (?, ?, ?, ?, ?)');
  const insertRole = sqlite.prepare('INSERT INTO role_grants(id, user_id, role, created_at) VALUES (?, ?, ?, ?)');
  const insertMfa = sqlite.prepare('INSERT INTO mfa_status(user_id, totp_enrolled, updated_at) VALUES (?, ?, ?)');
  for (const [id, label, enrolled] of USERS) {
    insertUser.run(id, `fixture:${id}`, label, 'synthetic', now);
    insertMfa.run(id, enrolled, now);
    for (const role of ROLES[id]) insertRole.run(newId('rgr'), id, role, now);
  }
  const insertMaker = sqlite.prepare(`INSERT INTO maker_profiles(id, owner_user_id, shop_name, slug, bio, us_state, country, approval_state, return_policy, connect_account_ref, catalog_exported, created_at)
    VALUES (?, ?, ?, ?, ?, ?, 'US', ?, ?, ?, 0, ?)`);
  for (const [id, owner, shop, slug, state, approval, ref, policy] of MAKERS) {
    insertMaker.run(id, owner, shop, slug, `${shop} is a synthetic local studio. It is not a real seller.`, state, approval, policy, ref, now);
  }
  const caps = [
    ['mk_olive', 1, 1, 0],
    ['mk_willow', 1, 1, 0],
    ['mk_cedar', 0, 0, 1],
    ['mk_linen', 1, 1, 1]
  ];
  const insertCap = sqlite.prepare(`INSERT INTO maker_capability_snapshots(
    id, maker_id, provider_account_ref, provider_event_id, provider_event_created,
    charges_enabled, payouts_enabled, requirements_block, requirements_json, application_status, source, created_at
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'applied', 'verified_event', ?)`);
  for (const [makerId, charges, payouts, block] of caps) {
    const accountRef = MAKERS.find(([id]) => id === makerId)[6];
    insertCap.run(
      newId('cap'), makerId, accountRef, `evt_seed_cap_${makerId}`, now,
      charges, payouts, block,
      JSON.stringify({
        complete: true,
        disabledReason: block ? 'fixture.blocked' : null,
        currentDeadline: null,
        collections: {currently_due: [], past_due: [], pending_verification: [], eventually_due: []},
        capabilities: null
      }),
      now
    );
  }
  const insertAgreement = sqlite.prepare('INSERT INTO agreement_acceptances(id, maker_id, version, acceptance_status, accepted_at) VALUES (?, ?, ?, ?, ?)');
  for (const makerId of ['mk_olive', 'mk_willow', 'mk_linen']) {
    insertAgreement.run(newId('agr'), makerId, AGREEMENT_VERSION, 'synthetic_not_counsel_approved', now);
  }
  for (const [id, makerId, owner, title, slug, category, publication, sale, price, shipping, quantity, rank, notes] of LISTINGS) {
    createListingDraft(sqlite, {
      id, makerId, title, slug, description: notes, notes, category, priceCents: price, shippingCents: shipping,
      weightGrams: 400, lengthMm: 120, widthMm: 80, heightMm: 40, quantity, rank, condition: 'Synthetic fixture'
    }, now);
    sqlite.prepare('UPDATE listings SET publication_state=? WHERE id=?').run(publication, id);
    sqlite.prepare('INSERT INTO listing_media(id, listing_id, path, alt_text, sort_order) VALUES (?, ?, ?, ?, 0)')
      .run(newId('med'), id, `/media/synthetic/${slug}.svg`, `${title}, synthetic gallery image`, );
    if (sale === 'available_to_buy') {
      sqlite.prepare("INSERT INTO listing_compliance(id, listing_id, decision, created_at) VALUES (?, ?, 'approved', ?)").run(newId('cmp'), id, now);
      setSaleState(sqlite, {listingId: id, actorId: owner, saleState: 'available_to_buy', now});
    } else {
      sqlite.prepare("INSERT INTO listing_compliance(id, listing_id, decision, created_at) VALUES (?, ?, 'pending', ?)").run(newId('cmp'), id, now);
    }
  }
  const multi = createLocalOrder(sqlite, {id: 'ord_multi', buyerId: 'usr_buyer', state: 'CA', releaseAt: now - 10, now, lines: [{listingId: 'lst_icon', quantity: 1}, {listingId: 'lst_rosary', quantity: 1}]});
  acceptEvent(sqlite, paidEvent('evt_fixture_multi_paid', 'ord_multi', multi.quote.totalCents), now);
  const delayed = createLocalOrder(sqlite, {id: 'ord_delayed', buyerId: 'usr_buyer', state: 'CA', releaseAt: now + 86400, now, lines: [{listingId: 'lst_painting', quantity: 1}]});
  acceptEvent(sqlite, {
    id: 'evt_fixture_delayed', type: 'checkout.session.completed', livemode: false, created: now,
    data: {object: {
      id: 'cs_fixture_ord_delayed', payment_intent: 'pi_fixture_ord_delayed', charge: 'ch_fixture_ord_delayed',
      livemode: false, payment_status: 'unpaid', currency: 'usd', amount_total: delayed.quote.totalCents,
      metadata: {order_id: 'ord_delayed', mode: 'sandbox', transfer_group: 'tg_ord_delayed'}
    }}
  }, now);
  const dispute = createLocalOrder(sqlite, {id: 'ord_dispute', buyerId: 'usr_other', state: 'CA', releaseAt: now - 10, now, lines: [{listingId: 'lst_icon', quantity: 1}]});
  acceptEvent(sqlite, paidEvent('evt_fixture_dispute_paid', 'ord_dispute', dispute.quote.totalCents), now);
  acceptEvent(sqlite, {id: 'evt_fixture_dispute', type: 'charge.dispute.created', livemode: false, created: now, data: {object: {livemode: false, amount: dispute.quote.totalCents, metadata: {order_id: 'ord_dispute'}}}}, now);
  const manual = createLocalOrder(sqlite, {id: 'ord_manual', buyerId: 'usr_buyer', state: 'CA', releaseAt: now - 10, now, lines: [{listingId: 'lst_rosary', quantity: 1}]});
  acceptEvent(sqlite, paidEvent('evt_fixture_manual_paid', 'ord_manual', manual.quote.totalCents), now);
  acceptEvent(sqlite, {id: 'evt_fixture_payout_failed', type: 'payout.failed', livemode: false, created: now, data: {object: {livemode: false, metadata: {order_id: 'ord_manual'}}}}, now);
  const sub = sqlite.prepare("SELECT id, maker_id FROM suborders WHERE order_id='ord_multi' AND maker_id='mk_olive'").get();
  addFulfillment(sqlite, {suborderId: sub.id, ownerUserId: 'usr_olive', trackingUrl: 'https://tracking.example.test/fixture/olive', now});
  openReturn(sqlite, {orderId: 'ord_multi', suborderId: sub.id, buyerId: 'usr_buyer', reason: 'Synthetic help request', now});
}
