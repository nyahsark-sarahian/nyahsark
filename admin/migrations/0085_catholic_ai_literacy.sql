CREATE TABLE IF NOT EXISTS ai_literacy_courses(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 public_slug TEXT NOT NULL CHECK(length(public_slug) BETWEEN 3 AND 80),
 title TEXT NOT NULL CHECK(length(title) BETWEEN 1 AND 160),
 objectives_summary TEXT NOT NULL CHECK(length(objectives_summary) BETWEEN 1 AND 800),
 sources_summary TEXT NOT NULL CHECK(length(sources_summary) BETWEEN 1 AND 400),
 status TEXT NOT NULL CHECK(status IN ('DRAFT','PUBLISHED','ARCHIVED')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(public_slug)
);

CREATE TABLE IF NOT EXISTS ai_literacy_lessons(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 course_id TEXT NOT NULL REFERENCES ai_literacy_courses(id) ON DELETE RESTRICT,
 lesson_order INTEGER NOT NULL CHECK(typeof(lesson_order)='integer' AND lesson_order BETWEEN 1 AND 1000),
 title TEXT NOT NULL CHECK(length(title) BETWEEN 1 AND 160),
 content_summary TEXT NOT NULL CHECK(length(content_summary) BETWEEN 1 AND 800),
 ethical_limits_summary TEXT NOT NULL CHECK(length(ethical_limits_summary) BETWEEN 1 AND 800),
 status TEXT NOT NULL CHECK(status IN ('DRAFT','PUBLISHED','ARCHIVED')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(course_id,lesson_order)
);

CREATE TABLE IF NOT EXISTS ai_literacy_exercises(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 lesson_id TEXT NOT NULL REFERENCES ai_literacy_lessons(id) ON DELETE RESTRICT,
 title TEXT NOT NULL CHECK(length(title) BETWEEN 1 AND 160),
 scenario_summary TEXT NOT NULL CHECK(length(scenario_summary) BETWEEN 1 AND 800),
 synthetic_only INTEGER NOT NULL CHECK(synthetic_only=1),
 status TEXT NOT NULL CHECK(status IN ('DRAFT','PUBLISHED','ARCHIVED')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS ai_literacy_attempts(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 exercise_id TEXT NOT NULL REFERENCES ai_literacy_exercises(id) ON DELETE RESTRICT,
 learner_subject TEXT NOT NULL CHECK(length(learner_subject) BETWEEN 8 AND 120),
 critique_summary TEXT NOT NULL CHECK(length(critique_summary) BETWEEN 1 AND 800),
 uncertainty_note TEXT NOT NULL CHECK(length(uncertainty_note) BETWEEN 1 AND 400),
 recognized_fabricated_citation INTEGER NOT NULL CHECK(recognized_fabricated_citation IN (0,1)),
 conformity_score INTEGER CHECK(conformity_score IS NULL),
 status TEXT NOT NULL CHECK(status IN ('SUBMITTED','REVIEWED','APPEALED')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS ai_literacy_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN (
  'PUBLISH_COURSE','PUBLISH_LESSON','PUBLISH_EXERCISE','SUBMIT_ATTEMPT'
 )),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=8000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id)
);

CREATE TRIGGER IF NOT EXISTS ai_literacy_command_immutable_update
BEFORE UPDATE ON ai_literacy_commands
BEGIN
  SELECT RAISE(ABORT,'AI_LITERACY_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS ai_literacy_command_immutable_delete
BEFORE DELETE ON ai_literacy_commands
BEGIN
  SELECT RAISE(ABORT,'AI_LITERACY_COMMAND_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS ai_literacy_course_status
ON ai_literacy_courses(status);

CREATE INDEX IF NOT EXISTS ai_literacy_lesson_course
ON ai_literacy_lessons(course_id,lesson_order);

CREATE INDEX IF NOT EXISTS ai_literacy_exercise_lesson
ON ai_literacy_exercises(lesson_id,status);

CREATE INDEX IF NOT EXISTS ai_literacy_attempt_learner
ON ai_literacy_attempts(learner_subject,status);

CREATE INDEX IF NOT EXISTS ai_literacy_schema_v1
ON ai_literacy_courses(id);
