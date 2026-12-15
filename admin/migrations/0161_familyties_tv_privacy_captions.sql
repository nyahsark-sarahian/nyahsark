-- BE-FTTV-08: Room captions metadata and recording privacy flags (v5).
-- recording_default_off=1; no live recording execution.

CREATE TABLE IF NOT EXISTS family_tv_room_privacy_settings(
 room_id TEXT PRIMARY KEY REFERENCES family_tv_rooms(id) ON DELETE RESTRICT,
 captions_enabled INTEGER NOT NULL DEFAULT 1 CHECK(captions_enabled IN (0,1)),
 recording_consent_required INTEGER NOT NULL DEFAULT 1 CHECK(recording_consent_required IN (0,1)),
 recording_default_off INTEGER NOT NULL DEFAULT 1 CHECK(recording_default_off=1),
 recording_active INTEGER NOT NULL DEFAULT 0 CHECK(recording_active IN (0,1)),
 live_recording_executed INTEGER NOT NULL DEFAULT 0 CHECK(live_recording_executed=0),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 updated_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS family_tv_room_caption_tracks(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 room_id TEXT NOT NULL REFERENCES family_tv_rooms(id) ON DELETE RESTRICT,
 language_code TEXT NOT NULL CHECK(length(language_code) BETWEEN 2 AND 16),
 label TEXT NOT NULL CHECK(length(label) BETWEEN 1 AND 120),
 track_ref TEXT NOT NULL CHECK(length(track_ref) BETWEEN 1 AND 200),
 status TEXT NOT NULL CHECK(status IN ('DRAFT','PUBLISHED','WITHDRAWN')),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE UNIQUE INDEX IF NOT EXISTS family_tv_caption_track_published_lang
ON family_tv_room_caption_tracks(room_id,language_code) WHERE status='PUBLISHED';

CREATE TABLE IF NOT EXISTS family_tv_room_recording_previews(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 room_id TEXT NOT NULL REFERENCES family_tv_rooms(id) ON DELETE RESTRICT,
 requested_by_subject TEXT NOT NULL CHECK(length(requested_by_subject) BETWEEN 8 AND 120),
 status TEXT NOT NULL CHECK(status IN ('PREVIEW_ONLY','DECLINED','CANCELLED')),
 live_recording_executed INTEGER NOT NULL DEFAULT 0 CHECK(live_recording_executed=0),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS family_tv_privacy_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN (
  'SET_PRIVACY','PUBLISH_CAPTION','RECORDING_PREVIEW','GET_PRIVACY'
 )),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=6000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id)
);

CREATE TRIGGER IF NOT EXISTS family_tv_privacy_command_immutable_update
BEFORE UPDATE ON family_tv_privacy_commands
BEGIN
  SELECT RAISE(ABORT,'FAMILY_TV_PRIVACY_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS family_tv_privacy_command_immutable_delete
BEFORE DELETE ON family_tv_privacy_commands
BEGIN
  SELECT RAISE(ABORT,'FAMILY_TV_PRIVACY_COMMAND_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS family_tv_caption_track_room
ON family_tv_room_caption_tracks(room_id,status);

CREATE INDEX IF NOT EXISTS family_tv_privacy_schema_v1
ON family_tv_room_privacy_settings(room_id);