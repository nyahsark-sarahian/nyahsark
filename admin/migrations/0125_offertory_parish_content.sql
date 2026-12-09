CREATE TABLE IF NOT EXISTS offertory_parish_service_times(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 parish_id TEXT NOT NULL REFERENCES offertory_parishes(id) ON DELETE RESTRICT,
 kind TEXT NOT NULL CHECK(kind IN ('MASS','CONFESSION')),
 weekday INTEGER NOT NULL CHECK(typeof(weekday)='integer' AND weekday BETWEEN 0 AND 6),
 start_minute INTEGER NOT NULL CHECK(typeof(start_minute)='integer' AND start_minute BETWEEN 0 AND 1439),
 duration_minutes INTEGER CHECK(duration_minutes IS NULL OR (typeof(duration_minutes)='integer' AND duration_minutes BETWEEN 5 AND 240)),
 language_code TEXT NOT NULL CHECK(length(language_code) BETWEEN 2 AND 3 AND language_code NOT GLOB '*[^a-z]*'),
 location_note TEXT CHECK(location_note IS NULL OR length(location_note) BETWEEN 1 AND 120),
 status TEXT NOT NULL CHECK(status IN ('ACTIVE','RETIRED')),
 version INTEGER NOT NULL DEFAULT 1 CHECK(typeof(version)='integer' AND version>=1),
 parish_confirmed INTEGER NOT NULL DEFAULT 0 CHECK(parish_confirmed=0),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 updated_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS offertory_parish_posts(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 parish_id TEXT NOT NULL REFERENCES offertory_parishes(id) ON DELETE RESTRICT,
 post_type TEXT NOT NULL CHECK(post_type IN ('ANNOUNCEMENT','EVENT')),
 title TEXT NOT NULL CHECK(length(title) BETWEEN 1 AND 160),
 body TEXT NOT NULL CHECK(length(body) BETWEEN 1 AND 2000),
 event_date TEXT CHECK(event_date IS NULL OR (length(event_date)=10 AND event_date GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]')),
 start_minute INTEGER CHECK(start_minute IS NULL OR (typeof(start_minute)='integer' AND start_minute BETWEEN 0 AND 1439)),
 status TEXT NOT NULL CHECK(status IN ('DRAFT','PUBLISHED','WITHDRAWN')),
 version INTEGER NOT NULL DEFAULT 1 CHECK(typeof(version)='integer' AND version>=1),
 parish_confirmed INTEGER NOT NULL DEFAULT 0 CHECK(parish_confirmed=0),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 updated_at INTEGER NOT NULL DEFAULT(unixepoch()),
 CHECK(
  (post_type='ANNOUNCEMENT' AND event_date IS NULL AND start_minute IS NULL)
  OR (post_type='EVENT' AND event_date IS NOT NULL)
 )
);

CREATE TABLE IF NOT EXISTS offertory_parish_content_events(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 entity_type TEXT NOT NULL CHECK(entity_type IN ('SERVICE_TIME','POST')),
 entity_id TEXT NOT NULL CHECK(length(entity_id) BETWEEN 8 AND 80),
 version INTEGER NOT NULL CHECK(typeof(version)='integer' AND version>=1),
 action TEXT NOT NULL CHECK(action IN ('CREATE','CHANGE_TIME','RETIRE','EDIT','PUBLISH','WITHDRAW')),
 actor_subject TEXT NOT NULL CHECK(length(actor_subject) BETWEEN 8 AND 120),
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=4000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id),
 UNIQUE(entity_type,entity_id,version)
);

CREATE TRIGGER IF NOT EXISTS offertory_parish_content_event_immutable_update
BEFORE UPDATE ON offertory_parish_content_events
BEGIN
  SELECT RAISE(ABORT,'OFFERTORY_PARISH_CONTENT_EVENT_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS offertory_parish_content_event_immutable_delete
BEFORE DELETE ON offertory_parish_content_events
BEGIN
  SELECT RAISE(ABORT,'OFFERTORY_PARISH_CONTENT_EVENT_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS offertory_parish_service_time_no_delete
BEFORE DELETE ON offertory_parish_service_times
BEGIN
  SELECT RAISE(ABORT,'OFFERTORY_PARISH_SERVICE_TIME_RETAINED');
END;

CREATE TRIGGER IF NOT EXISTS offertory_parish_service_time_update_guard
BEFORE UPDATE ON offertory_parish_service_times
BEGIN
  SELECT RAISE(ABORT,'OFFERTORY_PARISH_SERVICE_TIME_IMMUTABLE_FIELD')
  WHERE NEW.id<>OLD.id OR NEW.parish_id<>OLD.parish_id OR NEW.kind<>OLD.kind
     OR NEW.language_code<>OLD.language_code OR NEW.created_at<>OLD.created_at;
  SELECT RAISE(ABORT,'OFFERTORY_PARISH_SERVICE_TIME_RETIRED') WHERE OLD.status='RETIRED';
  SELECT RAISE(ABORT,'OFFERTORY_PARISH_SERVICE_TIME_VERSION') WHERE NEW.version<>OLD.version+1;
END;

CREATE TRIGGER IF NOT EXISTS offertory_parish_post_no_delete
BEFORE DELETE ON offertory_parish_posts
BEGIN
  SELECT RAISE(ABORT,'OFFERTORY_PARISH_POST_RETAINED');
END;

CREATE TRIGGER IF NOT EXISTS offertory_parish_post_update_guard
BEFORE UPDATE ON offertory_parish_posts
BEGIN
  SELECT RAISE(ABORT,'OFFERTORY_PARISH_POST_IMMUTABLE_FIELD')
  WHERE NEW.id<>OLD.id OR NEW.parish_id<>OLD.parish_id OR NEW.post_type<>OLD.post_type OR NEW.created_at<>OLD.created_at;
  SELECT RAISE(ABORT,'OFFERTORY_PARISH_POST_WITHDRAWN') WHERE OLD.status='WITHDRAWN';
  SELECT RAISE(ABORT,'OFFERTORY_PARISH_POST_STATUS_TRANSITION')
  WHERE NEW.status<>OLD.status AND NOT (
    (OLD.status='DRAFT' AND NEW.status IN ('PUBLISHED','WITHDRAWN'))
    OR (OLD.status='PUBLISHED' AND NEW.status='WITHDRAWN')
  );
  SELECT RAISE(ABORT,'OFFERTORY_PARISH_POST_VERSION') WHERE NEW.version<>OLD.version+1;
END;

CREATE UNIQUE INDEX IF NOT EXISTS offertory_parish_service_time_unique_active
ON offertory_parish_service_times(parish_id,kind,weekday,start_minute,language_code)
WHERE status='ACTIVE';

CREATE INDEX IF NOT EXISTS offertory_parish_service_time_parish
ON offertory_parish_service_times(parish_id,status);

CREATE INDEX IF NOT EXISTS offertory_parish_post_parish
ON offertory_parish_posts(parish_id,status,event_date);

CREATE INDEX IF NOT EXISTS offertory_parish_content_schema_v1
ON offertory_parish_posts(id);
