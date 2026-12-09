CREATE TABLE IF NOT EXISTS myworks_pastoral_requests(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 requester_subject TEXT NOT NULL CHECK(length(requester_subject) BETWEEN 8 AND 120),
 category TEXT NOT NULL CHECK(category IN (
  'PRIEST_ASSISTANCE',
  'URGENT_DISPATCH',
  'ANOINTING',
  'HOMEBOUND_COMMUNION',
  'HOSPITAL_VISIT',
  'NONEMERGENCY_APPOINTMENT'
 )),
 for_self INTEGER NOT NULL CHECK(for_self IN (0,1)),
 authority_note TEXT CHECK(authority_note IS NULL OR length(authority_note) BETWEEN 1 AND 400),
 summary TEXT NOT NULL CHECK(length(summary) BETWEEN 1 AND 400),
 urgency TEXT NOT NULL CHECK(urgency IN ('ROUTINE','URGENT')),
 status TEXT NOT NULL CHECK(status IN ('SUBMITTED','CANCELLED')),
 emergency_guidance_shown INTEGER NOT NULL DEFAULT 0 CHECK(emergency_guidance_shown IN (0,1)),
 immediate_availability_promised INTEGER NOT NULL DEFAULT 0 CHECK(immediate_availability_promised=0),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_version INTEGER NOT NULL DEFAULT 1 CHECK(typeof(content_version)='integer' AND content_version>=1),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 updated_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS myworks_pastoral_request_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 request_record_id TEXT NOT NULL REFERENCES myworks_pastoral_requests(id) ON DELETE RESTRICT,
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN ('CREATE','CANCEL')),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=4000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id)
);

CREATE TRIGGER IF NOT EXISTS myworks_pastoral_request_command_immutable_update
BEFORE UPDATE ON myworks_pastoral_request_commands
BEGIN
  SELECT RAISE(ABORT,'MYWORKS_PASTORAL_REQUEST_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS myworks_pastoral_request_command_immutable_delete
BEFORE DELETE ON myworks_pastoral_request_commands
BEGIN
  SELECT RAISE(ABORT,'MYWORKS_PASTORAL_REQUEST_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS myworks_pastoral_request_no_availability_promise
BEFORE UPDATE ON myworks_pastoral_requests
BEGIN
  SELECT RAISE(ABORT,'MYWORKS_PASTORAL_REQUEST_AVAILABILITY_LOCKED')
  WHERE NEW.immediate_availability_promised<>0;
END;

CREATE INDEX IF NOT EXISTS myworks_pastoral_request_requester
ON myworks_pastoral_requests(requester_subject,created_at DESC);

CREATE INDEX IF NOT EXISTS myworks_pastoral_request_schema_v1
ON myworks_pastoral_requests(id);
