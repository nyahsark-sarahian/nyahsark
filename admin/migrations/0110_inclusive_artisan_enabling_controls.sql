CREATE TABLE IF NOT EXISTS artisan_assignment_templates(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 title TEXT NOT NULL CHECK(length(title) BETWEEN 1 AND 160),
 content_classification TEXT NOT NULL CHECK(content_classification IN ('NEUTRAL','CATHOLIC','JEWISH')),
 steps_summary TEXT NOT NULL CHECK(length(steps_summary) BETWEEN 1 AND 800),
 kit_items_summary TEXT NOT NULL CHECK(length(kit_items_summary) BETWEEN 1 AND 800),
 accommodations_summary TEXT NOT NULL CHECK(length(accommodations_summary) BETWEEN 1 AND 800),
 status TEXT NOT NULL CHECK(status IN ('DRAFT','APPROVED','RETIRED')),
 template_version INTEGER NOT NULL DEFAULT 1 CHECK(typeof(template_version)='integer' AND template_version>=1),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS artisan_material_reservations(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 template_id TEXT NOT NULL REFERENCES artisan_assignment_templates(id) ON DELETE RESTRICT,
 assignment_id TEXT REFERENCES artisan_assignments(id) ON DELETE RESTRICT,
 sku_label TEXT NOT NULL CHECK(length(sku_label) BETWEEN 1 AND 120),
 quantity INTEGER NOT NULL CHECK(typeof(quantity)='integer' AND quantity BETWEEN 1 AND 10000),
 status TEXT NOT NULL CHECK(status IN ('RESERVED','CONSUMED','RETURNED','RELEASED')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS artisan_settlement_reconciliations(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 participant_id TEXT NOT NULL REFERENCES artisan_participants(id) ON DELETE RESTRICT,
 agreement_id TEXT NOT NULL REFERENCES artisan_agreements(id) ON DELETE RESTRICT,
 period_label TEXT NOT NULL CHECK(length(period_label) BETWEEN 1 AND 80),
 gross_cents INTEGER NOT NULL CHECK(typeof(gross_cents)='integer' AND gross_cents>=0),
 adjustment_cents INTEGER NOT NULL DEFAULT 0 CHECK(typeof(adjustment_cents)='integer'),
 status TEXT NOT NULL CHECK(status IN ('DRAFT','EXPORTED','RECONCILED','DISPUTED')),
 export_duplicate_guard TEXT NOT NULL CHECK(length(export_duplicate_guard) BETWEEN 8 AND 120),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(export_duplicate_guard)
);

CREATE TABLE IF NOT EXISTS artisan_privacy_incidents(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 participant_id TEXT REFERENCES artisan_participants(id) ON DELETE RESTRICT,
 summary TEXT NOT NULL CHECK(length(summary) BETWEEN 1 AND 800),
 status TEXT NOT NULL CHECK(status IN ('REPORTED','ROUTED','CLOSED')),
 human_appeal_available INTEGER NOT NULL DEFAULT 1 CHECK(human_appeal_available=1),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS artisan_enabling_control_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN (
  'APPROVE_TEMPLATE','RESERVE_MATERIAL','RECONCILE_SETTLEMENT','REPORT_PRIVACY_INCIDENT'
 )),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=8000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id)
);

CREATE TRIGGER IF NOT EXISTS artisan_enabling_control_command_immutable_update
BEFORE UPDATE ON artisan_enabling_control_commands
BEGIN
  SELECT RAISE(ABORT,'ARTISAN_ENABLING_CONTROL_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS artisan_enabling_control_command_immutable_delete
BEFORE DELETE ON artisan_enabling_control_commands
BEGIN
  SELECT RAISE(ABORT,'ARTISAN_ENABLING_CONTROL_COMMAND_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS artisan_template_status
ON artisan_assignment_templates(status,content_classification);

CREATE INDEX IF NOT EXISTS artisan_material_template
ON artisan_material_reservations(template_id,status);

CREATE INDEX IF NOT EXISTS artisan_settlement_participant
ON artisan_settlement_reconciliations(participant_id,status);

CREATE INDEX IF NOT EXISTS artisan_privacy_incident_status
ON artisan_privacy_incidents(status);

CREATE INDEX IF NOT EXISTS artisan_enabling_control_schema_v1
ON artisan_assignment_templates(id);
