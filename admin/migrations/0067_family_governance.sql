CREATE TABLE IF NOT EXISTS family_proposals(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 family_id TEXT NOT NULL REFERENCES family_spaces(id) ON DELETE RESTRICT,
 submitted_by_subject TEXT NOT NULL CHECK(length(submitted_by_subject) BETWEEN 8 AND 120),
 title TEXT NOT NULL CHECK(length(title) BETWEEN 1 AND 160),
 body_summary TEXT NOT NULL CHECK(length(body_summary) BETWEEN 1 AND 800),
 status TEXT NOT NULL CHECK(status IN ('OPEN','BALLOTED','WITHDRAWN','ADOPTED','REJECTED')),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS family_ballots(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 family_id TEXT NOT NULL REFERENCES family_spaces(id) ON DELETE RESTRICT,
 title TEXT NOT NULL CHECK(length(title) BETWEEN 1 AND 160),
 opens_at INTEGER NOT NULL CHECK(typeof(opens_at)='integer' AND opens_at>0),
 closes_at INTEGER NOT NULL CHECK(typeof(closes_at)='integer' AND closes_at>opens_at),
 status TEXT NOT NULL CHECK(status IN ('SCHEDULED','OPEN','CLOSED')),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS family_ballot_proposals(
 ballot_id TEXT NOT NULL REFERENCES family_ballots(id) ON DELETE RESTRICT,
 proposal_id TEXT NOT NULL REFERENCES family_proposals(id) ON DELETE RESTRICT,
 family_id TEXT NOT NULL REFERENCES family_spaces(id) ON DELETE RESTRICT,
 PRIMARY KEY(ballot_id,proposal_id)
);

CREATE TABLE IF NOT EXISTS family_ballot_votes(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 ballot_id TEXT NOT NULL REFERENCES family_ballots(id) ON DELETE RESTRICT,
 proposal_id TEXT NOT NULL REFERENCES family_proposals(id) ON DELETE RESTRICT,
 voter_subject TEXT NOT NULL CHECK(length(voter_subject) BETWEEN 8 AND 120),
 vote_value TEXT NOT NULL CHECK(vote_value IN ('FOR','AGAINST','ABSTAIN')),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(ballot_id,proposal_id,voter_subject)
);

CREATE TABLE IF NOT EXISTS family_governance_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 family_id TEXT NOT NULL REFERENCES family_spaces(id) ON DELETE RESTRICT,
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN ('SUBMIT_PROPOSAL','OPEN_BALLOT','CAST_VOTE')),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=8000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id)
);

CREATE TRIGGER IF NOT EXISTS family_governance_command_immutable_update
BEFORE UPDATE ON family_governance_commands
BEGIN
  SELECT RAISE(ABORT,'FAMILY_GOVERNANCE_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS family_governance_command_immutable_delete
BEFORE DELETE ON family_governance_commands
BEGIN
  SELECT RAISE(ABORT,'FAMILY_GOVERNANCE_COMMAND_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS family_proposal_family_status
ON family_proposals(family_id,status);

CREATE INDEX IF NOT EXISTS family_ballot_family_status
ON family_ballots(family_id,status);

CREATE INDEX IF NOT EXISTS family_governance_schema_v1
ON family_proposals(id);
