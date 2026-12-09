CREATE TABLE IF NOT EXISTS commerce_mto_delay_notices(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 reservation_id TEXT NOT NULL REFERENCES commerce_mto_reservations(id) ON DELETE RESTRICT,
 storefront_id TEXT NOT NULL REFERENCES commerce_storefronts(id) ON DELETE RESTRICT,
 previous_promise_date TEXT NOT NULL CHECK(length(previous_promise_date)=10),
 new_promise_date TEXT NOT NULL CHECK(length(new_promise_date)=10 AND new_promise_date>previous_promise_date),
 reason_code TEXT NOT NULL CHECK(reason_code IN ('MATERIAL_DELAY','CAPACITY_SHIFT','QUALITY_HOLD','CARRIER_DELAY')),
 staff_task_status TEXT NOT NULL CHECK(staff_task_status IN ('OPEN','ACKNOWLEDGED','RESOLVED')),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 CHECK(storefront_id='00000000-0000-5100-8000-000000000001'),
 UNIQUE(reservation_id,new_promise_date)
);

CREATE TABLE IF NOT EXISTS commerce_mto_delay_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN ('RECORD_PROMISE_DELAY')),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=8000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id)
);

CREATE TRIGGER IF NOT EXISTS commerce_mto_delay_command_immutable_update
BEFORE UPDATE ON commerce_mto_delay_commands
BEGIN
  SELECT RAISE(ABORT,'MTO_DELAY_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS commerce_mto_delay_command_immutable_delete
BEFORE DELETE ON commerce_mto_delay_commands
BEGIN
  SELECT RAISE(ABORT,'MTO_DELAY_COMMAND_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS commerce_mto_delay_notice_task
ON commerce_mto_delay_notices(staff_task_status,created_at);

CREATE INDEX IF NOT EXISTS commerce_mto_delay_notice_schema_v1
ON commerce_mto_delay_notices(reservation_id);
