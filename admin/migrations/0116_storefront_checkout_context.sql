CREATE TABLE IF NOT EXISTS commerce_checkout_shipping_options(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 storefront_id TEXT NOT NULL REFERENCES commerce_storefronts(id) ON DELETE RESTRICT,
 option_code TEXT NOT NULL CHECK(length(option_code) BETWEEN 2 AND 40),
 label TEXT NOT NULL CHECK(length(label) BETWEEN 1 AND 120),
 amount_cents INTEGER NOT NULL CHECK(typeof(amount_cents)='integer' AND amount_cents BETWEEN 0 AND 100000000),
 enabled INTEGER NOT NULL DEFAULT 1 CHECK(enabled IN (0,1)),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(storefront_id,option_code)
);

CREATE TABLE IF NOT EXISTS commerce_checkout_tax_profiles(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 storefront_id TEXT NOT NULL REFERENCES commerce_storefronts(id) ON DELETE RESTRICT,
 region_code TEXT NOT NULL CHECK(length(region_code) BETWEEN 2 AND 16),
 rate_bps INTEGER NOT NULL CHECK(typeof(rate_bps)='integer' AND rate_bps BETWEEN 0 AND 100000),
 enabled INTEGER NOT NULL DEFAULT 1 CHECK(enabled IN (0,1)),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(storefront_id,region_code)
);

CREATE TABLE IF NOT EXISTS commerce_checkout_contexts(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 storefront_id TEXT NOT NULL REFERENCES commerce_storefronts(id) ON DELETE RESTRICT,
 cart_capability_digest TEXT NOT NULL CHECK(length(cart_capability_digest)=64 AND cart_capability_digest NOT GLOB '*[^0-9a-f]*'),
 shipping_option_id TEXT NOT NULL REFERENCES commerce_checkout_shipping_options(id) ON DELETE RESTRICT,
 tax_profile_id TEXT NOT NULL REFERENCES commerce_checkout_tax_profiles(id) ON DELETE RESTRICT,
 merchandise_cents INTEGER NOT NULL CHECK(typeof(merchandise_cents)='integer' AND merchandise_cents BETWEEN 0 AND 100000000),
 shipping_cents INTEGER NOT NULL CHECK(typeof(shipping_cents)='integer' AND shipping_cents BETWEEN 0 AND 100000000),
 tax_cents INTEGER NOT NULL CHECK(typeof(tax_cents)='integer' AND tax_cents BETWEEN 0 AND 100000000),
 grand_total_cents INTEGER NOT NULL CHECK(typeof(grand_total_cents)='integer' AND grand_total_cents BETWEEN 0 AND 100000000),
 status TEXT NOT NULL CHECK(status IN ('OPEN','EXPIRED','CONSUMED')),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 CHECK(storefront_id='00000000-0000-5100-8000-000000000001'),
 CHECK(grand_total_cents=merchandise_cents+shipping_cents+tax_cents)
);

CREATE TABLE IF NOT EXISTS commerce_checkout_context_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN (
  'UPSERT_SHIPPING_OPTION','UPSERT_TAX_PROFILE','BUILD_CHECKOUT_CONTEXT','ASSERT_CART_SWITCH'
 )),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=8000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id)
);

CREATE TRIGGER IF NOT EXISTS commerce_checkout_context_command_immutable_update
BEFORE UPDATE ON commerce_checkout_context_commands
BEGIN
  SELECT RAISE(ABORT,'CHECKOUT_CONTEXT_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS commerce_checkout_context_command_immutable_delete
BEFORE DELETE ON commerce_checkout_context_commands
BEGIN
  SELECT RAISE(ABORT,'CHECKOUT_CONTEXT_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS commerce_checkout_context_catholic_only
BEFORE INSERT ON commerce_checkout_contexts
BEGIN
  SELECT CASE
    WHEN NEW.storefront_id <> '00000000-0000-5100-8000-000000000001'
      THEN RAISE(ABORT,'CHECKOUT_CONTEXT_CATHOLIC_ONLY')
  END;
END;

CREATE INDEX IF NOT EXISTS commerce_checkout_context_cart
ON commerce_checkout_contexts(cart_capability_digest,status);

CREATE INDEX IF NOT EXISTS commerce_checkout_context_schema_v1
ON commerce_checkout_shipping_options(storefront_id,option_code);
