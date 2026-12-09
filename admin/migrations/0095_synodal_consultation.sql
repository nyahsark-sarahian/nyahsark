CREATE TABLE IF NOT EXISTS synod_consultations(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 public_slug TEXT NOT NULL CHECK(length(public_slug) BETWEEN 3 AND 80),
 title TEXT NOT NULL CHECK(length(title) BETWEEN 1 AND 160),
 purpose_summary TEXT NOT NULL CHECK(length(purpose_summary) BETWEEN 1 AND 800),
 participation_mode TEXT NOT NULL CHECK(participation_mode IN (
  'PUBLIC','INVITED','ANONYMOUS','PSEUDONYMOUS','IDENTIFIED'
 )),
 status TEXT NOT NULL CHECK(status IN ('DRAFT','OPEN','CLOSED','ARCHIVED')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(public_slug)
);

CREATE TABLE IF NOT EXISTS synod_participation_grants(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 consultation_id TEXT NOT NULL REFERENCES synod_consultations(id) ON DELETE RESTRICT,
 participant_subject TEXT NOT NULL CHECK(length(participant_subject) BETWEEN 8 AND 120),
 status TEXT NOT NULL CHECK(status IN ('ACTIVE','REVOKED','EXPIRED')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(consultation_id,participant_subject)
);

CREATE TABLE IF NOT EXISTS synod_consultation_responses(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 consultation_id TEXT NOT NULL REFERENCES synod_consultations(id) ON DELETE RESTRICT,
 participant_subject TEXT NOT NULL CHECK(length(participant_subject) BETWEEN 8 AND 120),
 answer_summary TEXT NOT NULL CHECK(length(answer_summary) BETWEEN 1 AND 2000),
 privacy_choice TEXT NOT NULL CHECK(privacy_choice IN ('IDENTIFIED','PSEUDONYMOUS','ANONYMOUS')),
 status TEXT NOT NULL CHECK(status IN ('DRAFT','SUBMITTED','AMENDED','WITHDRAWN')),
 acknowledgment_code TEXT NOT NULL CHECK(length(acknowledgment_code) BETWEEN 8 AND 80),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS synod_discussion_materials(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 consultation_id TEXT NOT NULL REFERENCES synod_consultations(id) ON DELETE RESTRICT,
 public_slug TEXT NOT NULL CHECK(length(public_slug) BETWEEN 3 AND 80),
 title TEXT NOT NULL CHECK(length(title) BETWEEN 1 AND 160),
 source_label TEXT NOT NULL CHECK(length(source_label) BETWEEN 1 AND 160),
 language_tag TEXT NOT NULL CHECK(length(language_tag) BETWEEN 2 AND 16),
 body_summary TEXT NOT NULL CHECK(length(body_summary) BETWEEN 1 AND 2000),
 version_number INTEGER NOT NULL CHECK(typeof(version_number)='integer' AND version_number>=1),
 status TEXT NOT NULL CHECK(status IN ('DRAFT','APPROVED','WITHDRAWN')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(consultation_id,public_slug,version_number)
);

CREATE TABLE IF NOT EXISTS synod_material_progress(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 material_id TEXT NOT NULL REFERENCES synod_discussion_materials(id) ON DELETE RESTRICT,
 participant_subject TEXT NOT NULL CHECK(length(participant_subject) BETWEEN 8 AND 120),
 progress_percent INTEGER NOT NULL CHECK(typeof(progress_percent)='integer' AND progress_percent BETWEEN 0 AND 100),
 status TEXT NOT NULL CHECK(status IN ('RECORDED')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(material_id,participant_subject)
);

CREATE TABLE IF NOT EXISTS synod_synthesis_runs(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 consultation_id TEXT NOT NULL REFERENCES synod_consultations(id) ON DELETE RESTRICT,
 method_summary TEXT NOT NULL CHECK(length(method_summary) BETWEEN 1 AND 800),
 coverage_summary TEXT NOT NULL CHECK(length(coverage_summary) BETWEEN 1 AND 800),
 minority_themes_summary TEXT NOT NULL CHECK(length(minority_themes_summary) BETWEEN 1 AND 800),
 status TEXT NOT NULL CHECK(status IN ('DRAFT','IN_REVIEW','APPROVED','REJECTED')),
 ai_final_conclusion INTEGER NOT NULL CHECK(ai_final_conclusion=0),
 human_approved INTEGER NOT NULL CHECK(human_approved IN (0,1)),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS synod_synthesis_themes(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 synthesis_run_id TEXT NOT NULL REFERENCES synod_synthesis_runs(id) ON DELETE RESTRICT,
 theme_label TEXT NOT NULL CHECK(length(theme_label) BETWEEN 1 AND 160),
 theme_summary TEXT NOT NULL CHECK(length(theme_summary) BETWEEN 1 AND 800),
 source_link_summary TEXT NOT NULL CHECK(length(source_link_summary) BETWEEN 1 AND 400),
 minority_flag INTEGER NOT NULL CHECK(minority_flag IN (0,1)),
 status TEXT NOT NULL CHECK(status IN ('RECORDED')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS synod_consultation_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN (
  'OPEN_CONSULTATION','GRANT_PARTICIPATION','SUBMIT_RESPONSE','WITHDRAW_RESPONSE',
  'PUBLISH_MATERIAL','RECORD_MATERIAL_PROGRESS','CREATE_SYNTHESIS','APPROVE_SYNTHESIS'
 )),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=8000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id)
);

CREATE TRIGGER IF NOT EXISTS synod_consultation_command_immutable_update
BEFORE UPDATE ON synod_consultation_commands
BEGIN
  SELECT RAISE(ABORT,'SYNOD_CONSULTATION_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS synod_consultation_command_immutable_delete
BEFORE DELETE ON synod_consultation_commands
BEGIN
  SELECT RAISE(ABORT,'SYNOD_CONSULTATION_COMMAND_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS synod_consultation_status
ON synod_consultations(status);

CREATE INDEX IF NOT EXISTS synod_grant_consultation
ON synod_participation_grants(consultation_id,status);

CREATE INDEX IF NOT EXISTS synod_response_consultation
ON synod_consultation_responses(consultation_id,status);

CREATE INDEX IF NOT EXISTS synod_material_consultation
ON synod_discussion_materials(consultation_id,status);

CREATE INDEX IF NOT EXISTS synod_progress_material
ON synod_material_progress(material_id);

CREATE INDEX IF NOT EXISTS synod_synthesis_consultation
ON synod_synthesis_runs(consultation_id,status);

CREATE INDEX IF NOT EXISTS synod_theme_run
ON synod_synthesis_themes(synthesis_run_id);

CREATE INDEX IF NOT EXISTS synod_consultation_schema_v1
ON synod_consultations(id);
