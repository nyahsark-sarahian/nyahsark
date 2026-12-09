CREATE TABLE IF NOT EXISTS artisan_assignment_instruction_packs(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 assignment_id TEXT NOT NULL UNIQUE REFERENCES artisan_assignments(id) ON DELETE RESTRICT,
 format TEXT NOT NULL CHECK(format IN ('PAINT_BY_NUMBER','SIMPLIFIED_VISUAL','STEPPED')),
 title TEXT NOT NULL CHECK(length(title) BETWEEN 1 AND 160),
 status TEXT NOT NULL CHECK(status IN ('DRAFT','PUBLISHED','RETIRED')),
 content_version INTEGER NOT NULL DEFAULT 1 CHECK(typeof(content_version)='integer' AND content_version>=1),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 updated_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS artisan_assignment_instruction_steps(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 pack_id TEXT NOT NULL REFERENCES artisan_assignment_instruction_packs(id) ON DELETE RESTRICT,
 step_number INTEGER NOT NULL CHECK(typeof(step_number)='integer' AND step_number>=1 AND step_number<=200),
 body TEXT NOT NULL CHECK(length(body) BETWEEN 1 AND 2000),
 visual_hint TEXT NOT NULL DEFAULT '' CHECK(length(visual_hint)<=400),
 UNIQUE(pack_id,step_number)
);

CREATE TABLE IF NOT EXISTS artisan_assignment_instruction_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 pack_id TEXT NOT NULL REFERENCES artisan_assignment_instruction_packs(id) ON DELETE RESTRICT,
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN ('CREATE_PACK','PUBLISH_PACK')),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=8000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(pack_id,request_id),
 UNIQUE(request_id)
);

CREATE TRIGGER IF NOT EXISTS artisan_assignment_instruction_command_immutable_update
BEFORE UPDATE ON artisan_assignment_instruction_commands
BEGIN
  SELECT RAISE(ABORT,'ARTISAN_ASSIGNMENT_INSTRUCTION_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS artisan_assignment_instruction_command_immutable_delete
BEFORE DELETE ON artisan_assignment_instruction_commands
BEGIN
  SELECT RAISE(ABORT,'ARTISAN_ASSIGNMENT_INSTRUCTION_COMMAND_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS artisan_assignment_instruction_pack_status
ON artisan_assignment_instruction_packs(status,updated_at DESC);

CREATE INDEX IF NOT EXISTS artisan_assignment_instruction_schema_v1
ON artisan_assignment_instruction_packs(id);
