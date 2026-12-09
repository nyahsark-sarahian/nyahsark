CREATE TABLE IF NOT EXISTS vocation_paths(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 public_slug TEXT NOT NULL CHECK(length(public_slug) BETWEEN 3 AND 80),
 title TEXT NOT NULL CHECK(length(title) BETWEEN 1 AND 160),
 source_label TEXT NOT NULL CHECK(length(source_label) BETWEEN 1 AND 160),
 dated_label TEXT NOT NULL CHECK(length(dated_label) BETWEEN 1 AND 80),
 language_label TEXT NOT NULL CHECK(length(language_label) BETWEEN 1 AND 80),
 accessibility_label TEXT NOT NULL CHECK(length(accessibility_label) BETWEEN 1 AND 160),
 human_reviewed INTEGER NOT NULL CHECK(human_reviewed=1),
 suitability_recommendation INTEGER NOT NULL CHECK(suitability_recommendation=0),
 status TEXT NOT NULL CHECK(status IN ('DRAFT','APPROVED','ARCHIVED')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(public_slug)
);

CREATE TABLE IF NOT EXISTS vocation_religious_communities(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 public_slug TEXT NOT NULL CHECK(length(public_slug) BETWEEN 3 AND 80),
 identity_label TEXT NOT NULL CHECK(length(identity_label) BETWEEN 1 AND 160),
 charism_label TEXT NOT NULL CHECK(length(charism_label) BETWEEN 1 AND 200),
 location_label TEXT NOT NULL CHECK(length(location_label) BETWEEN 1 AND 160),
 eligibility_information TEXT NOT NULL CHECK(length(eligibility_information) BETWEEN 1 AND 800),
 verification_status TEXT NOT NULL CHECK(verification_status IN ('VERIFIED','PENDING','WITHDRAWN')),
 honest_gaps_label TEXT NOT NULL CHECK(length(honest_gaps_label) BETWEEN 1 AND 400),
 status TEXT NOT NULL CHECK(status IN ('ACTIVE','INACTIVE','ARCHIVED')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(public_slug)
);

CREATE TABLE IF NOT EXISTS vocation_directors(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 community_id TEXT NOT NULL REFERENCES vocation_religious_communities(id) ON DELETE RESTRICT,
 public_slug TEXT NOT NULL CHECK(length(public_slug) BETWEEN 3 AND 80),
 display_name TEXT NOT NULL CHECK(length(display_name) BETWEEN 1 AND 160),
 contact_channel TEXT NOT NULL CHECK(length(contact_channel) BETWEEN 1 AND 160),
 verified INTEGER NOT NULL CHECK(verified=1),
 status TEXT NOT NULL CHECK(status IN ('ACTIVE','INACTIVE','ARCHIVED')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(public_slug)
);

CREATE TABLE IF NOT EXISTS vocation_inquiries(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 director_id TEXT NOT NULL REFERENCES vocation_directors(id) ON DELETE RESTRICT,
 inquirer_subject TEXT NOT NULL CHECK(length(inquirer_subject) BETWEEN 8 AND 120),
 consented_summary TEXT NOT NULL CHECK(length(consented_summary) BETWEEN 1 AND 400),
 consent_given INTEGER NOT NULL CHECK(consent_given=1),
 promise_made INTEGER NOT NULL CHECK(promise_made=0),
 safeguarding_note TEXT NOT NULL CHECK(length(safeguarding_note) BETWEEN 1 AND 400),
 status TEXT NOT NULL CHECK(status IN ('QUEUED','ACKNOWLEDGED','ASSIGNED','CLOSED')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS vocation_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN (
  'PUBLISH_VOCATION_PATH','REGISTER_COMMUNITY','REGISTER_DIRECTOR','SUBMIT_INQUIRY','ACKNOWLEDGE_INQUIRY'
 )),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=8000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id)
);

CREATE TRIGGER IF NOT EXISTS vocation_command_immutable_update
BEFORE UPDATE ON vocation_commands
BEGIN
  SELECT RAISE(ABORT,'VOCATION_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS vocation_command_immutable_delete
BEFORE DELETE ON vocation_commands
BEGIN
  SELECT RAISE(ABORT,'VOCATION_COMMAND_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS vocation_path_status
ON vocation_paths(status,language_label);

CREATE INDEX IF NOT EXISTS vocation_community_status
ON vocation_religious_communities(status,verification_status);

CREATE INDEX IF NOT EXISTS vocation_director_community
ON vocation_directors(community_id,status);

CREATE INDEX IF NOT EXISTS vocation_inquiry_director
ON vocation_inquiries(director_id,status);

CREATE INDEX IF NOT EXISTS vocation_schema_v1
ON vocation_paths(id);
