-- SRC-01-F031: Catholic Offertory communication and privacy preferences (OFF-31).
-- Live email stays off. Faith scope is Catholic-only. No Hebrew preference clone.

CREATE TABLE IF NOT EXISTS offertory_privacy_preferences(
 account_subject TEXT PRIMARY KEY CHECK(length(account_subject) BETWEEN 8 AND 120),
 privacy_visibility TEXT NOT NULL DEFAULT 'PRIVATE' CHECK(privacy_visibility IN (
  'PRIVATE','PARISH_VISIBLE','PUBLIC_ANONYMOUS'
 )),
 channel_preference TEXT NOT NULL DEFAULT 'IN_APP' CHECK(channel_preference IN ('IN_APP','NONE')),
 directory_display INTEGER NOT NULL DEFAULT 0 CHECK(directory_display IN (0,1)),
 marketing_opt_in INTEGER NOT NULL DEFAULT 0 CHECK(marketing_opt_in IN (0,1)),
 export_consent INTEGER NOT NULL DEFAULT 0 CHECK(export_consent IN (0,1)),
 consent_version TEXT NOT NULL CHECK(length(consent_version) BETWEEN 1 AND 40),
 content_version INTEGER NOT NULL DEFAULT 1 CHECK(typeof(content_version)='integer' AND content_version>=1),
 faith_scope TEXT NOT NULL DEFAULT 'CATHOLIC' CHECK(faith_scope='CATHOLIC'),
 live_email_enabled INTEGER NOT NULL DEFAULT 0 CHECK(live_email_enabled=0),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 updated_at INTEGER NOT NULL DEFAULT(unixepoch()),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS offertory_privacy_preference_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 account_subject TEXT NOT NULL CHECK(length(account_subject) BETWEEN 8 AND 120),
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN ('UPDATE_PRIVACY','REVOKE_PRIVACY')),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=4000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(account_subject,request_id),
 UNIQUE(request_id)
);

CREATE TRIGGER IF NOT EXISTS offertory_privacy_preference_command_immutable_update
BEFORE UPDATE ON offertory_privacy_preference_commands
BEGIN
  SELECT RAISE(ABORT,'OFFERTORY_PRIVACY_PREFERENCE_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS offertory_privacy_preference_command_immutable_delete
BEFORE DELETE ON offertory_privacy_preference_commands
BEGIN
  SELECT RAISE(ABORT,'OFFERTORY_PRIVACY_PREFERENCE_COMMAND_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS offertory_privacy_preference_updated
ON offertory_privacy_preferences(updated_at DESC);

CREATE INDEX IF NOT EXISTS offertory_privacy_preference_schema_v1
ON offertory_privacy_preferences(account_subject);
