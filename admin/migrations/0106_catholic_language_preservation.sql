CREATE TABLE IF NOT EXISTS language_resources(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 public_slug TEXT NOT NULL CHECK(length(public_slug) BETWEEN 3 AND 80),
 title TEXT NOT NULL CHECK(length(title) BETWEEN 1 AND 160),
 language_code TEXT NOT NULL CHECK(length(language_code) BETWEEN 2 AND 24),
 dialect_label TEXT NOT NULL CHECK(length(dialect_label) BETWEEN 1 AND 120),
 provenance_label TEXT NOT NULL CHECK(length(provenance_label) BETWEEN 1 AND 400),
 rights_label TEXT NOT NULL CHECK(length(rights_label) BETWEEN 1 AND 160),
 speaker_consent INTEGER NOT NULL CHECK(speaker_consent=1),
 classification_label TEXT NOT NULL CHECK(length(classification_label) BETWEEN 1 AND 120),
 sensitivity_label TEXT NOT NULL CHECK(length(sensitivity_label) BETWEEN 1 AND 120),
 source_altered INTEGER NOT NULL CHECK(source_altered=0),
 public_default INTEGER NOT NULL CHECK(public_default=0),
 status TEXT NOT NULL CHECK(status IN ('PRESERVED','RESTRICTED','ARCHIVED')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(public_slug)
);

CREATE TABLE IF NOT EXISTS language_resource_publications(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 resource_id TEXT NOT NULL REFERENCES language_resources(id) ON DELETE RESTRICT,
 script_label TEXT NOT NULL CHECK(length(script_label) BETWEEN 1 AND 80),
 transcript_or_captions TEXT NOT NULL CHECK(length(transcript_or_captions) BETWEEN 1 AND 800),
 coverage_honesty_note TEXT NOT NULL CHECK(length(coverage_honesty_note) BETWEEN 1 AND 400),
 access_mode TEXT NOT NULL CHECK(access_mode IN ('PUBLIC_APPROVED','COMMUNITY_RESTRICTED')),
 status TEXT NOT NULL CHECK(status IN ('APPROVED','WITHDRAWN')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS language_contributions(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 public_slug TEXT NOT NULL CHECK(length(public_slug) BETWEEN 3 AND 80),
 contributor_subject TEXT NOT NULL CHECK(length(contributor_subject) BETWEEN 8 AND 120),
 material_summary TEXT NOT NULL CHECK(length(material_summary) BETWEEN 1 AND 800),
 authority_label TEXT NOT NULL CHECK(length(authority_label) BETWEEN 1 AND 160),
 provenance_label TEXT NOT NULL CHECK(length(provenance_label) BETWEEN 1 AND 400),
 consent_given INTEGER NOT NULL CHECK(consent_given=1),
 desired_access_label TEXT NOT NULL CHECK(length(desired_access_label) BETWEEN 1 AND 160),
 status TEXT NOT NULL CHECK(status IN ('SUBMITTED','CHANGES_REQUESTED','APPROVED','REJECTED')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(public_slug)
);

CREATE TABLE IF NOT EXISTS language_contribution_reviews(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 contribution_id TEXT NOT NULL REFERENCES language_contributions(id) ON DELETE RESTRICT,
 reviewer_subject TEXT NOT NULL CHECK(length(reviewer_subject) BETWEEN 8 AND 120),
 rights_reviewed INTEGER NOT NULL CHECK(rights_reviewed=1),
 fluent_language_reviewed INTEGER NOT NULL CHECK(fluent_language_reviewed=1),
 community_reviewed INTEGER NOT NULL CHECK(community_reviewed=1),
 decision TEXT NOT NULL CHECK(decision IN ('APPROVE','REJECT','REQUEST_CHANGES')),
 note_text TEXT NOT NULL CHECK(length(note_text) BETWEEN 1 AND 400),
 status TEXT NOT NULL CHECK(status IN ('RECORDED')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS language_preservation_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN (
  'PRESERVE_RESOURCE','PUBLISH_RESOURCE_ACCESS','SUBMIT_CONTRIBUTION','REVIEW_CONTRIBUTION'
 )),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=8000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id)
);

CREATE TRIGGER IF NOT EXISTS language_preservation_command_immutable_update
BEFORE UPDATE ON language_preservation_commands
BEGIN
  SELECT RAISE(ABORT,'LANGUAGE_PRESERVATION_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS language_preservation_command_immutable_delete
BEFORE DELETE ON language_preservation_commands
BEGIN
  SELECT RAISE(ABORT,'LANGUAGE_PRESERVATION_COMMAND_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS language_resource_code
ON language_resources(language_code,status);

CREATE INDEX IF NOT EXISTS language_publication_resource
ON language_resource_publications(resource_id,status);

CREATE INDEX IF NOT EXISTS language_contribution_status
ON language_contributions(status);

CREATE INDEX IF NOT EXISTS language_review_contribution
ON language_contribution_reviews(contribution_id);

CREATE INDEX IF NOT EXISTS language_preservation_schema_v1
ON language_resources(id);
