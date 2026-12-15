-- BE-WEB-04 / BE-ADM-08: Catholic customer order snapshots and return reviews.
-- Hebrew/Jewish storefront refused. Live refund/email stay off. Pending is not paid.

CREATE TABLE IF NOT EXISTS commerce_customer_order_snapshots(
 order_ref TEXT PRIMARY KEY CHECK(length(order_ref) BETWEEN 4 AND 80),
 customer_subject TEXT NOT NULL CHECK(length(customer_subject) BETWEEN 8 AND 80),
 storefront_id TEXT NOT NULL CHECK(length(storefront_id)=36),
 storefront_key TEXT NOT NULL CHECK(storefront_key='CATHOLIC_CHRISTIAN'),
 version INTEGER NOT NULL CHECK(typeof(version)='integer' AND version>=1 AND version<=1000000),
 financial_state TEXT NOT NULL CHECK(financial_state IN (
  'PENDING','AUTHORIZED','PAID','PAYMENT_FAILED','REFUND_PENDING','PARTIALLY_REFUNDED','REFUNDED','DISPUTED','UNKNOWN'
 )),
 fulfillment_state TEXT NOT NULL CHECK(fulfillment_state IN (
  'UNFULFILLED','PROCESSING','PARTIALLY_FULFILLED','SHIPPED','DELIVERED','CANCELLED','ON_HOLD','UNKNOWN'
 )),
 currency TEXT NOT NULL CHECK(length(currency)=3 AND currency=upper(currency) AND currency GLOB '[A-Z][A-Z][A-Z]'),
 merchandise_subtotal_cents INTEGER CHECK(merchandise_subtotal_cents IS NULL OR (
  typeof(merchandise_subtotal_cents)='integer' AND merchandise_subtotal_cents BETWEEN 0 AND 100000000
 )),
 shipping_cents INTEGER CHECK(shipping_cents IS NULL OR (
  typeof(shipping_cents)='integer' AND shipping_cents BETWEEN 0 AND 100000000
 )),
 tax_cents INTEGER CHECK(tax_cents IS NULL OR (
  typeof(tax_cents)='integer' AND tax_cents BETWEEN 0 AND 100000000
 )),
 total_cents INTEGER CHECK(total_cents IS NULL OR (
  typeof(total_cents)='integer' AND total_cents BETWEEN 0 AND 100000000
 )),
 lines_json TEXT NOT NULL CHECK(json_valid(lines_json) AND length(lines_json) BETWEEN 2 AND 4000),
 recipient_name_masked TEXT NOT NULL DEFAULT '' CHECK(length(recipient_name_masked)<=160),
 recipient_email_masked TEXT NOT NULL DEFAULT '' CHECK(length(recipient_email_masked)<=160),
 recipient_locality TEXT NOT NULL DEFAULT '' CHECK(length(recipient_locality)<=80),
 recipient_region TEXT NOT NULL DEFAULT '' CHECK(length(recipient_region)<=80),
 recipient_country TEXT NOT NULL DEFAULT '' CHECK(length(recipient_country)<=80),
 shipment_state TEXT NOT NULL DEFAULT 'UNKNOWN' CHECK(length(shipment_state) BETWEEN 1 AND 40),
 shipment_source_verified INTEGER NOT NULL DEFAULT 0 CHECK(shipment_source_verified IN (0,1)),
 seller_display_name TEXT NOT NULL DEFAULT '' CHECK(length(seller_display_name)<=120),
 return_eligible INTEGER NOT NULL DEFAULT 1 CHECK(return_eligible IN (0,1)),
 paid INTEGER NOT NULL DEFAULT 0 CHECK(paid IN (0,1)),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at TEXT NOT NULL DEFAULT(datetime('now')) CHECK(length(created_at)>=19),
 updated_at INTEGER NOT NULL DEFAULT(unixepoch()),
 CHECK(paid=0 OR financial_state IN ('PAID','PARTIALLY_REFUNDED','REFUNDED'))
) WITHOUT ROWID;

CREATE TABLE IF NOT EXISTS commerce_customer_return_reviews(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 order_ref TEXT NOT NULL REFERENCES commerce_customer_order_snapshots(order_ref) ON DELETE RESTRICT,
 customer_subject TEXT NOT NULL CHECK(length(customer_subject) BETWEEN 8 AND 80),
 expected_version INTEGER NOT NULL CHECK(typeof(expected_version)='integer' AND expected_version>=1),
 resolution TEXT NOT NULL CHECK(resolution IN ('QUESTION','CORRECTION','RETURN_REVIEW')),
 details TEXT NOT NULL CHECK(length(details) BETWEEN 12 AND 1000),
 state TEXT NOT NULL CHECK(state IN (
  'REQUESTED','UNDER_REVIEW','NEEDS_INFORMATION','APPROVED','DECLINED','CANCELLED'
 )),
 operation_reference TEXT NOT NULL CHECK(length(operation_reference) BETWEEN 8 AND 128),
 live_refund_executed INTEGER NOT NULL DEFAULT 0 CHECK(live_refund_executed=0),
 live_email_sent INTEGER NOT NULL DEFAULT 0 CHECK(live_email_sent=0),
 decision_note TEXT NOT NULL DEFAULT '' CHECK(length(decision_note)<=400),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 updated_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(operation_reference)
);

CREATE TABLE IF NOT EXISTS commerce_customer_order_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN (
  'SEED_ORDER','GET_ORDER','REQUEST_RETURN_REVIEW','DECIDE_RETURN_REVIEW','LIST_RETURN_REVIEWS','GET_OPERATION'
 )),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=4000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id)
);

CREATE TRIGGER IF NOT EXISTS commerce_customer_order_command_immutable_update
BEFORE UPDATE ON commerce_customer_order_commands BEGIN
  SELECT RAISE(ABORT,'COMMERCE_CUSTOMER_ORDER_COMMAND_IMMUTABLE');
END;
CREATE TRIGGER IF NOT EXISTS commerce_customer_order_command_immutable_delete
BEFORE DELETE ON commerce_customer_order_commands BEGIN
  SELECT RAISE(ABORT,'COMMERCE_CUSTOMER_ORDER_COMMAND_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS commerce_customer_order_customer
ON commerce_customer_order_snapshots(customer_subject,storefront_key);
CREATE INDEX IF NOT EXISTS commerce_customer_return_review_order
ON commerce_customer_return_reviews(order_ref,state,updated_at);
CREATE INDEX IF NOT EXISTS commerce_customer_return_review_operation
ON commerce_customer_return_reviews(operation_reference);
CREATE INDEX IF NOT EXISTS commerce_customer_order_schema_v1
ON commerce_customer_order_snapshots(order_ref);
