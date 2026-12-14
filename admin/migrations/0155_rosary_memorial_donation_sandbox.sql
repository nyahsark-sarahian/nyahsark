-- BE-ROS-08: Memorial campaign + sandbox donation ledger (v5).
-- Prayer is never charged. Live payment stays off until authorized.

CREATE TABLE IF NOT EXISTS rosary_memorial_campaigns(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 public_slug TEXT NOT NULL UNIQUE CHECK(length(public_slug) BETWEEN 2 AND 80 AND public_slug NOT GLOB '*[^a-z0-9-]*'),
 title TEXT NOT NULL CHECK(length(title) BETWEEN 1 AND 160),
 beneficiary_label TEXT NOT NULL CHECK(length(beneficiary_label) BETWEEN 1 AND 160),
 purpose TEXT NOT NULL CHECK(length(purpose) BETWEEN 1 AND 400),
 status TEXT NOT NULL CHECK(status IN ('DRAFT','REVIEW','PUBLISHED','RETIRED')),
 organization_id TEXT NOT NULL CHECK(length(organization_id) BETWEEN 8 AND 80),
 live_eligible INTEGER NOT NULL DEFAULT 0 CHECK(live_eligible=0),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 updated_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS rosary_memorial_donations(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 campaign_id TEXT NOT NULL REFERENCES rosary_memorial_campaigns(id) ON DELETE RESTRICT,
 donor_subject TEXT NOT NULL CHECK(length(donor_subject) BETWEEN 8 AND 120),
 amount_minor INTEGER NOT NULL CHECK(typeof(amount_minor)='integer' AND amount_minor>=1 AND amount_minor<=100000000),
 currency TEXT NOT NULL CHECK(length(currency)=3 AND currency NOT GLOB '*[^A-Z]*'),
 status TEXT NOT NULL CHECK(status IN ('PENDING','FAILED','CONFIRMED','REFUND_REVIEW')),
 provider_ref TEXT NOT NULL CHECK(length(provider_ref) BETWEEN 8 AND 120),
 live_payment_executed INTEGER NOT NULL DEFAULT 0 CHECK(live_payment_executed=0),
 prayer_charged INTEGER NOT NULL DEFAULT 0 CHECK(prayer_charged=0),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 updated_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS rosary_memorial_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN (
  'CREATE_CAMPAIGN','PUBLISH_CAMPAIGN','START_CHECKOUT','CONFIRM_SANDBOX','REQUEST_REFUND_REVIEW'
 )),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=4000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id)
);

CREATE TRIGGER IF NOT EXISTS rosary_memorial_command_immutable_update
BEFORE UPDATE ON rosary_memorial_commands
BEGIN
  SELECT RAISE(ABORT,'ROSARY_MEMORIAL_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS rosary_memorial_command_immutable_delete
BEFORE DELETE ON rosary_memorial_commands
BEGIN
  SELECT RAISE(ABORT,'ROSARY_MEMORIAL_COMMAND_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS rosary_memorial_campaign_org
ON rosary_memorial_campaigns(organization_id,status);

CREATE INDEX IF NOT EXISTS rosary_memorial_donation_campaign
ON rosary_memorial_donations(campaign_id,status);

CREATE INDEX IF NOT EXISTS rosary_memorial_schema_v1
ON rosary_memorial_campaigns(id);
