CREATE TABLE IF NOT EXISTS artisan_agreements(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 participant_id TEXT NOT NULL REFERENCES artisan_participants(id) ON DELETE RESTRICT,
 agreement_type TEXT NOT NULL CHECK(agreement_type IN ('EMPLOYMENT','INDEPENDENT_PURCHASE','CONSIGNMENT','LICENSE')),
 label TEXT NOT NULL CHECK(length(label) BETWEEN 1 AND 160),
 currency TEXT NOT NULL CHECK(length(currency)=3 AND currency NOT GLOB '*[^A-Z]*'),
 rate_cents INTEGER CHECK(rate_cents IS NULL OR (typeof(rate_cents)='integer' AND rate_cents BETWEEN 0 AND 100000000)),
 effective_from INTEGER NOT NULL CHECK(typeof(effective_from)='integer' AND effective_from>=0),
 effective_to INTEGER CHECK(effective_to IS NULL OR (typeof(effective_to)='integer' AND effective_to>=effective_from)),
 content_version INTEGER NOT NULL DEFAULT 1 CHECK(typeof(content_version)='integer' AND content_version>=1),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS artisan_agreement_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 agreement_id TEXT NOT NULL REFERENCES artisan_agreements(id) ON DELETE RESTRICT,
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN ('CREATE')),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=4000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(agreement_id,request_id),
 UNIQUE(request_id)
);

CREATE TABLE IF NOT EXISTS artisan_earnings_entries(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 participant_id TEXT NOT NULL REFERENCES artisan_participants(id) ON DELETE RESTRICT,
 agreement_id TEXT NOT NULL REFERENCES artisan_agreements(id) ON DELETE RESTRICT,
 source_type TEXT NOT NULL CHECK(source_type IN ('TIME','SALE','ADJUSTMENT','BONUS','REIMBURSEMENT')),
 source_id TEXT CHECK(source_id IS NULL OR length(source_id) BETWEEN 8 AND 80),
 amount_cents INTEGER NOT NULL CHECK(typeof(amount_cents)='integer' AND amount_cents BETWEEN -100000000 AND 100000000),
 currency TEXT NOT NULL CHECK(length(currency)=3 AND currency NOT GLOB '*[^A-Z]*'),
 status TEXT NOT NULL CHECK(status IN ('PENDING','APPROVED','PAID','VOID')),
 plain_status TEXT NOT NULL CHECK(length(plain_status) BETWEEN 1 AND 200),
 content_version INTEGER NOT NULL DEFAULT 1 CHECK(typeof(content_version)='integer' AND content_version>=1),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(source_type,source_id,participant_id)
);

CREATE TABLE IF NOT EXISTS artisan_earnings_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 earnings_id TEXT NOT NULL REFERENCES artisan_earnings_entries(id) ON DELETE RESTRICT,
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN ('CREATE','APPROVE','MARK_PAID','VOID')),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=4000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(earnings_id,request_id),
 UNIQUE(request_id)
);

CREATE TRIGGER IF NOT EXISTS artisan_agreement_command_immutable_update
BEFORE UPDATE ON artisan_agreement_commands
BEGIN
  SELECT RAISE(ABORT,'ARTISAN_AGREEMENT_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS artisan_agreement_command_immutable_delete
BEFORE DELETE ON artisan_agreement_commands
BEGIN
  SELECT RAISE(ABORT,'ARTISAN_AGREEMENT_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS artisan_earnings_command_immutable_update
BEFORE UPDATE ON artisan_earnings_commands
BEGIN
  SELECT RAISE(ABORT,'ARTISAN_EARNINGS_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS artisan_earnings_command_immutable_delete
BEFORE DELETE ON artisan_earnings_commands
BEGIN
  SELECT RAISE(ABORT,'ARTISAN_EARNINGS_COMMAND_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS artisan_earnings_participant
ON artisan_earnings_entries(participant_id,status,created_at DESC);

CREATE INDEX IF NOT EXISTS artisan_earnings_schema_v1
ON artisan_earnings_entries(id);
