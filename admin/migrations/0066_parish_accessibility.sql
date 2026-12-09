CREATE TABLE IF NOT EXISTS accessibility_facts(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 parish_public_id TEXT NOT NULL CHECK(length(parish_public_id) BETWEEN 8 AND 80),
 feature_category TEXT NOT NULL CHECK(feature_category IN (
  'ENTRANCE','SEATING','RESTROOM','SENSORY','COMMUNICATION','CONTACT','PARKING','OTHER'
 )),
 fact_summary TEXT NOT NULL CHECK(length(fact_summary) BETWEEN 1 AND 400),
 limitations_note TEXT NOT NULL DEFAULT '' CHECK(length(limitations_note)<=400),
 verified_on_date TEXT NOT NULL CHECK(verified_on_date GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]'),
 status TEXT NOT NULL CHECK(status IN ('DRAFT','PUBLISHED','ARCHIVED')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(parish_public_id,feature_category,fact_summary)
);

CREATE TABLE IF NOT EXISTS accessible_media(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 media_public_id TEXT NOT NULL CHECK(length(media_public_id) BETWEEN 8 AND 80),
 title TEXT NOT NULL CHECK(length(title) BETWEEN 1 AND 160),
 language_tag TEXT NOT NULL CHECK(length(language_tag) BETWEEN 2 AND 16),
 caption_status TEXT NOT NULL CHECK(caption_status IN ('NONE','DRAFT','PUBLISHED')),
 transcript_status TEXT NOT NULL CHECK(transcript_status IN ('NONE','DRAFT','PUBLISHED')),
 media_ref TEXT NOT NULL CHECK(length(media_ref) BETWEEN 8 AND 200),
 status TEXT NOT NULL CHECK(status IN ('DRAFT','PUBLISHED','ARCHIVED')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(media_public_id)
);

CREATE TABLE IF NOT EXISTS accommodation_requests(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 parish_public_id TEXT NOT NULL CHECK(length(parish_public_id) BETWEEN 8 AND 80),
 requester_subject TEXT NOT NULL CHECK(length(requester_subject) BETWEEN 8 AND 120),
 need_summary TEXT NOT NULL CHECK(length(need_summary) BETWEEN 1 AND 400),
 preferred_contact TEXT NOT NULL CHECK(length(preferred_contact) BETWEEN 1 AND 160),
 consent_version TEXT NOT NULL CHECK(length(consent_version) BETWEEN 1 AND 40),
 status TEXT NOT NULL CHECK(status IN ('SUBMITTED','IN_REVIEW','CONFIRMED','ALTERNATIVE_OFFERED','DECLINED','CANCELLED')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS parish_accessibility_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN ('PUBLISH_FACT','PUBLISH_MEDIA','SUBMIT_ACCOMMODATION')),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=4000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id)
);

CREATE TRIGGER IF NOT EXISTS parish_accessibility_command_immutable_update
BEFORE UPDATE ON parish_accessibility_commands
BEGIN
  SELECT RAISE(ABORT,'PARISH_ACCESSIBILITY_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS parish_accessibility_command_immutable_delete
BEFORE DELETE ON parish_accessibility_commands
BEGIN
  SELECT RAISE(ABORT,'PARISH_ACCESSIBILITY_COMMAND_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS accessibility_fact_parish_status
ON accessibility_facts(parish_public_id,status);

CREATE INDEX IF NOT EXISTS accessible_media_status
ON accessible_media(status,caption_status,transcript_status);

CREATE INDEX IF NOT EXISTS accommodation_request_requester
ON accommodation_requests(requester_subject,status);

CREATE INDEX IF NOT EXISTS parish_accessibility_schema_v1
ON accessibility_facts(id);
