import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import test from 'node:test';
import {DatabaseSync} from 'node:sqlite';
import {
  addStorefrontCartLine,
  getOrCreateStorefrontGuestCart,
  getStorefrontGuestCart,
  readStorefrontCartQuoteSnapshot,
  removeStorefrontCartLine,
  setStorefrontCartLineQuantity
} from '../src/storefront-cart-service.js';

const migrationNames = readdirSync(new URL('../migrations/', import.meta.url))
  .filter((name) => /^\d{4}_.+\.sql$/.test(name)).sort();
const migrationSql = Object.fromEntries(migrationNames.map((name) => [
  name,readFileSync(new URL(`../migrations/${name}`, import.meta.url),'utf8')
]));
const CATHOLIC = '00000000-0000-5100-8000-000000000001';
const CAPABILITY = Buffer.alloc(32,7).toString('base64url');
const OTHER_CAPABILITY = Buffer.alloc(32,9).toString('base64url');
const OPEN_CONTEXT = {
  now: 1_900_000_000,
  activeTtlSeconds: 3600,
  expirationPolicyVersion: 'test-fixed-v1',
  idempotencyKey: 'open-cart-request-0001'
};

function d1(sqlite) {
  const statement = (sql, values = []) => ({
    bind(...next) { return statement(sql,next); },
    run() {
      const meta = sqlite.prepare(sql).run(...values);
      return {meta: {changes: Number(meta.changes),last_row_id: Number(meta.lastInsertRowid)}};
    },
    first() { return sqlite.prepare(sql).get(...values) ?? null; },
    all() { return {results: sqlite.prepare(sql).all(...values)}; }
  });
  return {
    prepare(sql) { return statement(sql); },
    async exec(sql) { sqlite.exec(sql); return {count: 0}; }
  };
}

function database() {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  return {sqlite,DB: d1(sqlite)};
}

function interleavingDatabase(databaseValue, pattern, beforeRead) {
  let fired = false;
  const wrap = (statement, sql, values = []) => ({
    bind(...next) { return wrap(statement.bind(...next),sql,next); },
    run() {
      if (!fired && pattern.test(sql)) {
        fired = true;
        beforeRead({sql,values});
      }
      return statement.run();
    },
    first() { return statement.first(); },
    all() {
      if (!fired && pattern.test(sql)) {
        fired = true;
        beforeRead({sql,values});
      }
      return statement.all();
    }
  });
  return {
    prepare(sql) { return wrap(databaseValue.prepare(sql),sql); },
    exec: databaseValue.exec?.bind(databaseValue)
  };
}

function seedSaleReadyListing(sqlite, suffix = 'one', configurationCount = 2) {
  const artworkId = `cart-artwork-${suffix}`;
  const revisionId = `cart-revision-${suffix}`;
  const membershipId = `cart-membership-${suffix}`;
  const revisionHash = 'a'.repeat(64);
  const membershipHash = 'b'.repeat(64);
  const stableId = suffix === 'one' ? 'art-001' : `cart-${suffix}`;
  sqlite.prepare('INSERT INTO catalog_artworks(id,stable_id) VALUES(?,?)').run(artworkId,stableId);
  sqlite.prepare(`INSERT INTO catalog_artwork_revisions(
    id,artwork_id,revision_number,title,base_price_cents,width_eighths,height_eighths,offered_for_sale,
    snapshot_json,content_hash,actor
  ) VALUES(?,?,1,'Cart listing',2500,80,120,1,?,?, 'cart-test')`).run(
    revisionId,artworkId,JSON.stringify({offered_for_sale: true,base_price_cents: 2500,width_eighths: 80,height_eighths: 120}),revisionHash
  );
  sqlite.prepare(`INSERT INTO catalog_packing_profiles(
    id,label,length_value,width_value,height_value,dimension_unit,weight_value,weight_unit,enabled
  ) VALUES(?, 'Cart profile',10,8,4,'in',12,'oz',1)`).run(`cart-packing-${suffix}`);
  const configurationIds = Array.from({length: configurationCount},(_, index) => `cart-config-${String(index).padStart(2,'0')}-${suffix}`);
  for (const [position,configurationId] of configurationIds.entries()) {
    sqlite.prepare('INSERT INTO catalog_configurations(id,artwork_id) VALUES(?,?)').run(configurationId,artworkId);
    sqlite.prepare(`INSERT INTO catalog_revision_configurations(
      revision_id,configuration_id,label,enabled,price_add_on_cents,packing_profile_id,position
    ) VALUES(?,?,?,1,0,?,?)`).run(revisionId,configurationId,`Config ${position}`,`cart-packing-${suffix}`,position);
  }
  sqlite.prepare(`INSERT INTO catalog_artwork_heads(
    artwork_id,working_revision_id,published_revision_id,last_published_revision_id,working_version
  ) VALUES(?,?,?,?,1)`).run(artworkId,revisionId,revisionId,revisionId);
  sqlite.prepare(`INSERT INTO catalog_compliance_assessments(
    id,artwork_id,revision_id,policy_version,decision,source,reason_codes_json,messages_json,citations_json,actor,created_at
  ) VALUES(?,?,?,'canonical-listing-v1','allow','deterministic','[]','[]','[]','cart-test',1900000000)`).run(
    `cart-assessment-${suffix}`,artworkId,revisionId
  );
  sqlite.prepare(`INSERT INTO catalog_memberships(
    id,artwork_id,storefront_id,storefront_slug,public_title,public_description,publication_state,
    offered_for_sale,locale,direction,approval_ref,content_version,content_hash,published_at
  ) VALUES(?,?,?,?,?,'','PUBLISHED',1,'en','ltr','legacy-catholic-baseline-v1',1,?,1900000000)`).run(
    membershipId,artworkId,CATHOLIC,`cart-${suffix}`,'Cart listing',membershipHash
  );
  sqlite.prepare(`INSERT INTO catalog_audit_events(artwork_id,actor,action,details_json)
    VALUES(?,'system:storefront-backfill','storefront_backfill',?)`).run(
    artworkId,JSON.stringify({storefront_key: 'CATHOLIC_CHRISTIAN',content_hash: membershipHash})
  );
  sqlite.prepare(`INSERT INTO catalog_membership_revision_bindings(
    membership_id,storefront_id,artwork_revision_id,artwork_revision_hash,
    membership_content_version,membership_content_hash,approval_command_id,approved_at
  ) VALUES(?,?,?,?,1,?,NULL,1900000000)`).run(
    membershipId,CATHOLIC,revisionId,revisionHash,membershipHash
  );
  return {artworkId,revisionId,membershipId,revisionHash,membershipHash,configurationIds,stableId};
}

function addInput(listing, configurationId, overrides = {}) {
  return {
    idempotencyKey: 'add-line-request-0001',
    expectedVersion: 1,
    lineId: 'cart-line-00000001',
    artworkId: listing.artworkId,
    membershipId: listing.membershipId,
    membershipContentVersion: 1,
    membershipContentHash: listing.membershipHash,
    artworkRevisionId: listing.revisionId,
    artworkRevisionHash: listing.revisionHash,
    configurationId,
    quantity: 1,
    ...overrides
  };
}

test('strict authority and canonical capabilities fail before any database access', async () => {
  let calls = 0;
  const poison = {prepare() { calls += 1; throw Error('DATABASE_TOUCHED'); }};
  await assert.rejects(
    () => getOrCreateStorefrontGuestCart(poison,'catholic_christian',CAPABILITY,OPEN_CONTEXT),
    (error) => error.status === 404
  );
  await assert.rejects(
    () => getOrCreateStorefrontGuestCart(poison,'CATHOLIC_CHRISTIAN','not-a-capability',OPEN_CONTEXT),
    (error) => error.status === 404
  );
  assert.equal(calls,0);
});

test('one capability creates isolated exact-store carts without persisting the raw capability', async () => {
  const {sqlite,DB} = database();
  const catholic = await getOrCreateStorefrontGuestCart(DB,'CATHOLIC_CHRISTIAN',CAPABILITY,OPEN_CONTEXT);
  const hebrew = await getOrCreateStorefrontGuestCart(DB,'HEBREW_JEWISH',CAPABILITY,OPEN_CONTEXT);
  assert.notEqual(catholic.cart_id,hebrew.cart_id);
  const rows = sqlite.prepare(`SELECT storefront_id,owner_key FROM commerce_storefront_carts
    WHERE id IN (?,?) ORDER BY storefront_id`).all(catholic.cart_id,hebrew.cart_id);
  assert.equal(rows.length,2);
  assert.notEqual(rows[0].owner_key,rows[1].owner_key);
  assert(rows.every((row) => /^g1:[0-9a-f]{64}$/.test(row.owner_key)));
  const retained = JSON.stringify({
    carts: sqlite.prepare('SELECT * FROM commerce_storefront_carts').all(),
    commands: sqlite.prepare('SELECT * FROM commerce_server_cart_commands').all(),
    events: sqlite.prepare('SELECT * FROM commerce_server_cart_events').all()
  });
  assert.equal(retained.includes(CAPABILITY),false);
  await assert.rejects(
    () => getOrCreateStorefrontGuestCart(DB,'CATHOLIC_CHRISTIAN',CAPABILITY,{
      ...OPEN_CONTEXT,activeTtlSeconds: 7200
    }),
    (error) => error.status === 409
  );
  const catholicAgain = await getOrCreateStorefrontGuestCart(DB,'CATHOLIC_CHRISTIAN',CAPABILITY,{
    ...OPEN_CONTEXT,idempotencyKey: 'independent-open-key-02'
  });
  assert.equal(catholicAgain.cart_id,catholic.cart_id);
  assert.equal(catholicAgain.idempotent,true);
});

test('a concurrent changed reuse of one OPEN_CART key conflicts instead of adopting the winner', async () => {
  const {sqlite,DB} = database();
  const racing = interleavingDatabase(
    DB,
    /INSERT INTO commerce_server_cart_commands\(/,
    ({sql,values}) => {
      const winner = [...values];
      winner[6] = 'f'.repeat(64);
      winner[8] = 'winner-fixed-v1';
      winner[9] = 1_900_001_800;
      sqlite.prepare(sql).run(...winner);
    }
  );
  await assert.rejects(
    () => getOrCreateStorefrontGuestCart(racing,'CATHOLIC_CHRISTIAN',CAPABILITY,{
      ...OPEN_CONTEXT,activeTtlSeconds: 7200,expirationPolicyVersion: 'loser-fixed-v2'
    }),
    (error) => error.status === 409
  );
  assert.equal(sqlite.prepare('SELECT count(*) AS n FROM commerce_server_cart_heads').get().n,1);
  assert.equal(sqlite.prepare('SELECT expiration_policy_version FROM commerce_server_cart_heads').get().expiration_policy_version,'winner-fixed-v1');
});

test('cart mutations are versioned, idempotent, configuration-aware, and yield money-free deterministic snapshots', async () => {
  const {sqlite,DB} = database();
  const listing = seedSaleReadyListing(sqlite);
  const cart = await getOrCreateStorefrontGuestCart(DB,'CATHOLIC_CHRISTIAN',CAPABILITY,OPEN_CONTEXT);
  const firstInput = addInput(listing,listing.configurationIds[0]);
  const first = await addStorefrontCartLine(DB,'CATHOLIC_CHRISTIAN',CAPABILITY,cart.cart_id,firstInput,{now: 1_900_000_001});
  assert.equal(first.version,2);
  const sealedItem = JSON.stringify(sqlite.prepare("SELECT * FROM commerce_server_cart_items WHERE id='cart-line-00000001'").get());
  assert.throws(
    () => sqlite.exec(`INSERT OR REPLACE INTO commerce_server_cart_items
      SELECT * FROM commerce_server_cart_items WHERE id='cart-line-00000001'`),
    /SERVER_CART_ITEM_(COLLISION|CONTEXT)/
  );
  assert.equal(JSON.stringify(sqlite.prepare("SELECT * FROM commerce_server_cart_items WHERE id='cart-line-00000001'").get()),sealedItem);
  const replay = await addStorefrontCartLine(DB,'CATHOLIC_CHRISTIAN',CAPABILITY,cart.cart_id,firstInput,{now: 1_900_000_010});
  assert.equal(replay.version,2);
  assert.equal(replay.idempotent,true);
  await assert.rejects(
    () => addStorefrontCartLine(DB,'CATHOLIC_CHRISTIAN',CAPABILITY,cart.cart_id,{...firstInput,quantity: 2},{now: 1_900_000_010}),
    (error) => error.status === 409
  );
  const second = await addStorefrontCartLine(DB,'CATHOLIC_CHRISTIAN',CAPABILITY,cart.cart_id,addInput(
    listing,listing.configurationIds[1],{
      idempotencyKey: 'add-line-request-0002',expectedVersion: 2,lineId: 'cart-line-00000002'
    }
  ),{now: 1_900_000_002});
  assert.equal(second.version,3);
  assert.equal(sqlite.prepare('SELECT count(*) AS n FROM commerce_server_cart_items WHERE cart_id=? AND active=1').get(cart.cart_id).n,2);
  const snapshot = await readStorefrontCartQuoteSnapshot(DB,'CATHOLIC_CHRISTIAN',CAPABILITY,cart.cart_id,3,{now: 1_900_000_003});
  assert.equal(snapshot.lines.length,2);
  assert.equal(/price|subtotal|tax|shipping|total/i.test(JSON.stringify(snapshot)),false);
  sqlite.prepare("UPDATE catalog_artworks SET stable_id='changed-stable-id' WHERE id=?").run(listing.artworkId);
  const unchanged = await readStorefrontCartQuoteSnapshot(DB,'CATHOLIC_CHRISTIAN',CAPABILITY,cart.cart_id,3,{now: 1_900_000_004});
  assert.equal(unchanged.snapshot_hash,snapshot.snapshot_hash);
  assert.equal(unchanged.lines[0].stable_id,listing.stableId);
  const set = await setStorefrontCartLineQuantity(DB,'CATHOLIC_CHRISTIAN',CAPABILITY,cart.cart_id,{
    idempotencyKey: 'set-line-request-0001',expectedVersion: 3,lineId: 'cart-line-00000001',quantity: 3
  },{now: 1_900_000_005});
  assert.equal(set.version,4);
  const removed = await removeStorefrontCartLine(DB,'CATHOLIC_CHRISTIAN',CAPABILITY,cart.cart_id,{
    idempotencyKey: 'remove-request-00001',expectedVersion: 4,lineId: 'cart-line-00000001'
  },{now: 1_900_000_006});
  assert.equal(removed.version,5);
  assert.equal(sqlite.prepare("SELECT active,quantity FROM commerce_server_cart_items WHERE id='cart-line-00000001'").get().active,0);
  const changed = await readStorefrontCartQuoteSnapshot(DB,'CATHOLIC_CHRISTIAN',CAPABILITY,cart.cart_id,5,{now: 1_900_000_007});
  assert.notEqual(changed.snapshot_hash,snapshot.snapshot_hash);
  assert.equal(changed.lines.length,1);
});

test('wrong store or capability is neutral and fixed expiry never silently renews', async () => {
  const {sqlite,DB} = database();
  const cart = await getOrCreateStorefrontGuestCart(DB,'CATHOLIC_CHRISTIAN',CAPABILITY,OPEN_CONTEXT);
  for (const [storefront,capability] of [
    ['HEBREW_JEWISH',CAPABILITY],['CATHOLIC_CHRISTIAN',OTHER_CAPABILITY]
  ]) {
    await assert.rejects(
      () => getStorefrontGuestCart(DB,storefront,capability,cart.cart_id,{now: 1_900_000_001}),
      (error) => error.status === 404 && error.message === 'Cart not found'
    );
  }
  const before = sqlite.prepare('SELECT count(*) AS n FROM commerce_server_cart_commands').get().n;
  await assert.rejects(
    () => getOrCreateStorefrontGuestCart(DB,'CATHOLIC_CHRISTIAN',CAPABILITY,{...OPEN_CONTEXT,now: 1_900_003_600,idempotencyKey: 'renew-request-000001'}),
    (error) => error.status === 410 && error.details?.code === 'SERVER_CART_EXPIRED_NO_RENEWAL'
  );
  assert.equal(sqlite.prepare('SELECT count(*) AS n FROM commerce_server_cart_commands').get().n,before);
  assert.equal(sqlite.prepare('SELECT status FROM commerce_storefront_carts WHERE id=?').get(cart.cart_id).status,'active');
});

test('offer substitutions and the latest compliance block fail atomically at command insertion', async () => {
  const {sqlite,DB} = database();
  const listing = seedSaleReadyListing(sqlite);
  const catholic = await getOrCreateStorefrontGuestCart(DB,'CATHOLIC_CHRISTIAN',CAPABILITY,OPEN_CONTEXT);
  const hebrew = await getOrCreateStorefrontGuestCart(DB,'HEBREW_JEWISH',CAPABILITY,OPEN_CONTEXT);
  await assert.rejects(
    () => addStorefrontCartLine(DB,'CATHOLIC_CHRISTIAN',CAPABILITY,catholic.cart_id,addInput(
      listing,listing.configurationIds[0],{membershipContentHash: 'c'.repeat(64)}
    ),{now: 1_900_000_001}),
    (error) => error.status === 409
  );
  await assert.rejects(
    () => addStorefrontCartLine(DB,'HEBREW_JEWISH',CAPABILITY,hebrew.cart_id,addInput(
      listing,listing.configurationIds[0],{lineId: 'cart-line-hebrew-01',idempotencyKey: 'cross-store-add-0001'}
    ),{now: 1_900_000_001}),
    (error) => error.status === 409
  );
  sqlite.prepare(`INSERT INTO catalog_compliance_assessments(
    id,artwork_id,revision_id,policy_version,decision,source,reason_codes_json,messages_json,citations_json,actor,created_at
  ) VALUES('cart-assessment-block',?,?,'canonical-listing-v1','block','deterministic','[]','[]','[]','cart-test',1900000001)`).run(
    listing.artworkId,listing.revisionId
  );
  await assert.rejects(
    () => addStorefrontCartLine(DB,'CATHOLIC_CHRISTIAN',CAPABILITY,catholic.cart_id,addInput(
      listing,listing.configurationIds[0],{idempotencyKey: 'blocked-add-request-1'}
    ),{now: 1_900_000_002}),
    (error) => error.status === 409
  );
  assert.equal(sqlite.prepare("SELECT count(*) AS n FROM commerce_server_cart_commands WHERE operation='ADD_LINE'").get().n,0);
  assert.equal(sqlite.prepare('SELECT count(*) AS n FROM commerce_server_cart_items').get().n,0);
});

test('the active-line cap is exact and the 51st line leaves no command or partial item', async () => {
  const {sqlite,DB} = database();
  const listing = seedSaleReadyListing(sqlite,'one',51);
  const cart = await getOrCreateStorefrontGuestCart(DB,'CATHOLIC_CHRISTIAN',CAPABILITY,OPEN_CONTEXT);
  for (let index = 0; index < 50; index += 1) {
    const suffix = String(index).padStart(3,'0');
    const result = await addStorefrontCartLine(DB,'CATHOLIC_CHRISTIAN',CAPABILITY,cart.cart_id,addInput(
      listing,listing.configurationIds[index],{
        idempotencyKey: `line-cap-request-${suffix}`,
        expectedVersion: index+1,
        lineId: `cart-cap-line-${suffix}`
      }
    ),{now: 1_900_000_001+index});
    assert.equal(result.version,index+2);
  }
  await assert.rejects(
    () => addStorefrontCartLine(DB,'CATHOLIC_CHRISTIAN',CAPABILITY,cart.cart_id,addInput(
      listing,listing.configurationIds[50],{
        idempotencyKey: 'line-cap-request-050',expectedVersion: 51,lineId: 'cart-cap-line-050'
      }
    ),{now: 1_900_000_051}),
    (error) => error.status === 409
  );
  assert.equal(sqlite.prepare('SELECT count(*) AS n FROM commerce_server_cart_items WHERE cart_id=? AND active=1').get(cart.cart_id).n,50);
  assert.equal(sqlite.prepare("SELECT count(*) AS n FROM commerce_server_cart_commands WHERE cart_id=? AND operation='ADD_LINE'").get(cart.cart_id).n,50);
  assert.equal(sqlite.prepare('SELECT version FROM commerce_server_cart_heads WHERE cart_id=?').get(cart.cart_id).version,51);
});

test('mutation idempotency is principal-scoped and exact replay survives operational expiry', async () => {
  const {sqlite,DB} = database();
  const listing = seedSaleReadyListing(sqlite);
  const firstCart = await getOrCreateStorefrontGuestCart(DB,'CATHOLIC_CHRISTIAN',CAPABILITY,OPEN_CONTEXT);
  const secondCart = await getOrCreateStorefrontGuestCart(DB,'CATHOLIC_CHRISTIAN',OTHER_CAPABILITY,{
    ...OPEN_CONTEXT,idempotencyKey: 'open-cart-request-0002'
  });
  const sharedKey = 'shared-operation-key-01';
  const firstInput = addInput(listing,listing.configurationIds[0],{idempotencyKey: sharedKey});
  const secondInput = addInput(listing,listing.configurationIds[0],{
    idempotencyKey: sharedKey,lineId: 'cart-line-other-001'
  });
  const first = await addStorefrontCartLine(DB,'CATHOLIC_CHRISTIAN',CAPABILITY,firstCart.cart_id,firstInput,{now: 1_900_000_001});
  const second = await addStorefrontCartLine(DB,'CATHOLIC_CHRISTIAN',OTHER_CAPABILITY,secondCart.cart_id,secondInput,{now: 1_900_000_001});
  assert.equal(first.version,2);
  assert.equal(second.version,2);
  const digests = sqlite.prepare(`SELECT idempotency_key_hash FROM commerce_server_cart_commands
    WHERE operation='ADD_LINE' ORDER BY cart_id`).all();
  assert.equal(digests.length,2);
  assert.notEqual(digests[0].idempotency_key_hash,digests[1].idempotency_key_hash);
  const expiredReplay = await addStorefrontCartLine(
    DB,'CATHOLIC_CHRISTIAN',CAPABILITY,firstCart.cart_id,firstInput,{now: 1_900_003_601}
  );
  assert.equal(expiredReplay.idempotent,true);
  assert.equal(expiredReplay.version,2);
  await assert.rejects(
    () => setStorefrontCartLineQuantity(DB,'CATHOLIC_CHRISTIAN',CAPABILITY,firstCart.cart_id,{
      idempotencyKey: 'expired-new-command-01',expectedVersion: 2,lineId: firstInput.lineId,quantity: 2
    },{now: 1_900_003_601}),
    (error) => error.status === 410
  );
});

test('a version-pinned quote snapshot rejects an item read interleaved with a committed mutation', async () => {
  const {sqlite,DB} = database();
  const listing = seedSaleReadyListing(sqlite);
  const cart = await getOrCreateStorefrontGuestCart(DB,'CATHOLIC_CHRISTIAN',CAPABILITY,OPEN_CONTEXT);
  await addStorefrontCartLine(DB,'CATHOLIC_CHRISTIAN',CAPABILITY,cart.cart_id,addInput(
    listing,listing.configurationIds[0]
  ),{now: 1_900_000_001});
  const head = sqlite.prepare('SELECT storefront_id,owner_hash FROM commerce_server_cart_heads WHERE cart_id=?').get(cart.cart_id);
  const interleaved = interleavingDatabase(
    DB,
    /FROM commerce_server_cart_items WHERE cart_id=\? AND active=1 ORDER BY id/,
    () => sqlite.prepare(`INSERT INTO commerce_server_cart_commands(
      id,storefront_id,cart_id,operation,idempotency_scope_hash,idempotency_key_hash,request_hash,owner_hash,
      expected_version,target_version,line_id,quantity,occurred_at
    ) VALUES('interleaved-set-command',?,?,'SET_QUANTITY',?,?,?, ?,2,3,'cart-line-00000001',5,1900000002)`).run(
      head.storefront_id,cart.cart_id,head.owner_hash,'d'.repeat(64),'e'.repeat(64),head.owner_hash
    )
  );
  await assert.rejects(
    () => readStorefrontCartQuoteSnapshot(interleaved,'CATHOLIC_CHRISTIAN',CAPABILITY,cart.cart_id,2,{now: 1_900_000_002}),
    (error) => error.status === 409
  );
  assert.deepEqual(
    {...sqlite.prepare("SELECT version FROM commerce_server_cart_heads WHERE cart_id=?").get(cart.cart_id)},
    {version: 3}
  );
  assert.equal(sqlite.prepare("SELECT quantity FROM commerce_server_cart_items WHERE id='cart-line-00000001'").get().quantity,5);
});

test('restored guards fail closed on corrupted item origin, current state, and event results without self-healing', async () => {
  const corruptions = [
    {
      label: 'immutable item origin',
      apply(sqlite) {
        sqlite.exec('DROP TRIGGER commerce_server_cart_item_update_guard');
        sqlite.prepare("UPDATE commerce_server_cart_items SET stable_id='forged-stable-id' WHERE id='cart-line-00000001'").run();
      }
    },
    {
      label: 'current item quantity',
      apply(sqlite) {
        sqlite.exec('DROP TRIGGER commerce_server_cart_item_update_guard');
        sqlite.prepare("UPDATE commerce_server_cart_items SET quantity=7 WHERE id='cart-line-00000001'").run();
      }
    },
    {
      label: 'missing retained ADD item',
      apply(sqlite) {
        sqlite.exec('DROP TRIGGER commerce_server_cart_item_delete_guard');
        sqlite.prepare("DELETE FROM commerce_server_cart_items WHERE id='cart-line-00000001'").run();
      }
    },
    {
      label: 'immutable event result',
      apply(sqlite) {
        sqlite.exec('DROP TRIGGER commerce_server_cart_event_update_guard');
        sqlite.prepare("UPDATE commerce_server_cart_events SET result_quantity=7 WHERE operation='ADD_LINE'").run();
      }
    },
    {
      label: 'companion expiration policy',
      apply(sqlite) {
        sqlite.exec('DROP TRIGGER commerce_server_cart_head_update_guard');
        sqlite.prepare("UPDATE commerce_server_cart_heads SET expiration_policy_version='forged-policy-v9'").run();
      }
    },
    {
      label: 'companion creation time',
      apply(sqlite) {
        sqlite.exec('DROP TRIGGER commerce_server_cart_head_update_guard');
        sqlite.prepare('UPDATE commerce_server_cart_heads SET created_at=created_at-1').run();
      }
    }
  ];
  for (const corruption of corruptions) {
    const {sqlite,DB} = database();
    const listing = seedSaleReadyListing(sqlite);
    const cart = await getOrCreateStorefrontGuestCart(DB,'CATHOLIC_CHRISTIAN',CAPABILITY,OPEN_CONTEXT);
    await addStorefrontCartLine(DB,'CATHOLIC_CHRISTIAN',CAPABILITY,cart.cart_id,addInput(
      listing,listing.configurationIds[0]
    ),{now: 1_900_000_001});
    corruption.apply(sqlite);
    sqlite.exec(migrationSql['0015_storefront_server_carts.sql']);
    await assert.rejects(
      () => getStorefrontGuestCart(DB,'CATHOLIC_CHRISTIAN',CAPABILITY,cart.cart_id,{now: 1_900_000_002}),
      (error) => error.status === 503,
      corruption.label
    );
    assert.equal(sqlite.prepare("SELECT count(*) AS n FROM commerce_server_cart_events WHERE operation='ADD_LINE'").get().n,1);
  }
});

test('repaired integrity rejects rollback behind the latest SET and resurrection behind the latest REMOVE', async () => {
  for (const operation of ['SET_QUANTITY','REMOVE_LINE']) {
    const {sqlite,DB} = database();
    const listing = seedSaleReadyListing(sqlite);
    const cart = await getOrCreateStorefrontGuestCart(DB,'CATHOLIC_CHRISTIAN',CAPABILITY,OPEN_CONTEXT);
    await addStorefrontCartLine(DB,'CATHOLIC_CHRISTIAN',CAPABILITY,cart.cart_id,addInput(
      listing,listing.configurationIds[0]
    ),{now: 1_900_000_001});
    if (operation === 'SET_QUANTITY') {
      await setStorefrontCartLineQuantity(DB,'CATHOLIC_CHRISTIAN',CAPABILITY,cart.cart_id,{
        idempotencyKey: 'latest-set-command-001',expectedVersion: 2,lineId: 'cart-line-00000001',quantity: 5
      },{now: 1_900_000_002});
    } else {
      await removeStorefrontCartLine(DB,'CATHOLIC_CHRISTIAN',CAPABILITY,cart.cart_id,{
        idempotencyKey: 'latest-remove-cmd-001',expectedVersion: 2,lineId: 'cart-line-00000001'
      },{now: 1_900_000_002});
    }
    const latest = sqlite.prepare(`SELECT id,target_version FROM commerce_server_cart_commands
      WHERE cart_id=? AND line_id='cart-line-00000001' ORDER BY target_version DESC LIMIT 1`).get(cart.cart_id);
    assert.equal(latest.target_version,3);
    sqlite.exec('DROP TRIGGER commerce_server_cart_item_update_guard');
    sqlite.prepare(`UPDATE commerce_server_cart_items SET
      quantity=(SELECT quantity FROM commerce_server_cart_commands WHERE id=created_command_id),
      active=1,
      updated_version=created_version,
      last_command_id=created_command_id,
      updated_at=created_at
      WHERE id='cart-line-00000001'`).run();
    sqlite.exec(migrationSql['0015_storefront_server_carts.sql']);
    await assert.rejects(
      () => getStorefrontGuestCart(DB,'CATHOLIC_CHRISTIAN',CAPABILITY,cart.cart_id,{now: 1_900_000_003}),
      (error) => error.status === 503,
      operation
    );
    const retained = sqlite.prepare(`SELECT quantity,active,updated_version,last_command_id
      FROM commerce_server_cart_items WHERE id='cart-line-00000001'`).get();
    assert.equal(retained.quantity,1);
    assert.equal(retained.active,1);
    assert.equal(retained.updated_version,2);
    assert.notEqual(retained.last_command_id,latest.id);
    assert.equal(sqlite.prepare('SELECT version FROM commerce_server_cart_heads WHERE cart_id=?').get(cart.cart_id).version,3);
    assert.equal(sqlite.prepare('SELECT count(*) AS n FROM commerce_server_cart_events WHERE cart_id=?').get(cart.cart_id).n,3);
  }
});

test('a forced event failure and a same-version loser leave no partial command, item, or head transition', async () => {
  const {sqlite,DB} = database();
  const listing = seedSaleReadyListing(sqlite);
  const cart = await getOrCreateStorefrontGuestCart(DB,'CATHOLIC_CHRISTIAN',CAPABILITY,OPEN_CONTEXT);
  await addStorefrontCartLine(DB,'CATHOLIC_CHRISTIAN',CAPABILITY,cart.cart_id,addInput(
    listing,listing.configurationIds[0]
  ),{now: 1_900_000_001});
  sqlite.exec(`CREATE TRIGGER cart_test_event_failure BEFORE INSERT ON commerce_server_cart_events
    WHEN NEW.operation='SET_QUANTITY' BEGIN SELECT RAISE(ABORT,'CART_TEST_EVENT_FAILURE'); END;`);
  await assert.rejects(() => setStorefrontCartLineQuantity(DB,'CATHOLIC_CHRISTIAN',CAPABILITY,cart.cart_id,{
    idempotencyKey: 'forced-event-fail-01',expectedVersion: 2,lineId: 'cart-line-00000001',quantity: 4
  },{now: 1_900_000_002}));
  assert.equal(sqlite.prepare('SELECT version FROM commerce_server_cart_heads WHERE cart_id=?').get(cart.cart_id).version,2);
  assert.equal(sqlite.prepare("SELECT quantity FROM commerce_server_cart_items WHERE id='cart-line-00000001'").get().quantity,1);
  assert.equal(sqlite.prepare("SELECT count(*) AS n FROM commerce_server_cart_commands WHERE operation='SET_QUANTITY'").get().n,0);
  sqlite.exec('DROP TRIGGER cart_test_event_failure');
  await setStorefrontCartLineQuantity(DB,'CATHOLIC_CHRISTIAN',CAPABILITY,cart.cart_id,{
    idempotencyKey: 'version-winner-key-01',expectedVersion: 2,lineId: 'cart-line-00000001',quantity: 2
  },{now: 1_900_000_003});
  await assert.rejects(
    () => setStorefrontCartLineQuantity(DB,'CATHOLIC_CHRISTIAN',CAPABILITY,cart.cart_id,{
      idempotencyKey: 'version-loser-key-001',expectedVersion: 2,lineId: 'cart-line-00000001',quantity: 3
    },{now: 1_900_000_003}),
    (error) => error.status === 409
  );
  assert.equal(sqlite.prepare('SELECT version FROM commerce_server_cart_heads WHERE cart_id=?').get(cart.cart_id).version,3);
  assert.equal(sqlite.prepare("SELECT quantity FROM commerce_server_cart_items WHERE id='cart-line-00000001'").get().quantity,2);
  assert.equal(sqlite.prepare("SELECT count(*) AS n FROM commerce_server_cart_commands WHERE operation='SET_QUANTITY'").get().n,1);
});

test('payload authority and monetary fields are rejected before mutation', async () => {
  const {sqlite,DB} = database();
  const listing = seedSaleReadyListing(sqlite);
  const cart = await getOrCreateStorefrontGuestCart(DB,'CATHOLIC_CHRISTIAN',CAPABILITY,OPEN_CONTEXT);
  for (const forbidden of ['storefront','storefront_key','price','subtotal','tax','shipping','total','title','options']) {
    await assert.rejects(
      () => addStorefrontCartLine(DB,'CATHOLIC_CHRISTIAN',CAPABILITY,cart.cart_id,{
        ...addInput(listing,listing.configurationIds[0]),[forbidden]: forbidden
      },{now: 1_900_000_001}),
      (error) => error.status === 400
    );
  }
  assert.equal(sqlite.prepare('SELECT count(*) AS n FROM commerce_server_cart_items').get().n,0);
});
