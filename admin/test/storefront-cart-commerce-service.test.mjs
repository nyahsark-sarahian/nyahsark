import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import test from 'node:test';
import {DatabaseSync} from 'node:sqlite';
import {beginCheckout,readPersistedStorefrontCartQuoteSource,saveSettings} from '../src/commerce.js';
import {
  addStorefrontCartLine,getOrCreateStorefrontGuestCart,setStorefrontCartLineQuantity
} from '../src/storefront-cart-service.js';
import {
  createStorefrontCartQuote,
  getStorefrontOrderPreparation,
  prepareStorefrontCartOrder,
  refuseStorefrontOrderExecutionFromPrepared
} from '../src/storefront-cart-commerce-service.js';
import {executeStorefrontMembershipLifecycle} from '../src/storefront-membership-lifecycle-service.js';

const migrationNames=readdirSync(new URL('../migrations/',import.meta.url))
  .filter((name)=>/^\d{4}_.+\.sql$/.test(name)).sort();
const migrations=Object.fromEntries(migrationNames.map((name)=>[
  name,readFileSync(new URL(`../migrations/${name}`,import.meta.url),'utf8')
]));
const CATHOLIC='00000000-0000-5100-8000-000000000001';
const CAPABILITY=Buffer.alloc(32,17).toString('base64url');
const OTHER_CAPABILITY=Buffer.alloc(32,19).toString('base64url');
const RAW_QUOTE_KEY='raw-cart-quote-key-0001';
const RAW_ORDER_KEY='raw-order-prepare-key-01';
const NOW=1_900_100_000;

function stableValue(value){
  if(Array.isArray(value))return value.map(stableValue);
  if(value===null||typeof value!=='object')return value;
  return Object.fromEntries(Object.keys(value).sort().map((key)=>[key,stableValue(value[key])]));
}

async function sha256Text(value){
  const bytes=new TextEncoder().encode(value);
  const result=await crypto.subtle.digest('SHA-256',bytes);
  return [...new Uint8Array(result)].map((byte)=>byte.toString(16).padStart(2,'0')).join('');
}

const stableDigest=(value)=>sha256Text(JSON.stringify(stableValue(value)));

function database() {
  const sqlite=new DatabaseSync(':memory:');
  for(const name of migrationNames) sqlite.exec(migrations[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  const wrap=(sql,values=[])=>({
    bind(...next){return wrap(sql,next);},
    run(){const meta=sqlite.prepare(sql).run(...values);return {meta:{changes:Number(meta.changes),last_row_id:Number(meta.lastInsertRowid)}};},
    first(){return sqlite.prepare(sql).get(...values)??null;},
    all(){return {results:sqlite.prepare(sql).all(...values)};}
  });
  const DB={
    prepare(sql){return wrap(sql);},
    async batch(statements){
      sqlite.exec('BEGIN IMMEDIATE');
      try{const results=[];for(const statement of statements)results.push(await statement.run());sqlite.exec('COMMIT');return results;}
      catch(error){sqlite.exec('ROLLBACK');throw error;}
    },
    async exec(sql){sqlite.exec(sql);return {count:0};}
  };
  return {sqlite,DB};
}

const settingsPayload=()=>({
  expected_version:0,
  settings:{
    shipping_origin:{line1:'1 Studio Way',line2:null,city:'New York',region:'NY',postal_code:'10001',country_code:'US'},
    destinations:[{id:'US-NY',label:'New York'}],
    shipping_services:[{id:'ground',label:'Ground'}],
    handling_amount_cents:250,handling_scope:'order',fulfillment_methods:['shipping'],tax_status:'configured'
  },
  packing_profiles:[{
    id:'cart-commerce-packing',label:'Cart carton',length:12,width:10,height:2,weight:3,units:'in_lb'
  }]
});

async function fixture() {
  const state=database();
  await saveSettings(state.DB,settingsPayload(),'cart-commerce-test');
  state.sqlite.prepare(`UPDATE catalog_store_settings SET config_json=? WHERE id=1`).run(JSON.stringify({
    packing_strategy:'separate_packages',tax_registration_reference:'ny-test-registration'
  }));
  const artworkId='cart-commerce-artwork-0001';
  const stableId='art-001';
  const revisionId='cart-commerce-revision-0001';
  const revisionHash='a'.repeat(64);
  const membershipId='cart-commerce-member-0001';
  const membershipHash='b'.repeat(64);
  const configurationId='cart-commerce-config-0001';
  state.sqlite.prepare('INSERT INTO catalog_artworks(id,stable_id) VALUES(?,?)').run(artworkId,stableId);
  state.sqlite.prepare(`INSERT INTO catalog_artwork_revisions(
    id,artwork_id,revision_number,title,base_price_cents,width_eighths,height_eighths,offered_for_sale,
    snapshot_json,content_hash,actor
  ) VALUES(?,?,1,'Cart commerce listing',5000,80,120,1,?,?, 'cart-commerce-test')`).run(
    revisionId,artworkId,JSON.stringify({offered_for_sale:true,base_price_cents:5000,width_eighths:80,height_eighths:120}),revisionHash
  );
  state.sqlite.prepare('INSERT INTO catalog_configurations(id,artwork_id) VALUES(?,?)').run(configurationId,artworkId);
  state.sqlite.prepare(`INSERT INTO catalog_revision_configurations(
    revision_id,configuration_id,label,enabled,price_add_on_cents,packing_profile_id,position
  ) VALUES(?,?,'Base',1,0,'cart-commerce-packing',0)`).run(revisionId,configurationId);
  state.sqlite.prepare(`INSERT INTO catalog_artwork_heads(
    artwork_id,working_revision_id,published_revision_id,last_published_revision_id,working_version
  ) VALUES(?,?,?,?,1)`).run(artworkId,revisionId,revisionId,revisionId);
  state.sqlite.prepare('INSERT INTO catalog_inventory(artwork_id,physical_stock) VALUES(?,10)').run(artworkId);
  state.sqlite.prepare(`INSERT INTO catalog_compliance_assessments(
    id,artwork_id,revision_id,policy_version,decision,source,reason_codes_json,messages_json,citations_json,actor,created_at
  ) VALUES('cart-commerce-assessment',?,?,'canonical-listing-v1','allow','deterministic','[]','[]','[]','test',?)`).run(
    artworkId,revisionId,NOW
  );
  state.sqlite.prepare(`INSERT INTO catalog_memberships(
    id,artwork_id,storefront_id,storefront_slug,public_title,public_description,publication_state,
    offered_for_sale,locale,direction,approval_ref,content_version,content_hash,published_at
  ) VALUES(?,?,?,'cart-commerce','Cart commerce listing','','PUBLISHED',1,'en','ltr','legacy-catholic-baseline-v1',1,?,?)`).run(
    membershipId,artworkId,CATHOLIC,membershipHash,NOW
  );
  state.sqlite.prepare(`INSERT INTO catalog_audit_events(artwork_id,actor,action,details_json)
    VALUES(?,'system:storefront-backfill','storefront_backfill',?)`).run(
    artworkId,JSON.stringify({storefront_key:'CATHOLIC_CHRISTIAN',content_hash:membershipHash})
  );
  state.sqlite.prepare(`INSERT INTO catalog_membership_revision_bindings(
    membership_id,storefront_id,artwork_revision_id,artwork_revision_hash,
    membership_content_version,membership_content_hash,approval_command_id,approved_at
  ) VALUES(?,?,?,?,1,?,NULL,?)`).run(membershipId,CATHOLIC,revisionId,revisionHash,membershipHash,NOW);
  const cart=await getOrCreateStorefrontGuestCart(state.DB,'CATHOLIC_CHRISTIAN',CAPABILITY,{
    now:NOW,activeTtlSeconds:3600,expirationPolicyVersion:'cart-commerce-v1',idempotencyKey:'open-cart-commerce-001'
  });
  await addStorefrontCartLine(state.DB,'CATHOLIC_CHRISTIAN',CAPABILITY,cart.cart_id,{
    idempotencyKey:'add-cart-commerce-0001',expectedVersion:1,lineId:'cart-commerce-line-0001',
    artworkId,membershipId,membershipContentVersion:1,membershipContentHash:membershipHash,
    artworkRevisionId:revisionId,artworkRevisionHash:revisionHash,configurationId,quantity:1
  },{now:NOW+1});
  return {...state,cart,artworkId,stableId,revisionId,revisionHash,membershipId,membershipHash,configurationId};
}

function providers(){
  const calls={shipping:0,tax:0,payment:0};
  return {calls,env:{
    SHIPPING_PROVIDER:{async fetch(request){calls.shipping++;await request.json();return Response.json({currency:'USD',shipping_cents:1000,service_reference:'ship-quote-1'});}},
    TAX_PROVIDER:{async fetch(request){calls.tax++;const body=await request.json();return Response.json({
      currency:'USD',tax_cents:500,taxable_basis_cents:body.taxable_basis_cents,
      breakdown:{jurisdiction:'New York',jurisdiction_code:'US-NY',rates:[{name:'test',rate_basis_points:800}],source_reference:'tax-test',calculated_at:'2026-12-03T00:00:00Z'}
    });}},
    PAYMENT_PROVIDER:{async fetch(){calls.payment++;throw Error('PAYMENT_PROVIDER_MUST_NOT_RUN');}}
  }};
}

function enablePayment(state){
  const row=state.sqlite.prepare('SELECT config_json FROM catalog_store_settings WHERE id=1').get();
  const config={...JSON.parse(row.config_json),payment_merchant_reference:'cart-commerce-merchant'};
  state.sqlite.prepare(`UPDATE catalog_store_settings
    SET payment_status='sandbox',payment_mode='sandbox',config_json=? WHERE id=1`).run(JSON.stringify(config));
}

const deliveryAddress={recipient:'Buyer',line1:'2 Buyer Street',line2:null,city:'New York',region:'NY',postal_code:'10002',country_code:'US'};
const quoteRequest=(cart,overrides={})=>({
  cartId:cart.cart_id,expectedVersion:2,idempotencyKey:RAW_QUOTE_KEY,
  deliveryAddress,shippingServiceId:'ground',...overrides
});

test('monetary storefront authority fails before capability, database, or provider access',async()=>{
  let databaseTouches=0;
  let providerTouches=0;
  const poison={prepare(){databaseTouches++;throw Error('DATABASE_TOUCHED');}};
  const env={SHIPPING_PROVIDER:{get fetch(){providerTouches++;throw Error('PROVIDER_TOUCHED');}}};
  for(const storefront of ['HEBREW_JEWISH','catholic_christian']){
    await assert.rejects(
      ()=>createStorefrontCartQuote(poison,storefront,'not-a-capability',{},env,{}),
      (error)=>error.status===(storefront==='HEBREW_JEWISH'?503:404)
    );
    await assert.rejects(
      ()=>prepareStorefrontCartOrder(poison,storefront,'not-a-capability',{},{}),
      (error)=>error.status===(storefront==='HEBREW_JEWISH'?503:404)
    );
  }
  assert.equal(databaseTouches,0);
  assert.equal(providerTouches,0);
});

test('exact Catholic cart creates one atomically sourced quote and replays after later cart mutation',async()=>{
  const state=await fixture();
  const {env,calls}=providers();
  const request=quoteRequest(state.cart);
  const first=await createStorefrontCartQuote(state.DB,'CATHOLIC_CHRISTIAN',CAPABILITY,request,env,{now:NOW+2});
  assert.equal(first.quote.status,'ready');
  assert.equal(first.idempotent,false);
  assert.equal(first.quote.lines[0].configuration_label,'Base');
  assert.equal(first.quote.lines[0].width_eighths,80);
  assert.equal(first.quote.lines[0].height_eighths,120);
  assert.equal(first.quote.lines[0].dimension_unit,'in');
  assert.equal(state.sqlite.prepare('SELECT count(*) AS n FROM commerce_server_cart_quote_sources').get().n,1);
  assert.equal(state.sqlite.prepare('SELECT count(*) AS n FROM commerce_server_cart_quote_source_lines').get().n,1);
  assert.equal(state.sqlite.prepare('SELECT count(*) AS n FROM commerce_server_cart_quote_source_seals').get().n,1);
  const retained=JSON.stringify({
    quote:state.sqlite.prepare('SELECT * FROM catalog_quotes').all(),
    idempotency:state.sqlite.prepare('SELECT * FROM catalog_idempotency_records').all(),
    source:state.sqlite.prepare('SELECT * FROM commerce_server_cart_quote_sources').all(),
    lines:state.sqlite.prepare('SELECT * FROM commerce_server_cart_quote_source_lines').all(),
    seals:state.sqlite.prepare('SELECT * FROM commerce_server_cart_quote_source_seals').all()
  });
  assert.equal(retained.includes(CAPABILITY),false);
  assert.equal(retained.includes(RAW_QUOTE_KEY),false);
  await setStorefrontCartLineQuantity(state.DB,'CATHOLIC_CHRISTIAN',CAPABILITY,state.cart.cart_id,{
    idempotencyKey:'set-after-quote-0001',expectedVersion:2,lineId:'cart-commerce-line-0001',quantity:2
  },{now:NOW+3});
  const replay=await createStorefrontCartQuote(state.DB,'CATHOLIC_CHRISTIAN',CAPABILITY,request,env,{now:NOW+4});
  assert.equal(replay.quote.quote_id,first.quote.quote_id);
  assert.equal(replay.idempotent,true);
  assert.equal(calls.shipping,1);
  assert.equal(calls.tax,1);
  await assert.rejects(
    ()=>createStorefrontCartQuote(state.DB,'CATHOLIC_CHRISTIAN',CAPABILITY,quoteRequest(state.cart,{
      deliveryAddress:{...deliveryAddress,line1:'Changed address'}
    }),env,{now:NOW+4}),
    (error)=>error.status===409
  );
  await assert.rejects(
    ()=>createStorefrontCartQuote(state.DB,'CATHOLIC_CHRISTIAN',CAPABILITY,quoteRequest(state.cart,{expectedVersion:3}),env,{now:NOW+4}),
    (error)=>error.status===409
  );
  assert.equal(state.sqlite.prepare('SELECT count(*) AS n FROM catalog_quotes').get().n,1);
});

test('identical concurrent quote attempts ignore trusted-time differences and commit one complete winner',async()=>{
  const state=await fixture();
  const {env}=providers();
  const request=quoteRequest(state.cart);
  let fired=false;
  let winner;
  const interleaved={
    ...state.DB,
    async batch(statements){
      if(!fired){
        fired=true;
        winner=await createStorefrontCartQuote(
          state.DB,'CATHOLIC_CHRISTIAN',CAPABILITY,request,env,{now:NOW+2}
        );
      }
      return state.DB.batch(statements);
    }
  };
  const recovered=await createStorefrontCartQuote(
    interleaved,'CATHOLIC_CHRISTIAN',CAPABILITY,request,env,{now:NOW+3}
  );
  assert.equal(recovered.quote.quote_id,winner.quote.quote_id);
  assert.equal(winner.idempotent,false);
  assert.equal(recovered.idempotent,true);
  assert.equal(state.sqlite.prepare('SELECT count(*) AS n FROM catalog_quotes').get().n,1);
  assert.equal(state.sqlite.prepare('SELECT count(*) AS n FROM commerce_server_cart_quote_sources').get().n,1);
  assert.equal(state.sqlite.prepare('SELECT count(*) AS n FROM commerce_server_cart_quote_source_lines').get().n,1);
  assert.equal(state.sqlite.prepare('SELECT count(*) AS n FROM commerce_server_cart_quote_source_seals').get().n,1);
});

test('the same raw quote key is independent for another cart principal',async()=>{
  const state=await fixture();
  const {env}=providers();
  const first=await createStorefrontCartQuote(
    state.DB,'CATHOLIC_CHRISTIAN',CAPABILITY,quoteRequest(state.cart),env,{now:NOW+2}
  );
  const secondCart=await getOrCreateStorefrontGuestCart(state.DB,'CATHOLIC_CHRISTIAN',OTHER_CAPABILITY,{
    now:NOW,activeTtlSeconds:3600,expirationPolicyVersion:'cart-commerce-v1',idempotencyKey:'other-open-cart-key-01'
  });
  await addStorefrontCartLine(state.DB,'CATHOLIC_CHRISTIAN',OTHER_CAPABILITY,secondCart.cart_id,{
    idempotencyKey:'other-add-line-key-001',expectedVersion:1,lineId:'cart-commerce-line-0002',
    artworkId:state.artworkId,membershipId:state.membershipId,membershipContentVersion:1,
    membershipContentHash:state.membershipHash,artworkRevisionId:state.revisionId,
    artworkRevisionHash:state.revisionHash,configurationId:state.configurationId,quantity:1
  },{now:NOW+1});
  const second=await createStorefrontCartQuote(
    state.DB,'CATHOLIC_CHRISTIAN',OTHER_CAPABILITY,quoteRequest(secondCart),env,{now:NOW+2}
  );
  assert.notEqual(second.quote.quote_id,first.quote.quote_id);
  assert.equal(state.sqlite.prepare('SELECT count(*) AS n FROM commerce_server_cart_quote_sources').get().n,2);
});

test('stale offer and a cart mutation before quote commit fail without partial quote facts',async()=>{
  {
    const state=await fixture();
    const {env,calls}=providers();
    state.sqlite.prepare("UPDATE catalog_artworks SET stable_id='changed-after-cart' WHERE id=?").run(state.artworkId);
    await assert.rejects(
      ()=>createStorefrontCartQuote(state.DB,'CATHOLIC_CHRISTIAN',CAPABILITY,quoteRequest(state.cart),env,{now:NOW+2}),
      (error)=>error.status===409
    );
    assert.equal(calls.shipping,0);
    assert.equal(state.sqlite.prepare('SELECT count(*) AS n FROM catalog_quotes').get().n,0);
    assert.equal(state.sqlite.prepare('SELECT count(*) AS n FROM commerce_server_cart_quote_sources').get().n,0);
  }
  {
    const state=await fixture();
    const {env}=providers();
    let fired=false;
    const interleaved={
      ...state.DB,
      async batch(statements){
        if(!fired){
          fired=true;
          await setStorefrontCartLineQuantity(state.DB,'CATHOLIC_CHRISTIAN',CAPABILITY,state.cart.cart_id,{
            idempotencyKey:'interleaved-cart-set-01',expectedVersion:2,lineId:'cart-commerce-line-0001',quantity:2
          },{now:NOW+2});
        }
        return state.DB.batch(statements);
      }
    };
    await assert.rejects(
      ()=>createStorefrontCartQuote(interleaved,'CATHOLIC_CHRISTIAN',CAPABILITY,quoteRequest(state.cart),env,{now:NOW+2}),
      (error)=>error.status===409
    );
    assert.equal(state.sqlite.prepare('SELECT count(*) AS n FROM catalog_quotes').get().n,0);
    assert.equal(state.sqlite.prepare('SELECT count(*) AS n FROM catalog_idempotency_records').get().n,0);
    assert.equal(state.sqlite.prepare('SELECT count(*) AS n FROM commerce_server_cart_quote_sources').get().n,0);
  }
});

test('an offer withdrawal during provider work is a typed conflict with no partial quote facts',async()=>{
  const state=await fixture();
  const {env,calls}=providers();
  let withdrawn=false;
  const racingEnv={...env,SHIPPING_PROVIDER:{
    async fetch(request){
      calls.shipping++;
      await request.json();
      if(!withdrawn){
        withdrawn=true;
        await executeStorefrontMembershipLifecycle(state.DB,{
          storefrontKey:'CATHOLIC_CHRISTIAN',membershipId:state.membershipId,action:'ARCHIVE',
          expectedState:'PUBLISHED',expectedContentVersion:1,expectedContentHash:state.membershipHash,
          requestId:'provider-race-withdraw-001',note:'Withdraw while the quote provider is running'
        },{subject:'owner:cart-commerce',ownerSubject:'owner:cart-commerce'});
      }
      return Response.json({currency:'USD',shipping_cents:1000,service_reference:'ship-race-1'});
    }
  }};
  await assert.rejects(
    ()=>createStorefrontCartQuote(
      state.DB,'CATHOLIC_CHRISTIAN',CAPABILITY,quoteRequest(state.cart),racingEnv,{now:NOW+2}
    ),
    (error)=>error.status===409 && error.details?.code==='STOREFRONT_OFFER_CHANGED'
  );
  assert.equal(withdrawn,true);
  assert.equal(state.sqlite.prepare('SELECT count(*) AS n FROM catalog_quotes').get().n,0);
  assert.equal(state.sqlite.prepare('SELECT count(*) AS n FROM catalog_idempotency_records').get().n,0);
  assert.equal(state.sqlite.prepare('SELECT count(*) AS n FROM commerce_server_cart_quote_sources').get().n,0);
  assert.equal(state.sqlite.prepare('SELECT count(*) AS n FROM commerce_server_cart_quote_source_lines').get().n,0);
  assert.equal(state.sqlite.prepare('SELECT count(*) AS n FROM commerce_server_cart_quote_source_seals').get().n,0);
});

test('non-owner order preparation is neutral and stops after the minimal source-owner lookup',async()=>{
  const state=await fixture();
  const {env}=providers();
  const quoted=await createStorefrontCartQuote(
    state.DB,'CATHOLIC_CHRISTIAN',CAPABILITY,quoteRequest(state.cart),env,{now:NOW+2}
  );
  const sql=[];
  const ownershipOnly={
    ...state.DB,
    prepare(statement){
      sql.push(statement);
      if(!/SELECT quote_id FROM commerce_server_cart_quote_sources/.test(statement)){
        throw Error('DEEP_QUOTE_HYDRATION');
      }
      return state.DB.prepare(statement);
    }
  };
  await assert.rejects(
    ()=>prepareStorefrontCartOrder(ownershipOnly,'CATHOLIC_CHRISTIAN',OTHER_CAPABILITY,{
      quoteId:quoted.quote.quote_id,idempotencyKey:'wrong-owner-prepare-key'
    },{now:NOW+3}),
    (error)=>error.status===404 && error.message==='Quote not found'
  );
  assert.equal(sql.length,1);
  assert.doesNotMatch(sql[0],/JOIN|catalog_quotes|quote_source_seals/);
});

test('PREPARE_ORDER is immutable replayable evidence and creates no order, reservation, attempt, or provider call',async()=>{
  const state=await fixture();
  const {env,calls}=providers();
  const quoted=await createStorefrontCartQuote(
    state.DB,'CATHOLIC_CHRISTIAN',CAPABILITY,quoteRequest(state.cart),env,{now:NOW+2}
  );
  const request={quoteId:quoted.quote.quote_id,idempotencyKey:RAW_ORDER_KEY};
  const first=await prepareStorefrontCartOrder(state.DB,'CATHOLIC_CHRISTIAN',CAPABILITY,request,{now:NOW+3});
  assert.equal(first.result,'PREPARED');
  assert.equal(first.order_created,false);
  assert.equal(first.provider_called,false);
  assert.equal(first.idempotent,false);
  assert.equal(state.sqlite.prepare('SELECT count(*) AS n FROM commerce_storefront_order_operation_commands').get().n,1);
  assert.equal(state.sqlite.prepare('SELECT count(*) AS n FROM commerce_storefront_order_operation_events').get().n,1);
  assert.equal(state.sqlite.prepare('SELECT count(*) AS n FROM catalog_orders').get().n,0);
  assert.equal(state.sqlite.prepare('SELECT count(*) AS n FROM catalog_inventory_reservations').get().n,0);
  assert.equal(state.sqlite.prepare('SELECT count(*) AS n FROM catalog_payment_attempts').get().n,0);
  assert.equal(calls.payment,0);
  state.sqlite.exec('DROP TRIGGER catalog_quote_immutable_update');
  state.sqlite.exec('DROP TRIGGER catalog_quote_consumption_origin_required');
  state.sqlite.prepare("UPDATE catalog_quotes SET status='consumed' WHERE id=?").run(quoted.quote.quote_id);
  state.sqlite.exec(migrations['0008_storefront_publication_workflow.sql']);
  state.sqlite.exec(migrations['0014_storefront_commerce_attribution.sql']);
  const replay=await prepareStorefrontCartOrder(state.DB,'CATHOLIC_CHRISTIAN',CAPABILITY,request,{now:NOW+10_000});
  assert.equal(replay.command_id,first.command_id);
  assert.equal(replay.idempotent,true);
  const persisted=JSON.stringify({
    commands:state.sqlite.prepare('SELECT * FROM commerce_storefront_order_operation_commands').all(),
    events:state.sqlite.prepare('SELECT * FROM commerce_storefront_order_operation_events').all(),
    sourceSeals:state.sqlite.prepare('SELECT * FROM commerce_server_cart_quote_source_seals').all(),
    idempotency:state.sqlite.prepare('SELECT * FROM catalog_idempotency_records').all()
  });
  assert.equal(persisted.includes(CAPABILITY),false);
  assert.equal(persisted.includes(RAW_ORDER_KEY),false);
  assert.throws(()=>state.sqlite.prepare('UPDATE commerce_storefront_order_operation_commands SET occurred_at=occurred_at+1').run(),/IMMUTABLE/);
  assert.throws(()=>state.sqlite.prepare('DELETE FROM commerce_storefront_order_operation_events').run(),/IMMUTABLE/);
});

test('a forced PREPARE_ORDER event failure rolls back the command atomically',async()=>{
  const state=await fixture();
  const {env}=providers();
  const quoted=await createStorefrontCartQuote(
    state.DB,'CATHOLIC_CHRISTIAN',CAPABILITY,quoteRequest(state.cart),env,{now:NOW+2}
  );
  state.sqlite.exec(`CREATE TRIGGER cart_order_event_test_failure
    BEFORE INSERT ON commerce_storefront_order_operation_events
    BEGIN SELECT RAISE(ABORT,'ORDER_EVENT_TEST_FAILURE'); END;`);
  await assert.rejects(()=>prepareStorefrontCartOrder(
    state.DB,'CATHOLIC_CHRISTIAN',CAPABILITY,
    {quoteId:quoted.quote.quote_id,idempotencyKey:'forced-event-order-key'},
    {now:NOW+3}
  ));
  assert.equal(state.sqlite.prepare('SELECT count(*) AS n FROM commerce_storefront_order_operation_commands').get().n,0);
  assert.equal(state.sqlite.prepare('SELECT count(*) AS n FROM commerce_storefront_order_operation_events').get().n,0);
});

test('repaired missing or mismatched cart state events fail closed before PREPARE_ORDER',async()=>{
  for(const corruption of ['delete','update']){
    const state=await fixture();
    const {env}=providers();
    const quoted=await createStorefrontCartQuote(
      state.DB,'CATHOLIC_CHRISTIAN',CAPABILITY,quoteRequest(state.cart),env,{now:NOW+2}
    );
    if(corruption==='delete'){
      state.sqlite.exec('DROP TRIGGER commerce_server_cart_event_delete_guard');
      state.sqlite.prepare("DELETE FROM commerce_server_cart_events WHERE operation='ADD_LINE'").run();
    }else{
      state.sqlite.exec('DROP TRIGGER commerce_server_cart_event_update_guard');
      state.sqlite.prepare("UPDATE commerce_server_cart_events SET request_hash=? WHERE operation='ADD_LINE'").run('f'.repeat(64));
    }
    state.sqlite.exec(migrations['0015_storefront_server_carts.sql']);
    state.sqlite.exec(migrations['0016_storefront_cart_quote_order_intent.sql']);
    await assert.rejects(
      ()=>prepareStorefrontCartOrder(state.DB,'CATHOLIC_CHRISTIAN',CAPABILITY,{
        quoteId:quoted.quote.quote_id,idempotencyKey:`event-${corruption}-prepare-key`
      },{now:NOW+3}),
      (error)=>error.status===503,
      corruption
    );
    assert.equal(state.sqlite.prepare('SELECT count(*) AS n FROM commerce_storefront_order_operation_commands').get().n,0);
    assert.equal(state.sqlite.prepare('SELECT count(*) AS n FROM catalog_orders').get().n,0);
  }
});

test('a self-consistent seal cannot relabel a v2 quote as a historically false v3 cart snapshot',async()=>{
  const state=await fixture();
  const {env}=providers();
  const quoted=await createStorefrontCartQuote(
    state.DB,'CATHOLIC_CHRISTIAN',CAPABILITY,quoteRequest(state.cart),env,{now:NOW+2}
  );
  const original=await readPersistedStorefrontCartQuoteSource(state.DB,quoted.quote.quote_id);
  await setStorefrontCartLineQuantity(state.DB,'CATHOLIC_CHRISTIAN',CAPABILITY,state.cart.cart_id,{
    idempotencyKey:'false-history-set-key',expectedVersion:2,lineId:'cart-commerce-line-0001',quantity:2
  },{now:NOW+3});
  const setCommand=state.sqlite.prepare(`SELECT id FROM commerce_server_cart_commands
    WHERE cart_id=? AND target_version=3`).get(state.cart.cart_id);
  const item=state.sqlite.prepare(`SELECT created_version,created_command_id FROM commerce_server_cart_items
    WHERE id=?`).get(original.lines[0].cartLineId);
  const snapshotLine={
    line_id:original.lines[0].cartLineId,
    artwork_id:original.lines[0].offer.artwork_id,
    stable_id:original.lines[0].offer.stable_id,
    membership_id:original.lines[0].offer.membership_id,
    membership_content_version:original.lines[0].offer.membership_content_version,
    membership_content_hash:original.lines[0].offer.membership_content_hash,
    artwork_revision_id:original.lines[0].offer.artwork_revision_id,
    artwork_revision_hash:original.lines[0].offer.artwork_revision_hash,
    configuration_id:original.lines[0].offer.configuration_id,
    quantity:original.lines[0].sourceQuantity,
    created_version:Number(item.created_version),
    updated_version:original.lines[0].cartLineUpdatedVersion,
    created_command_id:item.created_command_id,
    last_command_id:original.lines[0].cartLineLastCommandId
  };
  const cartSnapshotHash=await sha256Text(JSON.stringify({
    format:'nyahsark-server-cart-quote-snapshot-v1',storefront_key:'CATHOLIC_CHRISTIAN',
    cart_id:original.cartId,version:3,last_command_id:setCommand.id,lines:[snapshotLine]
  }));
  const altered={...original,cartVersion:3,cartLastCommandId:setCommand.id,cartSnapshotHash};
  const evidenceHash=await stableDigest({
    format:'nyahsark-server-cart-quote-source-v1',storefront_id:altered.storefrontId,
    cart_id:altered.cartId,cart_version:altered.cartVersion,
    cart_last_command_id:altered.cartLastCommandId,cart_snapshot_hash:altered.cartSnapshotHash,
    idempotency_scope_hash:altered.idempotencyScopeHash,idempotency_key_hash:altered.idempotencyKeyHash,
    intent_hash:altered.intentHash,request_hash:altered.requestHash,created_at:altered.createdAt,lines:altered.lines
  });
  state.sqlite.exec('DROP TRIGGER commerce_server_cart_quote_source_update_guard');
  state.sqlite.exec('DROP TRIGGER commerce_server_cart_quote_source_seal_update_guard');
  state.sqlite.prepare(`UPDATE commerce_server_cart_quote_sources
    SET cart_version=3,cart_last_command_id=?,cart_snapshot_hash=? WHERE quote_id=?`).run(
    setCommand.id,cartSnapshotHash,quoted.quote.quote_id
  );
  state.sqlite.prepare('UPDATE commerce_server_cart_quote_source_seals SET evidence_hash=? WHERE quote_id=?').run(
    evidenceHash,quoted.quote.quote_id
  );
  state.sqlite.exec(migrations['0016_storefront_cart_quote_order_intent.sql']);
  await assert.rejects(
    ()=>prepareStorefrontCartOrder(state.DB,'CATHOLIC_CHRISTIAN',CAPABILITY,{
      quoteId:quoted.quote.quote_id,idempotencyKey:'false-history-prepare-key'
    },{now:NOW+4}),
    (error)=>error.status===503
  );
  assert.equal(state.sqlite.prepare('SELECT count(*) AS n FROM commerce_storefront_order_operation_commands').get().n,0);
});

test('new PREPARE_ORDER rejects repaired quote money or catalog corruption and SQL rejects relational money',async()=>{
  for(const corruption of ['line-money','grand-total','catalog-version']){
    const state=await fixture();
    const {env}=providers();
    const quoted=await createStorefrontCartQuote(
      state.DB,'CATHOLIC_CHRISTIAN',CAPABILITY,quoteRequest(state.cart),env,{now:NOW+2}
    );
    if(corruption==='line-money'){
      state.sqlite.exec('DROP TRIGGER catalog_quote_line_immutable_update');
      state.sqlite.prepare('UPDATE catalog_quote_lines SET unit_price_cents=unit_price_cents+1,line_total_cents=line_total_cents+1').run();
    }else{
      state.sqlite.exec('DROP TRIGGER catalog_quote_immutable_update');
      if(corruption==='grand-total'){
        state.sqlite.prepare('UPDATE catalog_quotes SET grand_total_cents=grand_total_cents+1').run();
      }else{
        state.sqlite.prepare('UPDATE catalog_quotes SET catalog_version=?').run('f'.repeat(64));
      }
    }
    state.sqlite.exec(migrations['0008_storefront_publication_workflow.sql']);
    await assert.rejects(
      ()=>prepareStorefrontCartOrder(state.DB,'CATHOLIC_CHRISTIAN',CAPABILITY,{
        quoteId:quoted.quote.quote_id,idempotencyKey:`quote-${corruption}-prepare-key`
      },{now:NOW+3}),
      (error)=>error.status===409,
      corruption
    );
    if(corruption!=='catalog-version'){
      const origin=state.sqlite.prepare(`SELECT context.id AS binding_id,seal.evidence_hash
        FROM commerce_context_bindings context JOIN commerce_resource_origin_seals seal
         ON seal.binding_id=context.id AND seal.resource_type='quote' AND seal.resource_id=context.resource_id
        WHERE context.resource_type='quote' AND context.resource_id=?`).get(quoted.quote.quote_id);
      const source=state.sqlite.prepare(`SELECT header.idempotency_scope_hash,seal.evidence_hash
        FROM commerce_server_cart_quote_sources header JOIN commerce_server_cart_quote_source_seals seal
         ON seal.quote_id=header.quote_id WHERE header.quote_id=?`).get(quoted.quote.quote_id);
      assert.throws(()=>state.sqlite.prepare(`INSERT INTO commerce_storefront_order_operation_commands(
        id,storefront_id,operation,quote_id,quote_binding_id,quote_origin_evidence_hash,
        quote_source_evidence_hash,idempotency_scope_hash,idempotency_key_hash,request_hash,occurred_at
      ) VALUES(?,?,'PREPARE_ORDER',?,?,?,?,?,?,?,?)`).run(
        `direct-${corruption}-command`,CATHOLIC,quoted.quote.quote_id,origin.binding_id,origin.evidence_hash,
        source.evidence_hash,source.idempotency_scope_hash,'d'.repeat(64),'e'.repeat(64),NOW+3
      ),/STOREFRONT_ORDER_OPERATION_CONTEXT/);
    }
    assert.equal(state.sqlite.prepare('SELECT count(*) AS n FROM commerce_storefront_order_operation_commands').get().n,0);
    assert.equal(state.sqlite.prepare('SELECT count(*) AS n FROM catalog_orders').get().n,0);
  }
});

test('new PREPARE_ORDER revalidates legitimate Catholic withdrawal and current compliance',async()=>{
  for(const change of ['withdrawal','compliance']){
    const state=await fixture();
    const {env}=providers();
    const quoted=await createStorefrontCartQuote(
      state.DB,'CATHOLIC_CHRISTIAN',CAPABILITY,quoteRequest(state.cart),env,{now:NOW+2}
    );
    if(change==='withdrawal'){
      await executeStorefrontMembershipLifecycle(state.DB,{
        storefrontKey:'CATHOLIC_CHRISTIAN',membershipId:state.membershipId,action:'ARCHIVE',
        expectedState:'PUBLISHED',expectedContentVersion:1,expectedContentHash:state.membershipHash,
        requestId:'cart-commerce-withdraw-001',note:'Withdraw the listing after quote creation'
      },{subject:'owner:cart-commerce',ownerSubject:'owner:cart-commerce'});
    }else{
      state.sqlite.prepare(`INSERT INTO catalog_compliance_assessments(
        id,artwork_id,revision_id,policy_version,decision,source,reason_codes_json,messages_json,citations_json,actor,created_at
      ) VALUES('cart-commerce-block-assessment',?,?,'canonical-listing-v1','block','deterministic','[]','[]','[]','test',?)`).run(
        state.artworkId,state.revisionId,NOW+10
      );
    }
    await assert.rejects(
      ()=>prepareStorefrontCartOrder(state.DB,'CATHOLIC_CHRISTIAN',CAPABILITY,{
        quoteId:quoted.quote.quote_id,idempotencyKey:`current-${change}-prepare-key`
      },{now:NOW+3}),
      (error)=>error.status===409,
      change
    );
    assert.equal(state.sqlite.prepare('SELECT count(*) AS n FROM commerce_storefront_order_operation_commands').get().n,0);
    assert.equal(state.sqlite.prepare('SELECT count(*) AS n FROM commerce_storefront_order_operation_events').get().n,0);
    assert.equal(state.sqlite.prepare('SELECT count(*) AS n FROM catalog_orders').get().n,0);
  }
});

test('the PREPARE_ORDER SQL guard closes a current-offer change after validation',async()=>{
  const state=await fixture();
  const {env}=providers();
  const quoted=await createStorefrontCartQuote(
    state.DB,'CATHOLIC_CHRISTIAN',CAPABILITY,quoteRequest(state.cart),env,{now:NOW+2}
  );
  let raced=false;
  const racingDatabase={
    ...state.DB,
    prepare(sql){
      const statement=state.DB.prepare(sql);
      if(!sql.includes('INSERT INTO commerce_storefront_order_operation_commands'))return statement;
      return {bind(...values){
        const bound=statement.bind(...values);
        return {async run(){
          if(!raced){
            raced=true;
            await executeStorefrontMembershipLifecycle(state.DB,{
              storefrontKey:'CATHOLIC_CHRISTIAN',membershipId:state.membershipId,action:'ARCHIVE',
              expectedState:'PUBLISHED',expectedContentVersion:1,expectedContentHash:state.membershipHash,
              requestId:'prepare-race-withdraw-001',note:'Withdraw after prepare validation finishes'
            },{subject:'owner:cart-commerce',ownerSubject:'owner:cart-commerce'});
          }
          return bound.run();
        }};
      }};
    }
  };
  await assert.rejects(
    ()=>prepareStorefrontCartOrder(racingDatabase,'CATHOLIC_CHRISTIAN',CAPABILITY,{
      quoteId:quoted.quote.quote_id,idempotencyKey:'prepare-current-race-key'
    },{now:NOW+3}),
    (error)=>error.status===409
  );
  assert.equal(raced,true);
  assert.equal(state.sqlite.prepare('SELECT count(*) AS n FROM commerce_storefront_order_operation_commands').get().n,0);
  assert.equal(state.sqlite.prepare('SELECT count(*) AS n FROM commerce_storefront_order_operation_events').get().n,0);
});

test('ordinary checkout validates optional server-cart provenance before every side effect',async()=>{
  const state=await fixture();
  enablePayment(state);
  const {env,calls}=providers();
  const quoted=await createStorefrontCartQuote(
    state.DB,'CATHOLIC_CHRISTIAN',CAPABILITY,quoteRequest(state.cart),env,{now:NOW+2}
  );
  state.sqlite.exec('DROP TRIGGER commerce_server_cart_quote_source_line_update_guard');
  state.sqlite.prepare('UPDATE commerce_server_cart_quote_source_lines SET source_quantity=source_quantity+1').run();
  state.sqlite.exec(migrations['0016_storefront_cart_quote_order_intent.sql']);
  await assert.rejects(
    ()=>beginCheckout(state.DB,{
      quote_id:quoted.quote.quote_id,idempotency_key:'checkout-corrupt-source-001'
    },env,{now:NOW+3}),
    (error)=>error.status===503
  );
  assert.equal(calls.payment,0);
  assert.equal(state.sqlite.prepare('SELECT count(*) AS n FROM catalog_orders').get().n,0);
  assert.equal(state.sqlite.prepare('SELECT count(*) AS n FROM catalog_inventory_reservations').get().n,0);
  assert.equal(state.sqlite.prepare('SELECT count(*) AS n FROM catalog_payment_attempts').get().n,0);
});

test('the checkout SQL guard closes provenance corruption after validation and before writes',async()=>{
  const state=await fixture();
  enablePayment(state);
  const {env,calls}=providers();
  const quoted=await createStorefrontCartQuote(
    state.DB,'CATHOLIC_CHRISTIAN',CAPABILITY,quoteRequest(state.cart),env,{now:NOW+2}
  );
  let raced=false;
  const racingDatabase={
    ...state.DB,
    async batch(statements){
      if(!raced){
        raced=true;
        state.sqlite.exec('DROP TRIGGER commerce_server_cart_quote_source_line_update_guard');
        state.sqlite.prepare('UPDATE commerce_server_cart_quote_source_lines SET source_quantity=source_quantity+1').run();
      }
      return state.DB.batch(statements);
    }
  };
  await assert.rejects(
    ()=>beginCheckout(racingDatabase,{
      quote_id:quoted.quote.quote_id,idempotency_key:'checkout-source-race-key'
    },env,{now:NOW+3}),
    (error)=>error.status===409 && error.details?.code==='QUOTE_INTEGRITY_CHANGED'
  );
  assert.equal(raced,true);
  assert.equal(calls.payment,0);
  assert.equal(state.sqlite.prepare('SELECT count(*) AS n FROM catalog_orders').get().n,0);
  assert.equal(state.sqlite.prepare('SELECT count(*) AS n FROM catalog_inventory_reservations').get().n,0);
  assert.equal(state.sqlite.prepare('SELECT count(*) AS n FROM catalog_payment_attempts').get().n,0);
});

test('new order preparation fails for expired or repaired-corrupt provenance without side effects',async()=>{
  const state=await fixture();
  const {env}=providers();
  const quoted=await createStorefrontCartQuote(
    state.DB,'CATHOLIC_CHRISTIAN',CAPABILITY,quoteRequest(state.cart),env,{now:NOW+2}
  );
  await assert.rejects(
    ()=>prepareStorefrontCartOrder(state.DB,'CATHOLIC_CHRISTIAN',CAPABILITY,{
      quoteId:quoted.quote.quote_id,idempotencyKey:'expired-new-order-key-01'
    },{now:NOW+10_000}),
    (error)=>error.status===409
  );
  state.sqlite.exec('DROP TRIGGER commerce_server_cart_quote_source_line_update_guard');
  state.sqlite.prepare('UPDATE commerce_server_cart_quote_source_lines SET source_quantity=2').run();
  state.sqlite.exec(migrations['0016_storefront_cart_quote_order_intent.sql']);
  await assert.rejects(
    ()=>prepareStorefrontCartOrder(state.DB,'CATHOLIC_CHRISTIAN',CAPABILITY,{
      quoteId:quoted.quote.quote_id,idempotencyKey:'corrupt-order-key-001'
    },{now:NOW+3}),
    (error)=>error.status===503
  );
  assert.equal(state.sqlite.prepare('SELECT count(*) AS n FROM commerce_storefront_order_operation_commands').get().n,0);
  assert.equal(state.sqlite.prepare('SELECT count(*) AS n FROM catalog_orders').get().n,0);
});

test('repaired header and seal corruption fail closed without rewriting provenance',async()=>{
  for(const corruption of ['header','seal']){
    const state=await fixture();
    const {env}=providers();
    const quoted=await createStorefrontCartQuote(
      state.DB,'CATHOLIC_CHRISTIAN',CAPABILITY,quoteRequest(state.cart),env,{now:NOW+2}
    );
    if(corruption==='header'){
      state.sqlite.exec('DROP TRIGGER commerce_server_cart_quote_source_update_guard');
      state.sqlite.prepare("UPDATE commerce_server_cart_quote_sources SET request_hash=?").run('f'.repeat(64));
    }else{
      state.sqlite.exec('DROP TRIGGER commerce_server_cart_quote_source_seal_update_guard');
      state.sqlite.prepare("UPDATE commerce_server_cart_quote_source_seals SET evidence_hash=?").run('f'.repeat(64));
    }
    state.sqlite.exec(migrations['0016_storefront_cart_quote_order_intent.sql']);
    await assert.rejects(
      ()=>prepareStorefrontCartOrder(state.DB,'CATHOLIC_CHRISTIAN',CAPABILITY,{
        quoteId:quoted.quote.quote_id,idempotencyKey:`corrupt-${corruption}-order-key`
      },{now:NOW+3}),
      (error)=>error.status===503,
      corruption
    );
    const value=corruption==='header'
      ? state.sqlite.prepare('SELECT request_hash AS value FROM commerce_server_cart_quote_sources').get().value
      : state.sqlite.prepare('SELECT evidence_hash AS value FROM commerce_server_cart_quote_source_seals').get().value;
    assert.equal(value,'f'.repeat(64));
    assert.equal(state.sqlite.prepare('SELECT count(*) AS n FROM commerce_storefront_order_operation_commands').get().n,0);
  }
});

test('0016 reapplies without rewriting preexisting cart, quote, order, payment, or provenance bytes and order prep stays unwired',async()=>{
  const state=await fixture();
  enablePayment(state);
  const {env}=providers();
  const paymentEnv={...env,PAYMENT_PROVIDER_NAME:'testpay',PAYMENT_PROVIDER:{
    async fetch(request){
      const body=await request.json();
      return Response.json({
        session_id:`session-${body.order_id}`,hosted_url:`https://checkout.example.test/${body.order_id}`,
        order_id:body.order_id,amount_cents:body.amount_cents,currency:body.currency,
        mode:body.mode,merchant_reference:body.merchant_reference
      });
    }
  }};
  const quoted=await createStorefrontCartQuote(
    state.DB,'CATHOLIC_CHRISTIAN',CAPABILITY,quoteRequest(state.cart),paymentEnv,{now:NOW+2}
  );
  await prepareStorefrontCartOrder(state.DB,'CATHOLIC_CHRISTIAN',CAPABILITY,{
    quoteId:quoted.quote.quote_id,idempotencyKey:'reapply-order-prepare-key'
  },{now:NOW+3});
  await beginCheckout(state.DB,{
    quote_id:quoted.quote.quote_id,idempotency_key:'reapply-checkout-key-001'
  },paymentEnv,{now:NOW+4});
  const before=JSON.stringify({
    carts:state.sqlite.prepare('SELECT * FROM commerce_storefront_carts').all(),
    cartCommands:state.sqlite.prepare('SELECT * FROM commerce_server_cart_commands').all(),
    quotes:state.sqlite.prepare('SELECT * FROM catalog_quotes').all(),
    quoteSources:state.sqlite.prepare('SELECT * FROM commerce_server_cart_quote_sources').all(),
    quoteLines:state.sqlite.prepare('SELECT * FROM commerce_server_cart_quote_source_lines').all(),
    quoteSeals:state.sqlite.prepare('SELECT * FROM commerce_server_cart_quote_source_seals').all(),
    prepareCommands:state.sqlite.prepare('SELECT * FROM commerce_storefront_order_operation_commands').all(),
    prepareEvents:state.sqlite.prepare('SELECT * FROM commerce_storefront_order_operation_events').all(),
    orders:state.sqlite.prepare('SELECT * FROM catalog_orders').all(),
    reservations:state.sqlite.prepare('SELECT * FROM catalog_inventory_reservations').all(),
    paymentAttempts:state.sqlite.prepare('SELECT * FROM catalog_payment_attempts').all()
  });
  state.sqlite.exec(migrations['0016_storefront_cart_quote_order_intent.sql']);
  const after=JSON.stringify({
    carts:state.sqlite.prepare('SELECT * FROM commerce_storefront_carts').all(),
    cartCommands:state.sqlite.prepare('SELECT * FROM commerce_server_cart_commands').all(),
    quotes:state.sqlite.prepare('SELECT * FROM catalog_quotes').all(),
    quoteSources:state.sqlite.prepare('SELECT * FROM commerce_server_cart_quote_sources').all(),
    quoteLines:state.sqlite.prepare('SELECT * FROM commerce_server_cart_quote_source_lines').all(),
    quoteSeals:state.sqlite.prepare('SELECT * FROM commerce_server_cart_quote_source_seals').all(),
    prepareCommands:state.sqlite.prepare('SELECT * FROM commerce_storefront_order_operation_commands').all(),
    prepareEvents:state.sqlite.prepare('SELECT * FROM commerce_storefront_order_operation_events').all(),
    orders:state.sqlite.prepare('SELECT * FROM catalog_orders').all(),
    reservations:state.sqlite.prepare('SELECT * FROM catalog_inventory_reservations').all(),
    paymentAttempts:state.sqlite.prepare('SELECT * FROM catalog_payment_attempts').all()
  });
  assert.equal(after,before);
  const entrypoint=readFileSync(new URL('../src/entrypoint.js',import.meta.url),'utf8');
  assert.match(entrypoint,/0016_storefront_cart_quote_order_intent\.sql/);
  assert.match(entrypoint,/storefront-cart-commerce-service/);
  assert.match(entrypoint,/createStorefrontCartQuote/);
  assert.doesNotMatch(entrypoint,/prepareStorefrontCartOrder/);
  assert.doesNotMatch(entrypoint,/getStorefrontOrderPreparation/);
});

test('provider-free order preparation read is capability-owned and never executable',async()=>{
  const state=await fixture();
  enablePayment(state);
  const {env}=providers();
  const paymentEnv={...env,PAYMENT_PROVIDER_NAME:'testpay',PAYMENT_PROVIDER:{
    async fetch(request){
      const body=await request.json();
      return Response.json({
        session_id:`session-${body.order_id}`,hosted_url:`https://checkout.example.test/${body.order_id}`,
        order_id:body.order_id,amount_cents:body.amount_cents,currency:body.currency,
        mode:body.mode,merchant_reference:body.merchant_reference
      });
    }
  }};
  const quoted=await createStorefrontCartQuote(
    state.DB,'CATHOLIC_CHRISTIAN',CAPABILITY,quoteRequest(state.cart),paymentEnv,{now:NOW+2}
  );
  await assert.rejects(
    ()=>getStorefrontOrderPreparation(state.DB,'CATHOLIC_CHRISTIAN',CAPABILITY,quoted.quote.quote_id),
    (error)=>error.status===404
  );
  const prepared=await prepareStorefrontCartOrder(state.DB,'CATHOLIC_CHRISTIAN',CAPABILITY,{
    quoteId:quoted.quote.quote_id,idempotencyKey:'order-prep-read-key-0001'
  },{now:NOW+3});
  const read=await getStorefrontOrderPreparation(
    state.DB,'CATHOLIC_CHRISTIAN',CAPABILITY,quoted.quote.quote_id
  );
  assert.equal(read.command_id,prepared.command_id);
  assert.equal(read.result,'PREPARED');
  assert.equal(read.executable,false);
  assert.equal(read.order_created,false);
  assert.equal(read.payment_attempt_created,false);
  assert.equal(read.provider_called,false);
  await assert.rejects(
    ()=>getStorefrontOrderPreparation(state.DB,'CATHOLIC_CHRISTIAN',OTHER_CAPABILITY,quoted.quote.quote_id),
    (error)=>error.status===404
  );
  await assert.rejects(
    ()=>getStorefrontOrderPreparation(state.DB,'HEBREW_JEWISH',CAPABILITY,quoted.quote.quote_id),
    (error)=>error.status===503 || error.status===409 || error.status===400
  );
});

test('provider-free boundary refuses order execution from PREPARED without side effects',async()=>{
  const state=await fixture();
  enablePayment(state);
  const {env}=providers();
  const paymentEnv={...env,PAYMENT_PROVIDER_NAME:'testpay',PAYMENT_PROVIDER:{
    async fetch(request){
      const body=await request.json();
      return Response.json({
        session_id:`session-${body.order_id}`,hosted_url:`https://checkout.example.test/${body.order_id}`,
        order_id:body.order_id,amount_cents:body.amount_cents,currency:body.currency,
        mode:body.mode,merchant_reference:body.merchant_reference
      });
    }
  }};
  const quoted=await createStorefrontCartQuote(
    state.DB,'CATHOLIC_CHRISTIAN',CAPABILITY,quoteRequest(state.cart),paymentEnv,{now:NOW+2}
  );
  await prepareStorefrontCartOrder(state.DB,'CATHOLIC_CHRISTIAN',CAPABILITY,{
    quoteId:quoted.quote.quote_id,idempotencyKey:'order-exec-refuse-key-0001'
  },{now:NOW+3});
  const before={
    orders:state.sqlite.prepare('SELECT COUNT(*) AS c FROM catalog_orders').get().c,
    reservations:state.sqlite.prepare('SELECT COUNT(*) AS c FROM catalog_inventory_reservations').get().c,
    paymentAttempts:state.sqlite.prepare('SELECT COUNT(*) AS c FROM catalog_payment_attempts').get().c
  };
  await assert.rejects(
    ()=>refuseStorefrontOrderExecutionFromPrepared(
      state.DB,'CATHOLIC_CHRISTIAN',CAPABILITY,quoted.quote.quote_id
    ),
    (error)=>{
      assert.equal(error.status,409);
      assert.match(error.message,/Order execution from PREPARED is refused/);
      assert.equal(error.details?.code,'ORDER_EXECUTION_FROM_PREPARED_REFUSED');
      assert.equal(error.details?.preparation?.result,'PREPARED');
      assert.equal(error.details?.preparation?.executable,false);
      assert.equal(error.details?.preparation?.order_created,false);
      assert.equal(error.details?.preparation?.provider_called,false);
      return true;
    }
  );
  assert.equal(state.sqlite.prepare('SELECT COUNT(*) AS c FROM catalog_orders').get().c,before.orders);
  assert.equal(
    state.sqlite.prepare('SELECT COUNT(*) AS c FROM catalog_inventory_reservations').get().c,
    before.reservations
  );
  assert.equal(
    state.sqlite.prepare('SELECT COUNT(*) AS c FROM catalog_payment_attempts').get().c,
    before.paymentAttempts
  );
  await assert.rejects(
    ()=>refuseStorefrontOrderExecutionFromPrepared(
      state.DB,'CATHOLIC_CHRISTIAN',OTHER_CAPABILITY,quoted.quote.quote_id
    ),
    (error)=>error.status===404
  );
  const entrypoint=readFileSync(new URL('../src/entrypoint.js',import.meta.url),'utf8');
  assert.doesNotMatch(entrypoint,/refuseStorefrontOrderExecutionFromPrepared/);
});
