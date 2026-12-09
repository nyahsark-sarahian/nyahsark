CREATE TABLE IF NOT EXISTS rosary_accounts(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 account_subject TEXT NOT NULL UNIQUE CHECK(length(account_subject) BETWEEN 8 AND 120),
 display_name TEXT NOT NULL CHECK(length(display_name) BETWEEN 1 AND 120),
 preferred_language TEXT NOT NULL CHECK(length(preferred_language) BETWEEN 2 AND 16),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 status TEXT NOT NULL CHECK(status IN ('ACTIVE','SUSPENDED','CLOSED')),
 content_version INTEGER NOT NULL DEFAULT 1 CHECK(typeof(content_version)='integer' AND content_version>=1),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 updated_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS rosary_account_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 account_id TEXT NOT NULL REFERENCES rosary_accounts(id) ON DELETE RESTRICT,
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN ('CREATE')),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=4000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(account_id,request_id),
 UNIQUE(request_id)
);

CREATE TRIGGER IF NOT EXISTS rosary_account_command_immutable_update
BEFORE UPDATE ON rosary_account_commands
BEGIN
  SELECT RAISE(ABORT,'ROSARY_ACCOUNT_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS rosary_account_command_immutable_delete
BEFORE DELETE ON rosary_account_commands
BEGIN
  SELECT RAISE(ABORT,'ROSARY_ACCOUNT_COMMAND_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS rosary_account_subject
ON rosary_accounts(account_subject,status);

CREATE INDEX IF NOT EXISTS rosary_account_schema_v1
ON rosary_accounts(id);
