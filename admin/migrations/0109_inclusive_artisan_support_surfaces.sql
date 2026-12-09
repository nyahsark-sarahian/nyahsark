CREATE TABLE IF NOT EXISTS artisan_benefits_resources(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 title TEXT NOT NULL CHECK(length(title) BETWEEN 1 AND 160),
 jurisdiction_label TEXT NOT NULL CHECK(length(jurisdiction_label) BETWEEN 1 AND 120),
 source_label TEXT NOT NULL CHECK(length(source_label) BETWEEN 1 AND 160),
 source_date_utc TEXT NOT NULL CHECK(length(source_date_utc)=10),
 summary TEXT NOT NULL CHECK(length(summary) BETWEEN 1 AND 800),
 counselor_referral_label TEXT NOT NULL CHECK(length(counselor_referral_label) BETWEEN 1 AND 200),
 certainty_claim INTEGER NOT NULL DEFAULT 0 CHECK(certainty_claim=0),
 status TEXT NOT NULL CHECK(status IN ('DRAFT','PUBLISHED','RETIRED')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS artisan_support_grants(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 participant_id TEXT NOT NULL REFERENCES artisan_participants(id) ON DELETE RESTRICT,
 support_subject TEXT NOT NULL CHECK(length(support_subject) BETWEEN 8 AND 120),
 status TEXT NOT NULL CHECK(status IN ('INVITED','ACTIVE','REVOKED','EXPIRED')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(participant_id,support_subject)
);

CREATE TABLE IF NOT EXISTS artisan_support_messages(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 grant_id TEXT NOT NULL REFERENCES artisan_support_grants(id) ON DELETE RESTRICT,
 participant_id TEXT NOT NULL REFERENCES artisan_participants(id) ON DELETE RESTRICT,
 body_summary TEXT NOT NULL CHECK(length(body_summary) BETWEEN 1 AND 800),
 notification_status TEXT NOT NULL CHECK(notification_status IN ('QUEUED','SENT_QUEUED')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS artisan_portfolio_items(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 participant_id TEXT NOT NULL REFERENCES artisan_participants(id) ON DELETE RESTRICT,
 title TEXT NOT NULL CHECK(length(title) BETWEEN 1 AND 160),
 object_key TEXT NOT NULL CHECK(length(object_key) BETWEEN 8 AND 240),
 visibility TEXT NOT NULL CHECK(visibility IN ('PRIVATE','CONSENT_REQUIRED')),
 public_consent INTEGER NOT NULL DEFAULT 0 CHECK(public_consent IN (0,1)),
 storefront_target TEXT CHECK(storefront_target IS NULL OR storefront_target IN ('CATHOLIC_CHRISTIAN','HEBREW_JEWISH')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 CHECK(public_consent=0 OR (visibility='CONSENT_REQUIRED' AND storefront_target IS NOT NULL))
);

CREATE TABLE IF NOT EXISTS artisan_recognitions(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 participant_id TEXT NOT NULL REFERENCES artisan_participants(id) ON DELETE RESTRICT,
 title TEXT NOT NULL CHECK(length(title) BETWEEN 1 AND 160),
 body_summary TEXT NOT NULL CHECK(length(body_summary) BETWEEN 1 AND 400),
 public_share_consent INTEGER NOT NULL DEFAULT 0 CHECK(public_share_consent IN (0,1)),
 comparison_rank INTEGER CHECK(comparison_rank IS NULL),
 status TEXT NOT NULL CHECK(status IN ('OFFERED','ACCEPTED','DECLINED_PUBLIC')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 CHECK(comparison_rank IS NULL)
);

CREATE TABLE IF NOT EXISTS artisan_support_surface_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN (
  'PUBLISH_BENEFITS_RESOURCE','GRANT_SUPPORT_ACCESS','REVOKE_SUPPORT_ACCESS','SEND_SUPPORT_MESSAGE',
  'ADD_PORTFOLIO_ITEM','SET_PORTFOLIO_CONSENT','OFFER_RECOGNITION','SET_RECOGNITION_CONSENT'
 )),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=8000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id)
);

CREATE TRIGGER IF NOT EXISTS artisan_support_surface_command_immutable_update
BEFORE UPDATE ON artisan_support_surface_commands
BEGIN
  SELECT RAISE(ABORT,'ARTISAN_SUPPORT_SURFACE_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS artisan_support_surface_command_immutable_delete
BEFORE DELETE ON artisan_support_surface_commands
BEGIN
  SELECT RAISE(ABORT,'ARTISAN_SUPPORT_SURFACE_COMMAND_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS artisan_benefits_status
ON artisan_benefits_resources(status);

CREATE INDEX IF NOT EXISTS artisan_support_grant_participant
ON artisan_support_grants(participant_id,status);

CREATE INDEX IF NOT EXISTS artisan_support_message_grant
ON artisan_support_messages(grant_id,created_at);

CREATE INDEX IF NOT EXISTS artisan_portfolio_participant
ON artisan_portfolio_items(participant_id,visibility);

CREATE INDEX IF NOT EXISTS artisan_recognition_participant
ON artisan_recognitions(participant_id,status);

CREATE INDEX IF NOT EXISTS artisan_support_surface_schema_v1
ON artisan_benefits_resources(id);
