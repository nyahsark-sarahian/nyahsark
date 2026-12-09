CREATE TABLE IF NOT EXISTS offertory_giving_budgets(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 donor_subject TEXT NOT NULL CHECK(length(donor_subject) BETWEEN 8 AND 120),
 budget_year INTEGER NOT NULL CHECK(typeof(budget_year)='integer' AND budget_year BETWEEN 2000 AND 2100),
 annual_budget_cents INTEGER NOT NULL CHECK(typeof(annual_budget_cents)='integer' AND annual_budget_cents>=100 AND annual_budget_cents<=100000000000),
 version INTEGER NOT NULL DEFAULT 1 CHECK(typeof(version)='integer' AND version>=1),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 updated_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(donor_subject,budget_year)
);

CREATE TABLE IF NOT EXISTS offertory_giving_budget_events(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 budget_id TEXT NOT NULL REFERENCES offertory_giving_budgets(id) ON DELETE RESTRICT,
 version INTEGER NOT NULL CHECK(typeof(version)='integer' AND version>=1),
 action TEXT NOT NULL CHECK(action IN ('CREATE','CHANGE_AMOUNT')),
 actor_subject TEXT NOT NULL CHECK(length(actor_subject) BETWEEN 8 AND 120),
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=4000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id),
 UNIQUE(budget_id,version)
);

CREATE TRIGGER IF NOT EXISTS offertory_giving_budget_event_immutable_update
BEFORE UPDATE ON offertory_giving_budget_events
BEGIN
  SELECT RAISE(ABORT,'OFFERTORY_GIVING_BUDGET_EVENT_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS offertory_giving_budget_event_immutable_delete
BEFORE DELETE ON offertory_giving_budget_events
BEGIN
  SELECT RAISE(ABORT,'OFFERTORY_GIVING_BUDGET_EVENT_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS offertory_giving_budget_no_delete
BEFORE DELETE ON offertory_giving_budgets
BEGIN
  SELECT RAISE(ABORT,'OFFERTORY_GIVING_BUDGET_RETAINED');
END;

CREATE TRIGGER IF NOT EXISTS offertory_giving_budget_update_guard
BEFORE UPDATE ON offertory_giving_budgets
BEGIN
  SELECT RAISE(ABORT,'OFFERTORY_GIVING_BUDGET_IMMUTABLE_FIELD')
  WHERE NEW.id<>OLD.id OR NEW.donor_subject<>OLD.donor_subject OR NEW.budget_year<>OLD.budget_year OR NEW.created_at<>OLD.created_at;
  SELECT RAISE(ABORT,'OFFERTORY_GIVING_BUDGET_VERSION') WHERE NEW.version<>OLD.version+1;
END;

CREATE INDEX IF NOT EXISTS offertory_giving_budget_donor
ON offertory_giving_budgets(donor_subject,budget_year);

CREATE INDEX IF NOT EXISTS offertory_giving_budget_schema_v1
ON offertory_giving_budgets(id);
