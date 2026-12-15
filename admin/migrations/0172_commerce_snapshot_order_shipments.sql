-- COM-22 / SRC-05-F022: Catholic snapshot shipment tracking.
-- Recorded tracking only. No invented numbers. No live carrier API.
-- Hebrew orders are not invented.

CREATE TABLE IF NOT EXISTS commerce_snapshot_shipment_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN ('CREATE_SNAPSHOT_SHIPMENT')),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=4000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id)
);

CREATE TRIGGER IF NOT EXISTS commerce_snapshot_shipment_command_immutable_update
BEFORE UPDATE ON commerce_snapshot_shipment_commands
BEGIN
  SELECT RAISE(ABORT,'COMMERCE_SNAPSHOT_SHIPMENT_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS commerce_snapshot_shipment_command_immutable_delete
BEFORE DELETE ON commerce_snapshot_shipment_commands
BEGIN
  SELECT RAISE(ABORT,'COMMERCE_SNAPSHOT_SHIPMENT_COMMAND_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS commerce_snapshot_shipment_schema_v1
ON commerce_snapshot_shipment_commands(request_id);
