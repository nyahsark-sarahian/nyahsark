import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {CATHOLIC_STOREFRONT_ID, HEBREW_STOREFRONT_ID} from '../src/storefront.js';

const names = [
  '0001_legacy_inventory.sql','0002_private_image_objects.sql','0003_revisioned_catalog.sql',
  '0004_settings_commands.sql','0005_listing_compliance.sql','0006_ai_governance.sql',
  '0007_storefront_attribution.sql','0008_storefront_publication_workflow.sql',
  '0009_storefront_membership_authoring.sql','0010_storefront_membership_lifecycle.sql',
  '0011_storefront_membership_ordering.sql'
];
const sql = Object.fromEntries(names.map((name) => [name,readFileSync(new URL(`../migrations/${name}`,import.meta.url),'utf8')]));

function open({ordering=true}={}) {
  const database = new DatabaseSync(':memory:');
  for (const name of names.slice(0,ordering ? names.length : -1)) database.exec(sql[name]);
  database.exec('PRAGMA foreign_keys=ON');
  return database;
}

function d1(sqlite) {
  const statement = (query,values=[]) => ({
    bind(...next) { return statement(query,next); },
    run() { const meta=sqlite.prepare(query).run(...values); return {meta:{changes:Number(meta.changes)}}; },
    first() { return sqlite.prepare(query).get(...values) ?? null; },
    all() { return {results:sqlite.prepare(query).all(...values)}; }
  });
  return {prepare(query){return statement(query);},async exec(value){sqlite.exec(value);return {count:0};}};
}

function seed(sqlite,suffix,storefrontId,{createdAt=1700000000,state='DRAFT',globalPosition}={}) {
  const artwork=`ordering-art-${suffix}`;
  const membership=`ordering-member-${suffix}`;
  sqlite.prepare('INSERT INTO catalog_artworks(id,stable_id,created_at) VALUES(?,?,?)').run(artwork,`ordering-${suffix}`,createdAt);
  if (globalPosition != null) sqlite.prepare('INSERT INTO catalog_store_order(artwork_id,position) VALUES(?,?)').run(artwork,globalPosition);
  sqlite.prepare(`INSERT INTO catalog_memberships(
    id,artwork_id,storefront_id,storefront_slug,public_title,public_description,publication_state,
    offered_for_sale,locale,direction,approval_ref,content_version,content_hash,created_at,updated_at
  ) VALUES(?,?,?,?,?,'',?,0,'en','ltr',?,1,?,?,?)`).run(
    membership,artwork,storefrontId,`ordering-${suffix}`,`Ordering ${suffix}`,state,
    storefrontId===HEBREW_STOREFRONT_ID ? `approval-${suffix}` : null,
    suffix.padEnd(64,'x').slice(0,64),createdAt,createdAt
  );
  return {artwork,membership};
}

function ordered(sqlite,storefrontId) {
  return sqlite.prepare(`SELECT membership_id,position FROM catalog_storefront_membership_order
    WHERE storefront_id=? ORDER BY position`).all(storefrontId);
}

function command(sqlite,id,storefrontId,expectedVersion,ids) {
  return sqlite.prepare(`INSERT INTO catalog_storefront_membership_order_commands(
    id,request_hash,storefront_id,expected_version,ordered_membership_ids_json,actor_subject,note,created_at
  ) VALUES(?,?,?,?,?,'owner-subject-0001','Owner changed membership ordering.',1700000500)`).run(
    id,id[0].repeat(64),storefrontId,expectedVersion,JSON.stringify(ids)
  );
}

test('0011 deterministically backfills independent complete storefront orders', () => {
  const sqlite=open({ordering:false});
  const catholicA=seed(sqlite,'catholic-a',CATHOLIC_STOREFRONT_ID,{createdAt:30,globalPosition:1});
  const catholicB=seed(sqlite,'catholic-b',CATHOLIC_STOREFRONT_ID,{createdAt:10,globalPosition:0});
  const catholicTail=seed(sqlite,'catholic-tail',CATHOLIC_STOREFRONT_ID,{createdAt:1});
  const hebrewLate=seed(sqlite,'hebrew-late',HEBREW_STOREFRONT_ID,{createdAt:20,globalPosition:0});
  const hebrewEarly=seed(sqlite,'hebrew-early',HEBREW_STOREFRONT_ID,{createdAt:10,globalPosition:1});
  sqlite.exec(sql['0011_storefront_membership_ordering.sql']);
  assert.deepEqual(ordered(sqlite,CATHOLIC_STOREFRONT_ID).map((row)=>row.membership_id),[
    catholicB.membership,catholicA.membership,catholicTail.membership
  ]);
  assert.deepEqual(ordered(sqlite,HEBREW_STOREFRONT_ID).map((row)=>row.membership_id),[
    hebrewEarly.membership,hebrewLate.membership
  ]);
  assert.deepEqual(sqlite.prepare('SELECT storefront_id,version FROM catalog_storefront_membership_order_state ORDER BY storefront_id').all().map((row)=>({...row})),[
    {storefront_id:CATHOLIC_STOREFRONT_ID,version:3},
    {storefront_id:HEBREW_STOREFRONT_ID,version:2}
  ]);
  assert.equal(sqlite.prepare("SELECT count(*) AS n FROM catalog_storefront_membership_order_events WHERE event_kind='BACKFILL'").get().n,2);
});

test('new memberships append atomically only to their own store and retain rank through lifecycle state', () => {
  const sqlite=open();
  const catholic=seed(sqlite,'append-catholic',CATHOLIC_STOREFRONT_ID);
  const hebrew=seed(sqlite,'append-hebrew',HEBREW_STOREFRONT_ID,{createdAt:1700000001});
  assert.equal(ordered(sqlite,CATHOLIC_STOREFRONT_ID).at(-1).membership_id,catholic.membership);
  assert.equal(ordered(sqlite,HEBREW_STOREFRONT_ID).at(-1).membership_id,hebrew.membership);
  assert.equal(sqlite.prepare("SELECT count(*) AS n FROM catalog_storefront_membership_order_events WHERE event_kind='MEMBERSHIP_APPENDED'").get().n,2);
  const before=sqlite.prepare('SELECT position FROM catalog_storefront_membership_order WHERE membership_id=?').get(catholic.membership).position;
  sqlite.prepare(`INSERT INTO catalog_membership_lifecycle_commands(
    id,request_hash,membership_id,storefront_id,expected_content_version,expected_content_hash,
    expected_state,target_state,action,actor_subject,note,created_at
  ) SELECT 'ordering-archive-command',?,id,storefront_id,content_version,content_hash,
    publication_state,'ARCHIVED','ARCHIVE','owner-subject-0001','Archive without changing rank.',1700000200
    FROM catalog_memberships WHERE id=?`).run('a'.repeat(64),catholic.membership);
  assert.equal(sqlite.prepare('SELECT publication_state FROM catalog_memberships WHERE id=?').get(catholic.membership).publication_state,'ARCHIVED');
  assert.equal(sqlite.prepare('SELECT position FROM catalog_storefront_membership_order WHERE membership_id=?').get(catholic.membership).position,before);

  sqlite.exec(`CREATE TRIGGER ordering_append_failure BEFORE INSERT ON catalog_storefront_membership_order_events
    WHEN NEW.event_kind='MEMBERSHIP_APPENDED' BEGIN SELECT RAISE(ABORT,'ORDERING_APPEND_FAILURE'); END;`);
  assert.throws(()=>seed(sqlite,'append-rollback',CATHOLIC_STOREFRONT_ID),/ORDERING_APPEND_FAILURE/);
  assert.equal(sqlite.prepare("SELECT count(*) AS n FROM catalog_memberships WHERE id='ordering-member-append-rollback'").get().n,0);
});

test('complete-permutation reorder swaps safely, isolates peer and legacy order, and is immutable', () => {
  const sqlite=open();
  const catholicA=seed(sqlite,'swap-a',CATHOLIC_STOREFRONT_ID,{globalPosition:0});
  const catholicB=seed(sqlite,'swap-b',CATHOLIC_STOREFRONT_ID,{globalPosition:1});
  const hebrew=seed(sqlite,'swap-hebrew',HEBREW_STOREFRONT_ID);
  const version=sqlite.prepare('SELECT version FROM catalog_storefront_membership_order_state WHERE storefront_id=?').get(CATHOLIC_STOREFRONT_ID).version;
  const peerBefore=JSON.stringify(ordered(sqlite,HEBREW_STOREFRONT_ID));
  const globalBefore=JSON.stringify(sqlite.prepare('SELECT * FROM catalog_store_order ORDER BY position').all());
  command(sqlite,'ordering-swap-command',CATHOLIC_STOREFRONT_ID,version,[catholicB.membership,catholicA.membership]);
  assert.deepEqual(ordered(sqlite,CATHOLIC_STOREFRONT_ID).map((row)=>row.membership_id),[catholicB.membership,catholicA.membership]);
  assert.equal(JSON.stringify(ordered(sqlite,HEBREW_STOREFRONT_ID)),peerBefore);
  assert.equal(JSON.stringify(sqlite.prepare('SELECT * FROM catalog_store_order ORDER BY position').all()),globalBefore);
  assert.equal(sqlite.prepare('SELECT version FROM catalog_storefront_membership_order_state WHERE storefront_id=?').get(CATHOLIC_STOREFRONT_ID).version,version+1);
  assert.equal(sqlite.prepare('SELECT version FROM catalog_storefront_membership_order_state WHERE storefront_id=?').get(HEBREW_STOREFRONT_ID).version,1);
  assert.throws(()=>sqlite.prepare("UPDATE catalog_storefront_membership_order SET position=9 WHERE membership_id=?").run(catholicA.membership),/COMMAND_REQUIRED/);
  assert.throws(()=>sqlite.prepare("DELETE FROM catalog_storefront_membership_order_events WHERE command_id='ordering-swap-command'").run(),/IMMUTABLE/);
  assert.throws(()=>sqlite.prepare("DELETE FROM catalog_storefront_membership_order WHERE membership_id=?").run(catholicA.membership),/RETAINED/);
  assert.equal(hebrew.membership,ordered(sqlite,HEBREW_STOREFRONT_ID)[0].membership_id);
});

test('stale, duplicate, omitted, wrong-store and forced-event failures leave no partial reorder', () => {
  const sqlite=open();
  const a=seed(sqlite,'negative-a',CATHOLIC_STOREFRONT_ID);
  const b=seed(sqlite,'negative-b',CATHOLIC_STOREFRONT_ID);
  const peer=seed(sqlite,'negative-peer',HEBREW_STOREFRONT_ID);
  const version=sqlite.prepare('SELECT version FROM catalog_storefront_membership_order_state WHERE storefront_id=?').get(CATHOLIC_STOREFRONT_ID).version;
  const before=JSON.stringify(ordered(sqlite,CATHOLIC_STOREFRONT_ID));
  assert.throws(()=>command(sqlite,'ordering-stale-command',CATHOLIC_STOREFRONT_ID,version-1,[b.membership,a.membership]),/CONFLICT/);
  assert.throws(()=>command(sqlite,'ordering-duplicate-command',CATHOLIC_STOREFRONT_ID,version,[a.membership,a.membership]),/DUPLICATE|SET_MISMATCH/);
  assert.throws(()=>command(sqlite,'ordering-omitted-command',CATHOLIC_STOREFRONT_ID,version,[a.membership]),/SET_MISMATCH/);
  assert.throws(()=>command(sqlite,'ordering-peer-command',CATHOLIC_STOREFRONT_ID,version,[a.membership,peer.membership]),/SET_MISMATCH/);
  sqlite.exec(`CREATE TRIGGER ordering_event_failure BEFORE INSERT ON catalog_storefront_membership_order_events
    WHEN NEW.event_kind='REORDERED' BEGIN SELECT RAISE(ABORT,'ORDERING_EVENT_FAILURE'); END;`);
  assert.throws(()=>command(sqlite,'ordering-event-failure',CATHOLIC_STOREFRONT_ID,version,[b.membership,a.membership]),/ORDERING_EVENT_FAILURE/);
  assert.equal(JSON.stringify(ordered(sqlite,CATHOLIC_STOREFRONT_ID)),before);
  assert.equal(sqlite.prepare('SELECT version FROM catalog_storefront_membership_order_state WHERE storefront_id=?').get(CATHOLIC_STOREFRONT_ID).version,version);
  assert.equal(sqlite.prepare("SELECT count(*) AS n FROM catalog_storefront_membership_order_commands WHERE id='ordering-event-failure'").get().n,0);
});

test('0011 rerun and level-nine repair preserve operator order and apply ordering last', async () => {
  const sqlite=open();
  const a=seed(sqlite,'repair-a',CATHOLIC_STOREFRONT_ID);
  const b=seed(sqlite,'repair-b',CATHOLIC_STOREFRONT_ID);
  const version=sqlite.prepare('SELECT version FROM catalog_storefront_membership_order_state WHERE storefront_id=?').get(CATHOLIC_STOREFRONT_ID).version;
  command(sqlite,'ordering-repair-command',CATHOLIC_STOREFRONT_ID,version,[b.membership,a.membership]);
  const before=JSON.stringify(ordered(sqlite,CATHOLIC_STOREFRONT_ID));
  sqlite.exec(sql['0011_storefront_membership_ordering.sql']);
  assert.equal(JSON.stringify(ordered(sqlite,CATHOLIC_STOREFRONT_ID)),before);
  sqlite.exec('DROP TRIGGER commerce_hebrew_membership_requires_approval');
  resetSchemaReadinessForTest();
  await ensureSchema(d1(sqlite),...names.slice(2).map((name)=>sql[name]));
  assert.equal(JSON.stringify(ordered(sqlite,CATHOLIC_STOREFRONT_ID)),before);
  assert.equal(sqlite.prepare("SELECT count(*) AS n FROM sqlite_master WHERE type='index' AND name='catalog_storefront_membership_order_schema_v1'").get().n,1);
  resetSchemaReadinessForTest();
});

test('0011 reapply fails closed instead of silently ranking an initialized unranked membership', async () => {
  const sqlite=open();
  seed(sqlite,'missing-trigger-ranked',CATHOLIC_STOREFRONT_ID);
  sqlite.exec('DROP TRIGGER catalog_storefront_membership_order_append');
  const unranked=seed(sqlite,'missing-trigger-unranked',CATHOLIC_STOREFRONT_ID);
  assert.equal(sqlite.prepare('SELECT count(*) AS n FROM catalog_storefront_membership_order WHERE membership_id=?').get(unranked.membership).n,0);
  assert.throws(()=>sqlite.exec(sql['0011_storefront_membership_ordering.sql']),/CHECK constraint failed/);
  assert.equal(sqlite.prepare('SELECT count(*) AS n FROM catalog_storefront_membership_order WHERE membership_id=?').get(unranked.membership).n,0);
  assert.equal(sqlite.prepare("SELECT count(*) AS n FROM sqlite_master WHERE type='index' AND name='catalog_storefront_membership_order_schema_v1'").get().n,0);
  resetSchemaReadinessForTest();
  await assert.rejects(()=>ensureSchema(d1(sqlite),...names.slice(2).map((name)=>sql[name])),/CHECK constraint failed/);
  assert.equal(sqlite.prepare('SELECT count(*) AS n FROM catalog_storefront_membership_order WHERE membership_id=?').get(unranked.membership).n,0);
  assert.equal(sqlite.prepare("SELECT count(*) AS n FROM sqlite_master WHERE type='index' AND name='catalog_storefront_membership_order_schema_v1'").get().n,0);
  resetSchemaReadinessForTest();
});

test('event guard rejects forged append history and late backfill transitions', () => {
  const sqlite=open({ordering:false});
  const fixture=seed(sqlite,'forgery-backfilled',CATHOLIC_STOREFRONT_ID,{createdAt:1700000000,globalPosition:0});
  sqlite.exec(sql['0011_storefront_membership_ordering.sql']);
  const appended=seed(sqlite,'forgery-appended',CATHOLIC_STOREFRONT_ID,{createdAt:1700000001});
  const state=sqlite.prepare('SELECT version,updated_at FROM catalog_storefront_membership_order_state WHERE storefront_id=?').get(CATHOLIC_STOREFRONT_ID);
  const rank=sqlite.prepare('SELECT position,created_at,updated_at FROM catalog_storefront_membership_order WHERE membership_id=?').get(fixture.membership);
  assert.throws(()=>sqlite.prepare(`INSERT INTO catalog_storefront_membership_order_events(
    id,event_kind,command_id,request_hash,storefront_id,membership_id,position,
    from_version,to_version,ordered_membership_ids_json,actor_subject,note,created_at
  ) VALUES(?, 'MEMBERSHIP_APPENDED',NULL,NULL,?,?,?,1,2,NULL,
    'system:membership-order-append','Membership appended to its storefront order.',?)`).run(
    `append:${fixture.membership}`,CATHOLIC_STOREFRONT_ID,fixture.membership,rank.position,rank.created_at
  ),/EVENT_INVALID/);
  assert.throws(()=>sqlite.prepare(`INSERT INTO catalog_storefront_membership_order_events(
    id,event_kind,command_id,request_hash,storefront_id,membership_id,position,
    from_version,to_version,ordered_membership_ids_json,actor_subject,note,created_at
  ) VALUES(?, 'BACKFILL',NULL,NULL,?,NULL,NULL,0,?, ?,
    'system:membership-ordering-backfill','Deterministic storefront membership ordering baseline.',?)`).run(
    `backfill:${CATHOLIC_STOREFRONT_ID}:v${state.version}`,
    CATHOLIC_STOREFRONT_ID,state.version,JSON.stringify([fixture.membership,appended.membership]),state.updated_at
  ),/EVENT_INVALID|UNIQUE constraint/);
  assert.equal(sqlite.prepare('SELECT count(*) AS n FROM catalog_storefront_membership_order_events WHERE storefront_id=?').get(CATHOLIC_STOREFRONT_ID).n,2);
  assert.equal(sqlite.prepare("SELECT count(*) AS n FROM sqlite_master WHERE type='index' AND name='catalog_storefront_membership_order_event_version'").get().n,1);
});
