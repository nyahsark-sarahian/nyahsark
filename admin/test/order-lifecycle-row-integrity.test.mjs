import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {DatabaseSync} from 'node:sqlite';
import {CATHOLIC_STOREFRONT_ID} from '../src/storefront.js';

const migrationNames = [
  '0001_legacy_inventory.sql','0002_private_image_objects.sql','0003_revisioned_catalog.sql',
  '0004_settings_commands.sql','0005_listing_compliance.sql','0006_ai_governance.sql',
  '0007_storefront_attribution.sql','0008_storefront_publication_workflow.sql'
];
const migrationSql = migrationNames.map((name) => readFileSync(new URL('../migrations/' + name, import.meta.url), 'utf8'));

function database() {
  const sqlite = new DatabaseSync(':memory:');
  for (const sql of migrationSql) sqlite.exec(sql);
  sqlite.exec('PRAGMA foreign_keys=ON');
  return sqlite;
}

function seedOffer(sqlite, suffix, stableId) {
  const offer = {
    artwork: `lifecycle-artwork-${suffix}`,
    revision: `lifecycle-revision-${suffix}`,
    revisionHash: suffix[0].repeat(64),
    membership: `lifecycle-membership-${suffix}`,
    membershipHash: suffix.at(-1).repeat(64),
    configuration: `lifecycle-config-${suffix}`
  };
  sqlite.prepare('INSERT INTO catalog_artworks(id,stable_id) VALUES(?,?)').run(offer.artwork, stableId);
  sqlite.prepare(`INSERT INTO catalog_artwork_revisions(
    id,artwork_id,revision_number,title,base_price_cents,width_eighths,height_eighths,
    offered_for_sale,snapshot_json,content_hash,actor
  ) VALUES(?,?,1,?,2500,80,96,1,?,?,?)`).run(
    offer.revision, offer.artwork, `Lifecycle ${suffix}`,
    JSON.stringify({offered_for_sale:true,base_price_cents:2500,width_eighths:80,height_eighths:96}),
    offer.revisionHash, 'lifecycle-test'
  );
  sqlite.prepare(`INSERT INTO catalog_artwork_heads(
    artwork_id,working_revision_id,published_revision_id,last_published_revision_id,working_version
  ) VALUES(?,?,?,?,1)`).run(offer.artwork, offer.revision, offer.revision, offer.revision);
  sqlite.prepare('INSERT INTO catalog_inventory(artwork_id,physical_stock,reserved_stock) VALUES(?,20,0)').run(offer.artwork);
  sqlite.prepare('INSERT INTO catalog_configurations(id,artwork_id) VALUES(?,?)').run(offer.configuration, offer.artwork);
  sqlite.prepare(`INSERT INTO catalog_compliance_assessments(
    id,artwork_id,revision_id,policy_version,decision,source,
    reason_codes_json,messages_json,citations_json,actor
  ) VALUES(?,?,?,'canonical-listing-v1','allow','manual','[]','[]','[]','lifecycle-test')`).run(
    `lifecycle-assessment-${suffix}`, offer.artwork, offer.revision
  );
  sqlite.prepare(`INSERT INTO catalog_memberships(
    id,artwork_id,storefront_id,storefront_slug,public_title,public_description,taxonomy_label,
    publication_state,offered_for_sale,locale,direction,approval_ref,content_version,content_hash
  ) VALUES(?,?,?,?,?,'Approved','Category','PUBLISHED',1,'en','ltr','legacy-catholic-baseline-v1',1,?)`).run(
    offer.membership, offer.artwork, CATHOLIC_STOREFRONT_ID, stableId, `Membership ${suffix}`, offer.membershipHash
  );
  sqlite.prepare(`INSERT INTO catalog_audit_events(artwork_id,actor,action,details_json)
    VALUES(?,'system:storefront-backfill','storefront_backfill',?)`).run(
    offer.artwork, JSON.stringify({storefront_key:'CATHOLIC_CHRISTIAN',content_hash:offer.membershipHash})
  );
  sqlite.prepare(`INSERT INTO catalog_membership_revision_bindings(
    membership_id,storefront_id,artwork_revision_id,artwork_revision_hash,
    membership_content_version,membership_content_hash,approval_command_id,approved_at
  ) VALUES(?,?,?,?,1,?,NULL,1700000000)`).run(
    offer.membership, CATHOLIC_STOREFRONT_ID, offer.revision, offer.revisionHash, offer.membershipHash
  );
  return offer;
}

function snapshot(offer) {
  return JSON.stringify({
    revision_id: offer.revision,
    content_hash: offer.revisionHash,
    membership_id: offer.membership,
    membership_content_version: 1,
    membership_content_hash: offer.membershipHash,
    configuration_id: offer.configuration
  });
}

function seedOrder(sqlite, suffix, lines, {reservations = true, payment = true, orderLineNumbers = null} = {}) {
  const quote = `lifecycle-quote-${suffix}`;
  const order = `lifecycle-order-${suffix}`;
  const merchandise = lines.reduce((sum, line) => sum + 2500 * line.quantity, 0);
  sqlite.prepare(`INSERT INTO catalog_quotes(
    id,status,currency,merchandise_cents,shipping_cents,handling_cents,tax_cents,grand_total_cents,
    catalog_version,settings_version,expires_at
  ) VALUES(?,'ready','USD',?,0,0,0,?,'lifecycle-catalog',1,4102444800)`).run(quote, merchandise, merchandise);
  lines.forEach(({offer, quantity}, lineNumber) => {
    sqlite.prepare(`INSERT INTO catalog_quote_lines(
      quote_id,line_number,artwork_id,revision_id,configuration_id,quantity,unit_price_cents,line_total_cents,snapshot_json
    ) VALUES(?,?,?,?,?,?,2500,?,?)`).run(
      quote, lineNumber, offer.artwork, offer.revision, offer.configuration,
      quantity, 2500 * quantity, snapshot(offer)
    );
  });
  sqlite.prepare(`INSERT INTO catalog_orders(
    id,order_number,quote_id,idempotency_key,payment_status,fulfillment_status,currency,
    merchandise_cents,shipping_cents,handling_cents,tax_cents,grand_total_cents,delivery_json
  ) VALUES(?,?,?,?,'pending','unfulfilled','USD',?,0,0,0,?,'{}')`).run(
    order, `NYA-${suffix}`, quote, `lifecycle-checkout-${suffix}`, merchandise, merchandise
  );
  const selectedOrderLines = orderLineNumbers == null ? null : new Set(orderLineNumbers);
  lines.forEach(({offer, quantity}, lineNumber) => {
    if (selectedOrderLines && !selectedOrderLines.has(lineNumber)) return;
    sqlite.prepare(`INSERT INTO catalog_order_lines(
      order_id,line_number,artwork_id,configuration_id,quantity,unit_price_cents,line_total_cents,snapshot_json
    ) VALUES(?,?,?,?,?,2500,?,?)`).run(
      order, lineNumber, offer.artwork, offer.configuration,
      quantity, 2500 * quantity, snapshot(offer)
    );
  });
  if (reservations) {
    const totals = new Map();
    for (const {offer, quantity} of lines) totals.set(offer.artwork, (totals.get(offer.artwork) || 0) + quantity);
    let index = 0;
    for (const [artwork, quantity] of totals) {
      sqlite.prepare(`INSERT INTO catalog_inventory_reservations(
        id,order_id,artwork_id,quantity,state,expires_at
      ) VALUES(?,?,?,?,'active',4102444800)`).run(
        `lifecycle-reservation-${suffix}-${index++}`, order, artwork, quantity
      );
    }
  }
  if (payment) {
    sqlite.prepare(`INSERT INTO catalog_payment_attempts(
      id,order_id,provider,mode,status,idempotency_key
    ) VALUES(?,?,'sandbox-provider','sandbox','creating',?)`).run(
      `lifecycle-payment-${suffix}`, order, `lifecycle-payment-key-${suffix}`
    );
  }
  return {quote, order, payment:`lifecycle-payment-${suffix}`};
}

test('lifecycle rows cannot be removed to reopen or rewrite the immutable order-line set', () => {
  const sqlite = database();
  const offer = seedOffer(sqlite, 'sealed', 'art-001');
  const seeded = seedOrder(sqlite, 'sealed', [{offer,quantity:1}]);
  const reservation = sqlite.prepare('SELECT id FROM catalog_inventory_reservations WHERE order_id=?').get(seeded.order).id;

  sqlite.prepare("UPDATE catalog_inventory_reservations SET state='released' WHERE id=?").run(reservation);
  assert.throws(() => sqlite.prepare('DELETE FROM catalog_inventory_reservations WHERE id=?').run(reservation), /RESERVATION_IMMUTABLE/);
  assert.throws(() => sqlite.prepare('DELETE FROM catalog_payment_attempts WHERE id=?').run(seeded.payment), /PAYMENT_ATTEMPT_IMMUTABLE/);
  assert.throws(() => sqlite.prepare(`INSERT OR REPLACE INTO catalog_inventory_reservations(
    id,order_id,artwork_id,quantity,state,expires_at,created_at,updated_at
  ) SELECT id,order_id,artwork_id,quantity,'active',expires_at,created_at,updated_at
    FROM catalog_inventory_reservations WHERE id=?`).run(reservation), /RESERVATION_IMMUTABLE/);
  assert.throws(() => sqlite.prepare(`INSERT INTO catalog_order_lines(
    order_id,line_number,artwork_id,configuration_id,quantity,unit_price_cents,line_total_cents,snapshot_json
  ) VALUES(?,?,?,?,99,1,99,?)`).run(
    seeded.order, 1, offer.artwork, offer.configuration, snapshot(offer)
  ), /ORDER_LINE_QUOTE_MISMATCH|ORDER_LINES_CLOSED/);
  assert.deepEqual({...sqlite.prepare('SELECT state,quantity FROM catalog_inventory_reservations WHERE id=?').get(reservation)}, {
    state:'released', quantity:1
  });
  assert.equal(sqlite.prepare('SELECT count(*) AS count FROM catalog_order_lines WHERE order_id=?').get(seeded.order).count, 1);

  const preLifecycle = seedOrder(sqlite, 'pre-lifecycle', [{offer,quantity:1}], {reservations:false,payment:false});
  assert.throws(() => sqlite.prepare(`INSERT INTO catalog_order_lines(
    order_id,line_number,artwork_id,configuration_id,quantity,unit_price_cents,line_total_cents,snapshot_json
  ) VALUES(?,?,?,?,1,2500,2500,?)`).run(
    preLifecycle.order, 1, offer.artwork, offer.configuration, snapshot(offer)
  ), /ORDER_LINE_QUOTE_MISMATCH/);
});

test('every quote line must have an exact order-line counterpart before the lifecycle closes', () => {
  for (const [label, omitted] of [['first',0],['middle',1],['last',2]]) {
    const sqlite = database();
    const offers = [
      seedOffer(sqlite, `${label}-one`, 'art-001'),
      seedOffer(sqlite, `${label}-two`, 'art-002'),
      seedOffer(sqlite, `${label}-three`, 'art-003')
    ];
    const lines = offers.map((offer) => ({offer,quantity:1}));
    const kept = [0,1,2].filter((line) => line !== omitted);
    const seeded = seedOrder(sqlite, `omit-${label}`, lines, {
      reservations:false,
      payment:false,
      orderLineNumbers:kept
    });
    assert.equal(sqlite.prepare('SELECT count(*) AS count FROM catalog_quote_lines WHERE quote_id=?').get(seeded.quote).count, 3, label);
    assert.equal(sqlite.prepare('SELECT count(*) AS count FROM catalog_order_lines WHERE order_id=?').get(seeded.order).count, 2, label);
    const included = offers[kept[0]];
    assert.throws(() => sqlite.prepare(`INSERT INTO catalog_inventory_reservations(
      id,order_id,artwork_id,quantity,state,expires_at
    ) VALUES(?,?,?,1,'active',4102444800)`).run(
      `lifecycle-omitted-reservation-${label}`, seeded.order, included.artwork
    ), /ORDER_LINES_INCOMPLETE/, `${label} reservation`);
    assert.throws(() => sqlite.prepare(`INSERT INTO catalog_payment_attempts(
      id,order_id,provider,mode,status,idempotency_key
    ) VALUES(?,?,'sandbox-provider','sandbox','creating',?)`).run(
      `lifecycle-omitted-payment-${label}`, seeded.order, `lifecycle-omitted-payment-key-${label}`
    ), /ORDER_LINES_INCOMPLETE/, `${label} payment`);
    assert.throws(() => sqlite.prepare("UPDATE catalog_orders SET payment_status='authorized' WHERE id=?").run(
      seeded.order
    ), /STOREFRONT_OFFER_CHANGED/, `${label} authorized`);
    assert.throws(() => sqlite.prepare("UPDATE catalog_orders SET payment_status='paid' WHERE id=?").run(
      seeded.order
    ), /STOREFRONT_OFFER_CHANGED/, `${label} paid`);
    assert.equal(sqlite.prepare('SELECT count(*) AS count FROM catalog_inventory_reservations WHERE order_id=?').get(seeded.order).count, 0, label);
    assert.equal(sqlite.prepare('SELECT count(*) AS count FROM catalog_payment_attempts WHERE order_id=?').get(seeded.order).count, 0, label);
    assert.equal(sqlite.prepare('SELECT payment_status FROM catalog_orders WHERE id=?').get(seeded.order).payment_status, 'pending', label);
  }

  const sqlite = database();
  const offer = seedOffer(sqlite, 'extra-line', 'art-001');
  const seeded = seedOrder(sqlite, 'extra-line', [{offer,quantity:1}], {reservations:false,payment:false});
  assert.throws(() => sqlite.prepare(`INSERT INTO catalog_order_lines(
    order_id,line_number,artwork_id,configuration_id,quantity,unit_price_cents,line_total_cents,snapshot_json
  ) VALUES(?,?,?,?,1,2500,2500,?)`).run(
    seeded.order, 1, offer.artwork, offer.configuration, snapshot(offer)
  ), /ORDER_LINE_QUOTE_MISMATCH/);
  assert.equal(sqlite.prepare('SELECT count(*) AS count FROM catalog_order_lines WHERE order_id=?').get(seeded.order).count, 1);
});

test('quote and order line equality is rechecked at ready, commit, authorize, and paid', () => {
  const sqlite = database();
  const offers = [
    seedOffer(sqlite, 'recheck-one', 'art-001'),
    seedOffer(sqlite, 'recheck-two', 'art-002'),
    seedOffer(sqlite, 'recheck-three', 'art-003')
  ];
  const seeded = seedOrder(sqlite, 'recheck', offers.map((offer) => ({offer,quantity:1})));
  sqlite.exec('DROP TRIGGER catalog_order_line_immutable_delete');
  sqlite.prepare('DELETE FROM catalog_order_lines WHERE order_id=? AND line_number=1').run(seeded.order);

  assert.throws(() => sqlite.prepare("UPDATE catalog_payment_attempts SET status='ready' WHERE id=?").run(
    seeded.payment
  ), /STOREFRONT_OFFER_CHANGED/);
  const reservation = sqlite.prepare('SELECT id FROM catalog_inventory_reservations WHERE order_id=? ORDER BY id LIMIT 1').get(seeded.order).id;
  assert.throws(() => sqlite.prepare("UPDATE catalog_inventory_reservations SET state='committed' WHERE id=?").run(
    reservation
  ), /STOREFRONT_OFFER_CHANGED/);
  assert.throws(() => sqlite.prepare("UPDATE catalog_orders SET payment_status='authorized' WHERE id=?").run(
    seeded.order
  ), /STOREFRONT_OFFER_CHANGED/);
  assert.throws(() => sqlite.prepare("UPDATE catalog_orders SET payment_status='paid' WHERE id=?").run(
    seeded.order
  ), /STOREFRONT_OFFER_CHANGED/);
  assert.equal(sqlite.prepare('SELECT status FROM catalog_payment_attempts WHERE id=?').get(seeded.payment).status, 'creating');
  assert.deepEqual(sqlite.prepare('SELECT state FROM catalog_inventory_reservations WHERE order_id=? ORDER BY id').all(seeded.order).map((row) => row.state), ['active','active','active']);
  assert.equal(sqlite.prepare('SELECT payment_status FROM catalog_orders WHERE id=?').get(seeded.order).payment_status, 'pending');
});

test('reservation quantity mismatches and missing or extra reservations block commitment and payment', () => {
  const sqlite = database();
  const first = seedOffer(sqlite, 'first', 'art-001');
  const second = seedOffer(sqlite, 'second', 'art-002');

  const mismatched = seedOrder(sqlite, 'mismatch', [{offer:first,quantity:2}], {reservations:false,payment:true});
  sqlite.prepare(`INSERT INTO catalog_inventory_reservations(
    id,order_id,artwork_id,quantity,state,expires_at
  ) VALUES('lifecycle-mismatch-reservation',?,?,1,'active',4102444800)`).run(mismatched.order, first.artwork);
  assert.throws(() => sqlite.prepare("UPDATE catalog_inventory_reservations SET state='committed' WHERE order_id=?").run(
    mismatched.order
  ), /STOREFRONT_OFFER_CHANGED/);
  assert.throws(() => sqlite.prepare("UPDATE catalog_orders SET payment_status='authorized' WHERE id=?").run(
    mismatched.order
  ), /STOREFRONT_OFFER_CHANGED|PAYMENT_INVENTORY_STATE/);

  const missing = seedOrder(sqlite, 'missing', [{offer:first,quantity:1}], {reservations:false,payment:true});
  assert.throws(() => sqlite.prepare("UPDATE catalog_orders SET payment_status='paid' WHERE id=?").run(
    missing.order
  ), /STOREFRONT_OFFER_CHANGED|PAYMENT_INVENTORY_STATE/);

  const extra = seedOrder(sqlite, 'extra', [{offer:first,quantity:1}], {reservations:true,payment:true});
  sqlite.prepare(`INSERT INTO catalog_inventory_reservations(
    id,order_id,artwork_id,quantity,state,expires_at
  ) VALUES('lifecycle-extra-reservation',?,?,1,'active',4102444800)`).run(extra.order, second.artwork);
  assert.throws(() => sqlite.prepare("UPDATE catalog_inventory_reservations SET state='committed' WHERE order_id=? AND artwork_id=?").run(
    extra.order, first.artwork
  ), /STOREFRONT_OFFER_CHANGED/);
  assert.throws(() => sqlite.prepare("UPDATE catalog_orders SET payment_status='authorized' WHERE id=?").run(
    extra.order
  ), /STOREFRONT_OFFER_CHANGED|PAYMENT_INVENTORY_STATE/);
  assert.deepEqual(sqlite.prepare('SELECT state FROM catalog_inventory_reservations WHERE order_id=? ORDER BY artwork_id').all(extra.order).map((row) => row.state), ['active','active']);
});

test('a legitimate multi-line order retains exact quantities through ready, commit, and paid', () => {
  const sqlite = database();
  const first = seedOffer(sqlite, 'valid-first', 'art-001');
  const second = seedOffer(sqlite, 'valid-second', 'art-002');
  const seeded = seedOrder(sqlite, 'valid-multi', [
    {offer:first,quantity:2},
    {offer:second,quantity:3}
  ]);

  assert.doesNotThrow(() => sqlite.prepare("UPDATE catalog_payment_attempts SET status='ready' WHERE id=?").run(seeded.payment));
  const reservations = sqlite.prepare('SELECT id FROM catalog_inventory_reservations WHERE order_id=? ORDER BY artwork_id').all(seeded.order);
  for (const reservation of reservations) {
    assert.doesNotThrow(() => sqlite.prepare("UPDATE catalog_inventory_reservations SET state='committed' WHERE id=?").run(reservation.id));
  }
  assert.doesNotThrow(() => sqlite.prepare("UPDATE catalog_orders SET payment_status='paid' WHERE id=?").run(seeded.order));
  assert.equal(sqlite.prepare('SELECT payment_status FROM catalog_orders WHERE id=?').get(seeded.order).payment_status, 'paid');
  assert.deepEqual(sqlite.prepare('SELECT state,quantity FROM catalog_inventory_reservations WHERE order_id=? ORDER BY quantity').all(seeded.order).map((row) => ({...row})), [
    {state:'committed',quantity:2},
    {state:'committed',quantity:3}
  ]);
  assert.deepEqual(sqlite.prepare('SELECT physical_stock,reserved_stock FROM catalog_inventory WHERE artwork_id IN (?,?) ORDER BY artwork_id').all(
    first.artwork, second.artwork
  ).map((row) => ({...row})), [
    {physical_stock:18,reserved_stock:0},
    {physical_stock:17,reserved_stock:0}
  ]);
});
