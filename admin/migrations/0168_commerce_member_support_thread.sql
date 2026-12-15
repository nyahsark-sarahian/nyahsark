-- Expand support command actions for signed-in Catholic member/admin
-- in-app support threads (SRC-05-F023 / COM-23). Live email and live
-- refund stay off. Cases remain Catholic-only.
CREATE TABLE IF NOT EXISTS commerce_order_support_commands_v3(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN (
  'QUEUE_CONFIRMATION','OPEN_SUPPORT_CASE','ADD_SUPPORT_MESSAGE',
  'REQUEST_REFUND','APPROVE_REFUND','CREATE_SHIPMENT',
  'OPEN_PUBLIC_SUPPORT_CASE','ADD_PUBLIC_SUPPORT_MESSAGE',
  'OPEN_MEMBER_SUPPORT_CASE','ADD_MEMBER_SUPPORT_MESSAGE','RESOLVE_SUPPORT_CASE'
 )),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=8000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id)
);

INSERT OR IGNORE INTO commerce_order_support_commands_v3(
 id,request_id,request_hash,action,result_json,created_at
)
SELECT id,request_id,request_hash,action,result_json,created_at
FROM commerce_order_support_commands;

DROP TRIGGER IF EXISTS commerce_order_support_command_immutable_update;
DROP TRIGGER IF EXISTS commerce_order_support_command_immutable_delete;
DROP TABLE IF EXISTS commerce_order_support_commands;
ALTER TABLE commerce_order_support_commands_v3 RENAME TO commerce_order_support_commands;

CREATE TRIGGER IF NOT EXISTS commerce_order_support_command_immutable_update
BEFORE UPDATE ON commerce_order_support_commands
BEGIN
  SELECT RAISE(ABORT,'ORDER_SUPPORT_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS commerce_order_support_command_immutable_delete
BEFORE DELETE ON commerce_order_support_commands
BEGIN
  SELECT RAISE(ABORT,'ORDER_SUPPORT_COMMAND_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS commerce_order_support_public_case_schema_v1
ON commerce_order_support_commands(action);
CREATE INDEX IF NOT EXISTS commerce_order_support_member_case_schema_v1
ON commerce_order_support_commands(action);
