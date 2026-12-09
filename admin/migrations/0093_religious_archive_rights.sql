CREATE TABLE IF NOT EXISTS archive_rights_works(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 public_slug TEXT NOT NULL CHECK(length(public_slug) BETWEEN 3 AND 80),
 title TEXT NOT NULL CHECK(length(title) BETWEEN 1 AND 160),
 work_type TEXT NOT NULL CHECK(length(work_type) BETWEEN 1 AND 80),
 creator_label TEXT NOT NULL CHECK(length(creator_label) BETWEEN 1 AND 160),
 status TEXT NOT NULL CHECK(status IN ('REGISTERED','RESEARCHING','RESTRICTED','ARCHIVED')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(public_slug)
);

CREATE TABLE IF NOT EXISTS archive_rights_ownership_assertions(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 work_id TEXT NOT NULL REFERENCES archive_rights_works(id) ON DELETE RESTRICT,
 candidate_owner_label TEXT NOT NULL CHECK(length(candidate_owner_label) BETWEEN 1 AND 160),
 right_type TEXT NOT NULL CHECK(length(right_type) BETWEEN 1 AND 80),
 basis_summary TEXT NOT NULL CHECK(length(basis_summary) BETWEEN 1 AND 800),
 status TEXT NOT NULL CHECK(status IN (
  'UNASSESSED','RESEARCHING','ASSERTED','REVIEW','VERIFIED','DISPUTED','INSUFFICIENT_EVIDENCE','UNKNOWN','SUPERSEDED','WITHDRAWN'
 )),
 legal_ownership_claimed INTEGER NOT NULL CHECK(legal_ownership_claimed=0),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS archive_rights_ownership_evidence(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 assertion_id TEXT NOT NULL REFERENCES archive_rights_ownership_assertions(id) ON DELETE RESTRICT,
 evidence_summary TEXT NOT NULL CHECK(length(evidence_summary) BETWEEN 1 AND 800),
 source_citation TEXT NOT NULL CHECK(length(source_citation) BETWEEN 1 AND 400),
 reliability_note TEXT NOT NULL CHECK(length(reliability_note) BETWEEN 1 AND 400),
 status TEXT NOT NULL CHECK(status IN ('RECORDED')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS archive_rights_permission_requests(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 work_id TEXT NOT NULL REFERENCES archive_rights_works(id) ON DELETE RESTRICT,
 requester_subject TEXT NOT NULL CHECK(length(requester_subject) BETWEEN 8 AND 120),
 intended_use_summary TEXT NOT NULL CHECK(length(intended_use_summary) BETWEEN 1 AND 800),
 territory_label TEXT NOT NULL CHECK(length(territory_label) BETWEEN 1 AND 160),
 term_label TEXT NOT NULL CHECK(length(term_label) BETWEEN 1 AND 160),
 media_label TEXT NOT NULL CHECK(length(media_label) BETWEEN 1 AND 160),
 audience_label TEXT NOT NULL CHECK(length(audience_label) BETWEEN 1 AND 160),
 status TEXT NOT NULL CHECK(status IN (
  'DRAFT','SUBMITTED','AUTHORITY_VERIFICATION','ACKNOWLEDGED','NEGOTIATION','GRANTED','DENIED','NEEDS_INFORMATION','WITHDRAWN','EXPIRED','CANCELLED'
 )),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS archive_rights_request_messages(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 request_id_ref TEXT NOT NULL REFERENCES archive_rights_permission_requests(id) ON DELETE RESTRICT,
 author_subject TEXT NOT NULL CHECK(length(author_subject) BETWEEN 8 AND 120),
 message_summary TEXT NOT NULL CHECK(length(message_summary) BETWEEN 1 AND 800),
 status TEXT NOT NULL CHECK(status IN ('RECORDED')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS archive_rights_licenses(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 work_id TEXT NOT NULL REFERENCES archive_rights_works(id) ON DELETE RESTRICT,
 title TEXT NOT NULL CHECK(length(title) BETWEEN 1 AND 160),
 party_label TEXT NOT NULL CHECK(length(party_label) BETWEEN 1 AND 160),
 status TEXT NOT NULL CHECK(status IN ('DRAFT','REVIEW','EXECUTED','ACTIVE','EXPIRED','TERMINATED','SUPERSEDED')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS archive_rights_license_terms(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 license_id TEXT NOT NULL REFERENCES archive_rights_licenses(id) ON DELETE RESTRICT,
 term_summary TEXT NOT NULL CHECK(length(term_summary) BETWEEN 1 AND 800),
 restriction_class TEXT NOT NULL CHECK(restriction_class IN (
  'ALLOWED','PROHIBITED','CONDITIONAL','EXPIRED','UNRESOLVED'
 )),
 clause_citation TEXT NOT NULL CHECK(length(clause_citation) BETWEEN 1 AND 400),
 status TEXT NOT NULL CHECK(status IN ('RECORDED')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS archive_rights_use_checks(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 license_id TEXT NOT NULL REFERENCES archive_rights_licenses(id) ON DELETE RESTRICT,
 proposed_use_summary TEXT NOT NULL CHECK(length(proposed_use_summary) BETWEEN 1 AND 800),
 result_status TEXT NOT NULL CHECK(result_status IN (
  'ALLOWED','PROHIBITED','CONDITIONAL','EXPIRED','UNRESOLVED'
 )),
 cited_terms_summary TEXT NOT NULL CHECK(length(cited_terms_summary) BETWEEN 1 AND 800),
 legal_guarantee INTEGER NOT NULL CHECK(legal_guarantee=0),
 status TEXT NOT NULL CHECK(status IN ('RECORDED')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS archive_rights_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN (
  'REGISTER_WORK','ASSERT_OWNERSHIP','ADD_EVIDENCE','REVIEW_ASSERTION',
  'OPEN_PERMISSION_REQUEST','ADD_REQUEST_MESSAGE','DECIDE_PERMISSION',
  'REGISTER_LICENSE','ADD_LICENSE_TERM','RUN_USE_CHECK'
 )),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=8000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id)
);

CREATE TRIGGER IF NOT EXISTS archive_rights_command_immutable_update
BEFORE UPDATE ON archive_rights_commands
BEGIN
  SELECT RAISE(ABORT,'ARCHIVE_RIGHTS_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS archive_rights_command_immutable_delete
BEFORE DELETE ON archive_rights_commands
BEGIN
  SELECT RAISE(ABORT,'ARCHIVE_RIGHTS_COMMAND_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS archive_rights_work_status
ON archive_rights_works(status);

CREATE INDEX IF NOT EXISTS archive_rights_assertion_work
ON archive_rights_ownership_assertions(work_id,status);

CREATE INDEX IF NOT EXISTS archive_rights_evidence_assertion
ON archive_rights_ownership_evidence(assertion_id);

CREATE INDEX IF NOT EXISTS archive_rights_request_work
ON archive_rights_permission_requests(work_id,status);

CREATE INDEX IF NOT EXISTS archive_rights_message_request
ON archive_rights_request_messages(request_id_ref);

CREATE INDEX IF NOT EXISTS archive_rights_license_work
ON archive_rights_licenses(work_id,status);

CREATE INDEX IF NOT EXISTS archive_rights_term_license
ON archive_rights_license_terms(license_id);

CREATE INDEX IF NOT EXISTS archive_rights_use_check_license
ON archive_rights_use_checks(license_id,result_status);

CREATE INDEX IF NOT EXISTS archive_rights_schema_v1
ON archive_rights_works(id);
