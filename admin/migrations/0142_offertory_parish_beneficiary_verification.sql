-- OFF-33: verified legal beneficiary and provider receiving account before giving eligibility.
-- Unverified parishes cannot receive. Live provider onboarding stays unauthorized.

CREATE TABLE IF NOT EXISTS offertory_parish_beneficiaries(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 parish_id TEXT NOT NULL REFERENCES offertory_parishes(id) ON DELETE RESTRICT,
 legal_name TEXT NOT NULL CHECK(length(legal_name) BETWEEN 1 AND 200),
 country_code TEXT NOT NULL CHECK(length(country_code)=2 AND country_code NOT GLOB '*[^A-Z]*'),
 currency_code TEXT NOT NULL CHECK(length(currency_code)=3 AND currency_code NOT GLOB '*[^A-Z]*'),
 provider_account_ref TEXT NOT NULL CHECK(length(provider_account_ref) BETWEEN 8 AND 120),
 status TEXT NOT NULL CHECK(status IN ('DRAFT','PENDING_APPROVAL','APPROVED','REVOKED')),
 faith_scope TEXT NOT NULL DEFAULT 'CATHOLIC' CHECK(faith_scope='CATHOLIC'),
 live_provider_onboarded INTEGER NOT NULL DEFAULT 0 CHECK(live_provider_onboarded=0),
 content_version INTEGER NOT NULL DEFAULT 1 CHECK(typeof(content_version)='integer' AND content_version>=1),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 updated_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(parish_id,content_version),
 UNIQUE(provider_account_ref)
);

CREATE TABLE IF NOT EXISTS offertory_parish_beneficiary_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 beneficiary_id TEXT REFERENCES offertory_parish_beneficiaries(id) ON DELETE RESTRICT,
 parish_id TEXT NOT NULL REFERENCES offertory_parishes(id) ON DELETE RESTRICT,
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN ('CREATE_BENEFICIARY','APPROVE_BENEFICIARY','MARK_GIVING_ELIGIBLE')),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=4000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id)
);

CREATE TRIGGER IF NOT EXISTS offertory_parish_beneficiary_command_immutable_update
BEFORE UPDATE ON offertory_parish_beneficiary_commands
BEGIN
  SELECT RAISE(ABORT,'OFFERTORY_PARISH_BENEFICIARY_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS offertory_parish_beneficiary_command_immutable_delete
BEFORE DELETE ON offertory_parish_beneficiary_commands
BEGIN
  SELECT RAISE(ABORT,'OFFERTORY_PARISH_BENEFICIARY_COMMAND_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS offertory_parish_beneficiary_parish
ON offertory_parish_beneficiaries(parish_id,status,content_version DESC);

CREATE INDEX IF NOT EXISTS offertory_parish_beneficiary_schema_v1
ON offertory_parish_beneficiaries(status);
