-- COM-31 / COM-T31: member privacy preferences plus sandbox production-health
-- alerts and rollback smoke without religious profiling.
-- Last-store preference never skips `/`. Live email/deploy/pay stay off.
-- Hebrew/Jewish goods are not invented.

CREATE TABLE IF NOT EXISTS commerce_privacy_preferences(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 account_subject TEXT NOT NULL CHECK(length(account_subject) BETWEEN 8 AND 120),
 marketing_opt_in INTEGER NOT NULL CHECK(marketing_opt_in IN (0,1)),
 directory_opt_in INTEGER NOT NULL CHECK(directory_opt_in IN (0,1)),
 reduced_motion_pref INTEGER NOT NULL CHECK(reduced_motion_pref IN (0,1)),
 last_storefront_preference TEXT CHECK(
   last_storefront_preference IS NULL
   OR last_storefront_preference='CATHOLIC_CHRISTIAN'
 ),
 skip_selector INTEGER NOT NULL CHECK(skip_selector=0),
 faith_inferred INTEGER NOT NULL CHECK(faith_inferred=0),
 religious_profile INTEGER NOT NULL CHECK(religious_profile=0),
 live_email_sent INTEGER NOT NULL CHECK(live_email_sent=0),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 updated_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(account_subject)
);

CREATE TABLE IF NOT EXISTS commerce_health_snapshots(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 account_subject TEXT NOT NULL CHECK(length(account_subject) BETWEEN 8 AND 120),
 status TEXT NOT NULL CHECK(status IN ('HEALTHY','DEGRADED','ROLLBACK_READY')),
 summary TEXT NOT NULL CHECK(length(summary) BETWEEN 1 AND 240),
 religious_profiling INTEGER NOT NULL CHECK(religious_profiling=0),
 faith_inferred INTEGER NOT NULL CHECK(faith_inferred=0),
 live_deploy_executed INTEGER NOT NULL CHECK(live_deploy_executed=0),
 live_email_sent INTEGER NOT NULL CHECK(live_email_sent=0),
 live_payment_executed INTEGER NOT NULL CHECK(live_payment_executed=0),
 dual_entry_retained INTEGER NOT NULL CHECK(dual_entry_retained=1),
 catholic_only_root INTEGER NOT NULL CHECK(catholic_only_root=0),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS commerce_health_alerts(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 account_subject TEXT NOT NULL CHECK(length(account_subject) BETWEEN 8 AND 120),
 kind TEXT NOT NULL CHECK(kind IN ('ACCESS','ISOLATION','ROLLBACK','PRIVACY','UNAUTHORIZED')),
 summary TEXT NOT NULL CHECK(length(summary) BETWEEN 1 AND 240),
 religious_profiling INTEGER NOT NULL CHECK(religious_profiling=0),
 faith_inferred INTEGER NOT NULL CHECK(faith_inferred=0),
 live_email_sent INTEGER NOT NULL CHECK(live_email_sent=0),
 live_deploy_executed INTEGER NOT NULL CHECK(live_deploy_executed=0),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS commerce_rollback_smokes(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 account_subject TEXT NOT NULL CHECK(length(account_subject) BETWEEN 8 AND 120),
 dual_entry_retained INTEGER NOT NULL CHECK(dual_entry_retained=1),
 catholic_only_root INTEGER NOT NULL CHECK(catholic_only_root=0),
 live_deploy_executed INTEGER NOT NULL CHECK(live_deploy_executed=0),
 live_email_sent INTEGER NOT NULL CHECK(live_email_sent=0),
 religious_profiling INTEGER NOT NULL CHECK(religious_profiling=0),
 summary TEXT NOT NULL CHECK(length(summary) BETWEEN 1 AND 240),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS commerce_privacy_health_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN (
   'SET_PREFERENCES','REVOKE_PREFERENCES','RECORD_SNAPSHOT','RECORD_ALERT','RECORD_ROLLBACK_SMOKE'
 )),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=4000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id)
);

CREATE TRIGGER IF NOT EXISTS commerce_privacy_health_command_immutable_update
BEFORE UPDATE ON commerce_privacy_health_commands
BEGIN
  SELECT RAISE(ABORT,'COMMERCE_PRIVACY_HEALTH_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS commerce_privacy_health_command_immutable_delete
BEFORE DELETE ON commerce_privacy_health_commands
BEGIN
  SELECT RAISE(ABORT,'COMMERCE_PRIVACY_HEALTH_COMMAND_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS commerce_privacy_health_schema_v1
ON commerce_privacy_health_commands(request_id);
