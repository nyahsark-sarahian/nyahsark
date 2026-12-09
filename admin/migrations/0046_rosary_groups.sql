CREATE TABLE IF NOT EXISTS rosary_groups(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 public_slug TEXT NOT NULL UNIQUE CHECK(length(public_slug) BETWEEN 2 AND 80 AND public_slug NOT GLOB '*[^a-z0-9-]*'),
 display_name TEXT NOT NULL CHECK(length(display_name) BETWEEN 1 AND 160),
 group_kind TEXT NOT NULL CHECK(group_kind IN ('PRIVATE','PARISH','ORGANIZATION')),
 creator_account_id TEXT NOT NULL REFERENCES rosary_accounts(id) ON DELETE RESTRICT,
 status TEXT NOT NULL CHECK(status IN ('ACTIVE','SUSPENDED','CLOSED')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS rosary_group_memberships(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 group_id TEXT NOT NULL REFERENCES rosary_groups(id) ON DELETE RESTRICT,
 account_id TEXT NOT NULL REFERENCES rosary_accounts(id) ON DELETE RESTRICT,
 role TEXT NOT NULL CHECK(role IN ('OWNER','MEMBER')),
 status TEXT NOT NULL CHECK(status IN ('ACTIVE','LEFT','REMOVED')),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(group_id,account_id)
);

CREATE TABLE IF NOT EXISTS rosary_group_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 group_id TEXT NOT NULL REFERENCES rosary_groups(id) ON DELETE RESTRICT,
 membership_id TEXT REFERENCES rosary_group_memberships(id) ON DELETE RESTRICT,
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN ('CREATE_GROUP','JOIN_GROUP')),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=4000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id)
);

CREATE TRIGGER IF NOT EXISTS rosary_group_command_immutable_update
BEFORE UPDATE ON rosary_group_commands
BEGIN
  SELECT RAISE(ABORT,'ROSARY_GROUP_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS rosary_group_command_immutable_delete
BEFORE DELETE ON rosary_group_commands
BEGIN
  SELECT RAISE(ABORT,'ROSARY_GROUP_COMMAND_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS rosary_group_kind_status
ON rosary_groups(group_kind,status,display_name);

CREATE INDEX IF NOT EXISTS rosary_group_schema_v1
ON rosary_groups(id);
