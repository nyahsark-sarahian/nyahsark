import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {DatabaseSync} from 'node:sqlite';
import {
  executeStorefrontMembershipOrder,
  getStorefrontMembershipOrder
} from '../src/storefront-membership-ordering-service.js';
import {CATHOLIC_STOREFRONT_ID, HEBREW_STOREFRONT_ID} from '../src/storefront.js';

const migrations = [
  '0001_legacy_inventory.sql','0002_private_image_objects.sql','0003_revisioned_catalog.sql',
  '0004_settings_commands.sql','0005_listing_compliance.sql','0006_ai_governance.sql',
  '0007_storefront_attribution.sql','0008_storefront_publication_workflow.sql',
  '0009_storefront_membership_authoring.sql','0010_storefront_membership_lifecycle.sql',
  '0011_storefront_membership_ordering.sql'
];

function harness() {
  const sqlite=new DatabaseSync(':memory:');
  for(const name of migrations) sqlite.exec(readFileSync(new URL(`../migrations/${name}`,import.meta.url),'utf8'));
  sqlite.exec('PRAGMA foreign_keys=ON');
  const statement=(sql,values=[])=>({
    bind(...next){return statement(sql,next);},
    run(){const meta=sqlite.prepare(sql).run(...values);return {meta:{changes:Number(meta.changes)}};},
    first(){return sqlite.prepare(sql).get(...values)??null;},
    all(){return {results:sqlite.prepare(sql).all(...values)};}
  });
  return {sqlite,DB:{prepare(sql){return statement(sql);},async exec(sql){sqlite.exec(sql);return {count:0};}}};
}

function seed(sqlite,suffix,storefrontId,{locale='en',direction='ltr',state='DRAFT'}={}) {
  const artwork=`ordering-service-art-${suffix}`;
  const membership=`ordering-service-member-${suffix}`;
  sqlite.prepare('INSERT INTO catalog_artworks(id,stable_id) VALUES(?,?)').run(artwork,`ordering-service-${suffix}`);
  sqlite.prepare(`INSERT INTO catalog_memberships(
    id,artwork_id,storefront_id,storefront_slug,public_title,public_description,publication_state,
    offered_for_sale,locale,direction,approval_ref,content_version,content_hash
  ) VALUES(?,?,?,?,?,'',?,0,?,?,?,1,?)`).run(
    membership,artwork,storefrontId,`ordering-service-${suffix}`,`Ordering ${suffix}`,state,locale,direction,
    storefrontId===HEBREW_STOREFRONT_ID?`approval-${suffix}`:null,suffix.padEnd(64,'s').slice(0,64)
  );
  return membership;
}

const owner={subject:'owner-subject-0001',ownerSubject:'owner-subject-0001'};

test('owner manifest is version-pinned, paginated, complete across states, and direction-safe', async()=>{
  const {sqlite,DB}=harness();
  const first=seed(sqlite,'manifest-a',CATHOLIC_STOREFRONT_ID);
  const second=seed(sqlite,'manifest-b',CATHOLIC_STOREFRONT_ID,{state:'ARCHIVED'});
  const hebrew=seed(sqlite,'manifest-hebrew',HEBREW_STOREFRONT_ID,{locale:'he',direction:'rtl'});
  const page1=await getStorefrontMembershipOrder(DB,{storefrontKey:'CATHOLIC_CHRISTIAN',page:1,pageSize:1},owner);
  assert.equal(page1.order_version,2);
  assert.equal(page1.total,2);
  assert.equal(page1.pages,2);
  assert.deepEqual(page1.items.map((item)=>item.membership_id),[first]);
  const page2=await getStorefrontMembershipOrder(DB,{storefrontKey:'CATHOLIC_CHRISTIAN',page:2,pageSize:1,orderVersion:page1.order_version},owner);
  assert.equal(page2.items[0].membership_id,second);
  assert.equal(page2.items[0].publication_state,'ARCHIVED');
  const peer=await getStorefrontMembershipOrder(DB,{storefrontKey:'HEBREW_JEWISH'},owner);
  assert.equal(peer.items[0].membership_id,hebrew);
  assert.equal(peer.items[0].locale,'he');
  assert.equal(peer.items[0].direction,'rtl');
});

test('owner reorder uses exact CAS, isolates peer, and exact replay survives later appends', async()=>{
  const {sqlite,DB}=harness();
  const a=seed(sqlite,'reorder-a',CATHOLIC_STOREFRONT_ID);
  const b=seed(sqlite,'reorder-b',CATHOLIC_STOREFRONT_ID);
  const peer=seed(sqlite,'reorder-peer',HEBREW_STOREFRONT_ID);
  const beforePeer=JSON.stringify(sqlite.prepare('SELECT * FROM catalog_storefront_membership_order WHERE storefront_id=? ORDER BY position').all(HEBREW_STOREFRONT_ID));
  const input={
    storefrontKey:'CATHOLIC_CHRISTIAN',requestId:'ordering-service-reorder-1',expectedVersion:2,
    orderedMembershipIds:[b,a],note:'Owner reversed the Catholic membership order.'
  };
  const saved=await executeStorefrontMembershipOrder(DB,input,owner);
  assert.equal(saved.idempotent,false);
  assert.equal(saved.order_version,3);
  assert.deepEqual(saved.ordered_membership_ids,[b,a]);
  assert.equal(JSON.stringify(sqlite.prepare('SELECT * FROM catalog_storefront_membership_order WHERE storefront_id=? ORDER BY position').all(HEBREW_STOREFRONT_ID)),beforePeer);
  assert.equal(peer,sqlite.prepare('SELECT membership_id FROM catalog_storefront_membership_order WHERE storefront_id=?').get(HEBREW_STOREFRONT_ID).membership_id);
  seed(sqlite,'reorder-later',CATHOLIC_STOREFRONT_ID);
  const replay=await executeStorefrontMembershipOrder(DB,input,owner);
  assert.equal(replay.idempotent,true);
  assert.equal(replay.order_version,3);
  assert.equal(sqlite.prepare('SELECT version FROM catalog_storefront_membership_order_state WHERE storefront_id=?').get(CATHOLIC_STOREFRONT_ID).version,4);
  await assert.rejects(()=>executeStorefrontMembershipOrder(DB,{...input,note:'Changed request identity.'},owner),(error)=>error.status===409);
  await assert.rejects(()=>getStorefrontMembershipOrder(DB,{storefrontKey:'CATHOLIC_CHRISTIAN',page:1,pageSize:2,orderVersion:3},owner),(error)=>error.status===409);
});

test('owner, validation, complete-set, and integrity boundaries fail closed without mutation', async()=>{
  const {sqlite,DB}=harness();
  const catholic=seed(sqlite,'negative-catholic',CATHOLIC_STOREFRONT_ID);
  const peer=seed(sqlite,'negative-peer',HEBREW_STOREFRONT_ID);
  const base={storefrontKey:'CATHOLIC_CHRISTIAN',requestId:'ordering-service-negative',expectedVersion:1,
    orderedMembershipIds:[catholic],note:'Owner confirms this complete ordering.'};
  await assert.rejects(()=>executeStorefrontMembershipOrder(DB,base,{subject:'another-subject-1',ownerSubject:owner.ownerSubject}),(error)=>error.status===403);
  await assert.rejects(()=>executeStorefrontMembershipOrder(DB,{...base,orderedMembershipIds:[peer]},owner),(error)=>error.status===409);
  await assert.rejects(()=>executeStorefrontMembershipOrder(DB,{...base,orderedMembershipIds:[catholic,catholic]},owner),(error)=>error.status===400);
  await assert.rejects(()=>executeStorefrontMembershipOrder(DB,{...base,note:'😀'.repeat(4)},owner),(error)=>error.status===400);
  const inherited=Object.create({requestId:'ordering-service-inherited'});
  Object.assign(inherited,{storefrontKey:'CATHOLIC_CHRISTIAN',expectedVersion:1,orderedMembershipIds:[catholic],note:base.note});
  await assert.rejects(()=>executeStorefrontMembershipOrder(DB,inherited,owner),(error)=>error.status===400);
  assert.equal(sqlite.prepare('SELECT count(*) AS n FROM catalog_storefront_membership_order_commands').get().n,0);

  sqlite.exec('DROP TRIGGER catalog_storefront_membership_order_delete_immutable');
  sqlite.prepare('DELETE FROM catalog_storefront_membership_order WHERE membership_id=?').run(catholic);
  await assert.rejects(()=>getStorefrontMembershipOrder(DB,{storefrontKey:'CATHOLIC_CHRISTIAN'},owner),(error)=>error.status===503);
});

test('Unicode note limits align with SQLite code points', async()=>{
  for(const [count,accepted] of [[8,true],[2000,true],[2001,false]]) {
    const {sqlite,DB}=harness();
    const membership=seed(sqlite,`unicode-${count}`,CATHOLIC_STOREFRONT_ID);
    const action=()=>executeStorefrontMembershipOrder(DB,{
      storefrontKey:'CATHOLIC_CHRISTIAN',requestId:`ordering-unicode-${count}`,expectedVersion:1,
      orderedMembershipIds:[membership],note:'😀'.repeat(count)
    },owner);
    if(accepted) assert.equal((await action()).order_version,2);
    else await assert.rejects(action,(error)=>error.status===400);
  }
});

test('manifest rechecks version and count after hydration and rejects an interleaved append', async()=>{
  const {sqlite,DB}=harness();
  seed(sqlite,'manifest-race-first',CATHOLIC_STOREFRONT_ID);
  let injected=false;
  const racingDB={
    prepare(sql){
      const base=DB.prepare(sql);
      const wrap=(statement)=>({
        bind(...values){return wrap(statement.bind(...values));},
        run(){return statement.run();},
        first(){return statement.first();},
        all(){
          const result=statement.all();
          if(!injected && sql.includes('SELECT membership.id AS membership_id,ranked.position')){
            injected=true;
            seed(sqlite,'manifest-race-second',CATHOLIC_STOREFRONT_ID);
          }
          return result;
        }
      });
      return wrap(base);
    }
  };
  await assert.rejects(()=>getStorefrontMembershipOrder(racingDB,{
    storefrontKey:'CATHOLIC_CHRISTIAN',page:1,pageSize:100
  },owner),(error)=>error.status===409);
  assert.equal(injected,true);
  assert.equal(sqlite.prepare('SELECT version FROM catalog_storefront_membership_order_state WHERE storefront_id=?').get(CATHOLIC_STOREFRONT_ID).version,2);
});

test('actor subjects use normalized Unicode code-point bounds without partial writes', async()=>{
  for(const [count,accepted] of [[4,false],[8,true],[160,true],[161,false]]){
    const {sqlite,DB}=harness();
    const membership=seed(sqlite,`actor-unicode-${count}`,CATHOLIC_STOREFRONT_ID);
    const subject='😀'.repeat(count);
    const action=()=>executeStorefrontMembershipOrder(DB,{
      storefrontKey:'CATHOLIC_CHRISTIAN',requestId:`ordering-actor-${count}`,
      expectedVersion:1,orderedMembershipIds:[membership],note:'Owner confirms the membership order.'
    },{subject,ownerSubject:subject});
    if(accepted){
      assert.equal((await action()).order_version,2);
      assert.equal(sqlite.prepare('SELECT length(actor_subject) AS n FROM catalog_storefront_membership_order_commands').get().n,count);
    }else{
      await assert.rejects(action,(error)=>error.status===400);
      assert.equal(sqlite.prepare('SELECT count(*) AS n FROM catalog_storefront_membership_order_commands').get().n,0);
      assert.equal(sqlite.prepare('SELECT version FROM catalog_storefront_membership_order_state WHERE storefront_id=?').get(CATHOLIC_STOREFRONT_ID).version,1);
    }
  }
});

test('ordered membership arrays reject holes, inherited indices, and accessors before dereference', async()=>{
  const {sqlite,DB}=harness();
  const membership=seed(sqlite,'array-descriptor',CATHOLIC_STOREFRONT_ID);
  const arrays=[];
  const hole=new Array(1);
  arrays.push(hole);
  const inherited=[];
  inherited.length=1;
  Object.setPrototypeOf(inherited,{0:membership});
  arrays.push(inherited);
  let getterCalls=0;
  const accessor=[membership];
  Object.defineProperty(accessor,'0',{enumerable:true,configurable:true,get(){getterCalls+=1;throw new Error('must not run');}});
  arrays.push(accessor);
  for(const [index,orderedMembershipIds] of arrays.entries()){
    await assert.rejects(()=>executeStorefrontMembershipOrder(DB,{
      storefrontKey:'CATHOLIC_CHRISTIAN',requestId:`ordering-array-${index}`,
      expectedVersion:1,orderedMembershipIds,note:'Owner confirms the membership order.'
    },owner),(error)=>error.status===400);
  }
  assert.equal(getterCalls,0);
  assert.equal(sqlite.prepare('SELECT count(*) AS n FROM catalog_storefront_membership_order_commands').get().n,0);
  assert.equal(sqlite.prepare('SELECT version FROM catalog_storefront_membership_order_state WHERE storefront_id=?').get(CATHOLIC_STOREFRONT_ID).version,1);
});
