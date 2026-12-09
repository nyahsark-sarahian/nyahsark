CREATE TABLE IF NOT EXISTS commerce_engraving_constraint_profiles(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 profile_code TEXT NOT NULL CHECK(length(profile_code) BETWEEN 2 AND 64 AND profile_code GLOB '[A-Za-z0-9][A-Za-z0-9_-]*'),
 label TEXT NOT NULL CHECK(length(label) BETWEEN 1 AND 120),
 max_chars INTEGER NOT NULL CHECK(max_chars BETWEEN 1 AND 200),
 allowed_charset TEXT NOT NULL CHECK(allowed_charset IN ('LATIN_BASIC','LATIN_EXTENDED','DIGITS_SPACE_PUNCT')),
 enabled INTEGER NOT NULL CHECK(enabled IN (0,1)),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 UNIQUE(profile_code)
);

CREATE TABLE IF NOT EXISTS commerce_engraving_constraint_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN ('UPSERT_ENGRAVING_PROFILE','VALIDATE_ENGRAVING_TEXT')),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=8000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id)
);

CREATE TRIGGER IF NOT EXISTS commerce_engraving_constraint_command_immutable_update
BEFORE UPDATE ON commerce_engraving_constraint_commands
BEGIN
  SELECT RAISE(ABORT,'ENGRAVING_CONSTRAINT_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS commerce_engraving_constraint_command_immutable_delete
BEFORE DELETE ON commerce_engraving_constraint_commands
BEGIN
  SELECT RAISE(ABORT,'ENGRAVING_CONSTRAINT_COMMAND_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS commerce_engraving_constraint_enabled
ON commerce_engraving_constraint_profiles(enabled,profile_code);

CREATE INDEX IF NOT EXISTS commerce_engraving_constraint_schema_v1
ON commerce_engraving_constraint_profiles(profile_code);
