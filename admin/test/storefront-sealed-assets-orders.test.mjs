import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {DatabaseSync} from 'node:sqlite';
import {getManagedMedia, getPublicArtwork} from '../src/catalog.js';
import {CATHOLIC_STOREFRONT_ID} from '../src/storefront.js';
import {reconcileStorefrontSeoBaselines} from '../src/storefront-seo-backfill.js';

const migrationNames = [
  '0001_legacy_inventory.sql','0002_private_image_objects.sql','0003_revisioned_catalog.sql',
  '0004_settings_commands.sql','0005_listing_compliance.sql','0006_ai_governance.sql',
  '0007_storefront_attribution.sql','0008_storefront_publication_workflow.sql'
];
const migrationSql = migrationNames.map((name) => readFileSync(new URL('../migrations/' + name, import.meta.url), 'utf8'));
const seoMigration = readFileSync(new URL('../migrations/0012_storefront_membership_seo.sql', import.meta.url), 'utf8');

function database() {
  const sqlite = new DatabaseSync(':memory:');
  for (const sql of migrationSql) sqlite.exec(sql);
  sqlite.exec('PRAGMA foreign_keys=ON');
  return sqlite;
}

function d1(sqlite) {
  const wrap = (sql, values = []) => ({
    bind(...next) { return wrap(sql, next); },
    run() {
      const result = sqlite.prepare(sql).run(...values);
      return {meta: {changes: Number(result.changes), last_row_id: Number(result.lastInsertRowid)}};
    },
    first() { return sqlite.prepare(sql).get(...values) ?? null; },
    all() { return {results: sqlite.prepare(sql).all(...values)}; }
  });
  return {
    prepare(sql) { return wrap(sql); },
    async batch(statements) {
      sqlite.exec('BEGIN IMMEDIATE');
      try {
        const results = [];
        for (const statement of statements) results.push(await statement.run());
        sqlite.exec('COMMIT');
        return results;
      } catch (error) {
        try { sqlite.exec('ROLLBACK'); } catch {}
        throw error;
      }
    }
  };
}

async function enableSeo(sqlite, DB) {
  sqlite.exec(seoMigration);
  await reconcileStorefrontSeoBaselines(DB);
}

function transition(sqlite, fixture, action, expectedState, targetState) {
  const id = `${action.toLowerCase()}-${fixture.suffix}`;
  sqlite.prepare(`INSERT INTO catalog_membership_transition_commands(
    id,request_hash,membership_id,storefront_id,expected_content_version,expected_content_hash,
    expected_state,target_state,action,artwork_revision_id,artwork_revision_hash,
    actor_subject,note,approval_ref,created_at
  ) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`).run(
    id, action[0].repeat(64), fixture.membership, CATHOLIC_STOREFRONT_ID, 1, fixture.membershipHash,
    expectedState, targetState, action, fixture.revision, fixture.revisionHash,
    'reviewer-catholic-0001',
    ['APPROVE','CHANGES_REQUIRED','REJECT'].includes(action) ? 'Qualified content review completed' : null,
    action === 'APPROVE' ? `approval-${fixture.suffix}` : null,
    1700000000
  );
}

function seedSaleFixture(sqlite, suffix, {bound = true, sourceKind = 'managed'} = {}) {
  const fixture = {
    suffix,
    artwork: `sealed-artwork-${suffix}`,
    stable: `sealed-stable-${suffix}`,
    revision: `sealed-revision-${suffix}`,
    revisionHash: suffix[0].repeat(64),
    media: `sealed-media-${suffix}`,
    membership: `sealed-membership-${suffix}`,
    membershipHash: suffix.at(-1).repeat(64),
    packing: `sealed-packing-${suffix}`,
    configuration: `sealed-config-${suffix}`,
    legacyPath: sourceKind === 'legacy_public' ? `/sealed-${suffix}.jpg` : null,
    displayKey: `sealed/${suffix}/display.webp`,
    thumbnailKey: `sealed/${suffix}/thumbnail.webp`
  };
  sqlite.prepare('INSERT INTO catalog_artworks(id,stable_id) VALUES(?,?)').run(fixture.artwork, fixture.stable);
  sqlite.prepare(`INSERT INTO catalog_artwork_revisions(
    id,artwork_id,revision_number,title,base_price_cents,width_eighths,height_eighths,
    offered_for_sale,snapshot_json,content_hash,actor
  ) VALUES(?,?,1,?,2500,80,96,1,?,?,?)`).run(
    fixture.revision, fixture.artwork, `Artwork ${suffix}`,
    JSON.stringify({offered_for_sale:true,base_price_cents:2500,width_eighths:80,height_eighths:96}),
    fixture.revisionHash, 'sealed-test'
  );
  sqlite.prepare(`INSERT INTO catalog_media_assets(
    id,artwork_id,source_kind,legacy_path,mime_type,width,height,byte_size,checksum,state,created_at
  ) VALUES(?,?,?,?,?,640,480,4096,?,'ready',1700000000)`).run(
    fixture.media, fixture.artwork, sourceKind, fixture.legacyPath,
    sourceKind === 'managed' ? 'image/webp' : 'image/jpeg', 'c'.repeat(64)
  );
  if (sourceKind === 'managed') {
    sqlite.prepare(`INSERT INTO catalog_media_objects(object_key,asset_id,role,content_type,body,created_at)
      VALUES(?,?,'display','image/webp',?,1700000000)`).run(fixture.displayKey, fixture.media, Buffer.from('approved-display'));
    sqlite.prepare(`INSERT INTO catalog_media_objects(object_key,asset_id,role,content_type,body,created_at)
      VALUES(?,?,'thumbnail','image/webp',?,1700000000)`).run(fixture.thumbnailKey, fixture.media, Buffer.from('approved-thumbnail'));
  }
  sqlite.prepare(`INSERT INTO catalog_revision_photos(revision_id,asset_id,position,is_main,alt_text)
    VALUES(?,?,0,1,'Approved artwork')`).run(fixture.revision, fixture.media);
  sqlite.prepare(`INSERT INTO catalog_packing_profiles(
    id,label,length_value,width_value,height_value,dimension_unit,weight_value,weight_unit,enabled
  ) VALUES(?,'Sealed packing',12,10,4,'in',32,'oz',1)`).run(fixture.packing);
  sqlite.prepare('INSERT INTO catalog_configurations(id,artwork_id) VALUES(?,?)').run(fixture.configuration, fixture.artwork);
  sqlite.prepare(`INSERT INTO catalog_revision_configurations(
    revision_id,configuration_id,label,enabled,packing_profile_id,position
  ) VALUES(?,?,'Standard',1,?,0)`).run(fixture.revision, fixture.configuration, fixture.packing);
  sqlite.prepare(`INSERT INTO catalog_artwork_heads(
    artwork_id,working_revision_id,published_revision_id,last_published_revision_id,working_version
  ) VALUES(?,?,?,?,1)`).run(fixture.artwork, fixture.revision, fixture.revision, fixture.revision);
  sqlite.prepare('INSERT INTO catalog_inventory(artwork_id,physical_stock,reserved_stock) VALUES(?,4,0)').run(fixture.artwork);
  sqlite.prepare(`INSERT INTO catalog_compliance_assessments(
    id,artwork_id,revision_id,policy_version,decision,source,
    reason_codes_json,messages_json,citations_json,actor
  ) VALUES(?,?,?,'canonical-listing-v1','allow','manual','[]','[]','[]','sealed-test')`).run(
    `sealed-assessment-${suffix}`, fixture.artwork, fixture.revision
  );
  sqlite.prepare(`INSERT INTO catalog_memberships(
    id,artwork_id,storefront_id,storefront_slug,public_title,public_description,taxonomy_label,
    publication_state,offered_for_sale,locale,direction,approval_ref,content_version,content_hash
  ) VALUES(?,?,?,?,?,'Approved description','Approved category',?,1,'en','ltr',?,1,?)`).run(
    fixture.membership, fixture.artwork, CATHOLIC_STOREFRONT_ID, fixture.stable, `Membership ${suffix}`,
    bound ? 'DRAFT' : 'PUBLISHED', bound ? null : `approval-${suffix}`, fixture.membershipHash
  );
  sqlite.prepare(`INSERT INTO catalog_membership_media(
    id,membership_id,media_asset_id,alt_text,locale,direction,sort_order,is_primary,approval_ref,content_version
  ) VALUES(?,?,?,'Approved alt','en','ltr',0,1,?,1)`).run(
    `sealed-membership-media-${suffix}`, fixture.membership, fixture.media, `media-approval-${suffix}`
  );
  if (bound) {
    transition(sqlite, fixture, 'SUBMIT_REVIEW', 'DRAFT', 'CONTENT_REVIEW');
    transition(sqlite, fixture, 'APPROVE', 'CONTENT_REVIEW', 'APPROVED');
    transition(sqlite, fixture, 'CATALOG_APPROVE', 'APPROVED', 'CATALOG_APPROVED');
    transition(sqlite, fixture, 'PUBLISH', 'CATALOG_APPROVED', 'PUBLISHED');
  }
  return fixture;
}

function seedOrder(sqlite, suffix, fixtures) {
  const quote = `sealed-quote-${suffix}`;
  const order = `sealed-order-${suffix}`;
  const total = fixtures.length * 2500;
  sqlite.prepare(`INSERT INTO catalog_quotes(
    id,status,currency,merchandise_cents,shipping_cents,handling_cents,tax_cents,grand_total_cents,
    catalog_version,settings_version,expires_at
  ) VALUES(?,'ready','USD',?,0,0,0,?,?,1,4102444800)`).run(quote, total, total, `catalog-${suffix}`);
  const lineRows = fixtures.map((fixture, line) => ({
    fixture,
    line,
    snapshot: JSON.stringify({
      stable_id: fixture.stable,
      title: `Membership ${fixture.suffix}`,
      revision_id: fixture.revision,
      content_hash: fixture.revisionHash,
      membership_id: fixture.membership,
      membership_content_version: 1,
      membership_content_hash: fixture.membershipHash,
      configuration_id: fixture.configuration
    })
  }));
  for (const {fixture, line, snapshot} of lineRows) {
    sqlite.prepare(`INSERT INTO catalog_quote_lines(
      quote_id,line_number,artwork_id,revision_id,configuration_id,quantity,unit_price_cents,line_total_cents,snapshot_json
    ) VALUES(?,?,?,?,?,1,2500,2500,?)`).run(
      quote, line, fixture.artwork, fixture.revision, fixture.configuration, snapshot
    );
  }
  sqlite.prepare(`INSERT INTO catalog_orders(
    id,order_number,quote_id,idempotency_key,payment_status,fulfillment_status,currency,
    merchandise_cents,shipping_cents,handling_cents,tax_cents,grand_total_cents,delivery_json
  ) VALUES(?,?,?,?,'pending','unfulfilled','USD',?,0,0,0,?,'{}')`).run(
    order, `NYA-${suffix}`, quote, `checkout-${suffix}`, total, total
  );
  lineRows.forEach(({fixture, line, snapshot}) => {
    sqlite.prepare(`INSERT INTO catalog_order_lines(
      order_id,line_number,artwork_id,configuration_id,quantity,unit_price_cents,line_total_cents,snapshot_json
    ) VALUES(?,?,?,?,1,2500,2500,?)`).run(order, line, fixture.artwork, fixture.configuration, snapshot);
  });
  fixtures.forEach((fixture, line) => {
    sqlite.prepare(`INSERT INTO catalog_inventory_reservations(
      id,order_id,artwork_id,quantity,state,expires_at
    ) VALUES(?,?,?,1,'active',4102444800)`).run(`sealed-reservation-${suffix}-${line}`, order, fixture.artwork);
  });
  sqlite.prepare(`INSERT INTO catalog_payment_attempts(
    id,order_id,provider,mode,status,idempotency_key
  ) VALUES(?,?,'sandbox-provider','sandbox','creating',?)`).run(
    `sealed-payment-${suffix}`, order, `payment-${suffix}`
  );
  return {quote, order, payment: `sealed-payment-${suffix}`};
}

test('bound public media assets and object bytes stay sealed across replacement attacks', async () => {
  const sqlite = database();
  assert.equal(sqlite.prepare('PRAGMA recursive_triggers').get().recursive_triggers, 0);
  const fixture = seedSaleFixture(sqlite, 'media');
  const legacy = seedSaleFixture(sqlite, 'legacy', {sourceKind:'legacy_public'});
  const DB = d1(sqlite);
  await enableSeo(sqlite, DB);
  const baselineArtwork = await getPublicArtwork(DB, fixture.stable);
  const baselineMedia = await getManagedMedia(DB, fixture.media, 'display', {publicOnly:true});
  const baselineAsset = {...sqlite.prepare('SELECT * FROM catalog_media_assets WHERE id=?').get(fixture.media)};
  const otherArtwork = 'sealed-other-artwork';
  sqlite.prepare('INSERT INTO catalog_artworks(id,stable_id) VALUES(?,?)').run(otherArtwork, 'sealed-other-stable');

  const assetMutations = [
    ['id', 'UPDATE catalog_media_assets SET id=? WHERE id=?', 'sealed-renamed-media'],
    ['artwork', 'UPDATE catalog_media_assets SET artwork_id=? WHERE id=?', otherArtwork],
    ['source', "UPDATE catalog_media_assets SET source_kind='legacy_public',legacy_path=? WHERE id=?", '/unreviewed.jpg'],
    ['mime', 'UPDATE catalog_media_assets SET mime_type=? WHERE id=?', 'image/png'],
    ['width', 'UPDATE catalog_media_assets SET width=? WHERE id=?', 641],
    ['height', 'UPDATE catalog_media_assets SET height=? WHERE id=?', 481],
    ['bytes', 'UPDATE catalog_media_assets SET byte_size=? WHERE id=?', 4097],
    ['checksum', 'UPDATE catalog_media_assets SET checksum=? WHERE id=?', 'd'.repeat(64)],
    ['state', 'UPDATE catalog_media_assets SET state=? WHERE id=?', 'failed'],
    ['created', 'UPDATE catalog_media_assets SET created_at=? WHERE id=?', 1700000001]
  ];
  for (const [name, sql, value] of assetMutations) {
    assert.throws(() => sqlite.prepare(sql).run(value, fixture.media), /BOUND_MEDIA_ASSET_IMMUTABLE/, name);
  }
  assert.doesNotThrow(() => sqlite.prepare('UPDATE catalog_media_assets SET state=state WHERE id=?').run(fixture.media));
  assert.throws(() => sqlite.prepare('DELETE FROM catalog_media_assets WHERE id=?').run(fixture.media), /BOUND_MEDIA_ASSET_IMMUTABLE/);
  assert.throws(() => sqlite.prepare(`INSERT OR REPLACE INTO catalog_media_assets(
    id,artwork_id,source_kind,legacy_path,mime_type,width,height,byte_size,checksum,state,created_at
  ) VALUES(?,?,'legacy_public','/replacement.jpg','image/jpeg',640,480,4096,?,'ready',1700000000)`).run(
    fixture.media, fixture.artwork, 'e'.repeat(64)
  ), /BOUND_MEDIA_ASSET_IMMUTABLE/);

  assert.throws(() => sqlite.prepare(`INSERT OR REPLACE INTO catalog_media_objects(
    object_key,asset_id,role,content_type,body,created_at
  ) VALUES(?,?,'display','image/webp',?,1700000000)`).run(
    fixture.displayKey, fixture.media, Buffer.from('unreviewed-display')
  ), /BOUND_MEDIA_OBJECT_IMMUTABLE/);
  assert.throws(() => sqlite.prepare(`INSERT OR REPLACE INTO catalog_media_objects(
    object_key,asset_id,role,content_type,body,created_at
  ) VALUES(?,?,'display','image/webp',?,1700000000)`).run(
    `sealed/${fixture.suffix}/alternate.webp`, fixture.media, Buffer.from('unreviewed-display')
  ), /BOUND_MEDIA_OBJECT_IMMUTABLE/);
  assert.throws(() => sqlite.prepare(`INSERT INTO catalog_media_objects(
    object_key,asset_id,role,content_type,body
  ) VALUES(?,?,'master','image/webp',?)`).run(
    `sealed/${fixture.suffix}/master.webp`, fixture.media, Buffer.from('unreviewed-master')
  ), /BOUND_MEDIA_OBJECT_IMMUTABLE/);
  assert.throws(() => sqlite.prepare('UPDATE catalog_media_objects SET body=? WHERE object_key=?').run(
    Buffer.from('unreviewed-display'), fixture.displayKey
  ), /MEDIA_IMMUTABLE/);
  assert.throws(() => sqlite.prepare('DELETE FROM catalog_media_objects WHERE object_key=?').run(
    fixture.displayKey
  ), /BOUND_MEDIA_OBJECT_IMMUTABLE|MEDIA_RETAINED/);

  sqlite.prepare(`INSERT INTO catalog_media_assets(
    id,artwork_id,source_kind,legacy_path,mime_type,state
  ) VALUES('unbound-media-asset',?,'legacy_public','/unbound.jpg','image/jpeg','ready')`).run(otherArtwork);
  assert.throws(() => sqlite.prepare(`INSERT OR REPLACE INTO catalog_media_assets(
    id,artwork_id,source_kind,legacy_path,mime_type,state
  ) VALUES('replacement-media',?,'legacy_public',?,'image/jpeg','ready')`).run(
    legacy.artwork, legacy.legacyPath
  ), /BOUND_MEDIA_ASSET_IMMUTABLE/);
  assert.throws(() => sqlite.prepare('UPDATE OR REPLACE catalog_media_assets SET legacy_path=? WHERE id=?').run(
    legacy.legacyPath, 'unbound-media-asset'
  ), /BOUND_MEDIA_ASSET_IMMUTABLE/);

  const afterArtwork = await getPublicArtwork(DB, fixture.stable);
  const afterMedia = await getManagedMedia(DB, fixture.media, 'display', {publicOnly:true});
  assert.deepEqual(afterArtwork.gallery, baselineArtwork.gallery);
  assert.deepEqual(Buffer.from(afterMedia.body), Buffer.from(baselineMedia.body));
  assert.deepEqual({...sqlite.prepare('SELECT * FROM catalog_media_assets WHERE id=?').get(fixture.media)}, baselineAsset);

  sqlite.prepare(`INSERT INTO catalog_media_assets(
    id,artwork_id,source_kind,mime_type,state
  ) VALUES('draft-media-asset',?,'managed','image/webp','temporary')`).run(otherArtwork);
  assert.doesNotThrow(() => sqlite.prepare("UPDATE catalog_media_assets SET state='ready' WHERE id='draft-media-asset'").run());
  assert.throws(() => sqlite.prepare(`INSERT OR REPLACE INTO catalog_media_objects(
    object_key,asset_id,role,content_type,body,created_at
  ) VALUES(?,'draft-media-asset','display','image/webp',?,1700000000)`).run(
    fixture.displayKey, Buffer.from('moved-bound-key')
  ), /BOUND_MEDIA_OBJECT_IMMUTABLE/);
  assert.doesNotThrow(() => sqlite.prepare(`INSERT INTO catalog_media_objects(
    object_key,asset_id,role,content_type,body
  ) VALUES('draft/display.webp','draft-media-asset','display','image/webp',?)`).run(Buffer.from('draft')));
});

test('database offer guards protect provider readiness, reservation commit, and payment state', () => {
  const sqlite = database();
  const valid = seedSaleFixture(sqlite, 'valid');
  const validOrder = seedOrder(sqlite, 'valid', [valid]);
  assert.doesNotThrow(() => sqlite.prepare(`INSERT INTO catalog_payment_attempts(
    id,order_id,provider,mode,status,idempotency_key
  ) VALUES('ready-insert-valid',?,'sandbox-provider','sandbox','ready','ready-key-valid')`).run(validOrder.order));
  assert.doesNotThrow(() => sqlite.prepare("UPDATE catalog_payment_attempts SET status='ready' WHERE id=?").run(validOrder.payment));
  assert.doesNotThrow(() => sqlite.prepare("UPDATE catalog_inventory_reservations SET state='committed' WHERE order_id=?").run(validOrder.order));
  assert.doesNotThrow(() => sqlite.prepare("UPDATE catalog_orders SET payment_status='paid' WHERE id=?").run(validOrder.order));
  assert.equal(sqlite.prepare('SELECT payment_status FROM catalog_orders WHERE id=?').get(validOrder.order).payment_status, 'paid');

  const withdrawn = seedSaleFixture(sqlite, 'withdrawn');
  const withdrawnOrder = seedOrder(sqlite, 'withdrawn', [withdrawn]);
  transition(sqlite, withdrawn, 'UNPUBLISH', 'PUBLISHED', 'UNPUBLISHED');
  assert.throws(() => sqlite.prepare(`INSERT INTO catalog_payment_attempts(
    id,order_id,provider,mode,status,idempotency_key
  ) VALUES('ready-insert-withdrawn',?,'sandbox-provider','sandbox','ready','ready-key-withdrawn')`).run(
    withdrawnOrder.order
  ), /STOREFRONT_OFFER_CHANGED/);
  assert.throws(() => sqlite.prepare("UPDATE catalog_payment_attempts SET status='ready' WHERE id=?").run(withdrawnOrder.payment), /STOREFRONT_OFFER_CHANGED/);
  assert.throws(() => sqlite.prepare("UPDATE catalog_inventory_reservations SET state='committed' WHERE order_id=?").run(withdrawnOrder.order), /STOREFRONT_OFFER_CHANGED/);
  assert.throws(() => sqlite.prepare("UPDATE catalog_orders SET payment_status='authorized' WHERE id=?").run(withdrawnOrder.order), /STOREFRONT_OFFER_CHANGED/);
  assert.deepEqual({...sqlite.prepare(`SELECT o.payment_status,r.state,p.status
    FROM catalog_orders o JOIN catalog_inventory_reservations r ON r.order_id=o.id
    JOIN catalog_payment_attempts p ON p.order_id=o.id WHERE o.id=?`).get(withdrawnOrder.order)}, {
    payment_status:'pending', state:'active', status:'creating'
  });
  assert.throws(() => sqlite.prepare('UPDATE catalog_payment_attempts SET order_id=? WHERE id=?').run(
    withdrawnOrder.order, validOrder.payment
  ), /PAYMENT_ATTEMPT_IMMUTABLE/);
  assert.doesNotThrow(() => sqlite.prepare('UPDATE catalog_payment_attempts SET provider_session_id=? WHERE id=?').run(
    'provider-session-one', validOrder.payment
  ));
  assert.throws(() => sqlite.prepare('UPDATE catalog_payment_attempts SET provider_session_id=? WHERE id=?').run(
    'provider-session-two', validOrder.payment
  ), /PAYMENT_ATTEMPT_IMMUTABLE/);
  assert.throws(() => sqlite.prepare('UPDATE catalog_payment_attempts SET created_at=created_at+1 WHERE id=?').run(
    validOrder.payment
  ), /PAYMENT_ATTEMPT_IMMUTABLE/);
  assert.throws(() => sqlite.prepare('UPDATE OR REPLACE catalog_payment_attempts SET provider_session_id=? WHERE id=?').run(
    'provider-session-one', withdrawnOrder.payment
  ), /PAYMENT_ATTEMPT_IMMUTABLE/);
  assert.throws(() => sqlite.prepare(`INSERT OR REPLACE INTO catalog_payment_attempts(
    id,order_id,provider,mode,status,idempotency_key,created_at,updated_at
  ) SELECT id,order_id,'changed-provider',mode,status,idempotency_key,created_at,updated_at
    FROM catalog_payment_attempts WHERE id=?`).run(validOrder.payment), /PAYMENT_ATTEMPT_IMMUTABLE/);
});

test('order-line facts trusted by the database offer guards are immutable once checkout starts', () => {
  const sqlite = database();
  const fixture = seedSaleFixture(sqlite, 'line-seal');
  const order = seedOrder(sqlite, 'line-seal', [fixture]);
  const baseline = {...sqlite.prepare('SELECT * FROM catalog_order_lines WHERE order_id=? AND line_number=0').get(order.order)};
  assert.throws(() => sqlite.prepare(`UPDATE catalog_order_lines
    SET snapshot_json=json_set(snapshot_json,'$.membership_content_hash',?)
    WHERE order_id=? AND line_number=0`).run('x'.repeat(64), order.order), /ORDER_LINE_IMMUTABLE/);
  assert.throws(() => sqlite.prepare(`INSERT OR REPLACE INTO catalog_order_lines(
    order_id,line_number,artwork_id,configuration_id,quantity,unit_price_cents,line_total_cents,snapshot_json
  ) VALUES(?,?,?,?,1,1,1,?)`).run(
    order.order, 0, fixture.artwork, fixture.configuration, baseline.snapshot_json
  ), /ORDER_LINE_IMMUTABLE|ORDER_LINE_QUOTE_MISMATCH/);
  assert.throws(() => sqlite.prepare(`INSERT INTO catalog_order_lines(
    order_id,line_number,artwork_id,configuration_id,quantity,unit_price_cents,line_total_cents,snapshot_json
  ) VALUES(?,?,?,?,1,2500,2500,?)`).run(
    order.order, 1, fixture.artwork, fixture.configuration, baseline.snapshot_json
  ), /ORDER_LINES_CLOSED/);
  assert.throws(() => sqlite.prepare('DELETE FROM catalog_order_lines WHERE order_id=? AND line_number=0').run(order.order), /ORDER_LINE_IMMUTABLE/);
  assert.doesNotThrow(() => sqlite.prepare('UPDATE catalog_order_lines SET snapshot_json=snapshot_json WHERE order_id=?').run(order.order));
  assert.deepEqual({...sqlite.prepare('SELECT * FROM catalog_order_lines WHERE order_id=? AND line_number=0').get(order.order)}, baseline);
});

test('stale, unbound, and one-invalid multi-line orders fail atomically', () => {
  const sqlite = database();
  const stale = seedSaleFixture(sqlite, 'stale');
  const staleOrder = seedOrder(sqlite, 'stale', [stale]);
  const replacement = `sealed-revision-stale-new`;
  const replacementHash = 'z'.repeat(64);
  sqlite.prepare(`INSERT INTO catalog_artwork_revisions(
    id,artwork_id,revision_number,parent_revision_id,title,base_price_cents,width_eighths,height_eighths,
    offered_for_sale,snapshot_json,content_hash,actor
  ) VALUES(?,?,2,?, 'Replacement',2500,80,96,1,?,?, 'sealed-test')`).run(
    replacement, stale.artwork, stale.revision,
    JSON.stringify({offered_for_sale:true,base_price_cents:2500,width_eighths:80,height_eighths:96}), replacementHash
  );
  sqlite.prepare(`UPDATE catalog_artwork_heads SET working_revision_id=?,published_revision_id=?,last_published_revision_id=?,working_version=2
    WHERE artwork_id=?`).run(replacement, replacement, replacement, stale.artwork);
  assert.throws(() => sqlite.prepare("UPDATE catalog_inventory_reservations SET state='committed' WHERE order_id=?").run(staleOrder.order), /STOREFRONT_OFFER_CHANGED/);
  assert.throws(() => sqlite.prepare("UPDATE catalog_orders SET payment_status='authorized' WHERE id=?").run(staleOrder.order), /STOREFRONT_OFFER_CHANGED/);

  const good = seedSaleFixture(sqlite, 'multi-good');
  const unbound = seedSaleFixture(sqlite, 'multi-unbound', {bound:false});
  const multi = seedOrder(sqlite, 'multi', [good, unbound]);
  assert.throws(() => sqlite.prepare("UPDATE catalog_inventory_reservations SET state='committed' WHERE order_id=? AND artwork_id=?").run(
    multi.order, good.artwork
  ), /STOREFRONT_OFFER_CHANGED/);
  assert.throws(() => sqlite.prepare("UPDATE catalog_orders SET payment_status='authorized' WHERE id=?").run(multi.order), /STOREFRONT_OFFER_CHANGED/);
  assert.deepEqual(sqlite.prepare('SELECT state FROM catalog_inventory_reservations WHERE order_id=? ORDER BY artwork_id').all(multi.order).map((row) => row.state), ['active','active']);
  assert.equal(sqlite.prepare('SELECT payment_status FROM catalog_orders WHERE id=?').get(multi.order).payment_status, 'pending');
});
