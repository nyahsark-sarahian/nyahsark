CREATE TABLE IF NOT EXISTS vault_search_documents(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 project_id TEXT NOT NULL REFERENCES vault_projects(id) ON DELETE RESTRICT,
 document_id TEXT NOT NULL REFERENCES vault_documents(id) ON DELETE RESTRICT,
 version_id TEXT NOT NULL REFERENCES vault_document_versions(id) ON DELETE RESTRICT,
 title_norm TEXT NOT NULL CHECK(length(title_norm) BETWEEN 1 AND 160),
 permission_policy_version INTEGER NOT NULL DEFAULT 1 CHECK(typeof(permission_policy_version)='integer' AND permission_policy_version>=1),
 index_ref TEXT NOT NULL CHECK(length(index_ref) BETWEEN 8 AND 160),
 status TEXT NOT NULL CHECK(status IN ('ACTIVE','REMOVED')),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(document_id,version_id)
);

CREATE TABLE IF NOT EXISTS vault_search_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 project_id TEXT NOT NULL REFERENCES vault_projects(id) ON DELETE RESTRICT,
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN ('INDEX_DOCUMENT')),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=4000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id)
);

CREATE TRIGGER IF NOT EXISTS vault_search_command_immutable_update
BEFORE UPDATE ON vault_search_commands
BEGIN
  SELECT RAISE(ABORT,'VAULT_SEARCH_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS vault_search_command_immutable_delete
BEFORE DELETE ON vault_search_commands
BEGIN
  SELECT RAISE(ABORT,'VAULT_SEARCH_COMMAND_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS vault_search_project_title
ON vault_search_documents(project_id,title_norm,status);

CREATE INDEX IF NOT EXISTS vault_search_schema_v1
ON vault_search_documents(id);
