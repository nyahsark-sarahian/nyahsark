CREATE TABLE IF NOT EXISTS artisan_artifacts(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 submission_id TEXT NOT NULL UNIQUE REFERENCES artisan_submissions(id) ON DELETE RESTRICT,
 participant_id TEXT NOT NULL REFERENCES artisan_participants(id) ON DELETE RESTRICT,
 title TEXT NOT NULL CHECK(length(title) BETWEEN 1 AND 200),
 rights_status TEXT NOT NULL CHECK(rights_status IN ('PENDING','CLEARED','BLOCKED')),
 consent_status TEXT NOT NULL CHECK(consent_status IN ('NONE','ITEM_SPECIFIC','WITHDRAWN')),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS artisan_catalog_publications(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 artifact_id TEXT NOT NULL REFERENCES artisan_artifacts(id) ON DELETE RESTRICT,
 storefront_key TEXT NOT NULL CHECK(storefront_key IN ('CATHOLIC_CHRISTIAN','HEBREW_JEWISH')),
 status TEXT NOT NULL CHECK(status IN ('DRAFT','CONTENT_REVIEW','APPROVED','CHANGES_REQUIRED','REJECTED','CATALOG_APPROVED','PUBLISHED','UNPUBLISHED')),
 content_classification TEXT NOT NULL CHECK(content_classification IN ('NEUTRAL','CATHOLIC_RELIGIOUS','JEWISH_RELIGIOUS_CULTURAL')),
 public_title TEXT NOT NULL DEFAULT '' CHECK(length(public_title)<=200),
 content_version INTEGER NOT NULL DEFAULT 1 CHECK(typeof(content_version)='integer' AND content_version>=1),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(artifact_id,storefront_key)
);

CREATE TABLE IF NOT EXISTS artisan_catalog_bridge_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 artifact_id TEXT NOT NULL REFERENCES artisan_artifacts(id) ON DELETE RESTRICT,
 publication_id TEXT REFERENCES artisan_catalog_publications(id) ON DELETE RESTRICT,
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN ('CREATE_ARTIFACT','CREATE_PUBLICATION')),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=4000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id)
);

CREATE TRIGGER IF NOT EXISTS artisan_catalog_bridge_command_immutable_update
BEFORE UPDATE ON artisan_catalog_bridge_commands
BEGIN
  SELECT RAISE(ABORT,'ARTISAN_CATALOG_BRIDGE_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS artisan_catalog_bridge_command_immutable_delete
BEFORE DELETE ON artisan_catalog_bridge_commands
BEGIN
  SELECT RAISE(ABORT,'ARTISAN_CATALOG_BRIDGE_COMMAND_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS artisan_catalog_publication_queue
ON artisan_catalog_publications(storefront_key,status,created_at DESC);

CREATE INDEX IF NOT EXISTS artisan_catalog_bridge_schema_v1
ON artisan_artifacts(id);
