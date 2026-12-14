-- BE-MW-04: Human volunteer eligibility review + charity gift preview (v5).
-- Interest is not assignment. No AI eligibility. No live payment.

CREATE TABLE IF NOT EXISTS myworks_volunteer_reviews(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 signup_id TEXT NOT NULL REFERENCES myworks_volunteer_signups(id) ON DELETE RESTRICT,
 opportunity_id TEXT NOT NULL REFERENCES myworks_mercy_opportunities(id) ON DELETE RESTRICT,
 decision TEXT NOT NULL CHECK(decision IN (
  'INTEREST_ONLY','ELIGIBLE','INELIGIBLE','ASSIGNED','WITHDRAWN'
 )),
 reviewer_subject TEXT NOT NULL CHECK(length(reviewer_subject) BETWEEN 8 AND 120),
 note TEXT CHECK(note IS NULL OR length(note) BETWEEN 1 AND 400),
 ai_eligibility_determination INTEGER NOT NULL DEFAULT 0 CHECK(ai_eligibility_determination=0),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS myworks_charity_gift_previews(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 opportunity_id TEXT NOT NULL REFERENCES myworks_mercy_opportunities(id) ON DELETE RESTRICT,
 donor_subject TEXT NOT NULL CHECK(length(donor_subject) BETWEEN 8 AND 120),
 amount_minor INTEGER NOT NULL CHECK(typeof(amount_minor)='integer' AND amount_minor>=1 AND amount_minor<=100000000),
 currency TEXT NOT NULL CHECK(length(currency)=3 AND currency NOT GLOB '*[^A-Z]*'),
 status TEXT NOT NULL CHECK(status IN ('PREVIEW','CANCELLED')),
 live_payment_executed INTEGER NOT NULL DEFAULT 0 CHECK(live_payment_executed=0),
 affects_volunteer_eligibility INTEGER NOT NULL DEFAULT 0 CHECK(affects_volunteer_eligibility=0),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS myworks_volunteer_review_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN (
  'REVIEW_ELIGIBILITY','ASSIGN_VOLUNTEER','WITHDRAW_INTEREST','PREVIEW_CHARITY_GIFT'
 )),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=4000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id)
);

CREATE TRIGGER IF NOT EXISTS myworks_volunteer_review_command_immutable_update
BEFORE UPDATE ON myworks_volunteer_review_commands
BEGIN
  SELECT RAISE(ABORT,'MYWORKS_VOLUNTEER_REVIEW_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS myworks_volunteer_review_command_immutable_delete
BEFORE DELETE ON myworks_volunteer_review_commands
BEGIN
  SELECT RAISE(ABORT,'MYWORKS_VOLUNTEER_REVIEW_COMMAND_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS myworks_volunteer_review_signup
ON myworks_volunteer_reviews(signup_id,created_at DESC);

CREATE INDEX IF NOT EXISTS myworks_charity_gift_preview_opportunity
ON myworks_charity_gift_previews(opportunity_id,status);

CREATE INDEX IF NOT EXISTS myworks_volunteer_review_schema_v1
ON myworks_volunteer_reviews(id);
