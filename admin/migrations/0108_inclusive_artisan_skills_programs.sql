CREATE TABLE IF NOT EXISTS artisan_skills_programs(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 title TEXT NOT NULL CHECK(length(title) BETWEEN 1 AND 160),
 summary TEXT NOT NULL CHECK(length(summary) BETWEEN 1 AND 800),
 accessibility_notes TEXT NOT NULL CHECK(length(accessibility_notes) BETWEEN 1 AND 800),
 status TEXT NOT NULL CHECK(status IN ('DRAFT','PUBLISHED','RETIRED')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS artisan_skills_modules(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 program_id TEXT NOT NULL REFERENCES artisan_skills_programs(id) ON DELETE RESTRICT,
 title TEXT NOT NULL CHECK(length(title) BETWEEN 1 AND 160),
 body_summary TEXT NOT NULL CHECK(length(body_summary) BETWEEN 1 AND 800),
 step_order INTEGER NOT NULL CHECK(typeof(step_order)='integer' AND step_order BETWEEN 1 AND 100),
 optional_milestone_label TEXT CHECK(optional_milestone_label IS NULL OR length(optional_milestone_label) BETWEEN 1 AND 160),
 status TEXT NOT NULL CHECK(status IN ('DRAFT','PUBLISHED','RETIRED')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(program_id,step_order)
);

CREATE TABLE IF NOT EXISTS artisan_skills_enrollments(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 program_id TEXT NOT NULL REFERENCES artisan_skills_programs(id) ON DELETE RESTRICT,
 participant_id TEXT NOT NULL REFERENCES artisan_participants(id) ON DELETE RESTRICT,
 status TEXT NOT NULL CHECK(status IN ('ENROLLED','PAUSED','COMPLETED','WITHDRAWN')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(program_id,participant_id)
);

CREATE TABLE IF NOT EXISTS artisan_skills_module_progress(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 enrollment_id TEXT NOT NULL REFERENCES artisan_skills_enrollments(id) ON DELETE RESTRICT,
 module_id TEXT NOT NULL REFERENCES artisan_skills_modules(id) ON DELETE RESTRICT,
 status TEXT NOT NULL CHECK(status IN ('STARTED','COMPLETED','NEEDS_REVIEW')),
 reviewed_by_staff INTEGER NOT NULL DEFAULT 0 CHECK(reviewed_by_staff IN (0,1)),
 review_note TEXT CHECK(review_note IS NULL OR length(review_note) BETWEEN 1 AND 400),
 grade_score INTEGER CHECK(grade_score IS NULL),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(enrollment_id,module_id),
 CHECK(grade_score IS NULL)
);

CREATE TABLE IF NOT EXISTS artisan_skills_program_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN (
  'PUBLISH_PROGRAM','ADD_MODULE','ENROLL_PARTICIPANT','RECORD_MODULE_PROGRESS'
 )),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=8000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id)
);

CREATE TRIGGER IF NOT EXISTS artisan_skills_program_command_immutable_update
BEFORE UPDATE ON artisan_skills_program_commands
BEGIN
  SELECT RAISE(ABORT,'ARTISAN_SKILLS_PROGRAM_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS artisan_skills_program_command_immutable_delete
BEFORE DELETE ON artisan_skills_program_commands
BEGIN
  SELECT RAISE(ABORT,'ARTISAN_SKILLS_PROGRAM_COMMAND_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS artisan_skills_program_status
ON artisan_skills_programs(status);

CREATE INDEX IF NOT EXISTS artisan_skills_module_program
ON artisan_skills_modules(program_id,step_order);

CREATE INDEX IF NOT EXISTS artisan_skills_enrollment_participant
ON artisan_skills_enrollments(participant_id,status);

CREATE INDEX IF NOT EXISTS artisan_skills_progress_enrollment
ON artisan_skills_module_progress(enrollment_id,status);

CREATE INDEX IF NOT EXISTS artisan_skills_program_schema_v1
ON artisan_skills_programs(id);
