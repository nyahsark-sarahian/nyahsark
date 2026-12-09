import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {DatabaseSync} from 'node:sqlite';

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

function seedCatalog(sqlite, suffix) {
  const artwork = `quote-artwork-${suffix}`;
  const revision = `quote-revision-${suffix}`;
  const configuration = `quote-config-${suffix}`;
  sqlite.prepare('INSERT INTO catalog_artworks(id,stable_id) VALUES(?,?)').run(artwork, `quote-stable-${suffix}`);
  sqlite.prepare(`INSERT INTO catalog_artwork_revisions(
    id,artwork_id,revision_number,title,snapshot_json,content_hash,actor
  ) VALUES(?,?,1,?,'{}',?,?)`).run(
    revision, artwork, `Quote artwork ${suffix}`, suffix[0].repeat(64), 'quote-integrity-test'
  );
  sqlite.prepare(`INSERT INTO catalog_compliance_assessments(
    id,artwork_id,revision_id,policy_version,decision,source,
    reason_codes_json,messages_json,citations_json,actor
  ) VALUES(?,?,?,'canonical-listing-v1','allow','manual','[]','[]','[]','quote-integrity-test')`).run(
    `quote-assessment-${suffix}`, artwork, revision
  );
  sqlite.prepare('INSERT INTO catalog_configurations(id,artwork_id) VALUES(?,?)').run(configuration, artwork);
  return {artwork, revision, configuration};
}

function insertQuote(sqlite, suffix, catalog) {
  const quote = `quote-integrity-${suffix}`;
  const idempotency = `quote-request-${suffix}`;
  const address = JSON.stringify({country:'US',postal_code:'10001'});
  const taxes = JSON.stringify({provider:'sandbox',total_cents:88});
  sqlite.prepare(`INSERT INTO catalog_quotes(
    id,idempotency_key,status,currency,merchandise_cents,shipping_cents,handling_cents,tax_cents,
    grand_total_cents,address_json,service_reference,tax_breakdown_json,catalog_version,
    settings_version,expires_at,created_at
  ) VALUES(?,?,'ready','USD',1000,100,0,88,1188,?,?,?,'catalog-v1',3,4102444800,1700000000)`).run(
    quote, idempotency, address, 'shipping-rate-1', taxes
  );
  sqlite.prepare(`INSERT INTO catalog_quote_lines(
    quote_id,line_number,artwork_id,revision_id,configuration_id,quantity,
    unit_price_cents,line_total_cents,snapshot_json
  ) VALUES(?,0,?,?,?,1,1000,1000,?)`).run(
    quote, catalog.artwork, catalog.revision, catalog.configuration,
    JSON.stringify({revision_id:catalog.revision,configuration_id:catalog.configuration})
  );
  return {quote,idempotency,address,taxes};
}

function quoteInsertSql(mode = 'INSERT') {
  return `${mode} INTO catalog_quotes(
    id,idempotency_key,status,currency,merchandise_cents,shipping_cents,handling_cents,tax_cents,
    grand_total_cents,address_json,service_reference,tax_breakdown_json,catalog_version,
    settings_version,expires_at,created_at
  ) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`;
}

test('persisted quote headers allow only an exact no-op or ready-to-consumed', () => {
  const sqlite = database();
  assert.equal(sqlite.prepare('PRAGMA recursive_triggers').get().recursive_triggers, 0);
  const catalog = seedCatalog(sqlite, 'header');
  const fixture = insertQuote(sqlite, 'header', catalog);
  const before = {...sqlite.prepare('SELECT * FROM catalog_quotes WHERE id=?').get(fixture.quote)};

  assert.doesNotThrow(() => sqlite.prepare('UPDATE catalog_quotes SET grand_total_cents=grand_total_cents WHERE id=?').run(fixture.quote));
  const changedUpdates = [
    ['id', "UPDATE catalog_quotes SET id='quote-integrity-renamed' WHERE id=?"],
    ['idempotency', "UPDATE catalog_quotes SET idempotency_key='quote-request-renamed' WHERE id=?"],
    ['money', 'UPDATE catalog_quotes SET grand_total_cents=1 WHERE id=?'],
    ['address', "UPDATE catalog_quotes SET address_json='{}' WHERE id=?"],
    ['catalog version', "UPDATE catalog_quotes SET catalog_version='catalog-v2' WHERE id=?"],
    ['expiry', 'UPDATE catalog_quotes SET expires_at=expires_at+1 WHERE id=?'],
    ['invalid status', "UPDATE catalog_quotes SET status='expired' WHERE id=?"]
  ];
  for (const [name, sql] of changedUpdates) {
    assert.throws(() => sqlite.prepare(sql).run(fixture.quote), /QUOTE_IMMUTABLE/, name);
  }
  assert.deepEqual({...sqlite.prepare('SELECT * FROM catalog_quotes WHERE id=?').get(fixture.quote)}, before);

  assert.throws(() => sqlite.prepare("UPDATE catalog_quotes SET status='consumed',grand_total_cents=1 WHERE id=?").run(fixture.quote), /QUOTE_IMMUTABLE/);
  assert.equal(sqlite.prepare('SELECT status FROM catalog_quotes WHERE id=?').get(fixture.quote).status, 'ready');
  assert.doesNotThrow(() => sqlite.prepare("UPDATE catalog_quotes SET status='consumed' WHERE id=? AND status='ready'").run(fixture.quote));
  assert.equal(sqlite.prepare('SELECT status FROM catalog_quotes WHERE id=?').get(fixture.quote).status, 'consumed');
  assert.throws(() => sqlite.prepare("UPDATE catalog_quotes SET status='ready' WHERE id=?").run(fixture.quote), /QUOTE_IMMUTABLE/);
  assert.throws(() => sqlite.prepare('DELETE FROM catalog_quotes WHERE id=?').run(fixture.quote), /QUOTE_IMMUTABLE/);
});

test('quote header identity conflicts cannot replace a persisted record', () => {
  const sqlite = database();
  const catalog = seedCatalog(sqlite, 'replace');
  const fixture = insertQuote(sqlite, 'replace', catalog);
  const before = {...sqlite.prepare('SELECT * FROM catalog_quotes WHERE id=?').get(fixture.quote)};
  const values = [
    fixture.quote,fixture.idempotency,'ready','USD',1000,100,0,88,999,
    fixture.address,'shipping-rate-1',fixture.taxes,'catalog-v1',3,4102444800,1700000000
  ];
  assert.throws(() => sqlite.prepare(quoteInsertSql('INSERT OR REPLACE')).run(...values), /QUOTE_IMMUTABLE/);

  const collision = [...values];
  collision[0] = 'quote-integrity-collision';
  collision[8] = 1188;
  assert.throws(() => sqlite.prepare(quoteInsertSql('INSERT OR REPLACE')).run(...collision), /QUOTE_IMMUTABLE/);
  assert.deepEqual({...sqlite.prepare('SELECT * FROM catalog_quotes WHERE id=?').get(fixture.quote)}, before);
  assert.equal(sqlite.prepare('SELECT count(*) AS n FROM catalog_quotes').get().n, 1);

  const exact = [...values];
  exact[8] = 1188;
  assert.doesNotThrow(() => sqlite.prepare(quoteInsertSql('INSERT OR IGNORE')).run(...exact));
  assert.deepEqual({...sqlite.prepare('SELECT * FROM catalog_quotes WHERE id=?').get(fixture.quote)}, before);
});

test('quote lines are immutable and their set closes when checkout starts', () => {
  const sqlite = database();
  const catalog = seedCatalog(sqlite, 'lines');
  const extra = seedCatalog(sqlite, 'extra');
  const fixture = insertQuote(sqlite, 'lines', catalog);
  const before = {...sqlite.prepare('SELECT * FROM catalog_quote_lines WHERE quote_id=? AND line_number=0').get(fixture.quote)};

  assert.doesNotThrow(() => sqlite.prepare('UPDATE catalog_quote_lines SET quantity=quantity WHERE quote_id=?').run(fixture.quote));
  assert.throws(() => sqlite.prepare('UPDATE catalog_quote_lines SET quantity=2,line_total_cents=2000 WHERE quote_id=?').run(fixture.quote), /QUOTE_LINE_IMMUTABLE/);
  assert.throws(() => sqlite.prepare(`INSERT OR REPLACE INTO catalog_quote_lines(
    quote_id,line_number,artwork_id,revision_id,configuration_id,quantity,
    unit_price_cents,line_total_cents,snapshot_json
  ) VALUES(?,0,?,?,?,2,1000,2000,?)`).run(
    fixture.quote,catalog.artwork,catalog.revision,catalog.configuration,before.snapshot_json
  ), /QUOTE_LINE_IMMUTABLE/);
  assert.throws(() => sqlite.prepare('DELETE FROM catalog_quote_lines WHERE quote_id=? AND line_number=0').run(fixture.quote), /QUOTE_LINE_IMMUTABLE/);
  assert.deepEqual({...sqlite.prepare('SELECT * FROM catalog_quote_lines WHERE quote_id=? AND line_number=0').get(fixture.quote)}, before);

  sqlite.prepare(`INSERT INTO catalog_orders(
    id,order_number,quote_id,idempotency_key,payment_status,fulfillment_status,currency,
    merchandise_cents,shipping_cents,handling_cents,tax_cents,grand_total_cents,delivery_json
  ) VALUES('quote-order-lines','NYA-QLINES',?,?,'pending','unfulfilled','USD',1000,100,0,88,1188,'{}')`).run(
    fixture.quote,'checkout-quote-lines'
  );
  assert.throws(() => sqlite.prepare(`INSERT INTO catalog_quote_lines(
    quote_id,line_number,artwork_id,revision_id,configuration_id,quantity,
    unit_price_cents,line_total_cents,snapshot_json
  ) VALUES(?,1,?,?,?,1,1000,1000,'{}')`).run(
    fixture.quote,extra.artwork,extra.revision,extra.configuration
  ), /QUOTE_LINES_CLOSED/);
  assert.equal(sqlite.prepare('SELECT count(*) AS n FROM catalog_quote_lines WHERE quote_id=?').get(fixture.quote).n, 1);

  assert.doesNotThrow(() => sqlite.prepare("UPDATE catalog_quotes SET status='consumed' WHERE id=? AND status='ready'").run(fixture.quote));
  assert.throws(() => sqlite.prepare(`INSERT INTO catalog_quote_lines(
    quote_id,line_number,artwork_id,revision_id,configuration_id,quantity,
    unit_price_cents,line_total_cents,snapshot_json
  ) VALUES(?,1,?,?,?,1,1000,1000,'{}')`).run(
    fixture.quote,extra.artwork,extra.revision,extra.configuration
  ), /QUOTE_LINES_CLOSED/);
});
