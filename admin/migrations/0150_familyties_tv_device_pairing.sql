-- BE-FTTV-01: TV device pairing challenges (v5). No unrestricted TV bearer grants.

CREATE TABLE IF NOT EXISTS family_tv_devices(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 family_space_id TEXT NOT NULL REFERENCES family_spaces(id) ON DELETE RESTRICT,
 device_label TEXT NOT NULL CHECK(length(device_label) BETWEEN 1 AND 120),
 status TEXT NOT NULL CHECK(status IN ('PENDING','ACTIVE','REVOKED')),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 updated_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS family_tv_pair_challenges(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 family_space_id TEXT NOT NULL REFERENCES family_spaces(id) ON DELETE RESTRICT,
 device_id TEXT NOT NULL REFERENCES family_tv_devices(id) ON DELETE RESTRICT,
 code_hash TEXT NOT NULL CHECK(length(code_hash)=64 AND code_hash NOT GLOB '*[^0-9a-f]*'),
 expires_at INTEGER NOT NULL CHECK(typeof(expires_at)='integer' AND expires_at>=0),
 status TEXT NOT NULL CHECK(status IN ('OPEN','APPROVED','EXPIRED','CONSUMED','REVOKED')),
 approved_by_subject TEXT CHECK(approved_by_subject IS NULL OR length(approved_by_subject) BETWEEN 8 AND 120),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(code_hash)
);

CREATE TABLE IF NOT EXISTS family_tv_receiver_grants(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 device_id TEXT NOT NULL REFERENCES family_tv_devices(id) ON DELETE RESTRICT,
 family_space_id TEXT NOT NULL REFERENCES family_spaces(id) ON DELETE RESTRICT,
 scope TEXT NOT NULL CHECK(scope='TV_RECEIVER'),
 status TEXT NOT NULL CHECK(status IN ('ACTIVE','REVOKED')),
 expires_at INTEGER NOT NULL CHECK(typeof(expires_at)='integer' AND expires_at>=0),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS family_tv_pairing_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN ('CREATE_CHALLENGE','APPROVE','REVOKE')),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=4000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id)
);

CREATE TRIGGER IF NOT EXISTS family_tv_pairing_command_immutable_update
BEFORE UPDATE ON family_tv_pairing_commands
BEGIN
  SELECT RAISE(ABORT,'FAMILY_TV_PAIRING_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS family_tv_pairing_command_immutable_delete
BEFORE DELETE ON family_tv_pairing_commands
BEGIN
  SELECT RAISE(ABORT,'FAMILY_TV_PAIRING_COMMAND_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS family_tv_device_family
ON family_tv_devices(family_space_id,status);

CREATE INDEX IF NOT EXISTS family_tv_pair_challenge_family
ON family_tv_pair_challenges(family_space_id,status,expires_at);

CREATE INDEX IF NOT EXISTS family_tv_pairing_schema_v1
ON family_tv_devices(id);
