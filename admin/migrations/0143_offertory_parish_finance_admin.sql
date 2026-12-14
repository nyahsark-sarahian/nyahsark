-- OFF-34: parish staff fund close + scoped anonymized pledge/received reporting.
-- Expands donation command actions. Received cents stay 0 until payments are authorized.

CREATE TABLE IF NOT EXISTS offertory_donation_commands_v2(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 intent_id TEXT REFERENCES offertory_donation_intents(id) ON DELETE RESTRICT,
 fund_id TEXT REFERENCES offertory_funds(id) ON DELETE RESTRICT,
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN (
  'CREATE_FUND','CREATE_INTENT','CANCEL_INTENT','CLOSE_FUND','PARISH_FINANCE_REPORT'
 )),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=4000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id)
);

INSERT OR IGNORE INTO offertory_donation_commands_v2(
 id,intent_id,fund_id,request_id,request_hash,action,result_json,created_at
)
SELECT id,intent_id,fund_id,request_id,request_hash,action,result_json,created_at
FROM offertory_donation_commands;

DROP TRIGGER IF EXISTS offertory_donation_command_immutable_update;
DROP TRIGGER IF EXISTS offertory_donation_command_immutable_delete;
DROP TABLE IF EXISTS offertory_donation_commands;
ALTER TABLE offertory_donation_commands_v2 RENAME TO offertory_donation_commands;

CREATE TRIGGER IF NOT EXISTS offertory_donation_command_immutable_update
BEFORE UPDATE ON offertory_donation_commands
BEGIN
  SELECT RAISE(ABORT,'OFFERTORY_DONATION_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS offertory_donation_command_immutable_delete
BEFORE DELETE ON offertory_donation_commands
BEGIN
  SELECT RAISE(ABORT,'OFFERTORY_DONATION_COMMAND_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS offertory_parish_finance_admin_schema_v1
ON offertory_donation_commands(action);
