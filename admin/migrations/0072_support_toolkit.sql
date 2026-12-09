CREATE TABLE IF NOT EXISTS pct_resources(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 public_slug TEXT NOT NULL CHECK(length(public_slug) BETWEEN 3 AND 80),
 title TEXT NOT NULL CHECK(length(title) BETWEEN 1 AND 160),
 summary TEXT NOT NULL CHECK(length(summary) BETWEEN 1 AND 400),
 resource_kind TEXT NOT NULL CHECK(resource_kind IN ('PRAYER','SCRIPTURE','SAFETY','CONTACT','OTHER')),
 discreet_mode INTEGER NOT NULL CHECK(discreet_mode IN (0,1)),
 status TEXT NOT NULL CHECK(status IN ('DRAFT','PUBLISHED','ARCHIVED')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(public_slug)
);

CREATE TABLE IF NOT EXISTS pct_communication_guides(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 public_slug TEXT NOT NULL CHECK(length(public_slug) BETWEEN 3 AND 80),
 title TEXT NOT NULL CHECK(length(title) BETWEEN 1 AND 160),
 summary TEXT NOT NULL CHECK(length(summary) BETWEEN 1 AND 400),
 guide_body TEXT NOT NULL CHECK(length(guide_body) BETWEEN 1 AND 800),
 status TEXT NOT NULL CHECK(status IN ('DRAFT','PUBLISHED','ARCHIVED')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(public_slug)
);

CREATE TABLE IF NOT EXISTS pct_support_requests(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 requester_subject TEXT CHECK(requester_subject IS NULL OR length(requester_subject) BETWEEN 8 AND 120),
 anonymous_allowed INTEGER NOT NULL CHECK(anonymous_allowed IN (0,1)),
 region_code TEXT NOT NULL CHECK(length(region_code) BETWEEN 2 AND 16),
 need_summary TEXT NOT NULL CHECK(length(need_summary) BETWEEN 1 AND 400),
 preferred_contact TEXT NOT NULL DEFAULT '' CHECK(length(preferred_contact)<=160),
 status TEXT NOT NULL CHECK(status IN ('SUBMITTED','REVIEWING','ROUTED','CLOSED')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS support_toolkit_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN ('PUBLISH_RESOURCE','PUBLISH_GUIDE','SUBMIT_SUPPORT')),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=4000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id)
);

CREATE TRIGGER IF NOT EXISTS support_toolkit_command_immutable_update
BEFORE UPDATE ON support_toolkit_commands
BEGIN
  SELECT RAISE(ABORT,'SUPPORT_TOOLKIT_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS support_toolkit_command_immutable_delete
BEFORE DELETE ON support_toolkit_commands
BEGIN
  SELECT RAISE(ABORT,'SUPPORT_TOOLKIT_COMMAND_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS pct_resource_status_kind
ON pct_resources(status,resource_kind,discreet_mode);

CREATE INDEX IF NOT EXISTS pct_guide_status
ON pct_communication_guides(status);

CREATE INDEX IF NOT EXISTS pct_support_status_region
ON pct_support_requests(status,region_code);

CREATE INDEX IF NOT EXISTS support_toolkit_schema_v1
ON pct_resources(id);
