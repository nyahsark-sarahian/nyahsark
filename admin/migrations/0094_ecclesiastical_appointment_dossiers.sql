CREATE TABLE IF NOT EXISTS appt_dossiers(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 opaque_reference TEXT NOT NULL CHECK(length(opaque_reference) BETWEEN 8 AND 80),
 purpose_summary TEXT NOT NULL CHECK(length(purpose_summary) BETWEEN 1 AND 400),
 process_type_label TEXT NOT NULL CHECK(length(process_type_label) BETWEEN 1 AND 160),
 classification_label TEXT NOT NULL CHECK(length(classification_label) BETWEEN 1 AND 160),
 competent_authority_label TEXT NOT NULL CHECK(length(competent_authority_label) BETWEEN 1 AND 160),
 status TEXT NOT NULL CHECK(status IN (
  'DRAFT','INTAKE','INCOMPLETE','READY_FOR_REVIEW','UNDER_REVIEW','REVIEW_COMPLETE',
  'DECISION_RECORDED','SEALED','ARCHIVED','NEEDS_INFORMATION','RETURNED','ON_HOLD','WITHDRAWN','CANCELLED'
 )),
 suitability_scored INTEGER NOT NULL CHECK(suitability_scored=0),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(opaque_reference)
);

CREATE TABLE IF NOT EXISTS appt_dossier_documents(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 dossier_id TEXT NOT NULL REFERENCES appt_dossiers(id) ON DELETE RESTRICT,
 document_class TEXT NOT NULL CHECK(length(document_class) BETWEEN 1 AND 80),
 provenance_summary TEXT NOT NULL CHECK(length(provenance_summary) BETWEEN 1 AND 400),
 object_key TEXT NOT NULL CHECK(length(object_key) BETWEEN 8 AND 200),
 status TEXT NOT NULL CHECK(status IN ('REQUESTED','RECEIVED','INVALID','EXPIRED','SUPERSEDED')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS appt_dossier_grants(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 dossier_id TEXT NOT NULL REFERENCES appt_dossiers(id) ON DELETE RESTRICT,
 grantee_subject TEXT NOT NULL CHECK(length(grantee_subject) BETWEEN 8 AND 120),
 grant_scope TEXT NOT NULL CHECK(grant_scope IN ('COORDINATOR','REVIEWER','DOCUMENT_PROVIDER')),
 status TEXT NOT NULL CHECK(status IN ('ACTIVE','REVOKED','EXPIRED')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS appt_requirement_sets(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 public_slug TEXT NOT NULL CHECK(length(public_slug) BETWEEN 3 AND 80),
 title TEXT NOT NULL CHECK(length(title) BETWEEN 1 AND 160),
 process_type_label TEXT NOT NULL CHECK(length(process_type_label) BETWEEN 1 AND 160),
 status TEXT NOT NULL CHECK(status IN ('DRAFT','APPROVED','ARCHIVED')),
 human_approved INTEGER NOT NULL CHECK(human_approved IN (0,1)),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(public_slug)
);

CREATE TABLE IF NOT EXISTS appt_dossier_requirements(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 dossier_id TEXT NOT NULL REFERENCES appt_dossiers(id) ON DELETE RESTRICT,
 requirement_set_id TEXT NOT NULL REFERENCES appt_requirement_sets(id) ON DELETE RESTRICT,
 document_class TEXT NOT NULL CHECK(length(document_class) BETWEEN 1 AND 80),
 finding_status TEXT NOT NULL CHECK(finding_status IN (
  'PRESENT','MISSING','INVALID','EXPIRED','WAIVED','NOT_APPLICABLE'
 )),
 evidence_summary TEXT NOT NULL CHECK(length(evidence_summary) BETWEEN 1 AND 800),
 suitability_inferred INTEGER NOT NULL CHECK(suitability_inferred=0),
 status TEXT NOT NULL CHECK(status IN ('RECORDED')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS appt_review_stages(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 dossier_id TEXT NOT NULL REFERENCES appt_dossiers(id) ON DELETE RESTRICT,
 stage_label TEXT NOT NULL CHECK(length(stage_label) BETWEEN 1 AND 160),
 due_at_label TEXT NOT NULL CHECK(length(due_at_label) BETWEEN 1 AND 80),
 status TEXT NOT NULL CHECK(status IN (
  'PENDING','ASSIGNED','IN_REVIEW','COMPLETED','RETURNED','BLOCKED','SKIPPED_WITH_AUTHORITY'
 )),
 assignee_subject TEXT CHECK(assignee_subject IS NULL OR length(assignee_subject) BETWEEN 8 AND 120),
 conclusion_exposed INTEGER NOT NULL CHECK(conclusion_exposed=0),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS appt_review_transitions(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 stage_id TEXT NOT NULL REFERENCES appt_review_stages(id) ON DELETE RESTRICT,
 from_status TEXT NOT NULL CHECK(length(from_status) BETWEEN 1 AND 40),
 to_status TEXT NOT NULL CHECK(length(to_status) BETWEEN 1 AND 40),
 actor_subject TEXT NOT NULL CHECK(length(actor_subject) BETWEEN 8 AND 120),
 reason_summary TEXT NOT NULL CHECK(length(reason_summary) BETWEEN 1 AND 400),
 status TEXT NOT NULL CHECK(status IN ('RECORDED')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS appt_dossier_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN (
  'OPEN_DOSSIER','ADD_DOCUMENT','GRANT_ACCESS','APPROVE_REQUIREMENT_SET',
  'RECORD_REQUIREMENT_FINDING','OPEN_REVIEW_STAGE','TRANSITION_REVIEW'
 )),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=8000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id)
);

CREATE TRIGGER IF NOT EXISTS appt_dossier_command_immutable_update
BEFORE UPDATE ON appt_dossier_commands
BEGIN
  SELECT RAISE(ABORT,'APPT_DOSSIER_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS appt_dossier_command_immutable_delete
BEFORE DELETE ON appt_dossier_commands
BEGIN
  SELECT RAISE(ABORT,'APPT_DOSSIER_COMMAND_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS appt_dossier_status
ON appt_dossiers(status);

CREATE INDEX IF NOT EXISTS appt_document_dossier
ON appt_dossier_documents(dossier_id,document_class);

CREATE INDEX IF NOT EXISTS appt_grant_dossier
ON appt_dossier_grants(dossier_id,status);

CREATE INDEX IF NOT EXISTS appt_requirement_set_status
ON appt_requirement_sets(status);

CREATE INDEX IF NOT EXISTS appt_requirement_dossier
ON appt_dossier_requirements(dossier_id,finding_status);

CREATE INDEX IF NOT EXISTS appt_review_stage_dossier
ON appt_review_stages(dossier_id,status);

CREATE INDEX IF NOT EXISTS appt_review_transition_stage
ON appt_review_transitions(stage_id);

CREATE INDEX IF NOT EXISTS appt_dossier_schema_v1
ON appt_dossiers(id);
