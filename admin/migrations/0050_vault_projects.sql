CREATE TABLE IF NOT EXISTS vault_projects(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 public_slug TEXT NOT NULL UNIQUE CHECK(length(public_slug) BETWEEN 2 AND 80 AND public_slug NOT GLOB '*[^a-z0-9-]*'),
 display_name TEXT NOT NULL CHECK(length(display_name) BETWEEN 1 AND 160),
 status TEXT NOT NULL CHECK(status IN ('ACTIVE','ARCHIVED','CLOSED')),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS vault_memberships(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 project_id TEXT NOT NULL REFERENCES vault_projects(id) ON DELETE RESTRICT,
 account_subject TEXT NOT NULL CHECK(length(account_subject) BETWEEN 8 AND 120),
 role TEXT NOT NULL CHECK(role IN ('OWNER','MEMBER','READER')),
 status TEXT NOT NULL CHECK(status IN ('ACTIVE','REVOKED')),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(project_id,account_subject)
);

CREATE TABLE IF NOT EXISTS vault_project_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 project_id TEXT NOT NULL REFERENCES vault_projects(id) ON DELETE RESTRICT,
 membership_id TEXT REFERENCES vault_memberships(id) ON DELETE RESTRICT,
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN ('CREATE_PROJECT','ADD_MEMBER')),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=4000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id)
);

CREATE TRIGGER IF NOT EXISTS vault_project_command_immutable_update
BEFORE UPDATE ON vault_project_commands
BEGIN
  SELECT RAISE(ABORT,'VAULT_PROJECT_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS vault_project_command_immutable_delete
BEFORE DELETE ON vault_project_commands
BEGIN
  SELECT RAISE(ABORT,'VAULT_PROJECT_COMMAND_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS vault_membership_subject
ON vault_memberships(account_subject,status);

CREATE INDEX IF NOT EXISTS vault_project_schema_v1
ON vault_projects(id);
