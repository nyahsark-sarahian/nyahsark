import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {suggestInitialPrice, suggestMarkdown} from '../src/pricing-assist.js';
import {getListingPriceGuidance} from '../src/pricing-service.js';
import {savePricingPreference} from '../src/listing-governance.js';

const DAY = 86_400;
const NOW = 2_000_000_000;
const migrationNames = [
  '0001_legacy_inventory.sql', '0002_private_image_objects.sql', '0003_revisioned_catalog.sql',
  '0004_settings_commands.sql', '0005_listing_compliance.sql', '0006_ai_governance.sql'
];
const migrations = migrationNames.map((name) =>
  readFileSync(new URL(`../migrations/${name}`, import.meta.url), 'utf8')
);

const sold = (id, price, similarity = 0.8, days = 30) => ({
  id,
  source_type: 'verified_sale',
  currency: 'USD',
  price_cents: price,
  similarity_score: similarity,
  sold_at: NOW - (days * DAY)
});

const markdownInput = (overrides = {}) => ({
  compliance_decision: 'allow',
  original_price_cents: 10_000,
  current_price_cents: 10_000,
  seller_floor_cents: 7_000,
  listing_age_days: 90,
  days_since_price_change: 30,
  qualified_views: 0,
  recent_carts: 0,
  recent_inquiries: 0,
  recent_checkout_starts: 0,
  ...overrides
});

function database() {
  const sqlite = new DatabaseSync(':memory:');
  sqlite.exec('PRAGMA foreign_keys=ON');
  for (const sql of migrations) sqlite.exec(sql);
  let beforeFirst = null;
  let firstCount = 0;
  const wrap = (sql, values = []) => ({
    bind(...next) { return wrap(sql, next); },
    _run() {
      const result = sqlite.prepare(sql).run(...values);
      return {meta: {changes: Number(result.changes)}};
    },
    run() { return this._run(); },
    first() {
      firstCount += 1;
      beforeFirst?.({sql, values, firstCount, sqlite});
      return sqlite.prepare(sql).get(...values) ?? null;
    },
    all() { return {results: sqlite.prepare(sql).all(...values)}; }
  });
  const DB = {
    prepare(sql) { return wrap(sql); },
    async batch(statements) {
      sqlite.exec('BEGIN IMMEDIATE');
      try {
        const results = statements.map((statement) => statement._run());
        sqlite.exec('COMMIT');
        return results;
      } catch (error) {
        sqlite.exec('ROLLBACK');
        throw error;
      }
    }
  };
  return {
    sqlite,
    DB,
    setBeforeFirst(callback) {
      beforeFirst = callback;
      firstCount = 0;
    }
  };
}

function seedArtwork(sqlite, {
  suffix,
  price = 10_000,
  category = 'Devotional art',
  objectKind = 'ordinary_devotional',
  width = 80,
  height = 64,
  published = true,
  offeredForSale = true,
  allowed = true,
  sellerFloor = price == null ? 5_000 : Math.max(1, Math.floor(price * 0.75)),
  createdAt = NOW - (120 * DAY)
}) {
  const artwork = `artwork-${suffix}`;
  const revision = `revision-${suffix}`;
  const snapshot = {
    title: `Artwork ${suffix}`,
    category,
    base_price_cents: price,
    width_eighths: width,
    height_eighths: height,
    offered_for_sale: offeredForSale
  };
  sqlite.prepare('INSERT INTO catalog_artworks(id,stable_id) VALUES(?,?)')
    .run(artwork, `stable-${suffix}`);
  sqlite.prepare(`INSERT INTO catalog_artwork_revisions(
    id,artwork_id,revision_number,title,category,base_price_cents,width_eighths,height_eighths,
    offered_for_sale,snapshot_json,content_hash,actor,created_at
  ) VALUES(?,?,1,?,?,?,?,?,?,?,'1234567890abcdef','test',?)`).run(
    revision, artwork, snapshot.title, category, price, width, height,
    offeredForSale ? 1 : 0, JSON.stringify(snapshot), createdAt
  );
  sqlite.prepare(`INSERT INTO catalog_revision_disclosures(
    revision_id,object_kind,blessed_or_dedicated,purported_relic,contains_human_material,provenance_known,
    ecclesiastical_owner,authenticity_document,spiritual_benefit_priced,seller_attested,actor
  ) VALUES(?,?,'no','no','no','yes','no','no','no',1,'test')`).run(revision, objectKind);
  sqlite.prepare(`INSERT INTO catalog_artwork_heads(
    artwork_id,working_revision_id,published_revision_id,last_published_revision_id,working_version
  ) VALUES(?,?,?,?,1)`).run(
    artwork, revision, published ? revision : null, published ? revision : null
  );
  sqlite.prepare('INSERT INTO catalog_inventory(artwork_id,physical_stock) VALUES(?,1)').run(artwork);
  if (allowed) {
    sqlite.prepare(`INSERT INTO catalog_compliance_assessments(
      id,artwork_id,revision_id,policy_version,decision,source,reason_codes_json,messages_json,citations_json,actor,created_at
    ) VALUES(?,?,?,'canonical-listing-v1','allow','deterministic','[]','[]','[]','test',?)`).run(
      `assessment-${suffix}`, artwork, revision, createdAt
    );
  }
  if (sellerFloor != null) {
    sqlite.prepare(`INSERT INTO catalog_listing_price_floors(
      id,artwork_id,seller_floor_cents,actor,created_at
    ) VALUES(?,?,?,'test',?)`).run(`floor-${suffix}`, artwork, sellerFloor, createdAt);
  }
  return {artwork, revision};
}

function seedQuote(sqlite, {suffix, artwork, revision, createdAt, price}) {
  const quote = `quote-${suffix}`;
  const configuration = `configuration-${suffix}`;
  sqlite.prepare('INSERT OR IGNORE INTO catalog_configurations(id,artwork_id) VALUES(?,?)')
    .run(configuration, artwork);
  sqlite.prepare(`INSERT INTO catalog_quotes(
    id,status,currency,merchandise_cents,shipping_cents,handling_cents,tax_cents,grand_total_cents,
    address_json,catalog_version,settings_version,expires_at,created_at
  ) VALUES(?,'ready','USD',?,0,0,0,?,'{}','version',0,?,?)`).run(
    quote, price, price, createdAt + DAY, createdAt
  );
  sqlite.prepare(`INSERT INTO catalog_quote_lines(
    quote_id,line_number,artwork_id,revision_id,configuration_id,quantity,unit_price_cents,line_total_cents,snapshot_json
  ) VALUES(?,0,?,?,?,?,?,?,?)`).run(
    quote, artwork, revision, configuration, 1, price, price, JSON.stringify({revision_id: revision})
  );
  return {quote, configuration};
}

function seedOrder(sqlite, {
  suffix,
  price,
  paymentStatus = 'paid',
  createdAt = NOW - (100 * DAY),
  category = 'Devotional art',
  objectKind = 'ordinary_devotional',
  width = 80,
  height = 64
}) {
  const comparable = seedArtwork(sqlite, {
    suffix: `comparable-${suffix}`,
    price,
    category,
    objectKind,
    width,
    height,
    published: true,
    allowed: true,
    createdAt
  });
  const {quote, configuration} = seedQuote(sqlite, {
    suffix: `sale-${suffix}`,
    artwork: comparable.artwork,
    revision: comparable.revision,
    createdAt,
    price
  });
  sqlite.prepare(`INSERT INTO catalog_orders(
    id,order_number,quote_id,idempotency_key,payment_status,fulfillment_status,currency,merchandise_cents,
    shipping_cents,handling_cents,tax_cents,grand_total_cents,delivery_json,created_at,updated_at
  ) VALUES(?,?,?,?,?,'unfulfilled','USD',?,0,0,0,?,'{}',?,?)`).run(
    `order-${suffix}`, `NYA-${suffix}`, quote, `checkout-${suffix}`, paymentStatus,
    price, price, createdAt, createdAt
  );
  sqlite.prepare(`INSERT INTO catalog_order_lines(
    order_id,line_number,artwork_id,configuration_id,quantity,unit_price_cents,line_total_cents,snapshot_json
  ) VALUES(?,0,?,?,?,?,?,?)`).run(
    `order-${suffix}`, comparable.artwork, configuration, 1, price, price,
    JSON.stringify({revision_id: comparable.revision, base_price_cents: price, price_add_on_cents: 0})
  );
  return comparable;
}

async function serviceRange({suffix, floor, current = 13_000, prices = [8_000, 10_000, 12_000]}) {
  const {sqlite, DB} = database();
  const target = seedArtwork(sqlite, {
    suffix,
    price: current,
    sellerFloor: floor,
    published: false
  });
  prices.forEach((price, index) => seedOrder(sqlite, {suffix: `${suffix}-${index}`, price}));
  return getListingPriceGuidance(DB, {
    artwork_id: target.artwork,
    revision_id: target.revision,
    now_seconds: NOW
  });
}

test('[P01] 0, 1, or 2 valid unique paid comparables remain insufficient evidence', () => {
  for (const count of [0, 1, 2]) {
    const result = suggestInitialPrice({comparables: Array.from({length: count}, (_, index) =>
      sold(`sale-${index}`, 8_000 + (index * 2_000))
    )}, {nowSeconds: NOW});
    assert.equal(result.status, 'insufficient_evidence');
    assert.equal(result.comparable_count, count);
    assert.equal('low_cents' in result, false);
    assert.equal('midpoint_cents' in result, false);
    assert.equal('high_cents' in result, false);
  }
});

test('[P02] three valid comparables produce the exact low-confidence advisory range', () => {
  const result = suggestInitialPrice({comparables: [
    sold('sale-80', 8_000), sold('sale-100', 10_000), sold('sale-120', 12_000)
  ]}, {nowSeconds: NOW});
  assert.equal(result.status, 'suggested');
  assert.deepEqual([result.low_cents, result.midpoint_cents, result.high_cents], [8_000, 10_000, 12_000]);
  assert.equal(result.confidence, 'low');
  assert.equal(result.seller_confirmation_required, true);
  assert.equal(result.automatic_price_change, false);
});

test('[P03] seller floor clips low and midpoint while preserving the comparable market range', async () => {
  const result = await serviceRange({suffix: 'p03-floor-clips', floor: 10_500});
  assert.equal(result.initial.status, 'suggested');
  assert.deepEqual(
    [result.initial.low_cents, result.initial.midpoint_cents, result.initial.high_cents],
    [10_500, 10_500, 12_000]
  );
  assert.deepEqual(result.initial.market_range, {
    low_cents: 8_000,
    midpoint_cents: 10_000,
    high_cents: 12_000
  });
  assert.equal(result.initial.floor_applied, true);
  assert.equal(result.initial.automatic_price_change, false);
});

test('[P04] a seller floor above the credible upper range yields no recommendation', async () => {
  const result = await serviceRange({suffix: 'p04-floor-conflict', floor: 12_500});
  assert.equal(result.initial.status, 'no_recommendation');
  assert.match(result.initial.reason, /below the saved seller floor/i);
  assert.deepEqual(result.initial.market_range, {
    low_cents: 8_000,
    midpoint_cents: 10_000,
    high_cents: 12_000
  });
  assert.equal(result.initial.automatic_price_change, false);
});

test('[P05] duplicate, asking, unpaid, non-USD, future, stale, and dissimilar comparables are rejected', async () => {
  const result = suggestInitialPrice({comparables: [
    sold('valid-one', 8_000),
    sold('valid-two', 10_000),
    sold('valid-one', 90_000),
    {...sold('asking-price', 11_000), source_type: 'asking_price'},
    {...sold('unpaid-form', 11_000), source_type: 'unverified_sale'},
    {...sold('foreign', 11_000), currency: 'EUR'},
    {...sold('future-sale', 11_000), sold_at: NOW + 1},
    sold('too-old', 11_000, 0.8, 1_096),
    sold('too-dissimilar', 11_000, 0.49)
  ]}, {nowSeconds: NOW});
  assert.equal(result.status, 'insufficient_evidence');
  assert.equal(result.comparable_count, 2);

  // The service must independently prove that its actual source is paid USD
  // orders, with the time and similarity filters applied before recommendation.
  const {sqlite, DB} = database();
  const target = seedArtwork(sqlite, {suffix: 'p05-paid-source', published: false});
  seedOrder(sqlite, {suffix: 'p05-valid-1', price: 8_000});
  seedOrder(sqlite, {suffix: 'p05-valid-2', price: 10_000});
  seedOrder(sqlite, {suffix: 'p05-pending', price: 90_000, paymentStatus: 'pending'});
  seedOrder(sqlite, {suffix: 'p05-future', price: 91_000, createdAt: NOW + 1});
  seedOrder(sqlite, {suffix: 'p05-old', price: 92_000, createdAt: NOW - (1_096 * DAY)});
  seedOrder(sqlite, {
    suffix: 'p05-dissimilar',
    price: 93_000,
    category: 'Furniture',
    objectKind: 'other',
    width: 800,
    height: 640
  });
  const service = await getListingPriceGuidance(DB, {
    artwork_id: target.artwork,
    revision_id: target.revision,
    now_seconds: NOW
  });
  assert.equal(service.initial.status, 'insufficient_evidence');
  assert.equal(service.initial.comparable_count, 2);
  assert.equal(service.evidence.comparable_candidates, 2);
  assert.equal(service.evidence.comparable_source, 'verified_paid_nyahs_ark_orders');
});

test('[P06] missing, zero, and above-current seller floors are rejected by the service boundary', async () => {
  const missing = database();
  const target = seedArtwork(missing.sqlite, {suffix: 'p06-missing', sellerFloor: null});
  await assert.rejects(
    () => getListingPriceGuidance(missing.DB, {
      artwork_id: target.artwork,
      revision_id: target.revision,
      now_seconds: NOW
    }),
    (error) => error.status === 409 && error.details?.code === 'PRICE_FLOOR_REQUIRED'
  );
  await assert.rejects(
    () => savePricingPreference(missing.DB, {
      artwork_id: target.artwork,
      seller_floor_cents: 0
    }, 'admin:calibration'),
    /positive amount/i
  );
  await assert.rejects(
    () => savePricingPreference(missing.DB, {
      artwork_id: target.artwork,
      seller_floor_cents: 10_001
    }, 'admin:calibration'),
    /cannot exceed/i
  );
});

test('[P07] age 44 does not qualify for a markdown', () => {
  const result = suggestMarkdown(markdownInput({listing_age_days: 44}));
  assert.equal(result.status, 'no_recommendation');
  assert.equal(result.automatic_price_change, false);
});

test('[P08] ages 45 and 89 both produce a 5% target of $95', () => {
  for (const age of [45, 89]) {
    const result = suggestMarkdown(markdownInput({listing_age_days: age}));
    assert.equal(result.status, 'suggested');
    assert.equal(result.target_markdown_percent, 5);
    assert.equal(result.proposed_price_cents, 9_500);
  }
});

test('[P09] ages 90 and 134 use 10% of the original price without compounding', () => {
  for (const age of [90, 134]) {
    const result = suggestMarkdown(markdownInput({listing_age_days: age, current_price_cents: 9_500}));
    assert.equal(result.status, 'suggested');
    assert.equal(result.target_markdown_percent, 10);
    assert.equal(result.proposed_price_cents, 9_000);
    assert.notEqual(result.proposed_price_cents, 8_550);
  }
});

test('[P10] ages 135 and 200 use 15% of the original price without compounding', () => {
  for (const age of [135, 200]) {
    const result = suggestMarkdown(markdownInput({listing_age_days: age, current_price_cents: 9_000}));
    assert.equal(result.status, 'suggested');
    assert.equal(result.target_markdown_percent, 15);
    assert.equal(result.proposed_price_cents, 8_500);
  }
});

test('[P11] the price-change cooldown rejects day 29 and allows day 30', () => {
  const day29 = suggestMarkdown(markdownInput({current_price_cents: 9_500, days_since_price_change: 29}));
  const day30 = suggestMarkdown(markdownInput({current_price_cents: 9_500, days_since_price_change: 30}));
  assert.equal(day29.status, 'no_recommendation');
  assert.equal(day30.status, 'suggested');
  assert.equal(day30.proposed_price_cents, 9_000);
});

test('[P12] a $92 floor limits the 15% schedule to an 8% markdown', () => {
  const result = suggestMarkdown(markdownInput({listing_age_days: 135, seller_floor_cents: 9_200}));
  assert.equal(result.status, 'suggested');
  assert.equal(result.target_markdown_percent, 15);
  assert.equal(result.suggested_markdown_percent, 8);
  assert.equal(result.proposed_price_cents, 9_200);
});

test('[P13] a $99.50 floor that leaves no whole percentage yields no recommendation', () => {
  const result = suggestMarkdown(markdownInput({listing_age_days: 135, seller_floor_cents: 9_950}));
  assert.equal(result.status, 'no_recommendation');
  assert.match(result.reason, /whole-percent markdown/i);
});

test('[P14] a current price already below the scheduled target is never increased', () => {
  const result = suggestMarkdown(markdownInput({current_price_cents: 8_900}));
  assert.equal(result.status, 'no_recommendation');
  assert.match(result.reason, /already at or below/i);
  assert.equal(result.automatic_price_change, false);
});

test('[P15] recent checkout activity suppresses markdown advice regardless of age', () => {
  const result = suggestMarkdown(markdownInput({listing_age_days: 135, recent_checkout_starts: 1}));
  assert.equal(result.status, 'no_recommendation');
  assert.match(result.reason, /recent checkout activity/i);
});

test('[P16] held decisions suppress pure guidance and the service rejects stale assessment or revision state without mutation', async () => {
  for (const decision of ['pending', 'review', 'block', 'error', 'human_blocked', 'request_information']) {
    const result = suggestMarkdown(markdownInput({compliance_decision: decision}));
    assert.equal(result.status, 'no_recommendation', decision);
    assert.equal(result.automatic_price_change, false, decision);
  }

  const changed = database();
  const target = seedArtwork(changed.sqlite, {suffix: 'p16-assessment-race'});
  let assessmentReads = 0;
  changed.setBeforeFirst(({sql, sqlite}) => {
    if (!sql.includes('FROM catalog_compliance_effective')) return;
    assessmentReads += 1;
    if (assessmentReads !== 2) return;
    sqlite.prepare(`INSERT INTO catalog_compliance_assessments(
      id,artwork_id,revision_id,policy_version,decision,source,reason_codes_json,messages_json,citations_json,actor,created_at
    ) VALUES('assessment-p16-new',?,?,'canonical-listing-v1','block','deterministic','[]','[]','[]','test',?)`)
      .run(target.artwork, target.revision, NOW + 1);
  });
  const priceBefore = changed.sqlite.prepare('SELECT base_price_cents FROM catalog_artwork_revisions WHERE id=?')
    .get(target.revision).base_price_cents;
  await assert.rejects(
    () => getListingPriceGuidance(changed.DB, {
      artwork_id: target.artwork,
      revision_id: target.revision,
      now_seconds: NOW
    }),
    (error) => error.status === 409 && error.details?.code === 'COMPLIANCE_CHANGED'
  );
  assert.equal(
    changed.sqlite.prepare('SELECT base_price_cents FROM catalog_artwork_revisions WHERE id=?').get(target.revision).base_price_cents,
    priceBefore
  );
  assert.equal(changed.sqlite.prepare('SELECT count(*) AS n FROM catalog_audit_events').get().n, 0);

  const stale = database();
  const old = seedArtwork(stale.sqlite, {suffix: 'p16-stale-revision'});
  stale.sqlite.prepare(`INSERT INTO catalog_artwork_revisions(
    id,artwork_id,revision_number,parent_revision_id,title,description,base_price_cents,offered_for_sale,
    snapshot_json,content_hash,actor
  ) VALUES('revision-p16-newer',?,2,?,'Newer revision','Changed',10000,1,'{}','fedcba0987654321','test')`)
    .run(old.artwork, old.revision);
  stale.sqlite.prepare("UPDATE catalog_artwork_heads SET working_revision_id='revision-p16-newer',working_version=2 WHERE artwork_id=?")
    .run(old.artwork);
  await assert.rejects(
    () => getListingPriceGuidance(stale.DB, {
      artwork_id: old.artwork,
      revision_id: old.revision,
      now_seconds: NOW
    }),
    (error) => error.status === 409 && error.details?.code === 'REVISION_CHANGED'
  );
});

test('[P17] display-only guidance is rejected and an unpublished sale revision gets no markdown', async () => {
  const display = database();
  const displayTarget = seedArtwork(display.sqlite, {
    suffix: 'p17-display',
    offeredForSale: false,
    published: false
  });
  await assert.rejects(
    () => getListingPriceGuidance(display.DB, {
      artwork_id: displayTarget.artwork,
      revision_id: displayTarget.revision,
      now_seconds: NOW
    }),
    (error) => error.status === 409 && error.details?.code === 'SALE_LISTING_REQUIRED'
  );

  const unpublished = database();
  const saleTarget = seedArtwork(unpublished.sqlite, {suffix: 'p17-unpublished', published: false});
  const result = await getListingPriceGuidance(unpublished.DB, {
    artwork_id: saleTarget.artwork,
    revision_id: saleTarget.revision,
    now_seconds: NOW
  });
  assert.equal(result.markdown.status, 'no_recommendation');
  assert.match(result.markdown.reason, /publish this exact revision/i);
  assert.equal(result.markdown.automatic_price_change, false);
});

test('[P18] skipped or manually overridden prior markdowns retain the same original-price target', () => {
  const skipped = suggestMarkdown(markdownInput({current_price_cents: 10_000}));
  const manualOverride = suggestMarkdown(markdownInput({current_price_cents: 9_600}));
  for (const result of [skipped, manualOverride]) {
    assert.equal(result.status, 'suggested');
    assert.equal(result.proposed_price_cents, 9_000);
    assert.equal(result.seller_confirmation_required, true);
    assert.equal(result.automatic_price_change, false);
  }
});

test('[P19] a documented fee-model floor is positive, audited, and never mutates the saved price', async () => {
  // The application deliberately accepts only the seller's final floor and does
  // not invent fee terms. This synthetic workflow supplies its fee terms, checks
  // the math independently, then verifies the resulting preference and audit.
  const itemCost = 4_000;
  const packingCost = 1_000;
  const fixedFees = 100;
  const desiredProfit = 2_000;
  const variableFeeRate = 0.10;
  const expectedFloor = Math.ceil(
    (itemCost + packingCost + fixedFees + desiredProfit) / (1 - variableFeeRate)
  );
  assert.equal(expectedFloor, 7_889);

  const {sqlite, DB} = database();
  const target = seedArtwork(sqlite, {suffix: 'p19-provenance', sellerFloor: null});
  const before = sqlite.prepare('SELECT base_price_cents FROM catalog_artwork_revisions WHERE id=?')
    .get(target.revision).base_price_cents;
  const saved = await savePricingPreference(DB, {
    artwork_id: target.artwork,
    seller_floor_cents: expectedFloor
  }, 'admin:calibration');
  assert.equal(saved.seller_floor_cents, expectedFloor);
  assert(expectedFloor > 0 && expectedFloor <= before);
  const audit = sqlite.prepare("SELECT details_json FROM catalog_audit_events WHERE action='seller_price_floor_saved'").get();
  assert.equal(JSON.parse(audit.details_json).seller_floor_cents, expectedFloor);
  assert.equal(
    sqlite.prepare('SELECT base_price_cents FROM catalog_artwork_revisions WHERE id=?').get(target.revision).base_price_cents,
    before
  );
  const ui = readFileSync(new URL('../ui/admin.js', import.meta.url), 'utf8');
  assert.match(ui, /item costs, packing, seller-paid fees, and desired profit/i);
});

test('[P20] rounding produces 8,499 cents, remains capped at 15%, and never crosses the floor', () => {
  const result = suggestMarkdown(markdownInput({
    original_price_cents: 9_999,
    current_price_cents: 9_999,
    seller_floor_cents: 7_000,
    listing_age_days: 135
  }));
  assert.equal(result.status, 'suggested');
  assert.equal(result.target_markdown_percent, 15);
  assert.equal(result.suggested_markdown_percent, 15);
  assert.equal(result.proposed_price_cents, 8_499);
  assert(result.proposed_price_cents >= result.seller_floor_cents);
  assert.equal(result.automatic_price_change, false);
});
