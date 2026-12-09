CREATE TABLE IF NOT EXISTS financial_import_batches(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 org_id TEXT NOT NULL CHECK(length(org_id) BETWEEN 8 AND 80),
 period_label TEXT NOT NULL CHECK(length(period_label) BETWEEN 1 AND 40),
 source_checksum TEXT NOT NULL CHECK(length(source_checksum)=64 AND source_checksum NOT GLOB '*[^0-9a-f]*'),
 status TEXT NOT NULL CHECK(status IN ('IMPORTED','RECONCILED','BLOCKED','ARCHIVED')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS financial_transactions(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 batch_id TEXT NOT NULL REFERENCES financial_import_batches(id) ON DELETE RESTRICT,
 org_id TEXT NOT NULL CHECK(length(org_id) BETWEEN 8 AND 80),
 fund_id TEXT CHECK(fund_id IS NULL OR length(fund_id) BETWEEN 8 AND 80),
 direction TEXT NOT NULL CHECK(direction IN ('INFLOW','OUTFLOW')),
 amount_cents INTEGER NOT NULL CHECK(typeof(amount_cents)='integer' AND amount_cents > 0),
 memo TEXT NOT NULL CHECK(length(memo) BETWEEN 1 AND 200),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS financial_reports(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 batch_id TEXT NOT NULL REFERENCES financial_import_batches(id) ON DELETE RESTRICT,
 org_id TEXT NOT NULL CHECK(length(org_id) BETWEEN 8 AND 80),
 total_inflow_cents INTEGER NOT NULL CHECK(typeof(total_inflow_cents)='integer' AND total_inflow_cents >= 0),
 total_outflow_cents INTEGER NOT NULL CHECK(typeof(total_outflow_cents)='integer' AND total_outflow_cents >= 0),
 variance_cents INTEGER NOT NULL CHECK(typeof(variance_cents)='integer'),
 review_status TEXT NOT NULL CHECK(review_status IN ('DRAFT','APPROVED','BLOCKED')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS designated_funds(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 org_id TEXT NOT NULL CHECK(length(org_id) BETWEEN 8 AND 80),
 public_slug TEXT NOT NULL CHECK(length(public_slug) BETWEEN 3 AND 80),
 title TEXT NOT NULL CHECK(length(title) BETWEEN 1 AND 160),
 restriction_version TEXT NOT NULL CHECK(length(restriction_version) BETWEEN 1 AND 40),
 restriction_summary TEXT NOT NULL CHECK(length(restriction_summary) BETWEEN 1 AND 800),
 status TEXT NOT NULL CHECK(status IN ('ACTIVE','ARCHIVED')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(org_id,public_slug)
);

CREATE TABLE IF NOT EXISTS financial_anomaly_candidates(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 org_id TEXT NOT NULL CHECK(length(org_id) BETWEEN 8 AND 80),
 transaction_id TEXT NOT NULL REFERENCES financial_transactions(id) ON DELETE RESTRICT,
 rule_version TEXT NOT NULL CHECK(length(rule_version) BETWEEN 1 AND 40),
 rationale TEXT NOT NULL CHECK(length(rationale) BETWEEN 1 AND 800),
 conclusive INTEGER NOT NULL CHECK(conclusive=0),
 status TEXT NOT NULL CHECK(status IN ('OPEN','EXPLAINED','DISMISSED','ESCALATED')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS financial_integrity_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN (
  'IMPORT_BATCH','CREATE_REPORT','FLAG_ANOMALY','RESOLVE_ANOMALY','REGISTER_FUND'
 )),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=8000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id)
);

CREATE TRIGGER IF NOT EXISTS financial_integrity_command_immutable_update
BEFORE UPDATE ON financial_integrity_commands
BEGIN
  SELECT RAISE(ABORT,'FINANCIAL_INTEGRITY_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS financial_integrity_command_immutable_delete
BEFORE DELETE ON financial_integrity_commands
BEGIN
  SELECT RAISE(ABORT,'FINANCIAL_INTEGRITY_COMMAND_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS financial_batch_org
ON financial_import_batches(org_id,status);

CREATE INDEX IF NOT EXISTS financial_txn_batch
ON financial_transactions(batch_id,direction);

CREATE INDEX IF NOT EXISTS financial_report_org
ON financial_reports(org_id,review_status);

CREATE INDEX IF NOT EXISTS designated_fund_org
ON designated_funds(org_id,status);

CREATE INDEX IF NOT EXISTS financial_anomaly_org
ON financial_anomaly_candidates(org_id,status);

CREATE INDEX IF NOT EXISTS financial_integrity_schema_v1
ON financial_import_batches(id);
