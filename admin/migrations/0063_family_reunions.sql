CREATE TABLE IF NOT EXISTS family_reunions(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 family_id TEXT NOT NULL REFERENCES family_spaces(id) ON DELETE RESTRICT,
 title TEXT NOT NULL CHECK(length(title) BETWEEN 1 AND 160),
 created_by_subject TEXT NOT NULL CHECK(length(created_by_subject) BETWEEN 8 AND 120),
 status TEXT NOT NULL CHECK(status IN ('PLANNING','SCHEDULED','CANCELLED','COMPLETED')),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS family_reunion_location_proposals(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 reunion_id TEXT NOT NULL REFERENCES family_reunions(id) ON DELETE RESTRICT,
 family_id TEXT NOT NULL REFERENCES family_spaces(id) ON DELETE RESTRICT,
 proposed_by_subject TEXT NOT NULL CHECK(length(proposed_by_subject) BETWEEN 8 AND 120),
 location_label TEXT NOT NULL CHECK(length(location_label) BETWEEN 1 AND 160),
 status TEXT NOT NULL CHECK(status IN ('OPEN','SELECTED','WITHDRAWN')),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS family_reunion_votes(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 reunion_id TEXT NOT NULL REFERENCES family_reunions(id) ON DELETE RESTRICT,
 proposal_id TEXT NOT NULL REFERENCES family_reunion_location_proposals(id) ON DELETE RESTRICT,
 voter_subject TEXT NOT NULL CHECK(length(voter_subject) BETWEEN 8 AND 120),
 vote_value TEXT NOT NULL CHECK(vote_value IN ('FOR','AGAINST','ABSTAIN')),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(proposal_id,voter_subject)
);

CREATE TABLE IF NOT EXISTS family_reunion_rsvps(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 reunion_id TEXT NOT NULL REFERENCES family_reunions(id) ON DELETE RESTRICT,
 account_subject TEXT NOT NULL CHECK(length(account_subject) BETWEEN 8 AND 120),
 response TEXT NOT NULL CHECK(response IN ('YES','NO','MAYBE')),
 guest_count INTEGER NOT NULL DEFAULT 1 CHECK(typeof(guest_count)='integer' AND guest_count>=1 AND guest_count<=50),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(reunion_id,account_subject)
);

CREATE TABLE IF NOT EXISTS family_reunion_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 family_id TEXT NOT NULL REFERENCES family_spaces(id) ON DELETE RESTRICT,
 reunion_id TEXT NOT NULL REFERENCES family_reunions(id) ON DELETE RESTRICT,
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN ('CREATE_REUNION','PROPOSE_LOCATION','VOTE','RSVP')),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=4000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id)
);

CREATE TRIGGER IF NOT EXISTS family_reunion_command_immutable_update
BEFORE UPDATE ON family_reunion_commands
BEGIN
  SELECT RAISE(ABORT,'FAMILY_REUNION_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS family_reunion_command_immutable_delete
BEFORE DELETE ON family_reunion_commands
BEGIN
  SELECT RAISE(ABORT,'FAMILY_REUNION_COMMAND_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS family_reunion_family_status
ON family_reunions(family_id,status);

CREATE INDEX IF NOT EXISTS family_reunion_schema_v1
ON family_reunions(id);
