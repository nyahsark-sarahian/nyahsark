CREATE TABLE IF NOT EXISTS commerce_mto_delay_acknowledgements(
 notice_id TEXT PRIMARY KEY REFERENCES commerce_mto_delay_notices(id) ON DELETE RESTRICT,
 storefront_id TEXT NOT NULL REFERENCES commerce_storefronts(id) ON DELETE RESTRICT,
 actor_hash TEXT NOT NULL CHECK(length(actor_hash)=64 AND actor_hash NOT GLOB '*[^0-9a-f]*'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 acknowledged_at INTEGER NOT NULL DEFAULT(unixepoch()),
 CHECK(storefront_id='00000000-0000-5100-8000-000000000001')
);

CREATE TABLE IF NOT EXISTS commerce_mto_delay_ack_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN ('ACKNOWLEDGE_PROMISE_DELAY')),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=8000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id)
);

CREATE TRIGGER IF NOT EXISTS commerce_mto_delay_ack_command_immutable_update
BEFORE UPDATE ON commerce_mto_delay_ack_commands
BEGIN
  SELECT RAISE(ABORT,'MTO_DELAY_ACK_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS commerce_mto_delay_ack_command_immutable_delete
BEFORE DELETE ON commerce_mto_delay_ack_commands
BEGIN
  SELECT RAISE(ABORT,'MTO_DELAY_ACK_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS commerce_mto_delay_ack_immutable_update
BEFORE UPDATE ON commerce_mto_delay_acknowledgements
BEGIN
  SELECT RAISE(ABORT,'MTO_DELAY_ACK_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS commerce_mto_delay_ack_immutable_delete
BEFORE DELETE ON commerce_mto_delay_acknowledgements
BEGIN
  SELECT RAISE(ABORT,'MTO_DELAY_ACK_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS commerce_mto_delay_ack_schema_v1
ON commerce_mto_delay_acknowledgements(storefront_id,acknowledged_at);
