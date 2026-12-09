CREATE TABLE IF NOT EXISTS catalog_membership_subject_tags(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 membership_id TEXT NOT NULL,
 storefront_id TEXT NOT NULL,
 membership_content_version INTEGER NOT NULL CHECK(typeof(membership_content_version)='integer' AND membership_content_version>=1),
 membership_content_hash TEXT NOT NULL CHECK(length(membership_content_hash)=64 AND membership_content_hash NOT GLOB '*[^0-9a-f]*'),
 tag_key TEXT NOT NULL CHECK(length(tag_key) BETWEEN 1 AND 80),
 tag_label TEXT NOT NULL CHECK(length(tag_label) BETWEEN 1 AND 80),
 position INTEGER NOT NULL CHECK(typeof(position)='integer' AND position BETWEEN 0 AND 11),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(membership_id,tag_key),
 UNIQUE(membership_id,position),
 FOREIGN KEY(membership_id) REFERENCES catalog_memberships(id) ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS catalog_subject_tag_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 membership_id TEXT NOT NULL,
 storefront_id TEXT NOT NULL,
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 expected_content_version INTEGER NOT NULL CHECK(typeof(expected_content_version)='integer' AND expected_content_version>=1),
 expected_content_hash TEXT NOT NULL CHECK(length(expected_content_hash)=64 AND expected_content_hash NOT GLOB '*[^0-9a-f]*'),
 tag_count INTEGER NOT NULL CHECK(typeof(tag_count)='integer' AND tag_count BETWEEN 0 AND 12),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=4000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(membership_id,request_id),
 FOREIGN KEY(membership_id) REFERENCES catalog_memberships(id) ON DELETE RESTRICT
);

CREATE TRIGGER IF NOT EXISTS catalog_subject_tag_context
BEFORE INSERT ON catalog_membership_subject_tags
WHEN NOT EXISTS(
  SELECT 1 FROM catalog_memberships membership
  WHERE membership.id=NEW.membership_id
    AND membership.storefront_id=NEW.storefront_id
    AND membership.content_version=NEW.membership_content_version
    AND membership.content_hash=NEW.membership_content_hash
) OR NEW.tag_key<>lower(NEW.tag_label)
BEGIN
  SELECT RAISE(ABORT,'SUBJECT_TAG_CONTEXT');
END;

CREATE TRIGGER IF NOT EXISTS catalog_subject_tag_command_immutable_update
BEFORE UPDATE ON catalog_subject_tag_commands
BEGIN
  SELECT RAISE(ABORT,'SUBJECT_TAG_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS catalog_subject_tag_command_immutable_delete
BEFORE DELETE ON catalog_subject_tag_commands
BEGIN
  SELECT RAISE(ABORT,'SUBJECT_TAG_COMMAND_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS catalog_subject_tag_store
ON catalog_membership_subject_tags(storefront_id,tag_key,membership_id);

CREATE INDEX IF NOT EXISTS catalog_subject_tag_schema_v1
ON catalog_membership_subject_tags(id);
