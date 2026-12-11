import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {register} from 'node:module';
import test from 'node:test';
import {DatabaseSync} from 'node:sqlite';
import {resetSchemaReadinessForTest} from '../src/schema.js';

register(new URL('./sql-text-loader.mjs',import.meta.url));
const entrypoint=await import('../src/entrypoint.js');
const ADMIN_ORIGIN='https://thearkadmin.nyahsark.com';
const STORE_ORIGIN='https://nyahsark.com';
const SUPABASE_URL='https://nyahsark-order-route.supabase.co';
const OWNER_SUBJECT='11111111-2222-4333-8444-555555555555';

function database() {
  const sqlite=new DatabaseSync(':memory:');
  sqlite.exec(readFileSync(new URL('../migrations/0001_legacy_inventory.sql',import.meta.url),'utf8'));
  sqlite.exec(readFileSync(new URL('../migrations/0002_private_image_objects.sql',import.meta.url),'utf8'));
  const statement=(sql,values=[])=>({
    bind(...next){return statement(sql,next);},
    run(){const meta=sqlite.prepare(sql).run(...values);return {meta:{changes:Number(meta.changes),last_row_id:Number(meta.lastInsertRowid)}};},
    first(){return sqlite.prepare(sql).get(...values)??null;},
    all(){return {results:sqlite.prepare(sql).all(...values)};}
  });
  return {sqlite,DB:{
    prepare(sql){return statement(sql);},
    async batch(statements){sqlite.exec('BEGIN IMMEDIATE');try{const out=[];for(const item of statements)out.push(await item.run());sqlite.exec('COMMIT');return out;}catch(error){sqlite.exec('ROLLBACK');throw error;}},
    async exec(sql){sqlite.exec(sql);return {count:0};}
  }};
}

function tokenFor(subject) {
  const encode=(value)=>Buffer.from(JSON.stringify(value)).toString('base64url');
  const now=Math.floor(Date.now()/1000);
  return `${encode({alg:'HS256',typ:'JWT'})}.${encode({iss:`${SUPABASE_URL}/auth/v1`,sub:subject,aud:'authenticated',role:'authenticated',aal:'aal1',exp:now+600,amr:[{method:'password',timestamp:now}]} )}.${encode({ok:true})}`;
}

function environment(DB){return {STAGING_ENABLED:'yes',STOREFRONT_ORIGIN:STORE_ORIGIN,ADMIN_ORIGIN,
  SUPABASE_URL:`${SUPABASE_URL}/`,SUPABASE_PUBLISHABLE_KEY:'sb_publishable_order_route_test',SARAH_AUTH_SUB:OWNER_SUBJECT,DB};}

function harness(){resetSchemaReadinessForTest();entrypoint.resetEntrypointReadinessForTest();return database();}

async function call(DB,path,{method='GET',token=tokenFor(OWNER_SUBJECT),origin=ADMIN_ORIGIN,body,rawBody,contentType='application/json'}={}) {
  const headers={};
  if(token)headers.Authorization=`Bearer ${token}`;
  if(origin!=null)headers.Origin=origin;
  if(contentType!=null)headers['Content-Type']=contentType;
  const payload=rawBody!==undefined?rawBody:body===undefined?undefined:JSON.stringify(body);
  const response=await entrypoint.default.fetch(new Request(ADMIN_ORIGIN+path,{method,headers,body:['GET','HEAD'].includes(method)?undefined:payload}),environment(DB));
  let parsed;try{parsed=await response.json();}catch{parsed=null;}
  return {response,body:parsed};
}

function installAuthStub(){
  const original=globalThis.fetch;
  globalThis.fetch=async(input,init)=>{
    const url=String(input?.url||input);
    if(!url.startsWith(`${SUPABASE_URL}/auth/v1/user`))throw new Error(`Unexpected auth request ${url}`);
    const header=init?.headers?.get?.('authorization')||init?.headers?.Authorization||'';
    const subject=JSON.parse(Buffer.from(String(header).replace(/^Bearer /,'').split('.')[1],'base64url').toString()).sub;
    return new Response(JSON.stringify({id:subject,email_confirmed_at:'2026-01-01T00:00:00.000Z',updated_at:'2026-01-01T00:00:01.000Z',is_anonymous:false}),{status:200,headers:{'Content-Type':'application/json'}});
  };
  return()=>{globalThis.fetch=original;};
}

test('four fixed ordering routes expose a complete owner-only manifest and exact replay-safe command',async()=>{
  const restore=installAuthStub();
  try{
    const {sqlite,DB}=harness();
    const catholicPath='/api/admin/storefronts/catholic-christian/membership-order';
    const catholic=await call(DB,`${catholicPath}?page=1&page_size=500`,{origin:null,contentType:null});
    assert.equal(catholic.response.status,200);
    assert.equal(catholic.body.storefront_key,'CATHOLIC_CHRISTIAN');
    assert.equal(catholic.body.items.length,catholic.body.total);
    assert.ok(catholic.body.total>1);
    const hebrew=await call(DB,'/api/admin/storefronts/hebrew-jewish/membership-order',{origin:null,contentType:null});
    assert.equal(hebrew.response.status,200);
    assert.equal(hebrew.body.total,0);
    assert.equal(hebrew.body.pages,1);
    const commandBody={
      request_id:'ordering-route-command-1',expected_version:catholic.body.order_version,
      ordered_membership_ids:catholic.body.items.map((item)=>item.membership_id).reverse(),
      note:'Owner reversed the complete Catholic membership order.'
    };
    const saved=await call(DB,'/api/admin/storefronts/catholic-christian/membership-order-commands',{method:'POST',body:commandBody});
    assert.equal(saved.response.status,201);
    assert.equal(saved.response.headers.get('cache-control'),'private, no-store, no-transform');
    assert.equal(saved.body.order_version,catholic.body.order_version+1);
    const replay=await call(DB,'/api/admin/storefronts/catholic-christian/membership-order-commands',{method:'POST',body:commandBody});
    assert.equal(replay.response.status,200);
    assert.equal(replay.body.idempotent,true);
    assert.equal(sqlite.prepare("SELECT count(*) AS n FROM catalog_storefront_membership_order_events WHERE event_kind='REORDERED'").get().n,1);
  }finally{restore();}
});

test('ordering routes reject alternate authority, near paths, malformed requests, oversized bodies, and non-owner access',async()=>{
  const restore=installAuthStub();
  try{
    const {sqlite,DB}=harness();
    const manifest=await call(DB,'/api/admin/storefronts/catholic-christian/membership-order',{origin:null,contentType:null});
    assert.equal(manifest.response.status,200);
    const valid={request_id:'ordering-route-negative',expected_version:manifest.body.order_version,
      ordered_membership_ids:manifest.body.items.map((item)=>item.membership_id),note:'Owner confirms the complete membership order.'};
    for(const item of [
      ['/api/admin/storefronts/catholic/membership-order',{origin:null,contentType:null}],
      ['/api/admin/storefronts/catholic-christian/membership-order/',{origin:null,contentType:null}],
      ['/api/admin/storefronts/catholic-christian/membership-order?storefront=hebrew-jewish',{origin:null,contentType:null}],
      ['/api/admin/storefronts/catholic-christian/membership-order?page=1&page=2',{origin:null,contentType:null}],
      ['/api/admin/storefronts/catholic-christian/membership-order',{method:'POST',body:valid}],
      ['/api/admin/storefronts/catholic-christian/membership-order-commands?x=1',{method:'POST',body:valid}]
    ]) assert.equal((await call(DB,item[0],item[1])).response.status,404,item[0]);
    assert.equal((await call(DB,'/api/admin/storefronts/catholic-christian/membership-order-commands',{method:'POST',body:{...valid,storefront:'HEBREW_JEWISH'}})).response.status,400);
    assert.equal((await call(DB,'/api/admin/storefronts/catholic-christian/membership-order-commands',{method:'POST',body:valid,contentType:'text/plain'})).response.status,415);
    assert.equal((await call(DB,'/api/admin/storefronts/catholic-christian/membership-order-commands',{method:'POST',body:valid,origin:STORE_ORIGIN})).response.status,403);
    assert.equal((await call(DB,'/api/admin/storefronts/catholic-christian/membership-order-commands',{method:'POST',body:valid,token:tokenFor('authenticated-nonowner-1')})).response.status,401);
    assert.equal((await call(DB,'/api/admin/storefronts/catholic-christian/membership-order-commands',{method:'POST',rawBody:JSON.stringify({...valid,note:'x'.repeat(1024*1024)})})).response.status,413);
    assert.equal(sqlite.prepare("SELECT count(*) AS n FROM catalog_storefront_membership_order_commands WHERE id='ordering-route-negative'").get().n,0);
  }finally{restore();}
});
