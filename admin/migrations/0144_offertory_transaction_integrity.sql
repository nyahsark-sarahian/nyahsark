-- OFF-35: provider-event integrity, settlement reconciliation, capped refunds (local).
-- Live capture/refund/settlement execution stays blocked.

CREATE TABLE IF NOT EXISTS offertory_provider_events(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 provider_event_id TEXT NOT NULL CHECK(length(provider_event_id) BETWEEN 8 AND 120),
 parish_id TEXT NOT NULL REFERENCES offertory_parishes(id) ON DELETE RESTRICT,
 donation_intent_id TEXT REFERENCES offertory_donation_intents(id) ON DELETE RESTRICT,
 event_type TEXT NOT NULL CHECK(event_type IN (
  'CAPTURE','SETTLEMENT','REFUND','DISPUTE','FAILED'
 )),
 amount_cents INTEGER NOT NULL CHECK(typeof(amount_cents)='integer' AND amount_cents BETWEEN 1 AND 100000000),
 currency_code TEXT NOT NULL CHECK(currency_code='USD'),
 provider_account_ref TEXT NOT NULL CHECK(length(provider_account_ref) BETWEEN 8 AND 120),
 occurred_at INTEGER NOT NULL CHECK(typeof(occurred_at)='integer' AND occurred_at>=0),
 status TEXT NOT NULL CHECK(status IN ('ACCEPTED','REJECTED_DUPLICATE','REJECTED_CURRENCY','REJECTED_ORDER','EXCEPTION')),
 live_applied INTEGER NOT NULL DEFAULT 0 CHECK(live_applied=0),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(provider_event_id)
);

CREATE TABLE IF NOT EXISTS offertory_settlement_runs(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 parish_id TEXT NOT NULL REFERENCES offertory_parishes(id) ON DELETE RESTRICT,
 provider_account_ref TEXT NOT NULL CHECK(length(provider_account_ref) BETWEEN 8 AND 120),
 expected_net_cents INTEGER NOT NULL CHECK(typeof(expected_net_cents)='integer'),
 actual_net_cents INTEGER NOT NULL CHECK(typeof(actual_net_cents)='integer'),
 currency_code TEXT NOT NULL CHECK(currency_code='USD'),
 status TEXT NOT NULL CHECK(status IN ('MATCHED','MISMATCH','EXCEPTION')),
 discrepancy_cents INTEGER NOT NULL CHECK(typeof(discrepancy_cents)='integer'),
 live_settled INTEGER NOT NULL DEFAULT 0 CHECK(live_settled=0),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS offertory_donation_refunds(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 donation_intent_id TEXT NOT NULL REFERENCES offertory_donation_intents(id) ON DELETE RESTRICT,
 parish_id TEXT NOT NULL REFERENCES offertory_parishes(id) ON DELETE RESTRICT,
 requested_cents INTEGER NOT NULL CHECK(typeof(requested_cents)='integer' AND requested_cents BETWEEN 1 AND 100000000),
 approved_cents INTEGER CHECK(approved_cents IS NULL OR (typeof(approved_cents)='integer' AND approved_cents BETWEEN 1 AND 100000000)),
 currency_code TEXT NOT NULL CHECK(currency_code='USD'),
 status TEXT NOT NULL CHECK(status IN ('REQUESTED','APPROVED','BLOCKED_LIVE','REJECTED')),
 reason_summary TEXT NOT NULL CHECK(length(reason_summary) BETWEEN 1 AND 200),
 live_refund_executed INTEGER NOT NULL DEFAULT 0 CHECK(live_refund_executed=0),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS offertory_transaction_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN (
  'INGEST_PROVIDER_EVENT','RECONCILE_SETTLEMENT','REQUEST_REFUND','APPROVE_REFUND'
 )),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=8000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id)
);

CREATE TRIGGER IF NOT EXISTS offertory_transaction_command_immutable_update
BEFORE UPDATE ON offertory_transaction_commands
BEGIN
  SELECT RAISE(ABORT,'OFFERTORY_TRANSACTION_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS offertory_transaction_command_immutable_delete
BEFORE DELETE ON offertory_transaction_commands
BEGIN
  SELECT RAISE(ABORT,'OFFERTORY_TRANSACTION_COMMAND_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS offertory_provider_event_parish
ON offertory_provider_events(parish_id,occurred_at DESC);

CREATE INDEX IF NOT EXISTS offertory_settlement_run_parish
ON offertory_settlement_runs(parish_id,created_at DESC);

CREATE INDEX IF NOT EXISTS offertory_donation_refund_intent
ON offertory_donation_refunds(donation_intent_id,created_at DESC);

CREATE INDEX IF NOT EXISTS offertory_transaction_integrity_schema_v1
ON offertory_provider_events(status);
