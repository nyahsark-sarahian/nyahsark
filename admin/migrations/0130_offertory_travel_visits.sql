CREATE TABLE IF NOT EXISTS offertory_travel_visits(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 parish_id TEXT NOT NULL REFERENCES offertory_parishes(id) ON DELETE RESTRICT,
 visitor_key TEXT NOT NULL CHECK(length(visitor_key) BETWEEN 8 AND 120),
 visitor_kind TEXT NOT NULL CHECK(visitor_kind IN ('ACCOUNT','DONOR_REFERENCE')),
 visit_country_code TEXT NOT NULL CHECK(length(visit_country_code)=2 AND visit_country_code NOT GLOB '*[^A-Z]*'),
 visited_on TEXT NOT NULL CHECK(length(visited_on)=10 AND visited_on GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]'),
 note TEXT CHECK(note IS NULL OR length(note) BETWEEN 1 AND 160),
 status TEXT NOT NULL CHECK(status IN ('ACTIVE','REMOVED')),
 version INTEGER NOT NULL DEFAULT 1 CHECK(typeof(version)='integer' AND version>=1),
 grants_staff_access INTEGER NOT NULL DEFAULT 0 CHECK(grants_staff_access=0),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 updated_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(visitor_key,parish_id,visited_on)
);

CREATE TABLE IF NOT EXISTS offertory_travel_visit_events(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 visit_id TEXT NOT NULL REFERENCES offertory_travel_visits(id) ON DELETE RESTRICT,
 version INTEGER NOT NULL CHECK(typeof(version)='integer' AND version>=1),
 action TEXT NOT NULL CHECK(action IN ('CREATE','REMOVE')),
 actor_subject TEXT NOT NULL CHECK(length(actor_subject) BETWEEN 8 AND 120),
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=4000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id),
 UNIQUE(visit_id,version)
);

CREATE TRIGGER IF NOT EXISTS offertory_travel_visit_event_immutable_update
BEFORE UPDATE ON offertory_travel_visit_events
BEGIN
  SELECT RAISE(ABORT,'OFFERTORY_TRAVEL_VISIT_EVENT_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS offertory_travel_visit_event_immutable_delete
BEFORE DELETE ON offertory_travel_visit_events
BEGIN
  SELECT RAISE(ABORT,'OFFERTORY_TRAVEL_VISIT_EVENT_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS offertory_travel_visit_no_delete
BEFORE DELETE ON offertory_travel_visits
BEGIN
  SELECT RAISE(ABORT,'OFFERTORY_TRAVEL_VISIT_RETAINED');
END;

CREATE TRIGGER IF NOT EXISTS offertory_travel_visit_update_guard
BEFORE UPDATE ON offertory_travel_visits
BEGIN
  SELECT RAISE(ABORT,'OFFERTORY_TRAVEL_VISIT_IMMUTABLE_FIELD')
  WHERE NEW.id<>OLD.id OR NEW.parish_id<>OLD.parish_id OR NEW.visitor_key<>OLD.visitor_key
     OR NEW.visitor_kind<>OLD.visitor_kind OR NEW.visit_country_code<>OLD.visit_country_code
     OR NEW.visited_on<>OLD.visited_on OR NEW.created_at<>OLD.created_at;
  SELECT RAISE(ABORT,'OFFERTORY_TRAVEL_VISIT_REMOVED') WHERE OLD.status='REMOVED';
  SELECT RAISE(ABORT,'OFFERTORY_TRAVEL_VISIT_VERSION') WHERE NEW.version<>OLD.version+1;
END;

CREATE INDEX IF NOT EXISTS offertory_travel_visit_visitor
ON offertory_travel_visits(visitor_key,status,visited_on DESC);

CREATE INDEX IF NOT EXISTS offertory_travel_visit_schema_v1
ON offertory_travel_visits(id);
