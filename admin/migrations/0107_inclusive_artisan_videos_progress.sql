CREATE TABLE IF NOT EXISTS artisan_instructional_videos(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 assignment_id TEXT NOT NULL REFERENCES artisan_assignments(id) ON DELETE RESTRICT,
 title TEXT NOT NULL CHECK(length(title) BETWEEN 1 AND 160),
 object_key TEXT NOT NULL CHECK(length(object_key) BETWEEN 8 AND 240),
 accessibility_caption TEXT NOT NULL CHECK(length(accessibility_caption) BETWEEN 1 AND 800),
 ability_match_label TEXT NOT NULL CHECK(length(ability_match_label) BETWEEN 1 AND 160),
 status TEXT NOT NULL CHECK(status IN ('DRAFT','PUBLISHED','RETIRED')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS artisan_video_access_grants(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 video_id TEXT NOT NULL REFERENCES artisan_instructional_videos(id) ON DELETE RESTRICT,
 participant_subject TEXT NOT NULL CHECK(length(participant_subject) BETWEEN 8 AND 120),
 status TEXT NOT NULL CHECK(status IN ('GRANTED','REVOKED')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(video_id,participant_subject)
);

CREATE TABLE IF NOT EXISTS artisan_work_progress(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 assignment_id TEXT NOT NULL REFERENCES artisan_assignments(id) ON DELETE RESTRICT,
 participant_subject TEXT NOT NULL CHECK(length(participant_subject) BETWEEN 8 AND 120),
 progress_percent INTEGER NOT NULL CHECK(typeof(progress_percent)='integer' AND progress_percent BETWEEN 0 AND 100),
 note_summary TEXT CHECK(note_summary IS NULL OR length(note_summary) BETWEEN 1 AND 400),
 status TEXT NOT NULL CHECK(status IN ('IN_PROGRESS','PAUSED','COMPLETED')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS artisan_video_progress_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN (
  'PUBLISH_VIDEO','GRANT_VIDEO_ACCESS','RECORD_PROGRESS'
 )),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=8000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id)
);

CREATE TRIGGER IF NOT EXISTS artisan_video_progress_command_immutable_update
BEFORE UPDATE ON artisan_video_progress_commands
BEGIN
  SELECT RAISE(ABORT,'ARTISAN_VIDEO_PROGRESS_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS artisan_video_progress_command_immutable_delete
BEFORE DELETE ON artisan_video_progress_commands
BEGIN
  SELECT RAISE(ABORT,'ARTISAN_VIDEO_PROGRESS_COMMAND_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS artisan_video_assignment
ON artisan_instructional_videos(assignment_id,status);

CREATE INDEX IF NOT EXISTS artisan_video_grant_participant
ON artisan_video_access_grants(participant_subject,status);

CREATE INDEX IF NOT EXISTS artisan_progress_participant
ON artisan_work_progress(participant_subject,assignment_id);

CREATE INDEX IF NOT EXISTS artisan_video_progress_schema_v1
ON artisan_instructional_videos(id);
