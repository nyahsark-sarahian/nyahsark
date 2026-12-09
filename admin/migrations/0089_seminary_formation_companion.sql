CREATE TABLE IF NOT EXISTS seminary_formation_programs(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 public_slug TEXT NOT NULL CHECK(length(public_slug) BETWEEN 3 AND 80),
 title TEXT NOT NULL CHECK(length(title) BETWEEN 1 AND 160),
 curriculum_summary TEXT NOT NULL CHECK(length(curriculum_summary) BETWEEN 1 AND 800),
 status TEXT NOT NULL CHECK(status IN ('DRAFT','ACTIVE','ARCHIVED')),
 vocation_score INTEGER CHECK(vocation_score IS NULL),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(public_slug)
);

CREATE TABLE IF NOT EXISTS seminary_enrollments(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 program_id TEXT NOT NULL REFERENCES seminary_formation_programs(id) ON DELETE RESTRICT,
 learner_subject TEXT NOT NULL CHECK(length(learner_subject) BETWEEN 8 AND 120),
 status TEXT NOT NULL CHECK(status IN ('ACTIVE','COMPLETED','WITHDRAWN')),
 vocation_score INTEGER CHECK(vocation_score IS NULL),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(program_id,learner_subject)
);

CREATE TABLE IF NOT EXISTS seminary_study_modules(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 program_id TEXT NOT NULL REFERENCES seminary_formation_programs(id) ON DELETE RESTRICT,
 module_order INTEGER NOT NULL CHECK(typeof(module_order)='integer' AND module_order BETWEEN 1 AND 1000),
 title TEXT NOT NULL CHECK(length(title) BETWEEN 1 AND 160),
 readings_summary TEXT NOT NULL CHECK(length(readings_summary) BETWEEN 1 AND 800),
 due_at INTEGER CHECK(due_at IS NULL OR (typeof(due_at)='integer' AND due_at>0)),
 status TEXT NOT NULL CHECK(status IN ('DRAFT','PUBLISHED','ARCHIVED')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(program_id,module_order)
);

CREATE TABLE IF NOT EXISTS seminary_formation_assignments(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 enrollment_id TEXT NOT NULL REFERENCES seminary_enrollments(id) ON DELETE RESTRICT,
 formator_subject TEXT NOT NULL CHECK(length(formator_subject) BETWEEN 8 AND 120),
 title TEXT NOT NULL CHECK(length(title) BETWEEN 1 AND 160),
 instructions_summary TEXT NOT NULL CHECK(length(instructions_summary) BETWEEN 1 AND 800),
 status TEXT NOT NULL CHECK(status IN ('ASSIGNED','ACKNOWLEDGED','SUBMITTED','REVIEWED','APPEALED','CORRECTED','CANCELED')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS seminary_assignment_submissions(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 assignment_id TEXT NOT NULL REFERENCES seminary_formation_assignments(id) ON DELETE RESTRICT,
 learner_subject TEXT NOT NULL CHECK(length(learner_subject) BETWEEN 8 AND 120),
 evidence_summary TEXT NOT NULL CHECK(length(evidence_summary) BETWEEN 1 AND 800),
 status TEXT NOT NULL CHECK(status IN ('SUBMITTED','RETURNED','ACCEPTED')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS seminary_formation_reviews(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 assignment_id TEXT NOT NULL REFERENCES seminary_formation_assignments(id) ON DELETE RESTRICT,
 reviewer_subject TEXT NOT NULL CHECK(length(reviewer_subject) BETWEEN 8 AND 120),
 feedback_summary TEXT NOT NULL CHECK(length(feedback_summary) BETWEEN 1 AND 800),
 ai_completed INTEGER NOT NULL CHECK(ai_completed=0),
 status TEXT NOT NULL CHECK(status IN ('RECORDED','APPEALED','CORRECTED')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS seminary_research_resources(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 public_slug TEXT NOT NULL CHECK(length(public_slug) BETWEEN 3 AND 80),
 title TEXT NOT NULL CHECK(length(title) BETWEEN 1 AND 160),
 citation TEXT NOT NULL CHECK(length(citation) BETWEEN 1 AND 400),
 license_status TEXT NOT NULL CHECK(license_status IN ('ACTIVE','EXPIRED','RESTRICTED')),
 access_class TEXT NOT NULL CHECK(access_class IN ('PUBLIC','AUTHORIZED','RESTRICTED')),
 status TEXT NOT NULL CHECK(status IN ('DRAFT','PUBLISHED','ARCHIVED')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(public_slug)
);

CREATE TABLE IF NOT EXISTS seminary_formation_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN (
  'PUBLISH_PROGRAM','ENROLL_LEARNER','PUBLISH_MODULE','ASSIGN_FORMATION','SUBMIT_ASSIGNMENT','RECORD_REVIEW','PUBLISH_RESOURCE'
 )),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=8000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id)
);

CREATE TRIGGER IF NOT EXISTS seminary_formation_command_immutable_update
BEFORE UPDATE ON seminary_formation_commands
BEGIN
  SELECT RAISE(ABORT,'SEMINARY_FORMATION_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS seminary_formation_command_immutable_delete
BEFORE DELETE ON seminary_formation_commands
BEGIN
  SELECT RAISE(ABORT,'SEMINARY_FORMATION_COMMAND_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS seminary_program_status
ON seminary_formation_programs(status);

CREATE INDEX IF NOT EXISTS seminary_enrollment_learner
ON seminary_enrollments(learner_subject,status);

CREATE INDEX IF NOT EXISTS seminary_module_program
ON seminary_study_modules(program_id,module_order);

CREATE INDEX IF NOT EXISTS seminary_assignment_enrollment
ON seminary_formation_assignments(enrollment_id,status);

CREATE INDEX IF NOT EXISTS seminary_submission_assignment
ON seminary_assignment_submissions(assignment_id,status);

CREATE INDEX IF NOT EXISTS seminary_review_assignment
ON seminary_formation_reviews(assignment_id,status);

CREATE INDEX IF NOT EXISTS seminary_resource_access
ON seminary_research_resources(access_class,license_status,status);

CREATE INDEX IF NOT EXISTS seminary_formation_schema_v1
ON seminary_formation_programs(id);
