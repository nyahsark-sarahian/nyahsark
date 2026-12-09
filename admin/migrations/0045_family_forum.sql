CREATE TABLE IF NOT EXISTS family_posts(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 family_id TEXT NOT NULL REFERENCES family_spaces(id) ON DELETE RESTRICT,
 author_subject TEXT NOT NULL CHECK(length(author_subject) BETWEEN 8 AND 120),
 post_kind TEXT NOT NULL CHECK(post_kind IN ('DISCUSSION','ANNOUNCEMENT')),
 title TEXT NOT NULL CHECK(length(title) BETWEEN 1 AND 160),
 body_text TEXT NOT NULL CHECK(length(body_text) BETWEEN 1 AND 2000),
 visibility TEXT NOT NULL CHECK(visibility IN ('FAMILY_ONLY')),
 moderation_state TEXT NOT NULL CHECK(moderation_state IN ('VISIBLE','HIDDEN')),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS family_post_comments(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 post_id TEXT NOT NULL REFERENCES family_posts(id) ON DELETE RESTRICT,
 family_id TEXT NOT NULL REFERENCES family_spaces(id) ON DELETE RESTRICT,
 author_subject TEXT NOT NULL CHECK(length(author_subject) BETWEEN 8 AND 120),
 body_text TEXT NOT NULL CHECK(length(body_text) BETWEEN 1 AND 1000),
 moderation_state TEXT NOT NULL CHECK(moderation_state IN ('VISIBLE','HIDDEN')),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS family_forum_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 family_id TEXT NOT NULL REFERENCES family_spaces(id) ON DELETE RESTRICT,
 post_id TEXT REFERENCES family_posts(id) ON DELETE RESTRICT,
 comment_id TEXT REFERENCES family_post_comments(id) ON DELETE RESTRICT,
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN ('CREATE_POST','CREATE_COMMENT')),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=4000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id)
);

CREATE TRIGGER IF NOT EXISTS family_forum_command_immutable_update
BEFORE UPDATE ON family_forum_commands
BEGIN
  SELECT RAISE(ABORT,'FAMILY_FORUM_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS family_forum_command_immutable_delete
BEFORE DELETE ON family_forum_commands
BEGIN
  SELECT RAISE(ABORT,'FAMILY_FORUM_COMMAND_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS family_forum_post_family
ON family_posts(family_id,created_at DESC);

CREATE INDEX IF NOT EXISTS family_forum_schema_v1
ON family_posts(id);
