CREATE TABLE IF NOT EXISTS offertory_recurring_plans(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 parish_id TEXT NOT NULL REFERENCES offertory_parishes(id) ON DELETE RESTRICT,
 fund_id TEXT NOT NULL REFERENCES offertory_funds(id) ON DELETE RESTRICT,
 donor_subject TEXT NOT NULL CHECK(length(donor_subject) BETWEEN 8 AND 120),
 amount_cents INTEGER NOT NULL CHECK(typeof(amount_cents)='integer' AND amount_cents>=25 AND amount_cents<=100000000),
 currency_code TEXT NOT NULL CHECK(currency_code='USD'),
 cadence TEXT NOT NULL CHECK(cadence IN ('DAILY','WEEKLY','MONTHLY')),
 weekday INTEGER CHECK(weekday IS NULL OR (typeof(weekday)='integer' AND weekday BETWEEN 0 AND 6)),
 month_day INTEGER CHECK(month_day IS NULL OR (typeof(month_day)='integer' AND month_day BETWEEN 1 AND 28)),
 next_due_date TEXT NOT NULL CHECK(length(next_due_date)=10 AND next_due_date GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]'),
 status TEXT NOT NULL CHECK(status IN ('ACTIVE','PAUSED','CANCELLED')),
 version INTEGER NOT NULL DEFAULT 1 CHECK(typeof(version)='integer' AND version>=1),
 payment_method_attached INTEGER NOT NULL DEFAULT 0 CHECK(payment_method_attached=0),
 payment_attempted INTEGER NOT NULL DEFAULT 0 CHECK(payment_attempted=0),
 scheduled_charge_enabled INTEGER NOT NULL DEFAULT 0 CHECK(scheduled_charge_enabled=0),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 updated_at INTEGER NOT NULL DEFAULT(unixepoch()),
 CHECK(
  (cadence='DAILY' AND weekday IS NULL AND month_day IS NULL)
  OR (cadence='WEEKLY' AND weekday IS NOT NULL AND month_day IS NULL)
  OR (cadence='MONTHLY' AND weekday IS NULL AND month_day IS NOT NULL)
 )
);

CREATE TABLE IF NOT EXISTS offertory_recurring_plan_events(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 plan_id TEXT NOT NULL REFERENCES offertory_recurring_plans(id) ON DELETE RESTRICT,
 version INTEGER NOT NULL CHECK(typeof(version)='integer' AND version>=1),
 action TEXT NOT NULL CHECK(action IN ('CREATE','PAUSE','RESUME','CANCEL','CHANGE_AMOUNT','CHANGE_SCHEDULE')),
 actor_subject TEXT NOT NULL CHECK(length(actor_subject) BETWEEN 8 AND 120),
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=4000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id),
 UNIQUE(plan_id,version)
);

CREATE TRIGGER IF NOT EXISTS offertory_recurring_plan_event_immutable_update
BEFORE UPDATE ON offertory_recurring_plan_events
BEGIN
  SELECT RAISE(ABORT,'OFFERTORY_RECURRING_EVENT_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS offertory_recurring_plan_event_immutable_delete
BEFORE DELETE ON offertory_recurring_plan_events
BEGIN
  SELECT RAISE(ABORT,'OFFERTORY_RECURRING_EVENT_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS offertory_recurring_plan_no_delete
BEFORE DELETE ON offertory_recurring_plans
BEGIN
  SELECT RAISE(ABORT,'OFFERTORY_RECURRING_PLAN_RETAINED');
END;

CREATE TRIGGER IF NOT EXISTS offertory_recurring_plan_update_guard
BEFORE UPDATE ON offertory_recurring_plans
BEGIN
  SELECT RAISE(ABORT,'OFFERTORY_RECURRING_PLAN_IMMUTABLE_FIELD')
  WHERE NEW.id<>OLD.id OR NEW.parish_id<>OLD.parish_id OR NEW.fund_id<>OLD.fund_id
     OR NEW.donor_subject<>OLD.donor_subject OR NEW.cadence<>OLD.cadence
     OR NEW.currency_code<>OLD.currency_code OR NEW.created_at<>OLD.created_at;
  SELECT RAISE(ABORT,'OFFERTORY_RECURRING_PLAN_CANCELLED') WHERE OLD.status='CANCELLED';
  SELECT RAISE(ABORT,'OFFERTORY_RECURRING_PLAN_VERSION') WHERE NEW.version<>OLD.version+1;
END;

CREATE INDEX IF NOT EXISTS offertory_recurring_plan_donor
ON offertory_recurring_plans(donor_subject,status,next_due_date);

CREATE INDEX IF NOT EXISTS offertory_recurring_plan_schema_v1
ON offertory_recurring_plans(id);
