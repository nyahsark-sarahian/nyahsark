CREATE TABLE IF NOT EXISTS religious_institutes(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 public_slug TEXT NOT NULL CHECK(length(public_slug) BETWEEN 3 AND 80),
 name TEXT NOT NULL CHECK(length(name) BETWEEN 1 AND 160),
 community_label TEXT NOT NULL CHECK(length(community_label) BETWEEN 1 AND 160),
 status TEXT NOT NULL CHECK(status IN ('ACTIVE','INACTIVE','ARCHIVED')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(public_slug)
);

CREATE TABLE IF NOT EXISTS archive_collections(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 institute_id TEXT NOT NULL REFERENCES religious_institutes(id) ON DELETE RESTRICT,
 title TEXT NOT NULL CHECK(length(title) BETWEEN 1 AND 160),
 scope_note TEXT NOT NULL CHECK(length(scope_note) BETWEEN 1 AND 800),
 access_class TEXT NOT NULL CHECK(access_class IN ('PUBLIC','MEMBER','RESTRICTED')),
 status TEXT NOT NULL CHECK(status IN ('DRAFT','ACTIVE','CLOSED')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS archive_records(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 institute_id TEXT NOT NULL REFERENCES religious_institutes(id) ON DELETE RESTRICT,
 collection_id TEXT NOT NULL REFERENCES archive_collections(id) ON DELETE RESTRICT,
 public_identifier TEXT NOT NULL CHECK(length(public_identifier) BETWEEN 3 AND 80),
 title TEXT NOT NULL CHECK(length(title) BETWEEN 1 AND 160),
 provenance_summary TEXT NOT NULL CHECK(length(provenance_summary) BETWEEN 1 AND 800),
 access_class TEXT NOT NULL CHECK(access_class IN ('PUBLIC','MEMBER','RESTRICTED')),
 status TEXT NOT NULL CHECK(status IN ('DRAFT','APPROVED_PUBLIC','RESTRICTED','WITHDRAWN')),
 version INTEGER NOT NULL CHECK(typeof(version)='integer' AND version>=1),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(institute_id,public_identifier)
);

CREATE TABLE IF NOT EXISTS knowledge_contributions(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 institute_id TEXT NOT NULL REFERENCES religious_institutes(id) ON DELETE RESTRICT,
 contributor_subject TEXT NOT NULL CHECK(length(contributor_subject) BETWEEN 8 AND 120),
 title TEXT NOT NULL CHECK(length(title) BETWEEN 1 AND 160),
 summary TEXT NOT NULL CHECK(length(summary) BETWEEN 1 AND 800),
 consent_version TEXT NOT NULL CHECK(length(consent_version) BETWEEN 1 AND 40),
 status TEXT NOT NULL CHECK(status IN ('QUARANTINED','APPRAISED','REJECTED','PRESERVED')),
 self_published INTEGER NOT NULL CHECK(self_published=0),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS preservation_events(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 contribution_id TEXT NOT NULL REFERENCES knowledge_contributions(id) ON DELETE RESTRICT,
 event_type TEXT NOT NULL CHECK(event_type IN ('INGEST','FIXITY_CHECK','RESTORE_PROOF')),
 before_checksum TEXT NOT NULL CHECK(length(before_checksum)=64 AND before_checksum NOT GLOB '*[^0-9a-f]*'),
 after_checksum TEXT NOT NULL CHECK(length(after_checksum)=64 AND after_checksum NOT GLOB '*[^0-9a-f]*'),
 result TEXT NOT NULL CHECK(result IN ('PASSED','FAILED','PENDING')),
 status TEXT NOT NULL CHECK(status IN ('RECORDED')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS religious_institute_knowledge_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN (
  'REGISTER_INSTITUTE','CREATE_COLLECTION','CREATE_RECORD','SUBMIT_CONTRIBUTION','RECORD_PRESERVATION'
 )),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=8000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id)
);

CREATE TRIGGER IF NOT EXISTS rik_command_immutable_update
BEFORE UPDATE ON religious_institute_knowledge_commands
BEGIN
  SELECT RAISE(ABORT,'RIK_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS rik_command_immutable_delete
BEFORE DELETE ON religious_institute_knowledge_commands
BEGIN
  SELECT RAISE(ABORT,'RIK_COMMAND_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS religious_institute_status
ON religious_institutes(status);

CREATE INDEX IF NOT EXISTS archive_collection_institute
ON archive_collections(institute_id,access_class);

CREATE INDEX IF NOT EXISTS archive_record_institute
ON archive_records(institute_id,access_class,status);

CREATE INDEX IF NOT EXISTS knowledge_contribution_institute
ON knowledge_contributions(institute_id,status);

CREATE INDEX IF NOT EXISTS preservation_event_contribution
ON preservation_events(contribution_id,result);

CREATE INDEX IF NOT EXISTS religious_institute_knowledge_schema_v1
ON religious_institutes(id);
