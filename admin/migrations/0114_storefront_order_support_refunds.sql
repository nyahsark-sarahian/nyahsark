CREATE TABLE IF NOT EXISTS commerce_order_confirmations(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 order_ref TEXT NOT NULL CHECK(length(order_ref) BETWEEN 4 AND 80),
 storefront_id TEXT NOT NULL REFERENCES commerce_storefronts(id) ON DELETE RESTRICT,
 delivery_channel TEXT NOT NULL CHECK(delivery_channel='EMAIL_OUTBOX'),
 status TEXT NOT NULL CHECK(status IN ('QUEUED','RETRY_QUEUED','FAILED_DEAD_LETTER')),
 payload_summary TEXT NOT NULL CHECK(length(payload_summary) BETWEEN 8 AND 400),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 CHECK(storefront_id='00000000-0000-5100-8000-000000000001'),
 UNIQUE(order_ref)
);

CREATE TABLE IF NOT EXISTS commerce_support_cases(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 order_ref TEXT NOT NULL CHECK(length(order_ref) BETWEEN 4 AND 80),
 storefront_id TEXT NOT NULL REFERENCES commerce_storefronts(id) ON DELETE RESTRICT,
 status TEXT NOT NULL CHECK(status IN ('OPEN','ASSIGNED','AWAITING_CUSTOMER','RESOLVED','CLOSED')),
 subject_summary TEXT NOT NULL CHECK(length(subject_summary) BETWEEN 4 AND 160),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 CHECK(storefront_id='00000000-0000-5100-8000-000000000001')
);

CREATE TABLE IF NOT EXISTS commerce_support_case_messages(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 case_id TEXT NOT NULL REFERENCES commerce_support_cases(id) ON DELETE RESTRICT,
 author_role TEXT NOT NULL CHECK(author_role IN ('CUSTOMER','STAFF')),
 body_summary TEXT NOT NULL CHECK(length(body_summary) BETWEEN 1 AND 400),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS commerce_refund_requests(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 order_ref TEXT NOT NULL CHECK(length(order_ref) BETWEEN 4 AND 80),
 storefront_id TEXT NOT NULL REFERENCES commerce_storefronts(id) ON DELETE RESTRICT,
 captured_total_cents INTEGER NOT NULL CHECK(typeof(captured_total_cents)='integer' AND captured_total_cents BETWEEN 0 AND 100000000),
 requested_cents INTEGER NOT NULL CHECK(typeof(requested_cents)='integer' AND requested_cents BETWEEN 1 AND 100000000),
 approved_cents INTEGER CHECK(approved_cents IS NULL OR (typeof(approved_cents)='integer' AND approved_cents BETWEEN 1 AND 100000000)),
 status TEXT NOT NULL CHECK(status IN ('REQUESTED','APPROVED','DENIED','PROVIDER_PENDING','CONFIRMED')),
 reason_summary TEXT NOT NULL CHECK(length(reason_summary) BETWEEN 4 AND 240),
 provider_action TEXT NOT NULL DEFAULT 'NONE' CHECK(provider_action IN ('NONE','PENDING_SANDBOX','BLOCKED_LIVE')),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 CHECK(storefront_id='00000000-0000-5100-8000-000000000001'),
 CHECK(requested_cents<=captured_total_cents),
 CHECK(approved_cents IS NULL OR approved_cents<=requested_cents)
);

CREATE TABLE IF NOT EXISTS commerce_order_shipments(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 order_ref TEXT NOT NULL CHECK(length(order_ref) BETWEEN 4 AND 80),
 storefront_id TEXT NOT NULL REFERENCES commerce_storefronts(id) ON DELETE RESTRICT,
 carrier_code TEXT NOT NULL CHECK(length(carrier_code) BETWEEN 2 AND 40),
 tracking_reference TEXT NOT NULL CHECK(length(tracking_reference) BETWEEN 4 AND 80),
 status TEXT NOT NULL CHECK(status IN ('CREATED','IN_TRANSIT','DELIVERED','EXCEPTION')),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 CHECK(storefront_id='00000000-0000-5100-8000-000000000001')
);

CREATE TABLE IF NOT EXISTS commerce_order_support_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN (
  'QUEUE_CONFIRMATION','OPEN_SUPPORT_CASE','ADD_SUPPORT_MESSAGE',
  'REQUEST_REFUND','APPROVE_REFUND','CREATE_SHIPMENT'
 )),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=8000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id)
);

CREATE TRIGGER IF NOT EXISTS commerce_order_support_command_immutable_update
BEFORE UPDATE ON commerce_order_support_commands
BEGIN
  SELECT RAISE(ABORT,'ORDER_SUPPORT_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS commerce_order_support_command_immutable_delete
BEFORE DELETE ON commerce_order_support_commands
BEGIN
  SELECT RAISE(ABORT,'ORDER_SUPPORT_COMMAND_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS commerce_support_case_order
ON commerce_support_cases(order_ref,status);

CREATE INDEX IF NOT EXISTS commerce_refund_request_order
ON commerce_refund_requests(order_ref,status);

CREATE INDEX IF NOT EXISTS commerce_order_support_schema_v1
ON commerce_order_confirmations(order_ref);
