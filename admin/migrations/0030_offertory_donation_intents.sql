CREATE TABLE IF NOT EXISTS offertory_funds(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 parish_id TEXT NOT NULL REFERENCES offertory_parishes(id) ON DELETE RESTRICT,
 public_code TEXT NOT NULL CHECK(length(public_code) BETWEEN 2 AND 40 AND public_code NOT GLOB '*[^a-z0-9-]*'),
 display_name TEXT NOT NULL CHECK(length(display_name) BETWEEN 1 AND 160),
 status TEXT NOT NULL CHECK(status IN ('ACTIVE','SUSPENDED','RETIRED')),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(parish_id,public_code)
);

CREATE TABLE IF NOT EXISTS offertory_donation_intents(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 parish_id TEXT NOT NULL REFERENCES offertory_parishes(id) ON DELETE RESTRICT,
 fund_id TEXT NOT NULL REFERENCES offertory_funds(id) ON DELETE RESTRICT,
 donor_subject TEXT NOT NULL CHECK(length(donor_subject) BETWEEN 8 AND 120),
 donor_reference TEXT NOT NULL CHECK(length(donor_reference) BETWEEN 12 AND 40 AND donor_reference GLOB 'NA-DON-*' AND donor_reference NOT GLOB '*[^A-Za-z0-9-]*'),
 visibility TEXT NOT NULL CHECK(visibility IN ('NAMED','ANONYMOUS')),
 amount_cents INTEGER NOT NULL CHECK(typeof(amount_cents)='integer' AND amount_cents>=100 AND amount_cents<=100000000),
 currency_code TEXT NOT NULL CHECK(currency_code='USD'),
 cadence TEXT NOT NULL CHECK(cadence IN ('ONE_TIME')),
 status TEXT NOT NULL CHECK(status IN ('INTENT_RECORDED','CANCELLED')),
 payment_attempted INTEGER NOT NULL DEFAULT 0 CHECK(payment_attempted=0),
 commerce_checkout INTEGER NOT NULL DEFAULT 0 CHECK(commerce_checkout=0),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(donor_reference)
);

CREATE TABLE IF NOT EXISTS offertory_donation_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 intent_id TEXT REFERENCES offertory_donation_intents(id) ON DELETE RESTRICT,
 fund_id TEXT REFERENCES offertory_funds(id) ON DELETE RESTRICT,
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN ('CREATE_FUND','CREATE_INTENT','CANCEL_INTENT')),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=4000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id)
);

CREATE TRIGGER IF NOT EXISTS offertory_donation_command_immutable_update
BEFORE UPDATE ON offertory_donation_commands
BEGIN
  SELECT RAISE(ABORT,'OFFERTORY_DONATION_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS offertory_donation_command_immutable_delete
BEFORE DELETE ON offertory_donation_commands
BEGIN
  SELECT RAISE(ABORT,'OFFERTORY_DONATION_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS offertory_donation_intent_no_payment_update
BEFORE UPDATE ON offertory_donation_intents
BEGIN
  SELECT RAISE(ABORT,'OFFERTORY_DONATION_INTENT_PAYMENT_LOCKED')
  WHERE NEW.payment_attempted<>0 OR NEW.commerce_checkout<>0 OR NEW.status NOT IN ('INTENT_RECORDED','CANCELLED');
END;

CREATE INDEX IF NOT EXISTS offertory_donation_intent_donor
ON offertory_donation_intents(donor_subject,created_at DESC);

CREATE INDEX IF NOT EXISTS offertory_donation_intent_reference
ON offertory_donation_intents(donor_reference);

CREATE INDEX IF NOT EXISTS offertory_donation_intent_schema_v1
ON offertory_donation_intents(id);
