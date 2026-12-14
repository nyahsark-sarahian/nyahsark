-- OFF-39: approved jurisdiction/fee/statement/retention/accessibility/provider
-- oversight policy registry. Live provider cutover stays blocked.

CREATE TABLE IF NOT EXISTS offertory_policy_records(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 policy_kind TEXT NOT NULL CHECK(policy_kind IN (
  'JURISDICTION','FEE','STATEMENT','RETENTION','ACCESSIBILITY','PROVIDER_OVERSIGHT','CHURCH_OVERSIGHT'
 )),
 public_code TEXT NOT NULL CHECK(length(public_code) BETWEEN 2 AND 80 AND public_code NOT GLOB '*[^a-z0-9-]*'),
 title TEXT NOT NULL CHECK(length(title) BETWEEN 1 AND 160),
 summary TEXT NOT NULL CHECK(length(summary) BETWEEN 1 AND 500),
 jurisdiction_code TEXT CHECK(jurisdiction_code IS NULL OR (length(jurisdiction_code) BETWEEN 2 AND 16)),
 status TEXT NOT NULL CHECK(status IN ('DRAFT','APPROVED','RETIRED')),
 version INTEGER NOT NULL DEFAULT 1 CHECK(typeof(version)='integer' AND version>=1),
 live_provider_bound INTEGER NOT NULL DEFAULT 0 CHECK(live_provider_bound=0),
 accessibility_suite_claimed INTEGER NOT NULL DEFAULT 0 CHECK(accessibility_suite_claimed=0),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 updated_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(policy_kind,public_code)
);

CREATE TABLE IF NOT EXISTS offertory_policy_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN ('CREATE','APPROVE','RETIRE','LIST')),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=4000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id)
);

CREATE TRIGGER IF NOT EXISTS offertory_policy_command_immutable_update
BEFORE UPDATE ON offertory_policy_commands
BEGIN
  SELECT RAISE(ABORT,'OFFERTORY_POLICY_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS offertory_policy_command_immutable_delete
BEFORE DELETE ON offertory_policy_commands
BEGIN
  SELECT RAISE(ABORT,'OFFERTORY_POLICY_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS offertory_policy_record_no_delete
BEFORE DELETE ON offertory_policy_records
BEGIN
  SELECT RAISE(ABORT,'OFFERTORY_POLICY_RECORD_RETAINED');
END;

CREATE TRIGGER IF NOT EXISTS offertory_policy_record_update_guard
BEFORE UPDATE ON offertory_policy_records
BEGIN
  SELECT RAISE(ABORT,'OFFERTORY_POLICY_RECORD_IMMUTABLE_FIELD')
  WHERE NEW.id<>OLD.id OR NEW.policy_kind<>OLD.policy_kind OR NEW.public_code<>OLD.public_code
     OR NEW.live_provider_bound<>0 OR NEW.accessibility_suite_claimed<>0
     OR NEW.created_at<>OLD.created_at;
  SELECT RAISE(ABORT,'OFFERTORY_POLICY_RECORD_RETIRED') WHERE OLD.status='RETIRED';
  SELECT RAISE(ABORT,'OFFERTORY_POLICY_RECORD_STATUS')
  WHERE NEW.status<>OLD.status AND NOT (
    (OLD.status='DRAFT' AND NEW.status IN ('APPROVED','RETIRED'))
    OR (OLD.status='APPROVED' AND NEW.status='RETIRED')
  );
  SELECT RAISE(ABORT,'OFFERTORY_POLICY_RECORD_VERSION') WHERE NEW.version<>OLD.version+1;
END;

CREATE INDEX IF NOT EXISTS offertory_policy_record_kind
ON offertory_policy_records(policy_kind,status);

CREATE INDEX IF NOT EXISTS offertory_policy_oversight_schema_v1
ON offertory_policy_records(id);
