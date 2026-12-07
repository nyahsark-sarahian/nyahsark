CREATE TABLE IF NOT EXISTS offertory_confirmation_outbox(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 intent_id TEXT NOT NULL REFERENCES offertory_donation_intents(id) ON DELETE RESTRICT,
 donor_reference TEXT NOT NULL CHECK(length(donor_reference) BETWEEN 12 AND 40 AND donor_reference GLOB 'NA-DON-*' AND donor_reference NOT GLOB '*[^A-Za-z0-9-]*'),
 channel TEXT NOT NULL CHECK(channel='IN_APP'),
 email_sent INTEGER NOT NULL DEFAULT 0 CHECK(email_sent=0),
 live_email INTEGER NOT NULL DEFAULT 0 CHECK(live_email=0),
 status TEXT NOT NULL CHECK(status IN ('RECORDED')),
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=4000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(intent_id),
 UNIQUE(request_id)
);

CREATE TABLE IF NOT EXISTS offertory_annual_statements(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 donor_reference TEXT NOT NULL CHECK(length(donor_reference) BETWEEN 12 AND 40 AND donor_reference GLOB 'NA-DON-*' AND donor_reference NOT GLOB '*[^A-Za-z0-9-]*'),
 statement_year INTEGER NOT NULL CHECK(typeof(statement_year)='integer' AND statement_year BETWEEN 2000 AND 2100),
 is_payment_receipt INTEGER NOT NULL DEFAULT 0 CHECK(is_payment_receipt=0),
 is_tax_substantiation INTEGER NOT NULL DEFAULT 0 CHECK(is_tax_substantiation=0),
 disclaimer TEXT NOT NULL CHECK(length(disclaimer) BETWEEN 40 AND 400),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=8000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(donor_reference,statement_year),
 UNIQUE(request_id)
);

CREATE TRIGGER IF NOT EXISTS offertory_confirmation_outbox_immutable_update
BEFORE UPDATE ON offertory_confirmation_outbox
BEGIN
  SELECT RAISE(ABORT,'OFFERTORY_CONFIRMATION_OUTBOX_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS offertory_confirmation_outbox_immutable_delete
BEFORE DELETE ON offertory_confirmation_outbox
BEGIN
  SELECT RAISE(ABORT,'OFFERTORY_CONFIRMATION_OUTBOX_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS offertory_annual_statement_immutable_update
BEFORE UPDATE ON offertory_annual_statements
BEGIN
  SELECT RAISE(ABORT,'OFFERTORY_ANNUAL_STATEMENT_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS offertory_annual_statement_immutable_delete
BEFORE DELETE ON offertory_annual_statements
BEGIN
  SELECT RAISE(ABORT,'OFFERTORY_ANNUAL_STATEMENT_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS offertory_confirmation_outbox_reference
ON offertory_confirmation_outbox(donor_reference,created_at DESC);

CREATE INDEX IF NOT EXISTS offertory_confirmation_outbox_schema_v1
ON offertory_confirmation_outbox(id);

CREATE INDEX IF NOT EXISTS offertory_annual_statement_reference
ON offertory_annual_statements(donor_reference,statement_year);

CREATE INDEX IF NOT EXISTS offertory_anonymous_giving_schema_v1
ON offertory_annual_statements(id);
