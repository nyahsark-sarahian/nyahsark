CREATE TABLE IF NOT EXISTS offertory_pastoral_resources(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 category TEXT NOT NULL CHECK(category IN (
  'FUNERAL_MEMORIAL','ESTATE_LEGACY','BEQUEST_PLANNED_GIVING','CEMETERY_STEWARDSHIP'
 )),
 public_slug TEXT NOT NULL CHECK(length(public_slug) BETWEEN 2 AND 80 AND public_slug NOT GLOB '*[^a-z0-9-]*' AND public_slug NOT GLOB '-*' AND public_slug NOT GLOB '*-'),
 title TEXT NOT NULL CHECK(length(title) BETWEEN 1 AND 160),
 summary TEXT NOT NULL CHECK(length(summary) BETWEEN 1 AND 500),
 body TEXT NOT NULL CHECK(length(body) BETWEEN 1 AND 4000),
 status TEXT NOT NULL CHECK(status IN ('DRAFT','PUBLISHED','WITHDRAWN')),
 version INTEGER NOT NULL DEFAULT 1 CHECK(typeof(version)='integer' AND version>=1),
 legal_advice INTEGER NOT NULL DEFAULT 0 CHECK(legal_advice=0),
 product_sale INTEGER NOT NULL DEFAULT 0 CHECK(product_sale=0),
 faith_scope TEXT NOT NULL DEFAULT 'CATHOLIC' CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 updated_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(public_slug)
);

CREATE TABLE IF NOT EXISTS offertory_pastoral_requests(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 parish_id TEXT REFERENCES offertory_parishes(id) ON DELETE RESTRICT,
 request_kind TEXT NOT NULL CHECK(request_kind IN ('PASTORAL','SACRAMENTAL')),
 requester_key TEXT NOT NULL CHECK(length(requester_key) BETWEEN 8 AND 120),
 requester_kind TEXT NOT NULL CHECK(requester_kind IN ('ACCOUNT','DONOR_REFERENCE','ANONYMOUS_TOKEN')),
 summary TEXT NOT NULL CHECK(length(summary) BETWEEN 1 AND 500),
 preferred_contact TEXT NOT NULL CHECK(preferred_contact='IN_APP'),
 status TEXT NOT NULL CHECK(status IN ('SUBMITTED','ACKNOWLEDGED','CLOSED')),
 version INTEGER NOT NULL DEFAULT 1 CHECK(typeof(version)='integer' AND version>=1),
 dispatch_promised INTEGER NOT NULL DEFAULT 0 CHECK(dispatch_promised=0),
 emergency_dispatch INTEGER NOT NULL DEFAULT 0 CHECK(emergency_dispatch=0),
 faith_scope TEXT NOT NULL DEFAULT 'CATHOLIC' CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 updated_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS offertory_memorial_gift_intents(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 parish_id TEXT NOT NULL REFERENCES offertory_parishes(id) ON DELETE RESTRICT,
 resource_id TEXT REFERENCES offertory_pastoral_resources(id) ON DELETE RESTRICT,
 memorial_name TEXT NOT NULL CHECK(length(memorial_name) BETWEEN 1 AND 160),
 amount_cents INTEGER NOT NULL CHECK(typeof(amount_cents)='integer' AND amount_cents>=100 AND amount_cents<=100000000),
 donor_reference TEXT CHECK(donor_reference IS NULL OR (length(donor_reference) BETWEEN 8 AND 80)),
 status TEXT NOT NULL CHECK(status IN ('UNCHARGED_QUEUED')),
 version INTEGER NOT NULL DEFAULT 1 CHECK(typeof(version)='integer' AND version>=1),
 payment_executed INTEGER NOT NULL DEFAULT 0 CHECK(payment_executed=0),
 tax_receipt INTEGER NOT NULL DEFAULT 0 CHECK(tax_receipt=0),
 faith_scope TEXT NOT NULL DEFAULT 'CATHOLIC' CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 updated_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS offertory_pastoral_resource_events(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 entity_type TEXT NOT NULL CHECK(entity_type IN ('RESOURCE','REQUEST','MEMORIAL_GIFT')),
 entity_id TEXT NOT NULL CHECK(length(entity_id) BETWEEN 8 AND 80),
 version INTEGER NOT NULL CHECK(typeof(version)='integer' AND version>=1),
 action TEXT NOT NULL CHECK(action IN (
  'CREATE','PUBLISH','WITHDRAW','SUBMIT','ACKNOWLEDGE','CLOSE','MEMORIAL_QUEUE'
 )),
 actor_subject TEXT NOT NULL CHECK(length(actor_subject) BETWEEN 8 AND 120),
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=4000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id),
 UNIQUE(entity_type,entity_id,version)
);

CREATE TRIGGER IF NOT EXISTS offertory_pastoral_resource_event_immutable_update
BEFORE UPDATE ON offertory_pastoral_resource_events
BEGIN
  SELECT RAISE(ABORT,'OFFERTORY_PASTORAL_RESOURCE_EVENT_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS offertory_pastoral_resource_event_immutable_delete
BEFORE DELETE ON offertory_pastoral_resource_events
BEGIN
  SELECT RAISE(ABORT,'OFFERTORY_PASTORAL_RESOURCE_EVENT_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS offertory_pastoral_resource_no_delete
BEFORE DELETE ON offertory_pastoral_resources
BEGIN
  SELECT RAISE(ABORT,'OFFERTORY_PASTORAL_RESOURCE_RETAINED');
END;

CREATE TRIGGER IF NOT EXISTS offertory_pastoral_resource_update_guard
BEFORE UPDATE ON offertory_pastoral_resources
BEGIN
  SELECT RAISE(ABORT,'OFFERTORY_PASTORAL_RESOURCE_IMMUTABLE_FIELD')
  WHERE NEW.id<>OLD.id OR NEW.category<>OLD.category OR NEW.public_slug<>OLD.public_slug
     OR NEW.legal_advice<>0 OR NEW.product_sale<>0 OR NEW.faith_scope<>'CATHOLIC'
     OR NEW.created_at<>OLD.created_at;
  SELECT RAISE(ABORT,'OFFERTORY_PASTORAL_RESOURCE_WITHDRAWN') WHERE OLD.status='WITHDRAWN';
  SELECT RAISE(ABORT,'OFFERTORY_PASTORAL_RESOURCE_VERSION') WHERE NEW.version<>OLD.version+1;
END;

CREATE TRIGGER IF NOT EXISTS offertory_pastoral_request_no_delete
BEFORE DELETE ON offertory_pastoral_requests
BEGIN
  SELECT RAISE(ABORT,'OFFERTORY_PASTORAL_REQUEST_RETAINED');
END;

CREATE TRIGGER IF NOT EXISTS offertory_pastoral_request_update_guard
BEFORE UPDATE ON offertory_pastoral_requests
BEGIN
  SELECT RAISE(ABORT,'OFFERTORY_PASTORAL_REQUEST_IMMUTABLE_FIELD')
  WHERE NEW.id<>OLD.id OR NEW.request_kind<>OLD.request_kind OR NEW.requester_key<>OLD.requester_key
     OR NEW.requester_kind<>OLD.requester_kind OR NEW.preferred_contact<>'IN_APP'
     OR NEW.dispatch_promised<>0 OR NEW.emergency_dispatch<>0 OR NEW.faith_scope<>'CATHOLIC'
     OR NEW.created_at<>OLD.created_at
     OR ((OLD.parish_id IS NULL) <> (NEW.parish_id IS NULL))
     OR (OLD.parish_id IS NOT NULL AND NEW.parish_id IS NOT NULL AND NEW.parish_id<>OLD.parish_id);
  SELECT RAISE(ABORT,'OFFERTORY_PASTORAL_REQUEST_CLOSED') WHERE OLD.status='CLOSED';
  SELECT RAISE(ABORT,'OFFERTORY_PASTORAL_REQUEST_VERSION') WHERE NEW.version<>OLD.version+1;
END;

CREATE TRIGGER IF NOT EXISTS offertory_memorial_gift_intent_no_delete
BEFORE DELETE ON offertory_memorial_gift_intents
BEGIN
  SELECT RAISE(ABORT,'OFFERTORY_MEMORIAL_GIFT_RETAINED');
END;

CREATE TRIGGER IF NOT EXISTS offertory_memorial_gift_intent_no_update
BEFORE UPDATE ON offertory_memorial_gift_intents
BEGIN
  SELECT RAISE(ABORT,'OFFERTORY_MEMORIAL_GIFT_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS offertory_pastoral_resource_category
ON offertory_pastoral_resources(category,status,updated_at DESC);

CREATE INDEX IF NOT EXISTS offertory_pastoral_request_requester
ON offertory_pastoral_requests(requester_key,status,created_at DESC);

CREATE INDEX IF NOT EXISTS offertory_pastoral_resource_schema_v1
ON offertory_pastoral_resources(id);
