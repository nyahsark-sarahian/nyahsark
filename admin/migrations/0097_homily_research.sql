CREATE TABLE IF NOT EXISTS homily_scripture_editions(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 public_slug TEXT NOT NULL CHECK(length(public_slug) BETWEEN 3 AND 80),
 title TEXT NOT NULL CHECK(length(title) BETWEEN 1 AND 160),
 language_tag TEXT NOT NULL CHECK(length(language_tag) BETWEEN 2 AND 16),
 status TEXT NOT NULL CHECK(status IN ('AUTHORIZED','WITHDRAWN')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(public_slug)
);

CREATE TABLE IF NOT EXISTS homily_scripture_passages(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 edition_id TEXT NOT NULL REFERENCES homily_scripture_editions(id) ON DELETE RESTRICT,
 citation_label TEXT NOT NULL CHECK(length(citation_label) BETWEEN 1 AND 160),
 lectionary_label TEXT CHECK(lectionary_label IS NULL OR length(lectionary_label) BETWEEN 1 AND 160),
 verse_text TEXT NOT NULL CHECK(length(verse_text) BETWEEN 1 AND 2000),
 source_link TEXT NOT NULL CHECK(length(source_link) BETWEEN 1 AND 400),
 invented_or_conflated INTEGER NOT NULL CHECK(invented_or_conflated=0),
 status TEXT NOT NULL CHECK(status IN ('ACTIVE','WITHDRAWN')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS homily_patristic_works(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 public_slug TEXT NOT NULL CHECK(length(public_slug) BETWEEN 3 AND 80),
 author_label TEXT NOT NULL CHECK(length(author_label) BETWEEN 1 AND 160),
 title TEXT NOT NULL CHECK(length(title) BETWEEN 1 AND 160),
 edition_label TEXT NOT NULL CHECK(length(edition_label) BETWEEN 1 AND 160),
 translator_label TEXT CHECK(translator_label IS NULL OR length(translator_label) BETWEEN 1 AND 160),
 rights_class TEXT NOT NULL CHECK(rights_class IN ('PUBLIC_DOMAIN','LICENSED')),
 status TEXT NOT NULL CHECK(status IN ('PUBLISHED','WITHDRAWN')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(public_slug)
);

CREATE TABLE IF NOT EXISTS homily_patristic_passages(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 work_id TEXT NOT NULL REFERENCES homily_patristic_works(id) ON DELETE RESTRICT,
 locator_label TEXT NOT NULL CHECK(length(locator_label) BETWEEN 1 AND 160),
 theme_label TEXT NOT NULL CHECK(length(theme_label) BETWEEN 1 AND 160),
 passage_summary TEXT NOT NULL CHECK(length(passage_summary) BETWEEN 1 AND 800),
 qualification_note TEXT NOT NULL CHECK(length(qualification_note) BETWEEN 1 AND 400),
 status TEXT NOT NULL CHECK(status IN ('ACTIVE','WITHDRAWN')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS homily_context_entries(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 public_slug TEXT NOT NULL CHECK(length(public_slug) BETWEEN 3 AND 80),
 title TEXT NOT NULL CHECK(length(title) BETWEEN 1 AND 160),
 context_summary TEXT NOT NULL CHECK(length(context_summary) BETWEEN 1 AND 800),
 source_citation TEXT NOT NULL CHECK(length(source_citation) BETWEEN 1 AND 400),
 limitations_summary TEXT NOT NULL CHECK(length(limitations_summary) BETWEEN 1 AND 400),
 presented_as_doctrine INTEGER NOT NULL CHECK(presented_as_doctrine=0),
 human_reviewed INTEGER NOT NULL CHECK(human_reviewed IN (0,1)),
 status TEXT NOT NULL CHECK(status IN ('DRAFT','REVIEWED','WITHDRAWN')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(public_slug)
);

CREATE TABLE IF NOT EXISTS homily_research_packets(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 public_slug TEXT NOT NULL CHECK(length(public_slug) BETWEEN 3 AND 80),
 title TEXT NOT NULL CHECK(length(title) BETWEEN 1 AND 160),
 scripture_passage_id TEXT REFERENCES homily_scripture_passages(id) ON DELETE RESTRICT,
 patristic_passage_id TEXT REFERENCES homily_patristic_passages(id) ON DELETE RESTRICT,
 context_entry_id TEXT REFERENCES homily_context_entries(id) ON DELETE RESTRICT,
 status TEXT NOT NULL CHECK(status IN ('DRAFT','REVIEWED','PUBLISHED')),
 presented_as_doctrine INTEGER NOT NULL CHECK(presented_as_doctrine=0),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(public_slug)
);

CREATE TABLE IF NOT EXISTS homily_research_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN (
  'PUBLISH_EDITION','ADD_SCRIPTURE_PASSAGE','PUBLISH_PATRISTIC_WORK','ADD_PATRISTIC_PASSAGE',
  'REVIEW_CONTEXT','CREATE_PACKET'
 )),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=8000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id)
);

CREATE TRIGGER IF NOT EXISTS homily_research_command_immutable_update
BEFORE UPDATE ON homily_research_commands
BEGIN
  SELECT RAISE(ABORT,'HOMILY_RESEARCH_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS homily_research_command_immutable_delete
BEFORE DELETE ON homily_research_commands
BEGIN
  SELECT RAISE(ABORT,'HOMILY_RESEARCH_COMMAND_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS homily_edition_status
ON homily_scripture_editions(status);

CREATE INDEX IF NOT EXISTS homily_passage_edition
ON homily_scripture_passages(edition_id,citation_label);

CREATE INDEX IF NOT EXISTS homily_patristic_work_status
ON homily_patristic_works(status);

CREATE INDEX IF NOT EXISTS homily_patristic_passage_work
ON homily_patristic_passages(work_id,theme_label);

CREATE INDEX IF NOT EXISTS homily_context_status
ON homily_context_entries(status);

CREATE INDEX IF NOT EXISTS homily_packet_status
ON homily_research_packets(status);

CREATE INDEX IF NOT EXISTS homily_research_schema_v1
ON homily_scripture_editions(id);
