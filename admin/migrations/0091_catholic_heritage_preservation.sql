CREATE TABLE IF NOT EXISTS heritage_sites(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 public_slug TEXT NOT NULL CHECK(length(public_slug) BETWEEN 3 AND 80),
 title TEXT NOT NULL CHECK(length(title) BETWEEN 1 AND 160),
 site_type TEXT NOT NULL CHECK(length(site_type) BETWEEN 1 AND 80),
 provenance_summary TEXT NOT NULL CHECK(length(provenance_summary) BETWEEN 1 AND 800),
 location_class TEXT NOT NULL CHECK(location_class IN ('PUBLIC_APPROXIMATE','RESTRICTED')),
 public_location_summary TEXT CHECK(public_location_summary IS NULL OR length(public_location_summary) BETWEEN 1 AND 400),
 restricted_location_note TEXT CHECK(restricted_location_note IS NULL OR length(restricted_location_note) BETWEEN 1 AND 400),
 status TEXT NOT NULL CHECK(status IN ('DRAFT','VERIFIED','ARCHIVED')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(public_slug)
);

CREATE TABLE IF NOT EXISTS heritage_artifacts(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 site_id TEXT NOT NULL REFERENCES heritage_sites(id) ON DELETE RESTRICT,
 public_slug TEXT NOT NULL CHECK(length(public_slug) BETWEEN 3 AND 80),
 title TEXT NOT NULL CHECK(length(title) BETWEEN 1 AND 160),
 custody_summary TEXT NOT NULL CHECK(length(custody_summary) BETWEEN 1 AND 400),
 status TEXT NOT NULL CHECK(status IN ('DRAFT','VERIFIED','ARCHIVED')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(public_slug)
);

CREATE TABLE IF NOT EXISTS heritage_preservation_needs(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 site_id TEXT NOT NULL REFERENCES heritage_sites(id) ON DELETE RESTRICT,
 artifact_id TEXT REFERENCES heritage_artifacts(id) ON DELETE RESTRICT,
 reporter_subject TEXT NOT NULL CHECK(length(reporter_subject) BETWEEN 8 AND 120),
 need_summary TEXT NOT NULL CHECK(length(need_summary) BETWEEN 1 AND 800),
 status TEXT NOT NULL CHECK(status IN ('REPORTED','TRIAGED','ASSESSED','PLANNED','APPROVED','IN_PROGRESS','CLOSED','BLOCKED')),
 treatment_by_model INTEGER NOT NULL CHECK(treatment_by_model=0),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS heritage_need_transitions(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 need_id TEXT NOT NULL REFERENCES heritage_preservation_needs(id) ON DELETE RESTRICT,
 from_status TEXT NOT NULL CHECK(length(from_status) BETWEEN 1 AND 40),
 to_status TEXT NOT NULL CHECK(length(to_status) BETWEEN 1 AND 40),
 actor_subject TEXT NOT NULL CHECK(length(actor_subject) BETWEEN 8 AND 120),
 rationale TEXT NOT NULL CHECK(length(rationale) BETWEEN 1 AND 800),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS heritage_inventory_runs(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 site_id TEXT NOT NULL REFERENCES heritage_sites(id) ON DELETE RESTRICT,
 run_label TEXT NOT NULL CHECK(length(run_label) BETWEEN 1 AND 160),
 snapshot_at INTEGER NOT NULL CHECK(typeof(snapshot_at)='integer' AND snapshot_at>0),
 status TEXT NOT NULL CHECK(status IN ('OPEN','ATTESTED','CLOSED')),
 rewritten INTEGER NOT NULL CHECK(rewritten=0),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS heritage_inventory_entries(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 run_id TEXT NOT NULL REFERENCES heritage_inventory_runs(id) ON DELETE RESTRICT,
 artifact_id TEXT NOT NULL REFERENCES heritage_artifacts(id) ON DELETE RESTRICT,
 custody_state TEXT NOT NULL CHECK(custody_state IN ('PRESENT','MOVED','MISSING','ADDED')),
 note_summary TEXT NOT NULL CHECK(length(note_summary) BETWEEN 1 AND 400),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(run_id,artifact_id)
);

CREATE TABLE IF NOT EXISTS catholic_heritage_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN (
  'REGISTER_SITE','REGISTER_ARTIFACT','REPORT_NEED','TRANSITION_NEED','OPEN_INVENTORY','ADD_INVENTORY_ENTRY'
 )),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=8000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id)
);

CREATE TRIGGER IF NOT EXISTS catholic_heritage_command_immutable_update
BEFORE UPDATE ON catholic_heritage_commands
BEGIN
  SELECT RAISE(ABORT,'CATHOLIC_HERITAGE_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS catholic_heritage_command_immutable_delete
BEFORE DELETE ON catholic_heritage_commands
BEGIN
  SELECT RAISE(ABORT,'CATHOLIC_HERITAGE_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS heritage_inventory_run_immutable_update
BEFORE UPDATE ON heritage_inventory_runs
BEGIN
  SELECT RAISE(ABORT,'HERITAGE_INVENTORY_RUN_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS heritage_site_status
ON heritage_sites(status,location_class);

CREATE INDEX IF NOT EXISTS heritage_artifact_site
ON heritage_artifacts(site_id,status);

CREATE INDEX IF NOT EXISTS heritage_need_site
ON heritage_preservation_needs(site_id,status);

CREATE INDEX IF NOT EXISTS heritage_need_transition_need
ON heritage_need_transitions(need_id,created_at);

CREATE INDEX IF NOT EXISTS heritage_inventory_run_site
ON heritage_inventory_runs(site_id,snapshot_at);

CREATE INDEX IF NOT EXISTS heritage_inventory_entry_run
ON heritage_inventory_entries(run_id,custody_state);

CREATE INDEX IF NOT EXISTS catholic_heritage_schema_v1
ON heritage_sites(id);
