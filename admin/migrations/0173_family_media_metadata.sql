-- SRC-04-F005 / F006 / F007 / F013: FamilyTies media metadata and in-app occasion notices.
-- PHOTO/VIDEO are metadata only. File bytes and live storage stay off.
-- YouTube records accept private or unlisted 11-character ids only. Public listing is refused.
-- Birthday and anniversary notices stay in-app. Live email and push stay off.

CREATE TABLE IF NOT EXISTS family_media(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 family_id TEXT NOT NULL REFERENCES family_spaces(id) ON DELETE RESTRICT,
 person_id TEXT REFERENCES family_people(id) ON DELETE RESTRICT,
 media_kind TEXT NOT NULL CHECK(media_kind IN ('PHOTO','VIDEO','YOUTUBE_UNLISTED','YOUTUBE_PRIVATE')),
 listing_status TEXT NOT NULL CHECK(listing_status IN ('NONE','UNLISTED','PRIVATE')),
 title TEXT NOT NULL CHECK(length(title) BETWEEN 1 AND 160),
 note TEXT NOT NULL CHECK(length(note) BETWEEN 1 AND 400),
 object_key TEXT CHECK(object_key IS NULL OR length(object_key) BETWEEN 8 AND 200),
 youtube_video_id TEXT CHECK(
   youtube_video_id IS NULL
   OR (length(youtube_video_id)=11 AND youtube_video_id NOT GLOB '*[^A-Za-z0-9_-]*')
 ),
 uploaded_by_subject TEXT NOT NULL CHECK(length(uploaded_by_subject) BETWEEN 8 AND 120),
 status TEXT NOT NULL CHECK(status IN ('ACTIVE','ARCHIVED')),
 file_bytes_stored INTEGER NOT NULL CHECK(file_bytes_stored=0),
 live_storage INTEGER NOT NULL CHECK(live_storage=0),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 CHECK(
   (
     media_kind IN ('PHOTO','VIDEO')
     AND youtube_video_id IS NULL
     AND listing_status='NONE'
   )
   OR (
     media_kind='YOUTUBE_UNLISTED'
     AND youtube_video_id IS NOT NULL
     AND object_key IS NULL
     AND listing_status='UNLISTED'
   )
   OR (
     media_kind='YOUTUBE_PRIVATE'
     AND youtube_video_id IS NOT NULL
     AND object_key IS NULL
     AND listing_status='PRIVATE'
   )
 )
);

CREATE TABLE IF NOT EXISTS family_media_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 family_id TEXT NOT NULL REFERENCES family_spaces(id) ON DELETE RESTRICT,
 media_id TEXT NOT NULL REFERENCES family_media(id) ON DELETE RESTRICT,
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN ('CREATE_MEDIA')),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=4000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id)
);

CREATE TRIGGER IF NOT EXISTS family_media_command_immutable_update
BEFORE UPDATE ON family_media_commands
BEGIN
  SELECT RAISE(ABORT,'FAMILY_MEDIA_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS family_media_command_immutable_delete
BEFORE DELETE ON family_media_commands
BEGIN
  SELECT RAISE(ABORT,'FAMILY_MEDIA_COMMAND_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS family_media_family_kind
ON family_media(family_id,media_kind,status);

CREATE INDEX IF NOT EXISTS family_media_schema_v1
ON family_media(id);

CREATE TABLE IF NOT EXISTS family_occasion_notices(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 family_id TEXT NOT NULL REFERENCES family_spaces(id) ON DELETE RESTRICT,
 person_id TEXT NOT NULL REFERENCES family_people(id) ON DELETE RESTRICT,
 occasion_kind TEXT NOT NULL CHECK(occasion_kind IN ('BIRTHDAY','ANNIVERSARY')),
 occurs_on TEXT NOT NULL CHECK(occurs_on GLOB '[0-9][0-9][0-9][0-9]-[0-1][0-9]-[0-3][0-9]'),
 channel TEXT NOT NULL CHECK(channel='IN_APP'),
 status TEXT NOT NULL CHECK(status IN ('QUEUED','SHOWN')),
 live_email_sent INTEGER NOT NULL CHECK(live_email_sent=0),
 live_push_sent INTEGER NOT NULL CHECK(live_push_sent=0),
 created_by_subject TEXT NOT NULL CHECK(length(created_by_subject) BETWEEN 8 AND 120),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS family_occasion_notice_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 family_id TEXT NOT NULL REFERENCES family_spaces(id) ON DELETE RESTRICT,
 notice_id TEXT NOT NULL REFERENCES family_occasion_notices(id) ON DELETE RESTRICT,
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN ('ENQUEUE_NOTICE')),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=4000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id)
);

CREATE TRIGGER IF NOT EXISTS family_occasion_notice_command_immutable_update
BEFORE UPDATE ON family_occasion_notice_commands
BEGIN
  SELECT RAISE(ABORT,'FAMILY_OCCASION_NOTICE_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS family_occasion_notice_command_immutable_delete
BEFORE DELETE ON family_occasion_notice_commands
BEGIN
  SELECT RAISE(ABORT,'FAMILY_OCCASION_NOTICE_COMMAND_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS family_occasion_notice_family
ON family_occasion_notices(family_id,occurs_on,status);

CREATE INDEX IF NOT EXISTS family_occasion_notice_schema_v1
ON family_occasion_notices(id);
