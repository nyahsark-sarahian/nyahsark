CREATE TABLE IF NOT EXISTS manuscript_works(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 public_slug TEXT NOT NULL CHECK(length(public_slug) BETWEEN 3 AND 80),
 title TEXT NOT NULL CHECK(length(title) BETWEEN 1 AND 160),
 rights_label TEXT NOT NULL CHECK(length(rights_label) BETWEEN 1 AND 160),
 provenance_label TEXT NOT NULL CHECK(length(provenance_label) BETWEEN 1 AND 400),
 source_altered INTEGER NOT NULL CHECK(source_altered=0),
 status TEXT NOT NULL CHECK(status IN ('INGESTING','QC','READY','ARCHIVED')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(public_slug)
);

CREATE TABLE IF NOT EXISTS manuscript_pages(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 manuscript_id TEXT NOT NULL REFERENCES manuscript_works(id) ON DELETE RESTRICT,
 page_order INTEGER NOT NULL CHECK(typeof(page_order)='integer' AND page_order BETWEEN 1 AND 100000),
 color_label TEXT NOT NULL CHECK(length(color_label) BETWEEN 1 AND 80),
 scale_label TEXT NOT NULL CHECK(length(scale_label) BETWEEN 1 AND 80),
 image_hash TEXT NOT NULL CHECK(length(image_hash)=64 AND image_hash NOT GLOB '*[^0-9a-f]*'),
 status TEXT NOT NULL CHECK(status IN ('CAPTURED','QC_PASSED','QC_FAILED')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(manuscript_id,page_order)
);

CREATE TABLE IF NOT EXISTS manuscript_transcriptions(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 page_id TEXT NOT NULL REFERENCES manuscript_pages(id) ON DELETE RESTRICT,
 diplomatic_text TEXT NOT NULL CHECK(length(diplomatic_text) BETWEEN 1 AND 4000),
 normalized_text TEXT NOT NULL CHECK(length(normalized_text) BETWEEN 1 AND 4000),
 uncertainty_note TEXT NOT NULL CHECK(length(uncertainty_note) BETWEEN 1 AND 400),
 machine_suggestion_only INTEGER NOT NULL CHECK(machine_suggestion_only=1),
 human_verified INTEGER NOT NULL CHECK(human_verified IN (0,1)),
 status TEXT NOT NULL CHECK(status IN ('DRAFT','VERIFIED','REJECTED')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS manuscript_translations(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 transcription_id TEXT NOT NULL REFERENCES manuscript_transcriptions(id) ON DELETE RESTRICT,
 language_label TEXT NOT NULL CHECK(length(language_label) BETWEEN 1 AND 80),
 translation_text TEXT NOT NULL CHECK(length(translation_text) BETWEEN 1 AND 4000),
 uncertainty_note TEXT NOT NULL CHECK(length(uncertainty_note) BETWEEN 1 AND 400),
 illegible_claim INTEGER NOT NULL CHECK(illegible_claim=0),
 human_reviewed INTEGER NOT NULL CHECK(human_reviewed IN (0,1)),
 status TEXT NOT NULL CHECK(status IN ('DRAFT','REVIEWED','REJECTED')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS manuscript_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN (
  'INGEST_MANUSCRIPT','CAPTURE_PAGE','RECORD_TRANSCRIPTION','VERIFY_TRANSCRIPTION','CREATE_TRANSLATION'
 )),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=8000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id)
);

CREATE TRIGGER IF NOT EXISTS manuscript_command_immutable_update
BEFORE UPDATE ON manuscript_commands
BEGIN
  SELECT RAISE(ABORT,'MANUSCRIPT_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS manuscript_command_immutable_delete
BEFORE DELETE ON manuscript_commands
BEGIN
  SELECT RAISE(ABORT,'MANUSCRIPT_COMMAND_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS manuscript_work_status
ON manuscript_works(status);

CREATE INDEX IF NOT EXISTS manuscript_page_order
ON manuscript_pages(manuscript_id,page_order);

CREATE INDEX IF NOT EXISTS manuscript_transcription_page
ON manuscript_transcriptions(page_id,status);

CREATE INDEX IF NOT EXISTS manuscript_translation_transcription
ON manuscript_translations(transcription_id,status);

CREATE INDEX IF NOT EXISTS manuscript_schema_v1
ON manuscript_works(id);
