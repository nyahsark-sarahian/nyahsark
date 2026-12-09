CREATE TABLE IF NOT EXISTS offertory_campaigns(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 parish_id TEXT NOT NULL REFERENCES offertory_parishes(id) ON DELETE RESTRICT,
 fund_id TEXT NOT NULL REFERENCES offertory_funds(id) ON DELETE RESTRICT,
 public_code TEXT NOT NULL CHECK(length(public_code) BETWEEN 2 AND 40 AND public_code NOT GLOB '*[^a-z0-9-]*'),
 title TEXT NOT NULL CHECK(length(title) BETWEEN 1 AND 160),
 goal_cents INTEGER NOT NULL CHECK(typeof(goal_cents)='integer' AND goal_cents>=10000 AND goal_cents<=10000000000),
 status TEXT NOT NULL CHECK(status IN ('DRAFT','ACTIVE','CLOSED')),
 version INTEGER NOT NULL DEFAULT 1 CHECK(typeof(version)='integer' AND version>=1),
 payments_processed INTEGER NOT NULL DEFAULT 0 CHECK(payments_processed=0),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 updated_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(parish_id,public_code),
 UNIQUE(fund_id)
);

CREATE TABLE IF NOT EXISTS offertory_campaign_events(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 campaign_id TEXT NOT NULL REFERENCES offertory_campaigns(id) ON DELETE RESTRICT,
 version INTEGER NOT NULL CHECK(typeof(version)='integer' AND version>=1),
 action TEXT NOT NULL CHECK(action IN ('CREATE','ACTIVATE','CLOSE','CHANGE_GOAL')),
 actor_subject TEXT NOT NULL CHECK(length(actor_subject) BETWEEN 8 AND 120),
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=4000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id),
 UNIQUE(campaign_id,version)
);

CREATE TRIGGER IF NOT EXISTS offertory_campaign_event_immutable_update
BEFORE UPDATE ON offertory_campaign_events
BEGIN
  SELECT RAISE(ABORT,'OFFERTORY_CAMPAIGN_EVENT_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS offertory_campaign_event_immutable_delete
BEFORE DELETE ON offertory_campaign_events
BEGIN
  SELECT RAISE(ABORT,'OFFERTORY_CAMPAIGN_EVENT_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS offertory_campaign_no_delete
BEFORE DELETE ON offertory_campaigns
BEGIN
  SELECT RAISE(ABORT,'OFFERTORY_CAMPAIGN_RETAINED');
END;

CREATE TRIGGER IF NOT EXISTS offertory_campaign_update_guard
BEFORE UPDATE ON offertory_campaigns
BEGIN
  SELECT RAISE(ABORT,'OFFERTORY_CAMPAIGN_IMMUTABLE_FIELD')
  WHERE NEW.id<>OLD.id OR NEW.parish_id<>OLD.parish_id OR NEW.fund_id<>OLD.fund_id
     OR NEW.public_code<>OLD.public_code OR NEW.created_at<>OLD.created_at;
  SELECT RAISE(ABORT,'OFFERTORY_CAMPAIGN_CLOSED') WHERE OLD.status='CLOSED';
  SELECT RAISE(ABORT,'OFFERTORY_CAMPAIGN_STATUS_TRANSITION')
  WHERE NEW.status<>OLD.status AND NOT (
    (OLD.status='DRAFT' AND NEW.status IN ('ACTIVE','CLOSED'))
    OR (OLD.status='ACTIVE' AND NEW.status='CLOSED')
  );
  SELECT RAISE(ABORT,'OFFERTORY_CAMPAIGN_VERSION') WHERE NEW.version<>OLD.version+1;
END;

CREATE INDEX IF NOT EXISTS offertory_campaign_parish
ON offertory_campaigns(parish_id,status);

CREATE INDEX IF NOT EXISTS offertory_campaign_schema_v1
ON offertory_campaigns(id);
