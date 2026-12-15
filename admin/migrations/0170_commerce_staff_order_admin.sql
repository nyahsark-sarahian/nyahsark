-- COM-29 / SRC-05-F029: Catholic staff order administration.
-- Filter by immutable storefront origin. Fulfillment updates never move
-- an order between stores. Live refund/email stay off. Hebrew orders
-- are not invented.

CREATE TABLE IF NOT EXISTS commerce_staff_order_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN (
  'UPDATE_FULFILLMENT','EXPORT_STAFF_ORDERS'
 )),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=4000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id)
);

CREATE TABLE IF NOT EXISTS commerce_staff_order_audit(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 order_ref TEXT REFERENCES commerce_customer_order_snapshots(order_ref) ON DELETE RESTRICT,
 storefront_key TEXT NOT NULL CHECK(storefront_key='CATHOLIC_CHRISTIAN'),
 action TEXT NOT NULL CHECK(action IN ('UPDATE_FULFILLMENT','EXPORT_STAFF_ORDERS')),
 from_fulfillment TEXT NOT NULL CHECK(length(from_fulfillment) BETWEEN 1 AND 40),
 to_fulfillment TEXT NOT NULL CHECK(length(to_fulfillment) BETWEEN 1 AND 40),
 note TEXT NOT NULL DEFAULT '' CHECK(length(note)<=400),
 staff_role TEXT NOT NULL CHECK(staff_role IN ('OWNER','OPERATIONS','FINANCE')),
 actor_subject TEXT NOT NULL CHECK(length(actor_subject) BETWEEN 8 AND 80),
 live_refund_executed INTEGER NOT NULL DEFAULT 0 CHECK(live_refund_executed=0),
 live_email_sent INTEGER NOT NULL DEFAULT 0 CHECK(live_email_sent=0),
 storefront_moved INTEGER NOT NULL DEFAULT 0 CHECK(storefront_moved=0),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 CHECK((action='UPDATE_FULFILLMENT' AND order_ref IS NOT NULL)
    OR (action='EXPORT_STAFF_ORDERS' AND order_ref IS NULL))
);

CREATE TRIGGER IF NOT EXISTS commerce_staff_order_command_immutable_update
BEFORE UPDATE ON commerce_staff_order_commands
BEGIN
  SELECT RAISE(ABORT,'COMMERCE_STAFF_ORDER_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS commerce_staff_order_command_immutable_delete
BEFORE DELETE ON commerce_staff_order_commands
BEGIN
  SELECT RAISE(ABORT,'COMMERCE_STAFF_ORDER_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS commerce_staff_order_audit_immutable_update
BEFORE UPDATE ON commerce_staff_order_audit
BEGIN
  SELECT RAISE(ABORT,'COMMERCE_STAFF_ORDER_AUDIT_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS commerce_staff_order_audit_immutable_delete
BEFORE DELETE ON commerce_staff_order_audit
BEGIN
  SELECT RAISE(ABORT,'COMMERCE_STAFF_ORDER_AUDIT_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS commerce_staff_order_audit_order
ON commerce_staff_order_audit(order_ref,created_at);
CREATE INDEX IF NOT EXISTS commerce_staff_order_admin_schema_v1
ON commerce_staff_order_commands(request_id);
