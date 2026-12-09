CREATE TABLE IF NOT EXISTS rosary_supported_capabilities(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 model_code TEXT NOT NULL UNIQUE CHECK(length(model_code) BETWEEN 2 AND 64 AND model_code NOT GLOB '*[^a-z0-9-]*'),
 display_name TEXT NOT NULL CHECK(length(display_name) BETWEEN 1 AND 160),
 firmware_min TEXT NOT NULL CHECK(length(firmware_min) BETWEEN 1 AND 40),
 transport TEXT NOT NULL CHECK(transport IN ('BLE','USB','WIFI','UNKNOWN')),
 pairing_supported INTEGER NOT NULL CHECK(pairing_supported IN (0,1)),
 lighting_supported INTEGER NOT NULL CHECK(lighting_supported IN (0,1)),
 offline_prayer_supported INTEGER NOT NULL CHECK(offline_prayer_supported IN (0,1)),
 status TEXT NOT NULL CHECK(status IN ('SUPPORTED','DEPRECATED','UNSUPPORTED')),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS rosary_devices(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 account_id TEXT NOT NULL REFERENCES rosary_accounts(id) ON DELETE RESTRICT,
 capability_id TEXT NOT NULL REFERENCES rosary_supported_capabilities(id) ON DELETE RESTRICT,
 public_label TEXT NOT NULL CHECK(length(public_label) BETWEEN 1 AND 120),
 serial_token TEXT NOT NULL UNIQUE CHECK(length(serial_token) BETWEEN 8 AND 80),
 connection_status TEXT NOT NULL CHECK(connection_status IN ('REGISTERED','PAIRING_PENDING','CONNECTED','DISCONNECTED','UNSUPPORTED')),
 content_version INTEGER NOT NULL DEFAULT 1 CHECK(typeof(content_version)='integer' AND content_version>=1),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 updated_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS rosary_device_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 device_id TEXT REFERENCES rosary_devices(id) ON DELETE RESTRICT,
 capability_id TEXT REFERENCES rosary_supported_capabilities(id) ON DELETE RESTRICT,
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN ('CREATE_CAPABILITY','REGISTER_DEVICE')),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=4000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id)
);

CREATE TRIGGER IF NOT EXISTS rosary_device_command_immutable_update
BEFORE UPDATE ON rosary_device_commands
BEGIN
  SELECT RAISE(ABORT,'ROSARY_DEVICE_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS rosary_device_command_immutable_delete
BEFORE DELETE ON rosary_device_commands
BEGIN
  SELECT RAISE(ABORT,'ROSARY_DEVICE_COMMAND_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS rosary_device_account
ON rosary_devices(account_id,updated_at DESC);

CREATE INDEX IF NOT EXISTS rosary_device_schema_v1
ON rosary_devices(id);
