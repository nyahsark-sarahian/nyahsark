CREATE TABLE IF NOT EXISTS cyber_learning_modules(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 public_slug TEXT NOT NULL CHECK(length(public_slug) BETWEEN 3 AND 80),
 title TEXT NOT NULL CHECK(length(title) BETWEEN 1 AND 160),
 summary TEXT NOT NULL CHECK(length(summary) BETWEEN 1 AND 400),
 topic TEXT NOT NULL CHECK(topic IN ('PHISHING','PASSWORDS','DEVICES','PRIVACY','REPORTING','OTHER')),
 status TEXT NOT NULL CHECK(status IN ('DRAFT','PUBLISHED','ARCHIVED')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(public_slug)
);

CREATE TABLE IF NOT EXISTS cyber_guidance_versions(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 public_slug TEXT NOT NULL CHECK(length(public_slug) BETWEEN 3 AND 80),
 title TEXT NOT NULL CHECK(length(title) BETWEEN 1 AND 160),
 risk_level TEXT NOT NULL CHECK(risk_level IN ('LOW','MEDIUM','HIGH','UNKNOWN')),
 guidance_body TEXT NOT NULL CHECK(length(guidance_body) BETWEEN 1 AND 800),
 status TEXT NOT NULL CHECK(status IN ('DRAFT','PUBLISHED','ARCHIVED')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(public_slug,risk_level)
);

CREATE TABLE IF NOT EXISTS cyber_check_submissions(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 requester_subject TEXT NOT NULL CHECK(length(requester_subject) BETWEEN 8 AND 120),
 channel TEXT NOT NULL CHECK(channel IN ('EMAIL','SMS','CHAT','SOCIAL','OTHER')),
 redacted_excerpt TEXT NOT NULL CHECK(length(redacted_excerpt) BETWEEN 1 AND 800),
 assessed_risk TEXT NOT NULL CHECK(assessed_risk IN ('LOW','MEDIUM','HIGH','UNKNOWN')),
 guidance_id TEXT REFERENCES cyber_guidance_versions(id) ON DELETE RESTRICT,
 status TEXT NOT NULL CHECK(status IN ('ASSESSED','ESCALATED','CLOSED')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS cyber_coach_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN ('PUBLISH_MODULE','PUBLISH_GUIDANCE','SUBMIT_CHECK')),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=4000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id)
);

CREATE TRIGGER IF NOT EXISTS cyber_coach_command_immutable_update
BEFORE UPDATE ON cyber_coach_commands
BEGIN
  SELECT RAISE(ABORT,'CYBER_COACH_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS cyber_coach_command_immutable_delete
BEFORE DELETE ON cyber_coach_commands
BEGIN
  SELECT RAISE(ABORT,'CYBER_COACH_COMMAND_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS cyber_module_status_topic
ON cyber_learning_modules(status,topic);

CREATE INDEX IF NOT EXISTS cyber_guidance_status_risk
ON cyber_guidance_versions(status,risk_level);

CREATE INDEX IF NOT EXISTS cyber_check_requester_status
ON cyber_check_submissions(requester_subject,status);

CREATE INDEX IF NOT EXISTS cyber_coach_schema_v1
ON cyber_learning_modules(id);
