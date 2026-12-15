-- BE-ROS-09: Rosary organization role grants with last-owner protection (v5).
-- Finance fields are compartmented; non-finance roles cannot read finance summary.

CREATE TABLE IF NOT EXISTS rosary_organizations(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 public_slug TEXT NOT NULL UNIQUE CHECK(length(public_slug) BETWEEN 2 AND 80 AND public_slug NOT GLOB '*[^a-z0-9-]*'),
 display_name TEXT NOT NULL CHECK(length(display_name) BETWEEN 1 AND 160),
 status TEXT NOT NULL CHECK(status IN ('ACTIVE','SUSPENDED','CLOSED')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS rosary_organization_role_grants(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 organization_id TEXT NOT NULL REFERENCES rosary_organizations(id) ON DELETE RESTRICT,
 account_id TEXT NOT NULL REFERENCES rosary_accounts(id) ON DELETE RESTRICT,
 role_code TEXT NOT NULL CHECK(role_code IN ('OWNER','STEWARD','COORDINATOR','FINANCE')),
 status TEXT NOT NULL CHECK(status IN ('ACTIVE','REVOKED')),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 updated_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(organization_id,account_id,role_code)
);

CREATE TABLE IF NOT EXISTS rosary_organization_finance_summaries(
 organization_id TEXT PRIMARY KEY REFERENCES rosary_organizations(id) ON DELETE RESTRICT,
 sandbox_balance_minor INTEGER NOT NULL CHECK(typeof(sandbox_balance_minor)='integer'),
 currency TEXT NOT NULL CHECK(length(currency)=3 AND currency GLOB '[A-Z][A-Z][A-Z]'),
 live_payment_executed INTEGER NOT NULL DEFAULT 0 CHECK(live_payment_executed=0),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 updated_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS rosary_organization_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN (
  'REGISTER_ORGANIZATION','GRANT_ROLE','REVOKE_ROLE','READ_FINANCE_SUMMARY'
 )),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=6000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id)
);

CREATE TRIGGER IF NOT EXISTS rosary_organization_command_immutable_update
BEFORE UPDATE ON rosary_organization_commands
BEGIN
  SELECT RAISE(ABORT,'ROSARY_ORGANIZATION_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS rosary_organization_command_immutable_delete
BEFORE DELETE ON rosary_organization_commands
BEGIN
  SELECT RAISE(ABORT,'ROSARY_ORGANIZATION_COMMAND_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS rosary_organization_grant_org
ON rosary_organization_role_grants(organization_id,status,role_code);

CREATE INDEX IF NOT EXISTS rosary_organization_schema_v1
ON rosary_organizations(id);