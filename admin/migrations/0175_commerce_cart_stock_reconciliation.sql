-- COM-30 / COM-T30: Catholic storefront-scoped cart pricing, shared stock,
-- sandbox tax/shipping, provider recovery, and per-store reconciliation.
-- Live payment, refund, email, and carrier tracking stay off.
-- Hebrew/Jewish goods are not invented. Carts never merge across storefronts.

CREATE TABLE IF NOT EXISTS commerce_shared_stock_skus(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 sku_code TEXT NOT NULL CHECK(length(sku_code) BETWEEN 2 AND 40),
 on_hand_units INTEGER NOT NULL CHECK(on_hand_units>=0 AND on_hand_units<=1000000),
 reserved_units INTEGER NOT NULL CHECK(reserved_units>=0 AND reserved_units<=on_hand_units),
 storefront_key TEXT NOT NULL CHECK(storefront_key='CATHOLIC_CHRISTIAN'),
 hebrew_goods_invented INTEGER NOT NULL CHECK(hebrew_goods_invented=0),
 live_payment_executed INTEGER NOT NULL CHECK(live_payment_executed=0),
 created_by_subject TEXT NOT NULL CHECK(length(created_by_subject) BETWEEN 8 AND 120),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(sku_code)
);

CREATE TABLE IF NOT EXISTS commerce_storefront_cart_contexts(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 account_subject TEXT NOT NULL CHECK(length(account_subject) BETWEEN 8 AND 120),
 storefront_key TEXT NOT NULL CHECK(storefront_key IN ('CATHOLIC_CHRISTIAN','HEBREW_JEWISH')),
 has_lines INTEGER NOT NULL CHECK(has_lines IN (0,1)),
 merge_performed INTEGER NOT NULL CHECK(merge_performed=0),
 hebrew_goods_invented INTEGER NOT NULL CHECK(hebrew_goods_invented=0),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(account_subject,storefront_key),
 CHECK(
   (storefront_key='CATHOLIC_CHRISTIAN')
   OR (storefront_key='HEBREW_JEWISH' AND has_lines=0 AND hebrew_goods_invented=0)
 )
);

CREATE TABLE IF NOT EXISTS commerce_cart_reservations(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 sku_id TEXT NOT NULL REFERENCES commerce_shared_stock_skus(id) ON DELETE RESTRICT,
 account_subject TEXT NOT NULL CHECK(length(account_subject) BETWEEN 8 AND 120),
 storefront_key TEXT NOT NULL CHECK(storefront_key='CATHOLIC_CHRISTIAN'),
 quantity INTEGER NOT NULL CHECK(quantity>=1 AND quantity<=1000000),
 status TEXT NOT NULL CHECK(status IN ('ACTIVE','RELEASED')),
 live_payment_executed INTEGER NOT NULL CHECK(live_payment_executed=0),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS commerce_configuration_quotes(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 sku_id TEXT NOT NULL REFERENCES commerce_shared_stock_skus(id) ON DELETE RESTRICT,
 account_subject TEXT NOT NULL CHECK(length(account_subject) BETWEEN 8 AND 120),
 storefront_key TEXT NOT NULL CHECK(storefront_key='CATHOLIC_CHRISTIAN'),
 configuration_label TEXT NOT NULL CHECK(length(configuration_label) BETWEEN 1 AND 120),
 merchandise_cents INTEGER NOT NULL CHECK(merchandise_cents>=0 AND merchandise_cents<=100000000),
 tax_cents INTEGER NOT NULL CHECK(tax_cents>=0 AND tax_cents<=100000000),
 shipping_cents INTEGER NOT NULL CHECK(shipping_cents>=0 AND shipping_cents<=100000000),
 total_cents INTEGER NOT NULL CHECK(total_cents>=0 AND total_cents<=300000000),
 live_payment_executed INTEGER NOT NULL CHECK(live_payment_executed=0),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 CHECK(total_cents=merchandise_cents+tax_cents+shipping_cents)
);

CREATE TABLE IF NOT EXISTS commerce_cart_control_events(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 reservation_id TEXT REFERENCES commerce_cart_reservations(id) ON DELETE RESTRICT,
 account_subject TEXT NOT NULL CHECK(length(account_subject) BETWEEN 8 AND 120),
 storefront_key TEXT NOT NULL CHECK(storefront_key='CATHOLIC_CHRISTIAN'),
 kind TEXT NOT NULL CHECK(kind IN (
   'TIMEOUT','DUPLICATE','OUT_OF_ORDER','FAILED_SHIPMENT','CANCELLATION','COMMIT'
 )),
 provider_event_key TEXT NOT NULL CHECK(length(provider_event_key) BETWEEN 8 AND 80),
 live_payment_executed INTEGER NOT NULL CHECK(live_payment_executed=0),
 live_carrier_tracking INTEGER NOT NULL CHECK(live_carrier_tracking=0),
 tracking_invented INTEGER NOT NULL CHECK(tracking_invented=0),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(provider_event_key)
);

CREATE TABLE IF NOT EXISTS commerce_storefront_reconciliation_runs(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 account_subject TEXT NOT NULL CHECK(length(account_subject) BETWEEN 8 AND 120),
 storefront_key TEXT NOT NULL CHECK(storefront_key IN ('CATHOLIC_CHRISTIAN','HEBREW_JEWISH')),
 reserved_units INTEGER NOT NULL CHECK(reserved_units>=0),
 sku_count INTEGER NOT NULL CHECK(sku_count>=0),
 status TEXT NOT NULL CHECK(status IN ('BALANCED','EXCEPTION')),
 hebrew_goods_invented INTEGER NOT NULL CHECK(hebrew_goods_invented=0),
 live_payment_executed INTEGER NOT NULL CHECK(live_payment_executed=0),
 live_refund_executed INTEGER NOT NULL CHECK(live_refund_executed=0),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 CHECK(
   (storefront_key='CATHOLIC_CHRISTIAN')
   OR (storefront_key='HEBREW_JEWISH' AND sku_count=0 AND reserved_units=0 AND hebrew_goods_invented=0)
 )
);

CREATE TABLE IF NOT EXISTS commerce_cart_control_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN (
   'SEED_SKU','RESERVE','QUOTE','PROVIDER_EVENT','RECOVERY','RECONCILE'
 )),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=4000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id)
);

CREATE TRIGGER IF NOT EXISTS commerce_cart_control_command_immutable_update
BEFORE UPDATE ON commerce_cart_control_commands
BEGIN
  SELECT RAISE(ABORT,'COMMERCE_CART_CONTROL_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS commerce_cart_control_command_immutable_delete
BEFORE DELETE ON commerce_cart_control_commands
BEGIN
  SELECT RAISE(ABORT,'COMMERCE_CART_CONTROL_COMMAND_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS commerce_cart_control_schema_v1
ON commerce_cart_control_commands(request_id);
