CREATE TABLE IF NOT EXISTS artisan_skill_assessments(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 participant_id TEXT NOT NULL REFERENCES artisan_participants(id) ON DELETE RESTRICT,
 status TEXT NOT NULL CHECK(status IN ('DRAFT','SUBMITTED','REVIEWED','ARCHIVED')),
 motor_level TEXT NOT NULL CHECK(motor_level IN ('UNKNOWN','SUPPORT','GUIDED','INDEPENDENT')),
 attention_level TEXT NOT NULL CHECK(attention_level IN ('UNKNOWN','SUPPORT','GUIDED','INDEPENDENT')),
 communication_level TEXT NOT NULL CHECK(communication_level IN ('UNKNOWN','SUPPORT','GUIDED','INDEPENDENT')),
 fine_motor_notes TEXT NOT NULL DEFAULT '' CHECK(length(fine_motor_notes)<=2000),
 accommodations_json TEXT NOT NULL DEFAULT '[]' CHECK(json_valid(accommodations_json) AND length(accommodations_json)<=4000),
 assessor_subject TEXT NOT NULL CHECK(length(assessor_subject) BETWEEN 8 AND 120),
 content_version INTEGER NOT NULL DEFAULT 1 CHECK(typeof(content_version)='integer' AND content_version>=1),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 updated_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS artisan_skill_assessment_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 assessment_id TEXT NOT NULL REFERENCES artisan_skill_assessments(id) ON DELETE RESTRICT,
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN ('CREATE','SUBMIT','REVIEW')),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=4000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(assessment_id,request_id),
 UNIQUE(request_id)
);

CREATE TRIGGER IF NOT EXISTS artisan_skill_assessment_command_immutable_update
BEFORE UPDATE ON artisan_skill_assessment_commands
BEGIN
  SELECT RAISE(ABORT,'ARTISAN_SKILL_ASSESSMENT_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS artisan_skill_assessment_command_immutable_delete
BEFORE DELETE ON artisan_skill_assessment_commands
BEGIN
  SELECT RAISE(ABORT,'ARTISAN_SKILL_ASSESSMENT_COMMAND_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS artisan_skill_assessment_participant
ON artisan_skill_assessments(participant_id,status,updated_at DESC);

CREATE INDEX IF NOT EXISTS artisan_skill_assessment_schema_v1
ON artisan_skill_assessments(id);
