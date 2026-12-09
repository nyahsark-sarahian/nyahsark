CREATE TABLE IF NOT EXISTS artisan_applications(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 contact_ciphertext BLOB NOT NULL CHECK(length(contact_ciphertext) BETWEEN 16 AND 4096),
 contact_nonce BLOB NOT NULL CHECK(length(contact_nonce)=12),
 preferred_language TEXT NOT NULL CHECK(length(preferred_language) BETWEEN 2 AND 16),
 communication_preference TEXT NOT NULL CHECK(communication_preference IN ('email','phone','assisted')),
 interests_json TEXT NOT NULL CHECK(json_valid(interests_json) AND length(interests_json)<=4000),
 accommodations_note TEXT NOT NULL DEFAULT '' CHECK(length(accommodations_note)<=2000),
 consent_version TEXT NOT NULL CHECK(length(consent_version) BETWEEN 1 AND 80),
 status TEXT NOT NULL CHECK(status IN ('RECEIVED','UNDER_REVIEW','NEEDS_INFO','ACCEPTED','DECLINED','WITHDRAWN')),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 updated_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id)
);

CREATE TABLE IF NOT EXISTS artisan_application_events(
 id INTEGER PRIMARY KEY AUTOINCREMENT,
 application_id TEXT NOT NULL REFERENCES artisan_applications(id) ON DELETE RESTRICT,
 actor TEXT NOT NULL CHECK(length(actor) BETWEEN 1 AND 160),
 action TEXT NOT NULL CHECK(length(action) BETWEEN 1 AND 80),
 details_json TEXT NOT NULL DEFAULT '{}' CHECK(json_valid(details_json)),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TRIGGER IF NOT EXISTS artisan_application_immutable_update
BEFORE UPDATE ON artisan_applications
WHEN NEW.id<>OLD.id
 OR NEW.request_id<>OLD.request_id
 OR NEW.request_hash<>OLD.request_hash
 OR NEW.contact_ciphertext<>OLD.contact_ciphertext
 OR NEW.contact_nonce<>OLD.contact_nonce
 OR NEW.preferred_language<>OLD.preferred_language
 OR NEW.communication_preference<>OLD.communication_preference
 OR NEW.interests_json<>OLD.interests_json
 OR NEW.accommodations_note<>OLD.accommodations_note
 OR NEW.consent_version<>OLD.consent_version
 OR NEW.created_at<>OLD.created_at
BEGIN
  SELECT RAISE(ABORT,'ARTISAN_APPLICATION_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS artisan_application_event_immutable_update
BEFORE UPDATE ON artisan_application_events
BEGIN
  SELECT RAISE(ABORT,'ARTISAN_APPLICATION_EVENT_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS artisan_application_event_immutable_delete
BEFORE DELETE ON artisan_application_events
BEGIN
  SELECT RAISE(ABORT,'ARTISAN_APPLICATION_EVENT_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS artisan_application_status
ON artisan_applications(status,created_at DESC);

CREATE INDEX IF NOT EXISTS artisan_application_schema_v1
ON artisan_applications(id);
