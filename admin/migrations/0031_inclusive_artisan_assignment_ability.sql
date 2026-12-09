CREATE TABLE IF NOT EXISTS artisan_assignment_ability_links(
 assignment_id TEXT PRIMARY KEY REFERENCES artisan_assignments(id) ON DELETE RESTRICT,
 assessment_id TEXT NOT NULL REFERENCES artisan_skill_assessments(id) ON DELETE RESTRICT,
 motor_requirement TEXT NOT NULL CHECK(motor_requirement IN ('UNKNOWN','SUPPORT','GUIDED','INDEPENDENT')),
 attention_requirement TEXT NOT NULL CHECK(attention_requirement IN ('UNKNOWN','SUPPORT','GUIDED','INDEPENDENT')),
 communication_requirement TEXT NOT NULL CHECK(communication_requirement IN ('UNKNOWN','SUPPORT','GUIDED','INDEPENDENT')),
 selection_rationale TEXT NOT NULL DEFAULT '' CHECK(length(selection_rationale)<=2000),
 auto_assigned INTEGER NOT NULL DEFAULT 0 CHECK(auto_assigned=0),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS artisan_assignment_ability_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 assignment_id TEXT NOT NULL REFERENCES artisan_assignments(id) ON DELETE RESTRICT,
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN ('LINK_ABILITY')),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=4000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(assignment_id,request_id),
 UNIQUE(request_id)
);

CREATE TRIGGER IF NOT EXISTS artisan_assignment_ability_command_immutable_update
BEFORE UPDATE ON artisan_assignment_ability_commands
BEGIN
  SELECT RAISE(ABORT,'ARTISAN_ASSIGNMENT_ABILITY_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS artisan_assignment_ability_command_immutable_delete
BEFORE DELETE ON artisan_assignment_ability_commands
BEGIN
  SELECT RAISE(ABORT,'ARTISAN_ASSIGNMENT_ABILITY_COMMAND_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS artisan_assignment_ability_assessment
ON artisan_assignment_ability_links(assessment_id,created_at DESC);

CREATE INDEX IF NOT EXISTS artisan_assignment_ability_schema_v1
ON artisan_assignment_ability_links(assignment_id);
