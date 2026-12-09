CREATE TABLE IF NOT EXISTS family_people(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 family_id TEXT NOT NULL REFERENCES family_spaces(id) ON DELETE RESTRICT,
 display_name TEXT NOT NULL CHECK(length(display_name) BETWEEN 1 AND 160),
 living_status TEXT NOT NULL CHECK(living_status IN ('LIVING','DECEASED','UNKNOWN')),
 privacy_level TEXT NOT NULL CHECK(privacy_level IN ('FAMILY_ONLY','STEWARDS_ONLY')),
 linked_account_subject TEXT CHECK(linked_account_subject IS NULL OR length(linked_account_subject) BETWEEN 8 AND 120),
 notes TEXT CHECK(notes IS NULL OR length(notes) BETWEEN 1 AND 400),
 content_version INTEGER NOT NULL DEFAULT 1 CHECK(typeof(content_version)='integer' AND content_version>=1),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 updated_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS family_relationship_versions(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 family_id TEXT NOT NULL REFERENCES family_spaces(id) ON DELETE RESTRICT,
 person_a_id TEXT NOT NULL REFERENCES family_people(id) ON DELETE RESTRICT,
 person_b_id TEXT NOT NULL REFERENCES family_people(id) ON DELETE RESTRICT,
 relationship_type TEXT NOT NULL CHECK(relationship_type IN (
  'PARENT_OF','CHILD_OF','SPOUSE_OF','SIBLING_OF','OTHER'
 )),
 status TEXT NOT NULL CHECK(status IN ('PROPOSED','ACCEPTED','DISPUTED','WITHDRAWN')),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 CHECK(person_a_id<>person_b_id)
);

CREATE TABLE IF NOT EXISTS family_people_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 family_id TEXT NOT NULL REFERENCES family_spaces(id) ON DELETE RESTRICT,
 person_id TEXT REFERENCES family_people(id) ON DELETE RESTRICT,
 relationship_id TEXT REFERENCES family_relationship_versions(id) ON DELETE RESTRICT,
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN ('CREATE_PERSON','CREATE_RELATIONSHIP')),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=4000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id)
);

CREATE TRIGGER IF NOT EXISTS family_people_command_immutable_update
BEFORE UPDATE ON family_people_commands
BEGIN
  SELECT RAISE(ABORT,'FAMILY_PEOPLE_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS family_people_command_immutable_delete
BEFORE DELETE ON family_people_commands
BEGIN
  SELECT RAISE(ABORT,'FAMILY_PEOPLE_COMMAND_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS family_people_family
ON family_people(family_id,living_status,display_name);

CREATE INDEX IF NOT EXISTS family_relationship_family
ON family_relationship_versions(family_id,status);

CREATE INDEX IF NOT EXISTS family_people_schema_v1
ON family_people(id);
