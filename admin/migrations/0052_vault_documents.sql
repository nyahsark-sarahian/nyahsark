CREATE TABLE IF NOT EXISTS vault_documents(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 project_id TEXT NOT NULL REFERENCES vault_projects(id) ON DELETE RESTRICT,
 folder_id TEXT REFERENCES vault_folders(id) ON DELETE RESTRICT,
 title TEXT NOT NULL CHECK(length(title) BETWEEN 1 AND 160),
 status TEXT NOT NULL CHECK(status IN ('ACTIVE','ARCHIVED')),
 current_version INTEGER NOT NULL DEFAULT 1 CHECK(typeof(current_version)='integer' AND current_version>=1),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS vault_document_versions(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 document_id TEXT NOT NULL REFERENCES vault_documents(id) ON DELETE RESTRICT,
 project_id TEXT NOT NULL REFERENCES vault_projects(id) ON DELETE RESTRICT,
 version_number INTEGER NOT NULL CHECK(typeof(version_number)='integer' AND version_number>=1),
 object_key TEXT NOT NULL CHECK(length(object_key) BETWEEN 8 AND 200),
 mime_type TEXT NOT NULL CHECK(length(mime_type) BETWEEN 3 AND 120),
 byte_size INTEGER NOT NULL CHECK(typeof(byte_size)='integer' AND byte_size>=1 AND byte_size<=104857600),
 uploaded_by_subject TEXT NOT NULL CHECK(length(uploaded_by_subject) BETWEEN 8 AND 120),
 approval_state TEXT NOT NULL CHECK(approval_state IN ('DRAFT','SUBMITTED','APPROVED','REJECTED')),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(document_id,version_number)
);

CREATE TABLE IF NOT EXISTS vault_document_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 project_id TEXT NOT NULL REFERENCES vault_projects(id) ON DELETE RESTRICT,
 document_id TEXT NOT NULL REFERENCES vault_documents(id) ON DELETE RESTRICT,
 version_id TEXT REFERENCES vault_document_versions(id) ON DELETE RESTRICT,
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN ('CREATE_DOCUMENT','SUBMIT_VERSION')),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=4000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id)
);

CREATE TRIGGER IF NOT EXISTS vault_document_command_immutable_update
BEFORE UPDATE ON vault_document_commands
BEGIN
  SELECT RAISE(ABORT,'VAULT_DOCUMENT_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS vault_document_command_immutable_delete
BEFORE DELETE ON vault_document_commands
BEGIN
  SELECT RAISE(ABORT,'VAULT_DOCUMENT_COMMAND_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS vault_document_project
ON vault_documents(project_id,folder_id,status);

CREATE INDEX IF NOT EXISTS vault_document_schema_v1
ON vault_documents(id);
