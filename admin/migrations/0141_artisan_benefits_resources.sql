-- SRC-06 / IDD-17 depth: private counselor referrals on existing artisan_benefits_resources (0109).
-- Does not recreate the resources table. Eligibility certainty stays forbidden.

CREATE TABLE IF NOT EXISTS artisan_benefits_referrals(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 participant_id TEXT NOT NULL REFERENCES artisan_participants(id) ON DELETE RESTRICT,
 resource_id TEXT REFERENCES artisan_benefits_resources(id) ON DELETE RESTRICT,
 counselor_label TEXT NOT NULL CHECK(length(counselor_label) BETWEEN 1 AND 200),
 status TEXT NOT NULL CHECK(status IN ('QUEUED','ACKNOWLEDGED','CLOSED')),
 live_email_sent INTEGER NOT NULL DEFAULT 0 CHECK(live_email_sent=0),
 eligibility_decided INTEGER NOT NULL DEFAULT 0 CHECK(eligibility_decided=0),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS artisan_benefits_referral_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 referral_id TEXT REFERENCES artisan_benefits_referrals(id) ON DELETE RESTRICT,
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN ('CREATE_REFERRAL')),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=4000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id)
);

CREATE TRIGGER IF NOT EXISTS artisan_benefits_referral_command_immutable_update
BEFORE UPDATE ON artisan_benefits_referral_commands
BEGIN
  SELECT RAISE(ABORT,'ARTISAN_BENEFITS_REFERRAL_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS artisan_benefits_referral_command_immutable_delete
BEFORE DELETE ON artisan_benefits_referral_commands
BEGIN
  SELECT RAISE(ABORT,'ARTISAN_BENEFITS_REFERRAL_COMMAND_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS artisan_benefits_referral_participant
ON artisan_benefits_referrals(participant_id,created_at DESC);

CREATE INDEX IF NOT EXISTS artisan_benefits_referral_schema_v1
ON artisan_benefits_referrals(status);
