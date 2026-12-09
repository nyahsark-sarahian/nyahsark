CREATE TABLE IF NOT EXISTS crisis_reports(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 organization_label TEXT NOT NULL CHECK(length(organization_label) BETWEEN 1 AND 160),
 category TEXT NOT NULL CHECK(length(category) BETWEEN 1 AND 80),
 factual_summary TEXT NOT NULL CHECK(length(factual_summary) BETWEEN 1 AND 800),
 imminent_danger INTEGER NOT NULL CHECK(imminent_danger IN (0,1)),
 emergency_guidance TEXT NOT NULL CHECK(length(emergency_guidance) BETWEEN 1 AND 400),
 status TEXT NOT NULL CHECK(status IN ('RECEIVED','TRIAGE','VERIFIED','UNVERIFIED','DUPLICATE','CLOSED')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS crisis_incidents(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 report_id TEXT NOT NULL REFERENCES crisis_reports(id) ON DELETE RESTRICT,
 organization_label TEXT NOT NULL CHECK(length(organization_label) BETWEEN 1 AND 160),
 mode TEXT NOT NULL CHECK(mode IN ('REAL','DRILL')),
 severity TEXT NOT NULL CHECK(severity IN ('LOW','MODERATE','HIGH','CRITICAL')),
 commander_subject TEXT NOT NULL CHECK(length(commander_subject) BETWEEN 8 AND 120),
 status TEXT NOT NULL CHECK(status IN ('DECLARED','ACTIVE','STABILIZED','RECOVERY','CLOSED','CANCELED','FALSE_REPORT')),
 version INTEGER NOT NULL CHECK(typeof(version)='integer' AND version>=1),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS crisis_alerts(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 incident_id TEXT NOT NULL REFERENCES crisis_incidents(id) ON DELETE RESTRICT,
 message_summary TEXT NOT NULL CHECK(length(message_summary) BETWEEN 1 AND 800),
 audience_summary TEXT NOT NULL CHECK(length(audience_summary) BETWEEN 1 AND 400),
 approved_by_subject TEXT CHECK(approved_by_subject IS NULL OR length(approved_by_subject) BETWEEN 8 AND 120),
 status TEXT NOT NULL CHECK(status IN ('DRAFT','APPROVAL_REQUIRED','APPROVED','QUEUED','CORRECTED','RETRACTED','EXPIRED')),
 delivery_mode TEXT NOT NULL CHECK(delivery_mode IN ('REAL_AUDIENCE','DRILL_SANDBOX')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS crisis_tasks(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 incident_id TEXT NOT NULL REFERENCES crisis_incidents(id) ON DELETE RESTRICT,
 assignee_subject TEXT NOT NULL CHECK(length(assignee_subject) BETWEEN 8 AND 120),
 instruction_summary TEXT NOT NULL CHECK(length(instruction_summary) BETWEEN 1 AND 800),
 status TEXT NOT NULL CHECK(status IN ('ASSIGNED','ACKNOWLEDGED','IN_PROGRESS','COMPLETED','ESCALATED','CANCELED')),
 version INTEGER NOT NULL CHECK(typeof(version)='integer' AND version>=1),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS church_crisis_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN (
  'SUBMIT_REPORT','DECLARE_INCIDENT','QUEUE_ALERT','ASSIGN_TASK'
 )),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=8000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id)
);

CREATE TRIGGER IF NOT EXISTS church_crisis_command_immutable_update
BEFORE UPDATE ON church_crisis_commands
BEGIN
  SELECT RAISE(ABORT,'CHURCH_CRISIS_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS church_crisis_command_immutable_delete
BEFORE DELETE ON church_crisis_commands
BEGIN
  SELECT RAISE(ABORT,'CHURCH_CRISIS_COMMAND_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS crisis_report_status
ON crisis_reports(status,imminent_danger);

CREATE INDEX IF NOT EXISTS crisis_incident_org
ON crisis_incidents(organization_label,mode,status);

CREATE INDEX IF NOT EXISTS crisis_alert_incident
ON crisis_alerts(incident_id,status);

CREATE INDEX IF NOT EXISTS crisis_task_incident
ON crisis_tasks(incident_id,assignee_subject,status);

CREATE INDEX IF NOT EXISTS church_crisis_schema_v1
ON crisis_reports(id);
