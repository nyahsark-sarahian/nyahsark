CREATE TABLE IF NOT EXISTS rosary_reminder_preferences(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 account_id TEXT NOT NULL UNIQUE REFERENCES rosary_accounts(id) ON DELETE RESTRICT,
 enabled INTEGER NOT NULL DEFAULT 0 CHECK(enabled IN (0,1)),
 cadence TEXT NOT NULL CHECK(cadence IN ('DAILY','WEEKLY','CUSTOM_OFF')),
 local_hour INTEGER NOT NULL CHECK(typeof(local_hour)='integer' AND local_hour>=0 AND local_hour<=23),
 timezone TEXT NOT NULL CHECK(length(timezone) BETWEEN 1 AND 64),
 channel TEXT NOT NULL CHECK(channel IN ('NONE','EMAIL','PUSH')),
 quiet_hours_start INTEGER CHECK(quiet_hours_start IS NULL OR (typeof(quiet_hours_start)='integer' AND quiet_hours_start>=0 AND quiet_hours_start<=23)),
 quiet_hours_end INTEGER CHECK(quiet_hours_end IS NULL OR (typeof(quiet_hours_end)='integer' AND quiet_hours_end>=0 AND quiet_hours_end<=23)),
 content_version INTEGER NOT NULL DEFAULT 1 CHECK(typeof(content_version)='integer' AND content_version>=1),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 updated_at INTEGER NOT NULL DEFAULT(unixepoch()),
 CHECK(
  (quiet_hours_start IS NULL AND quiet_hours_end IS NULL)
  OR (quiet_hours_start IS NOT NULL AND quiet_hours_end IS NOT NULL)
 )
);

CREATE TABLE IF NOT EXISTS rosary_reminder_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 preference_id TEXT NOT NULL REFERENCES rosary_reminder_preferences(id) ON DELETE RESTRICT,
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN ('UPSERT')),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=4000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(preference_id,request_id),
 UNIQUE(request_id)
);

CREATE TRIGGER IF NOT EXISTS rosary_reminder_command_immutable_update
BEFORE UPDATE ON rosary_reminder_commands
BEGIN
  SELECT RAISE(ABORT,'ROSARY_REMINDER_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS rosary_reminder_command_immutable_delete
BEFORE DELETE ON rosary_reminder_commands
BEGIN
  SELECT RAISE(ABORT,'ROSARY_REMINDER_COMMAND_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS rosary_reminder_preference_schema_v1
ON rosary_reminder_preferences(id);
