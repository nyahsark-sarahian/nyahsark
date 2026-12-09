CREATE TABLE IF NOT EXISTS clergy_offices(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 public_slug TEXT NOT NULL CHECK(length(public_slug) BETWEEN 3 AND 80),
 name TEXT NOT NULL CHECK(length(name) BETWEEN 1 AND 160),
 principal_subject TEXT NOT NULL CHECK(length(principal_subject) BETWEEN 8 AND 120),
 status TEXT NOT NULL CHECK(status IN ('ACTIVE','INACTIVE','ARCHIVED')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(public_slug)
);

CREATE TABLE IF NOT EXISTS clergy_appointment_requests(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 office_id TEXT NOT NULL REFERENCES clergy_offices(id) ON DELETE RESTRICT,
 requester_subject TEXT NOT NULL CHECK(length(requester_subject) BETWEEN 8 AND 120),
 request_type TEXT NOT NULL CHECK(length(request_type) BETWEEN 1 AND 80),
 preferred_window_summary TEXT NOT NULL CHECK(length(preferred_window_summary) BETWEEN 1 AND 400),
 status TEXT NOT NULL CHECK(status IN ('REQUESTED','SCREENING','TIME_OFFERED','CONFIRMED','COMPLETED','NEEDS_INFO','DECLINED','CANCELED','RESCHEDULED')),
 version INTEGER NOT NULL CHECK(typeof(version)='integer' AND version>=1),
 eligibility_implied INTEGER NOT NULL CHECK(eligibility_implied=0),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS clergy_calendar_offers(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 request_id TEXT NOT NULL REFERENCES clergy_appointment_requests(id) ON DELETE RESTRICT,
 starts_at INTEGER NOT NULL CHECK(typeof(starts_at)='integer' AND starts_at>0),
 ends_at INTEGER NOT NULL CHECK(typeof(ends_at)='integer' AND ends_at>0),
 expires_at INTEGER NOT NULL CHECK(typeof(expires_at)='integer' AND expires_at>0),
 status TEXT NOT NULL CHECK(status IN ('OFFERED','ACCEPTED','EXPIRED','WITHDRAWN')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 CHECK(ends_at>starts_at),
 CHECK(expires_at>=ends_at)
);

CREATE TABLE IF NOT EXISTS clergy_correspondence_items(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 office_id TEXT NOT NULL REFERENCES clergy_offices(id) ON DELETE RESTRICT,
 subject_summary TEXT NOT NULL CHECK(length(subject_summary) BETWEEN 1 AND 160),
 confidentiality TEXT NOT NULL CHECK(confidentiality IN ('GENERAL','RESTRICTED','CLERGY_ONLY')),
 assignee_subject TEXT CHECK(assignee_subject IS NULL OR length(assignee_subject) BETWEEN 8 AND 120),
 status TEXT NOT NULL CHECK(status IN ('RECEIVED','CLASSIFIED','ASSIGNED','DRAFTED','REVIEW_REQUIRED','APPROVED','SENT_QUEUED','ARCHIVED','RETURNED','WITHDRAWN')),
 version INTEGER NOT NULL CHECK(typeof(version)='integer' AND version>=1),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS clergy_correspondence_drafts(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 item_id TEXT NOT NULL REFERENCES clergy_correspondence_items(id) ON DELETE RESTRICT,
 author_subject TEXT NOT NULL CHECK(length(author_subject) BETWEEN 8 AND 120),
 template_version TEXT NOT NULL CHECK(length(template_version) BETWEEN 1 AND 40),
 draft_summary TEXT NOT NULL CHECK(length(draft_summary) BETWEEN 1 AND 800),
 approval_state TEXT NOT NULL CHECK(approval_state IN ('DRAFT','REVIEW_REQUIRED','APPROVED','REJECTED')),
 autonomous_send INTEGER NOT NULL CHECK(autonomous_send=0),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS clergy_office_tasks(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 office_id TEXT NOT NULL REFERENCES clergy_offices(id) ON DELETE RESTRICT,
 owner_subject TEXT NOT NULL CHECK(length(owner_subject) BETWEEN 8 AND 120),
 title TEXT NOT NULL CHECK(length(title) BETWEEN 1 AND 160),
 recurrence_rule TEXT NOT NULL CHECK(length(recurrence_rule) BETWEEN 1 AND 80),
 status TEXT NOT NULL CHECK(status IN ('OPEN','IN_PROGRESS','BLOCKED','DONE','CANCELED')),
 version INTEGER NOT NULL CHECK(typeof(version)='integer' AND version>=1),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS clergy_admin_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN (
  'REGISTER_OFFICE','REQUEST_APPOINTMENT','OFFER_TIME','ACCEPT_OFFER',
  'CREATE_CORRESPONDENCE','CREATE_DRAFT','CREATE_TASK'
 )),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=8000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id)
);

CREATE TRIGGER IF NOT EXISTS clergy_admin_command_immutable_update
BEFORE UPDATE ON clergy_admin_commands
BEGIN
  SELECT RAISE(ABORT,'CLERGY_ADMIN_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS clergy_admin_command_immutable_delete
BEFORE DELETE ON clergy_admin_commands
BEGIN
  SELECT RAISE(ABORT,'CLERGY_ADMIN_COMMAND_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS clergy_office_status
ON clergy_offices(status);

CREATE INDEX IF NOT EXISTS clergy_appointment_office
ON clergy_appointment_requests(office_id,status);

CREATE INDEX IF NOT EXISTS clergy_calendar_offer_request
ON clergy_calendar_offers(request_id,status,starts_at);

CREATE INDEX IF NOT EXISTS clergy_correspondence_office
ON clergy_correspondence_items(office_id,confidentiality,status);

CREATE INDEX IF NOT EXISTS clergy_draft_item
ON clergy_correspondence_drafts(item_id,approval_state);

CREATE INDEX IF NOT EXISTS clergy_office_task_office
ON clergy_office_tasks(office_id,status);

CREATE INDEX IF NOT EXISTS clergy_admin_schema_v1
ON clergy_offices(id);
