CREATE TABLE IF NOT EXISTS safeguarding_reports(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 status_token_hash TEXT NOT NULL CHECK(length(status_token_hash)=64 AND status_token_hash NOT GLOB '*[^0-9a-f]*'),
 reporter_subject TEXT CHECK(reporter_subject IS NULL OR length(reporter_subject) BETWEEN 8 AND 120),
 anonymous_allowed INTEGER NOT NULL CHECK(anonymous_allowed IN (0,1)),
 jurisdiction_code TEXT NOT NULL CHECK(length(jurisdiction_code) BETWEEN 2 AND 16),
 concern_category TEXT NOT NULL CHECK(concern_category IN (
  'CHILD','VULNERABLE_ADULT','CLERGY','VOLUNTEER','OTHER'
 )),
 immediate_danger_indicated INTEGER NOT NULL CHECK(immediate_danger_indicated IN (0,1)),
 concern_summary TEXT NOT NULL CHECK(length(concern_summary) BETWEEN 1 AND 800),
 safe_contact TEXT NOT NULL DEFAULT '' CHECK(length(safe_contact)<=160),
 consent_version TEXT NOT NULL CHECK(length(consent_version) BETWEEN 1 AND 40),
 status TEXT NOT NULL CHECK(status IN ('RECEIVED','TRIAGE','REFERRED','CLOSED')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(status_token_hash)
);

CREATE TABLE IF NOT EXISTS safeguarding_resources(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 public_slug TEXT NOT NULL CHECK(length(public_slug) BETWEEN 3 AND 80),
 title TEXT NOT NULL CHECK(length(title) BETWEEN 1 AND 160),
 audience TEXT NOT NULL CHECK(audience IN ('PUBLIC','REPORTER','MANDATED','ALL')),
 jurisdiction_code TEXT NOT NULL CHECK(length(jurisdiction_code) BETWEEN 2 AND 16),
 summary TEXT NOT NULL CHECK(length(summary) BETWEEN 1 AND 400),
 resource_url TEXT NOT NULL CHECK(length(resource_url) BETWEEN 8 AND 300),
 status TEXT NOT NULL CHECK(status IN ('DRAFT','PUBLISHED','ARCHIVED')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(public_slug)
);

CREATE TABLE IF NOT EXISTS safeguarding_referrals(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 report_id TEXT NOT NULL REFERENCES safeguarding_reports(id) ON DELETE RESTRICT,
 referred_by_subject TEXT NOT NULL CHECK(length(referred_by_subject) BETWEEN 8 AND 120),
 partner_label TEXT NOT NULL CHECK(length(partner_label) BETWEEN 1 AND 160),
 referral_note TEXT NOT NULL CHECK(length(referral_note) BETWEEN 1 AND 400),
 status TEXT NOT NULL CHECK(status IN ('RECORDED','SENT_QUEUED','WITHDRAWN')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS safeguarding_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN ('SUBMIT_REPORT','PUBLISH_RESOURCE','RECORD_REFERRAL')),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=4000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id)
);

CREATE TRIGGER IF NOT EXISTS safeguarding_command_immutable_update
BEFORE UPDATE ON safeguarding_commands
BEGIN
  SELECT RAISE(ABORT,'SAFEGUARDING_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS safeguarding_command_immutable_delete
BEFORE DELETE ON safeguarding_commands
BEGIN
  SELECT RAISE(ABORT,'SAFEGUARDING_COMMAND_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS safeguarding_report_status
ON safeguarding_reports(status,jurisdiction_code);

CREATE INDEX IF NOT EXISTS safeguarding_resource_status
ON safeguarding_resources(status,jurisdiction_code,audience);

CREATE INDEX IF NOT EXISTS safeguarding_schema_v1
ON safeguarding_reports(id);
