CREATE TABLE IF NOT EXISTS family_archive_records(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 family_id TEXT NOT NULL REFERENCES family_spaces(id) ON DELETE RESTRICT,
 person_id TEXT REFERENCES family_people(id) ON DELETE RESTRICT,
 record_type TEXT NOT NULL CHECK(record_type IN (
   'BIRTH','MARRIAGE','DEATH','DIPLOMA','CERTIFICATE','ACCOMPLISHMENT','PHOTO','VIDEO','OTHER'
 )),
 title TEXT NOT NULL CHECK(length(title) BETWEEN 1 AND 160),
 object_key TEXT CHECK(object_key IS NULL OR length(object_key) BETWEEN 8 AND 200),
 note TEXT NOT NULL CHECK(length(note) BETWEEN 1 AND 400),
 uploaded_by_subject TEXT NOT NULL CHECK(length(uploaded_by_subject) BETWEEN 8 AND 120),
 status TEXT NOT NULL CHECK(status IN ('ACTIVE','ARCHIVED')),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS family_archive_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 family_id TEXT NOT NULL REFERENCES family_spaces(id) ON DELETE RESTRICT,
 record_id TEXT NOT NULL REFERENCES family_archive_records(id) ON DELETE RESTRICT,
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN ('CREATE_RECORD')),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=4000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id)
);

CREATE TRIGGER IF NOT EXISTS family_archive_command_immutable_update
BEFORE UPDATE ON family_archive_commands
BEGIN
  SELECT RAISE(ABORT,'FAMILY_ARCHIVE_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS family_archive_command_immutable_delete
BEFORE DELETE ON family_archive_commands
BEGIN
  SELECT RAISE(ABORT,'FAMILY_ARCHIVE_COMMAND_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS family_archive_family_type
ON family_archive_records(family_id,record_type,status);

CREATE INDEX IF NOT EXISTS family_archive_schema_v1
ON family_archive_records(id);
