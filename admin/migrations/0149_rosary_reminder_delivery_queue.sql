-- BE-ROS reminder delivery queue (v5). Live push/email stay blocked.

CREATE TABLE IF NOT EXISTS rosary_reminder_delivery_jobs(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 preference_id TEXT NOT NULL REFERENCES rosary_reminder_preferences(id) ON DELETE RESTRICT,
 account_id TEXT NOT NULL REFERENCES rosary_accounts(id) ON DELETE RESTRICT,
 channel TEXT NOT NULL CHECK(channel IN ('EMAIL','PUSH')),
 scheduled_for INTEGER NOT NULL CHECK(typeof(scheduled_for)='integer' AND scheduled_for>=0),
 status TEXT NOT NULL CHECK(status IN ('QUEUED','SUPPRESSED_QUIET_HOURS','BLOCKED_LIVE','FAILED')),
 live_push_sent INTEGER NOT NULL DEFAULT 0 CHECK(live_push_sent=0),
 live_email_sent INTEGER NOT NULL DEFAULT 0 CHECK(live_email_sent=0),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS rosary_reminder_delivery_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN ('ENQUEUE','RUN_DELIVERY')),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=4000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id)
);

CREATE TRIGGER IF NOT EXISTS rosary_reminder_delivery_command_immutable_update
BEFORE UPDATE ON rosary_reminder_delivery_commands
BEGIN
  SELECT RAISE(ABORT,'ROSARY_REMINDER_DELIVERY_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS rosary_reminder_delivery_command_immutable_delete
BEFORE DELETE ON rosary_reminder_delivery_commands
BEGIN
  SELECT RAISE(ABORT,'ROSARY_REMINDER_DELIVERY_COMMAND_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS rosary_reminder_delivery_job_schedule
ON rosary_reminder_delivery_jobs(status,scheduled_for);

CREATE INDEX IF NOT EXISTS rosary_reminder_delivery_schema_v1
ON rosary_reminder_delivery_jobs(id);
