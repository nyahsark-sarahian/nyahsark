CREATE TABLE IF NOT EXISTS family_calendar_events(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 family_id TEXT NOT NULL REFERENCES family_spaces(id) ON DELETE RESTRICT,
 title TEXT NOT NULL CHECK(length(title) BETWEEN 1 AND 160),
 starts_at INTEGER NOT NULL CHECK(typeof(starts_at)='integer' AND starts_at>=0),
 timezone TEXT NOT NULL CHECK(length(timezone) BETWEEN 1 AND 64),
 visibility TEXT NOT NULL CHECK(visibility IN ('FAMILY_ONLY')),
 status TEXT NOT NULL CHECK(status IN ('SCHEDULED','CANCELLED')),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS family_event_rsvps(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 event_id TEXT NOT NULL REFERENCES family_calendar_events(id) ON DELETE RESTRICT,
 family_id TEXT NOT NULL REFERENCES family_spaces(id) ON DELETE RESTRICT,
 account_subject TEXT NOT NULL CHECK(length(account_subject) BETWEEN 8 AND 120),
 response TEXT NOT NULL CHECK(response IN ('YES','NO','MAYBE')),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(event_id,account_subject)
);

CREATE TABLE IF NOT EXISTS family_calendar_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 family_id TEXT NOT NULL REFERENCES family_spaces(id) ON DELETE RESTRICT,
 event_id TEXT REFERENCES family_calendar_events(id) ON DELETE RESTRICT,
 rsvp_id TEXT REFERENCES family_event_rsvps(id) ON DELETE RESTRICT,
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN ('CREATE_EVENT','CREATE_RSVP')),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=4000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id)
);

CREATE TRIGGER IF NOT EXISTS family_calendar_command_immutable_update
BEFORE UPDATE ON family_calendar_commands
BEGIN
  SELECT RAISE(ABORT,'FAMILY_CALENDAR_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS family_calendar_command_immutable_delete
BEFORE DELETE ON family_calendar_commands
BEGIN
  SELECT RAISE(ABORT,'FAMILY_CALENDAR_COMMAND_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS family_calendar_event_family
ON family_calendar_events(family_id,starts_at);

CREATE INDEX IF NOT EXISTS family_calendar_schema_v1
ON family_calendar_events(id);
