-- COM-21 / SRC-05-F021: Catholic snapshot order confirmations.
-- One EMAIL_OUTBOX row per 0167 paid order. Retry does not duplicate.
-- Live email stays off. Hebrew orders are not invented.

CREATE TABLE IF NOT EXISTS commerce_snapshot_confirmation_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN (
  'QUEUE_SNAPSHOT_CONFIRMATION','RETRY_SNAPSHOT_CONFIRMATION'
 )),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=4000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id)
);

CREATE TRIGGER IF NOT EXISTS commerce_snapshot_confirmation_command_immutable_update
BEFORE UPDATE ON commerce_snapshot_confirmation_commands
BEGIN
  SELECT RAISE(ABORT,'COMMERCE_SNAPSHOT_CONFIRMATION_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS commerce_snapshot_confirmation_command_immutable_delete
BEFORE DELETE ON commerce_snapshot_confirmation_commands
BEGIN
  SELECT RAISE(ABORT,'COMMERCE_SNAPSHOT_CONFIRMATION_COMMAND_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS commerce_snapshot_confirmation_schema_v1
ON commerce_snapshot_confirmation_commands(request_id);
