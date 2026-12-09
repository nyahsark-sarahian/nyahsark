CREATE TABLE IF NOT EXISTS adoration_schedules(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 public_slug TEXT NOT NULL CHECK(length(public_slug) BETWEEN 3 AND 80),
 title TEXT NOT NULL CHECK(length(title) BETWEEN 1 AND 160),
 hour_label TEXT NOT NULL CHECK(length(hour_label) BETWEEN 1 AND 120),
 timezone_label TEXT NOT NULL CHECK(length(timezone_label) BETWEEN 1 AND 80),
 capacity INTEGER NOT NULL CHECK(typeof(capacity)='integer' AND capacity=1),
 status TEXT NOT NULL CHECK(status IN ('OPEN','CLOSED','ARCHIVED')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(public_slug)
);

CREATE TABLE IF NOT EXISTS adoration_commitments(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 schedule_id TEXT NOT NULL REFERENCES adoration_schedules(id) ON DELETE RESTRICT,
 holder_subject TEXT NOT NULL CHECK(length(holder_subject) BETWEEN 8 AND 120),
 status TEXT NOT NULL CHECK(status IN ('RESERVED','CANCELLED','COVERED')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(schedule_id)
);

CREATE TABLE IF NOT EXISTS adoration_reminder_preferences(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 owner_subject TEXT NOT NULL CHECK(length(owner_subject) BETWEEN 8 AND 120),
 channel_label TEXT NOT NULL CHECK(length(channel_label) BETWEEN 1 AND 80),
 timing_label TEXT NOT NULL CHECK(length(timing_label) BETWEEN 1 AND 80),
 timezone_label TEXT NOT NULL CHECK(length(timezone_label) BETWEEN 1 AND 80),
 consent_given INTEGER NOT NULL CHECK(consent_given=1),
 opted_out INTEGER NOT NULL CHECK(opted_out IN (0,1)),
 status TEXT NOT NULL CHECK(status IN ('ACTIVE','OPTED_OUT')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(owner_subject)
);

CREATE TABLE IF NOT EXISTS adoration_reminders(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 commitment_id TEXT NOT NULL REFERENCES adoration_commitments(id) ON DELETE RESTRICT,
 preference_id TEXT NOT NULL REFERENCES adoration_reminder_preferences(id) ON DELETE RESTRICT,
 generic_message TEXT NOT NULL CHECK(length(generic_message) BETWEEN 1 AND 400),
 status TEXT NOT NULL CHECK(status IN ('QUEUED','RETRY_QUEUED','SENT_QUEUED','OPTED_OUT')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS adoration_substitute_requests(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 commitment_id TEXT NOT NULL REFERENCES adoration_commitments(id) ON DELETE RESTRICT,
 requester_subject TEXT NOT NULL CHECK(length(requester_subject) BETWEEN 8 AND 120),
 status TEXT NOT NULL CHECK(status IN ('OPEN','FILLED','CANCELLED','COORDINATOR_RESOLVED')),
 public_identity_exposed INTEGER NOT NULL CHECK(public_identity_exposed=0),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(commitment_id)
);

CREATE TABLE IF NOT EXISTS adoration_substitute_offers(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 request_id TEXT NOT NULL REFERENCES adoration_substitute_requests(id) ON DELETE RESTRICT,
 volunteer_subject TEXT NOT NULL CHECK(length(volunteer_subject) BETWEEN 8 AND 120),
 status TEXT NOT NULL CHECK(status IN ('OFFERED','ACCEPTED','DECLINED','SUPERSEDED')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS adoration_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN (
  'OPEN_SCHEDULE','RESERVE_HOUR','SET_REMINDER_PREFERENCE','QUEUE_REMINDER',
  'REQUEST_SUBSTITUTE','ACCEPT_SUBSTITUTE','COORDINATOR_RESOLVE_SUBSTITUTE'
 )),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=8000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id)
);

CREATE TRIGGER IF NOT EXISTS adoration_command_immutable_update
BEFORE UPDATE ON adoration_commands
BEGIN
  SELECT RAISE(ABORT,'ADORATION_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS adoration_command_immutable_delete
BEFORE DELETE ON adoration_commands
BEGIN
  SELECT RAISE(ABORT,'ADORATION_COMMAND_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS adoration_schedule_status
ON adoration_schedules(status);

CREATE INDEX IF NOT EXISTS adoration_commitment_holder
ON adoration_commitments(holder_subject,status);

CREATE INDEX IF NOT EXISTS adoration_preference_owner
ON adoration_reminder_preferences(owner_subject,status);

CREATE INDEX IF NOT EXISTS adoration_reminder_commitment
ON adoration_reminders(commitment_id,status);

CREATE INDEX IF NOT EXISTS adoration_substitute_request_status
ON adoration_substitute_requests(status);

CREATE INDEX IF NOT EXISTS adoration_substitute_offer_request
ON adoration_substitute_offers(request_id,status);

CREATE INDEX IF NOT EXISTS adoration_schema_v1
ON adoration_schedules(id);
