CREATE TABLE IF NOT EXISTS vault_archives(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 project_id TEXT NOT NULL REFERENCES vault_projects(id) ON DELETE RESTRICT,
 document_id TEXT NOT NULL REFERENCES vault_documents(id) ON DELETE RESTRICT,
 version_id TEXT NOT NULL REFERENCES vault_document_versions(id) ON DELETE RESTRICT,
 reason TEXT NOT NULL CHECK(length(reason) BETWEEN 1 AND 400),
 authority_subject TEXT NOT NULL CHECK(length(authority_subject) BETWEEN 8 AND 120),
 state TEXT NOT NULL CHECK(state IN ('ARCHIVED','RESTORED')),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS vault_backup_manifests(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 project_id TEXT NOT NULL REFERENCES vault_projects(id) ON DELETE RESTRICT,
 manifest_ref TEXT NOT NULL CHECK(length(manifest_ref) BETWEEN 8 AND 160),
 object_count INTEGER NOT NULL CHECK(typeof(object_count)='integer' AND object_count>=0 AND object_count<=1000000),
 verified_at INTEGER,
 verification_state TEXT NOT NULL CHECK(verification_state IN ('RECORDED','VERIFIED','FAILED')),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS vault_archive_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 project_id TEXT NOT NULL REFERENCES vault_projects(id) ON DELETE RESTRICT,
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN ('ARCHIVE_DOCUMENT','RESTORE_DOCUMENT','RECORD_BACKUP','VERIFY_BACKUP')),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=4000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id)
);

CREATE TRIGGER IF NOT EXISTS vault_archive_command_immutable_update
BEFORE UPDATE ON vault_archive_commands
BEGIN
  SELECT RAISE(ABORT,'VAULT_ARCHIVE_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS vault_archive_command_immutable_delete
BEFORE DELETE ON vault_archive_commands
BEGIN
  SELECT RAISE(ABORT,'VAULT_ARCHIVE_COMMAND_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS vault_archive_document_state
ON vault_archives(project_id,document_id,state);

CREATE INDEX IF NOT EXISTS vault_backup_project_state
ON vault_backup_manifests(project_id,verification_state);

CREATE INDEX IF NOT EXISTS vault_archive_schema_v1
ON vault_archives(id);
