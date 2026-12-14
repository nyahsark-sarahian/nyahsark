-- OFF-36: pastoral request independence — role grants, assignment, escalation,
-- secure IN_APP messages, and closure. Finance/merchant/IDD roles stay denied.
-- Emergency notice is recorded; emergency_dispatch stays 0.

CREATE TABLE IF NOT EXISTS offertory_pastoral_requests_v2(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 parish_id TEXT REFERENCES offertory_parishes(id) ON DELETE RESTRICT,
 request_kind TEXT NOT NULL CHECK(request_kind IN ('PASTORAL','SACRAMENTAL')),
 requester_key TEXT NOT NULL CHECK(length(requester_key) BETWEEN 8 AND 120),
 requester_kind TEXT NOT NULL CHECK(requester_kind IN ('ACCOUNT','DONOR_REFERENCE','ANONYMOUS_TOKEN')),
 summary TEXT NOT NULL CHECK(length(summary) BETWEEN 1 AND 500),
 preferred_contact TEXT NOT NULL CHECK(preferred_contact='IN_APP'),
 status TEXT NOT NULL CHECK(status IN (
  'SUBMITTED','TRIAGED','ASSIGNED','ACKNOWLEDGED','CONTACT_SCHEDULED','IN_PROGRESS',
  'NEEDS_INFORMATION','REASSIGNED','CLOSED','CANCELLED','UNABLE_TO_SERVE'
 )),
 version INTEGER NOT NULL DEFAULT 1 CHECK(typeof(version)='integer' AND version>=1),
 dispatch_promised INTEGER NOT NULL DEFAULT 0 CHECK(dispatch_promised=0),
 emergency_dispatch INTEGER NOT NULL DEFAULT 0 CHECK(emergency_dispatch=0),
 faith_scope TEXT NOT NULL DEFAULT 'CATHOLIC' CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 updated_at INTEGER NOT NULL DEFAULT(unixepoch())
);

INSERT OR IGNORE INTO offertory_pastoral_requests_v2(
 id,parish_id,request_kind,requester_key,requester_kind,summary,preferred_contact,
 status,version,dispatch_promised,emergency_dispatch,faith_scope,content_hash,created_at,updated_at
)
SELECT
 id,parish_id,request_kind,requester_key,requester_kind,summary,preferred_contact,
 status,version,dispatch_promised,emergency_dispatch,faith_scope,content_hash,created_at,updated_at
FROM offertory_pastoral_requests;

DROP TRIGGER IF EXISTS offertory_pastoral_request_no_delete;
DROP TRIGGER IF EXISTS offertory_pastoral_request_update_guard;
DROP TABLE IF EXISTS offertory_pastoral_requests;
ALTER TABLE offertory_pastoral_requests_v2 RENAME TO offertory_pastoral_requests;

CREATE TRIGGER IF NOT EXISTS offertory_pastoral_request_no_delete
BEFORE DELETE ON offertory_pastoral_requests
BEGIN
  SELECT RAISE(ABORT,'OFFERTORY_PASTORAL_REQUEST_RETAINED');
END;

CREATE TRIGGER IF NOT EXISTS offertory_pastoral_request_update_guard
BEFORE UPDATE ON offertory_pastoral_requests
BEGIN
  SELECT RAISE(ABORT,'OFFERTORY_PASTORAL_REQUEST_IMMUTABLE_FIELD')
  WHERE NEW.id<>OLD.id OR NEW.request_kind<>OLD.request_kind OR NEW.requester_key<>OLD.requester_key
     OR NEW.requester_kind<>OLD.requester_kind OR NEW.preferred_contact<>'IN_APP'
     OR NEW.dispatch_promised<>0 OR NEW.emergency_dispatch<>0 OR NEW.faith_scope<>'CATHOLIC'
     OR NEW.created_at<>OLD.created_at
     OR ((OLD.parish_id IS NULL) <> (NEW.parish_id IS NULL))
     OR (OLD.parish_id IS NOT NULL AND NEW.parish_id IS NOT NULL AND NEW.parish_id<>OLD.parish_id);
  SELECT RAISE(ABORT,'OFFERTORY_PASTORAL_REQUEST_TERMINAL')
  WHERE OLD.status IN ('CLOSED','CANCELLED','UNABLE_TO_SERVE');
  SELECT RAISE(ABORT,'OFFERTORY_PASTORAL_REQUEST_VERSION') WHERE NEW.version<>OLD.version+1;
END;

CREATE INDEX IF NOT EXISTS offertory_pastoral_request_requester
ON offertory_pastoral_requests(requester_key,status,created_at DESC);

CREATE TABLE IF NOT EXISTS offertory_pastoral_role_grants(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 subject TEXT NOT NULL CHECK(length(subject) BETWEEN 8 AND 120),
 role TEXT NOT NULL CHECK(role IN ('PASTORAL_INTAKE','AUTHORIZED_CLERGY')),
 parish_id TEXT REFERENCES offertory_parishes(id) ON DELETE RESTRICT,
 status TEXT NOT NULL CHECK(status IN ('ACTIVE','REVOKED')),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(subject,role,parish_id)
);

CREATE TABLE IF NOT EXISTS offertory_pastoral_assignments(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 pastoral_request_id TEXT NOT NULL REFERENCES offertory_pastoral_requests(id) ON DELETE RESTRICT,
 assignee_subject TEXT NOT NULL CHECK(length(assignee_subject) BETWEEN 8 AND 120),
 assignee_role TEXT NOT NULL CHECK(assignee_role IN ('AUTHORIZED_CLERGY')),
 status TEXT NOT NULL CHECK(status IN ('PROPOSED','ACCEPTED','REVOKED')),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS offertory_pastoral_escalations(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 pastoral_request_id TEXT NOT NULL REFERENCES offertory_pastoral_requests(id) ON DELETE RESTRICT,
 route_label TEXT NOT NULL CHECK(length(route_label) BETWEEN 1 AND 160),
 urgency TEXT NOT NULL CHECK(urgency IN ('STANDARD','URGENT')),
 emergency_notice_shown INTEGER NOT NULL DEFAULT 1 CHECK(emergency_notice_shown=1),
 emergency_dispatch INTEGER NOT NULL DEFAULT 0 CHECK(emergency_dispatch=0),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS offertory_pastoral_messages(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 pastoral_request_id TEXT NOT NULL REFERENCES offertory_pastoral_requests(id) ON DELETE RESTRICT,
 author_subject TEXT NOT NULL CHECK(length(author_subject) BETWEEN 8 AND 120),
 channel TEXT NOT NULL CHECK(channel='IN_APP'),
 body TEXT NOT NULL CHECK(length(body) BETWEEN 1 AND 1000),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS offertory_pastoral_workflow_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN (
  'GRANT_ROLE','TRIAGE','ASSIGN','ACKNOWLEDGE','ESCALATE','MESSAGE','CLOSE'
 )),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=4000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id)
);

CREATE TRIGGER IF NOT EXISTS offertory_pastoral_workflow_command_immutable_update
BEFORE UPDATE ON offertory_pastoral_workflow_commands
BEGIN
  SELECT RAISE(ABORT,'OFFERTORY_PASTORAL_WORKFLOW_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS offertory_pastoral_workflow_command_immutable_delete
BEFORE DELETE ON offertory_pastoral_workflow_commands
BEGIN
  SELECT RAISE(ABORT,'OFFERTORY_PASTORAL_WORKFLOW_COMMAND_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS offertory_pastoral_role_grant_subject
ON offertory_pastoral_role_grants(subject,status);

CREATE INDEX IF NOT EXISTS offertory_pastoral_assignment_request
ON offertory_pastoral_assignments(pastoral_request_id,status);

CREATE INDEX IF NOT EXISTS offertory_pastoral_escalation_request
ON offertory_pastoral_escalations(pastoral_request_id,created_at DESC);

CREATE INDEX IF NOT EXISTS offertory_pastoral_message_request
ON offertory_pastoral_messages(pastoral_request_id,created_at DESC);

CREATE INDEX IF NOT EXISTS offertory_pastoral_workflow_schema_v1
ON offertory_pastoral_workflow_commands(action);
