CREATE TABLE IF NOT EXISTS evangel_formation_resources(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 public_slug TEXT NOT NULL CHECK(length(public_slug) BETWEEN 3 AND 80),
 title TEXT NOT NULL CHECK(length(title) BETWEEN 1 AND 160),
 audience_label TEXT NOT NULL CHECK(length(audience_label) BETWEEN 1 AND 120),
 language_label TEXT NOT NULL CHECK(length(language_label) BETWEEN 1 AND 80),
 accessibility_label TEXT NOT NULL CHECK(length(accessibility_label) BETWEEN 1 AND 160),
 source_label TEXT NOT NULL CHECK(length(source_label) BETWEEN 1 AND 160),
 dated_label TEXT NOT NULL CHECK(length(dated_label) BETWEEN 1 AND 80),
 ranking_inferred INTEGER NOT NULL CHECK(ranking_inferred=0),
 status TEXT NOT NULL CHECK(status IN ('DRAFT','APPROVED','ARCHIVED')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(public_slug)
);

CREATE TABLE IF NOT EXISTS evangel_research_questions(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 public_slug TEXT NOT NULL CHECK(length(public_slug) BETWEEN 3 AND 80),
 question_text TEXT NOT NULL CHECK(length(question_text) BETWEEN 1 AND 800),
 status TEXT NOT NULL CHECK(status IN ('OPEN','PACKED','REVIEWING','PUBLISHED','ARCHIVED')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(public_slug)
);

CREATE TABLE IF NOT EXISTS evangel_research_packets(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 question_id TEXT NOT NULL REFERENCES evangel_research_questions(id) ON DELETE RESTRICT,
 cited_source_label TEXT NOT NULL CHECK(length(cited_source_label) BETWEEN 1 AND 200),
 competing_qualification TEXT NOT NULL CHECK(length(competing_qualification) BETWEEN 1 AND 800),
 contextual_qualification TEXT NOT NULL CHECK(length(contextual_qualification) BETWEEN 1 AND 800),
 fabricated_answer INTEGER NOT NULL CHECK(fabricated_answer=0),
 human_reviewed INTEGER NOT NULL CHECK(human_reviewed IN (0,1)),
 status TEXT NOT NULL CHECK(status IN ('DRAFT','READY_FOR_REVIEW','PUBLISHED','REJECTED')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS evangel_pastoral_contacts(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 public_slug TEXT NOT NULL CHECK(length(public_slug) BETWEEN 3 AND 80),
 display_name TEXT NOT NULL CHECK(length(display_name) BETWEEN 1 AND 160),
 contact_channel TEXT NOT NULL CHECK(length(contact_channel) BETWEEN 1 AND 160),
 verified INTEGER NOT NULL CHECK(verified IN (0,1)),
 nonemergency_warning TEXT NOT NULL CHECK(length(nonemergency_warning) BETWEEN 1 AND 400),
 status TEXT NOT NULL CHECK(status IN ('ACTIVE','INACTIVE','ARCHIVED')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(public_slug)
);

CREATE TABLE IF NOT EXISTS evangel_assistance_referrals(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 contact_id TEXT NOT NULL REFERENCES evangel_pastoral_contacts(id) ON DELETE RESTRICT,
 requester_subject TEXT NOT NULL CHECK(length(requester_subject) BETWEEN 8 AND 120),
 consented_summary TEXT NOT NULL CHECK(length(consented_summary) BETWEEN 1 AND 400),
 consent_given INTEGER NOT NULL CHECK(consent_given=1),
 giving_or_purchase_involved INTEGER NOT NULL CHECK(giving_or_purchase_involved=0),
 status TEXT NOT NULL CHECK(status IN ('QUEUED','ASSIGNED','CLOSED')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS evangel_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN (
  'PUBLISH_RESOURCE','OPEN_RESEARCH_QUESTION','CREATE_RESEARCH_PACKET','PUBLISH_RESEARCH_PACKET',
  'REGISTER_PASTORAL_CONTACT','SUBMIT_ASSISTANCE_REFERRAL'
 )),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=8000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id)
);

CREATE TRIGGER IF NOT EXISTS evangel_command_immutable_update
BEFORE UPDATE ON evangel_commands
BEGIN
  SELECT RAISE(ABORT,'EVANGEL_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS evangel_command_immutable_delete
BEFORE DELETE ON evangel_commands
BEGIN
  SELECT RAISE(ABORT,'EVANGEL_COMMAND_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS evangel_resource_status
ON evangel_formation_resources(status,language_label);

CREATE INDEX IF NOT EXISTS evangel_question_status
ON evangel_research_questions(status);

CREATE INDEX IF NOT EXISTS evangel_packet_question
ON evangel_research_packets(question_id,status);

CREATE INDEX IF NOT EXISTS evangel_contact_status
ON evangel_pastoral_contacts(status,verified);

CREATE INDEX IF NOT EXISTS evangel_referral_contact
ON evangel_assistance_referrals(contact_id,status);

CREATE INDEX IF NOT EXISTS evangel_schema_v1
ON evangel_formation_resources(id);
