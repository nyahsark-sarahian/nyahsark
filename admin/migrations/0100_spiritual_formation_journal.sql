CREATE TABLE IF NOT EXISTS formation_encrypted_entries(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 owner_subject TEXT NOT NULL CHECK(length(owner_subject) BETWEEN 8 AND 120),
 ciphertext_blob TEXT NOT NULL CHECK(length(ciphertext_blob) BETWEEN 8 AND 4000),
 key_envelope TEXT NOT NULL CHECK(length(key_envelope) BETWEEN 8 AND 800),
 sealed INTEGER NOT NULL CHECK(sealed IN (0,1)),
 plaintext_retained INTEGER NOT NULL CHECK(plaintext_retained=0),
 status TEXT NOT NULL CHECK(status IN ('ACTIVE','SEALED','REVOKED','EXPORTED')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS formation_reading_items(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 owner_subject TEXT NOT NULL CHECK(length(owner_subject) BETWEEN 8 AND 120),
 title TEXT NOT NULL CHECK(length(title) BETWEEN 1 AND 160),
 source_label TEXT NOT NULL CHECK(length(source_label) BETWEEN 1 AND 160),
 private_note_summary TEXT CHECK(private_note_summary IS NULL OR length(private_note_summary) BETWEEN 1 AND 800),
 public_metadata_leaked INTEGER NOT NULL CHECK(public_metadata_leaked=0),
 status TEXT NOT NULL CHECK(status IN ('QUEUED','IN_PROGRESS','COMPLETED','ARCHIVED')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS formation_reading_progress(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 reading_item_id TEXT NOT NULL REFERENCES formation_reading_items(id) ON DELETE RESTRICT,
 progress_percent INTEGER NOT NULL CHECK(typeof(progress_percent)='integer' AND progress_percent BETWEEN 0 AND 100),
 status TEXT NOT NULL CHECK(status IN ('RECORDED')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS formation_goals(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 owner_subject TEXT NOT NULL CHECK(length(owner_subject) BETWEEN 8 AND 120),
 title TEXT NOT NULL CHECK(length(title) BETWEEN 1 AND 160),
 goal_summary TEXT NOT NULL CHECK(length(goal_summary) BETWEEN 1 AND 800),
 status TEXT NOT NULL CHECK(status IN ('ACTIVE','PAUSED','COMPLETED','REVISED','ARCHIVED')),
 punitive_streak INTEGER NOT NULL CHECK(punitive_streak=0),
 spiritual_state_inferred INTEGER NOT NULL CHECK(spiritual_state_inferred=0),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS formation_goal_checkins(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 goal_id TEXT NOT NULL REFERENCES formation_goals(id) ON DELETE RESTRICT,
 checkin_summary TEXT NOT NULL CHECK(length(checkin_summary) BETWEEN 1 AND 800),
 status TEXT NOT NULL CHECK(status IN ('RECORDED')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS formation_journal_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN (
  'CREATE_ENCRYPTED_ENTRY','SEAL_ENTRY','ADD_READING_ITEM','UPDATE_READING_PROGRESS',
  'CREATE_GOAL','CHECKIN_GOAL','PAUSE_OR_COMPLETE_GOAL'
 )),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=8000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id)
);

CREATE TRIGGER IF NOT EXISTS formation_journal_command_immutable_update
BEFORE UPDATE ON formation_journal_commands
BEGIN
  SELECT RAISE(ABORT,'FORMATION_JOURNAL_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS formation_journal_command_immutable_delete
BEFORE DELETE ON formation_journal_commands
BEGIN
  SELECT RAISE(ABORT,'FORMATION_JOURNAL_COMMAND_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS formation_entry_owner
ON formation_encrypted_entries(owner_subject,status);

CREATE INDEX IF NOT EXISTS formation_reading_owner
ON formation_reading_items(owner_subject,status);

CREATE INDEX IF NOT EXISTS formation_progress_item
ON formation_reading_progress(reading_item_id);

CREATE INDEX IF NOT EXISTS formation_goal_owner
ON formation_goals(owner_subject,status);

CREATE INDEX IF NOT EXISTS formation_checkin_goal
ON formation_goal_checkins(goal_id);

CREATE INDEX IF NOT EXISTS formation_journal_schema_v1
ON formation_encrypted_entries(id);
