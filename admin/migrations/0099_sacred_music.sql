CREATE TABLE IF NOT EXISTS sacred_music_works(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 public_slug TEXT NOT NULL CHECK(length(public_slug) BETWEEN 3 AND 80),
 title TEXT NOT NULL CHECK(length(title) BETWEEN 1 AND 160),
 composer_label TEXT NOT NULL CHECK(length(composer_label) BETWEEN 1 AND 160),
 edition_label TEXT NOT NULL CHECK(length(edition_label) BETWEEN 1 AND 160),
 rights_status TEXT NOT NULL CHECK(rights_status IN ('LICENSED','PUBLIC_DOMAIN','RESTRICTED')),
 liturgical_approval TEXT NOT NULL CHECK(liturgical_approval IN ('APPROVED','PENDING','NOT_REQUIRED')),
 status TEXT NOT NULL CHECK(status IN ('CATALOGED','ARCHIVED')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(public_slug)
);

CREATE TABLE IF NOT EXISTS sacred_music_plans(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 public_slug TEXT NOT NULL CHECK(length(public_slug) BETWEEN 3 AND 80),
 title TEXT NOT NULL CHECK(length(title) BETWEEN 1 AND 160),
 celebration_label TEXT NOT NULL CHECK(length(celebration_label) BETWEEN 1 AND 160),
 work_id TEXT NOT NULL REFERENCES sacred_music_works(id) ON DELETE RESTRICT,
 status TEXT NOT NULL CHECK(status IN ('DRAFT','APPROVED','ARCHIVED')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(public_slug)
);

CREATE TABLE IF NOT EXISTS sacred_music_rehearsal_resources(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 plan_id TEXT NOT NULL REFERENCES sacred_music_plans(id) ON DELETE RESTRICT,
 resource_type TEXT NOT NULL CHECK(resource_type IN ('PART_PACKET','PRACTICE_AUDIO','MIDI','SCHEDULE')),
 rights_authorized INTEGER NOT NULL CHECK(rights_authorized=1),
 accessible_alternative TEXT NOT NULL CHECK(length(accessible_alternative) BETWEEN 1 AND 400),
 watermark_or_expiry_note TEXT NOT NULL CHECK(length(watermark_or_expiry_note) BETWEEN 1 AND 400),
 human_reviewed INTEGER NOT NULL CHECK(human_reviewed IN (0,1)),
 status TEXT NOT NULL CHECK(status IN ('DRAFT','READY','EXPIRED')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS sacred_music_ensembles(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 public_slug TEXT NOT NULL CHECK(length(public_slug) BETWEEN 3 AND 80),
 title TEXT NOT NULL CHECK(length(title) BETWEEN 1 AND 160),
 public_roster INTEGER NOT NULL CHECK(public_roster=0),
 status TEXT NOT NULL CHECK(status IN ('ACTIVE','ARCHIVED')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(public_slug)
);

CREATE TABLE IF NOT EXISTS sacred_music_rehearsals(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 ensemble_id TEXT NOT NULL REFERENCES sacred_music_ensembles(id) ON DELETE RESTRICT,
 plan_id TEXT NOT NULL REFERENCES sacred_music_plans(id) ON DELETE RESTRICT,
 schedule_label TEXT NOT NULL CHECK(length(schedule_label) BETWEEN 1 AND 160),
 assigned_part_label TEXT NOT NULL CHECK(length(assigned_part_label) BETWEEN 1 AND 160),
 readiness_status TEXT NOT NULL CHECK(readiness_status IN ('SCHEDULED','INVITED','CONFIRMED','READY','NEEDS_WORK')),
 performance_scored INTEGER NOT NULL CHECK(performance_scored=0),
 status TEXT NOT NULL CHECK(status IN ('OPEN','CLOSED','CANCELLED')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS sacred_music_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN (
  'CATALOG_WORK','CREATE_PLAN','CREATE_REHEARSAL_RESOURCE','OPEN_ENSEMBLE','SCHEDULE_REHEARSAL'
 )),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=8000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id)
);

CREATE TRIGGER IF NOT EXISTS sacred_music_command_immutable_update
BEFORE UPDATE ON sacred_music_commands
BEGIN
  SELECT RAISE(ABORT,'SACRED_MUSIC_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS sacred_music_command_immutable_delete
BEFORE DELETE ON sacred_music_commands
BEGIN
  SELECT RAISE(ABORT,'SACRED_MUSIC_COMMAND_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS sacred_music_work_status
ON sacred_music_works(status,rights_status);

CREATE INDEX IF NOT EXISTS sacred_music_plan_status
ON sacred_music_plans(status);

CREATE INDEX IF NOT EXISTS sacred_music_resource_plan
ON sacred_music_rehearsal_resources(plan_id,status);

CREATE INDEX IF NOT EXISTS sacred_music_ensemble_status
ON sacred_music_ensembles(status);

CREATE INDEX IF NOT EXISTS sacred_music_rehearsal_ensemble
ON sacred_music_rehearsals(ensemble_id,status);

CREATE INDEX IF NOT EXISTS sacred_music_schema_v1
ON sacred_music_works(id);
