CREATE TABLE IF NOT EXISTS member_accounts(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 account_subject TEXT NOT NULL UNIQUE CHECK(length(account_subject) BETWEEN 8 AND 120 AND account_subject GLOB 'member-*' AND account_subject NOT GLOB '*[^A-Za-z0-9._:-]*'),
 handle TEXT NOT NULL UNIQUE CHECK(length(handle) BETWEEN 3 AND 48 AND handle GLOB '[a-z][a-z0-9-]*' AND handle NOT GLOB '*--*'),
 provider TEXT NOT NULL CHECK(provider IN ('LOCAL_ARGON2ID','MANAGED_SUPABASE')),
 provider_subject TEXT UNIQUE CHECK(provider_subject IS NULL OR (length(provider_subject) BETWEEN 8 AND 120 AND provider_subject NOT GLOB '*[^A-Za-z0-9._:-]*')),
 status TEXT NOT NULL CHECK(status='ACTIVE'),
 must_change_password INTEGER NOT NULL CHECK(must_change_password IN (0,1)),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 updated_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS member_credentials(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 account_id TEXT NOT NULL REFERENCES member_accounts(id) ON DELETE RESTRICT,
 algorithm TEXT NOT NULL CHECK(algorithm='ARGON2ID'),
 salt TEXT NOT NULL UNIQUE CHECK(length(salt) BETWEEN 16 AND 64 AND salt NOT GLOB '*[^A-Za-z0-9+/]*'),
 phc_hash TEXT NOT NULL CHECK(length(phc_hash) BETWEEN 48 AND 255 AND phc_hash GLOB '$argon2id$v=19$*'),
 active INTEGER NOT NULL CHECK(active IN (0,1)),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS member_role_assignments(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 account_id TEXT NOT NULL REFERENCES member_accounts(id) ON DELETE RESTRICT,
 role TEXT NOT NULL CHECK(role IN ('OWNER_SUPERADMIN','BUYER','MAKER','CONTRIBUTOR','PARISH_OPERATOR','REVIEWER','SUPPORT')),
 status TEXT NOT NULL CHECK(status='ACTIVE'),
 granted_by TEXT NOT NULL CHECK(length(granted_by) BETWEEN 8 AND 120),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(account_id,role)
);

CREATE TABLE IF NOT EXISTS member_sessions(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 account_id TEXT NOT NULL REFERENCES member_accounts(id) ON DELETE RESTRICT,
 token_hash TEXT NOT NULL UNIQUE CHECK(length(token_hash)=64 AND token_hash NOT GLOB '*[^0-9a-f]*'),
 expires_at INTEGER NOT NULL CHECK(typeof(expires_at)='integer' AND expires_at>0),
 revoked INTEGER NOT NULL DEFAULT 0 CHECK(revoked IN (0,1)),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS member_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 account_id TEXT REFERENCES member_accounts(id) ON DELETE RESTRICT,
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN ('BOOTSTRAP','CREATE_MEMBER','SIGN_IN','SIGN_OUT','PASSWORD_CHANGE','ROLE_GRANT')),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=4000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id)
);

CREATE TABLE IF NOT EXISTS member_audit_events(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 account_id TEXT REFERENCES member_accounts(id) ON DELETE RESTRICT,
 action TEXT NOT NULL CHECK(action IN ('BOOTSTRAP','CREATE_MEMBER','SIGN_IN','SIGN_OUT','PASSWORD_CHANGE','ROLE_GRANT','AUTH_DENIED','HOME_DENIED','SESSION_ISSUE')),
 actor_subject TEXT NOT NULL CHECK(length(actor_subject) BETWEEN 6 AND 120),
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=4000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TRIGGER IF NOT EXISTS member_command_immutable_update
BEFORE UPDATE ON member_commands
BEGIN
  SELECT RAISE(ABORT,'MEMBER_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS member_command_immutable_delete
BEFORE DELETE ON member_commands
BEGIN
  SELECT RAISE(ABORT,'MEMBER_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS member_audit_immutable_update
BEFORE UPDATE ON member_audit_events
BEGIN
  SELECT RAISE(ABORT,'MEMBER_AUDIT_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS member_audit_immutable_delete
BEFORE DELETE ON member_audit_events
BEGIN
  SELECT RAISE(ABORT,'MEMBER_AUDIT_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS member_account_handle
ON member_accounts(handle,status);

CREATE INDEX IF NOT EXISTS member_credential_account
ON member_credentials(account_id,active);

CREATE INDEX IF NOT EXISTS member_role_account
ON member_role_assignments(account_id,status);

CREATE INDEX IF NOT EXISTS member_session_hash
ON member_sessions(token_hash,revoked,expires_at);

CREATE INDEX IF NOT EXISTS member_identity_schema_v1
ON member_accounts(id);
