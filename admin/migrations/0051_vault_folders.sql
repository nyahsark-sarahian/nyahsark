CREATE TABLE IF NOT EXISTS vault_folders(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 project_id TEXT NOT NULL REFERENCES vault_projects(id) ON DELETE RESTRICT,
 parent_id TEXT REFERENCES vault_folders(id) ON DELETE RESTRICT,
 display_name TEXT NOT NULL CHECK(length(display_name) BETWEEN 1 AND 160),
 status TEXT NOT NULL CHECK(status IN ('ACTIVE','ARCHIVED')),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS vault_folder_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 project_id TEXT NOT NULL REFERENCES vault_projects(id) ON DELETE RESTRICT,
 folder_id TEXT NOT NULL REFERENCES vault_folders(id) ON DELETE RESTRICT,
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN ('CREATE')),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=4000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id)
);

CREATE TRIGGER IF NOT EXISTS vault_folder_command_immutable_update
BEFORE UPDATE ON vault_folder_commands
BEGIN
  SELECT RAISE(ABORT,'VAULT_FOLDER_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS vault_folder_command_immutable_delete
BEFORE DELETE ON vault_folder_commands
BEGIN
  SELECT RAISE(ABORT,'VAULT_FOLDER_COMMAND_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS vault_folder_project
ON vault_folders(project_id,parent_id,display_name);

CREATE INDEX IF NOT EXISTS vault_folder_schema_v1
ON vault_folders(id);
