CREATE TABLE IF NOT EXISTS facilities_maintenance_reports(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 public_slug TEXT NOT NULL CHECK(length(public_slug) BETWEEN 3 AND 80),
 site_label TEXT NOT NULL CHECK(length(site_label) BETWEEN 1 AND 160),
 asset_label TEXT NOT NULL CHECK(length(asset_label) BETWEEN 1 AND 160),
 category_label TEXT NOT NULL CHECK(length(category_label) BETWEEN 1 AND 120),
 description_text TEXT NOT NULL CHECK(length(description_text) BETWEEN 1 AND 800),
 urgency_label TEXT NOT NULL CHECK(length(urgency_label) BETWEEN 1 AND 80),
 safety_notice TEXT NOT NULL CHECK(length(safety_notice) BETWEEN 1 AND 400),
 reporter_subject TEXT NOT NULL CHECK(length(reporter_subject) BETWEEN 8 AND 120),
 status TEXT NOT NULL CHECK(status IN ('SUBMITTED','TRIAGED','REJECTED','CLOSED')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(public_slug)
);

CREATE TABLE IF NOT EXISTS facilities_work_orders(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 report_id TEXT NOT NULL REFERENCES facilities_maintenance_reports(id) ON DELETE RESTRICT,
 assignee_label TEXT NOT NULL CHECK(length(assignee_label) BETWEEN 1 AND 160),
 estimate_label TEXT NOT NULL CHECK(length(estimate_label) BETWEEN 1 AND 160),
 authorization_approved INTEGER NOT NULL CHECK(authorization_approved=1),
 parts_label TEXT NOT NULL CHECK(length(parts_label) BETWEEN 1 AND 400),
 inspection_evidence TEXT NOT NULL CHECK(length(inspection_evidence) BETWEEN 1 AND 400),
 status TEXT NOT NULL CHECK(status IN ('OPEN','IN_PROGRESS','INSPECTING','CLOSED')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS facilities_work_order_transitions(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 work_order_id TEXT NOT NULL REFERENCES facilities_work_orders(id) ON DELETE RESTRICT,
 from_status TEXT NOT NULL CHECK(from_status IN ('OPEN','IN_PROGRESS','INSPECTING','CLOSED')),
 to_status TEXT NOT NULL CHECK(to_status IN ('OPEN','IN_PROGRESS','INSPECTING','CLOSED')),
 actor_subject TEXT NOT NULL CHECK(length(actor_subject) BETWEEN 8 AND 120),
 note_text TEXT NOT NULL CHECK(length(note_text) BETWEEN 1 AND 400),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS facilities_meters(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 public_slug TEXT NOT NULL CHECK(length(public_slug) BETWEEN 3 AND 80),
 meter_label TEXT NOT NULL CHECK(length(meter_label) BETWEEN 1 AND 160),
 source_label TEXT NOT NULL CHECK(length(source_label) BETWEEN 1 AND 160),
 interval_label TEXT NOT NULL CHECK(length(interval_label) BETWEEN 1 AND 80),
 baseline_label TEXT NOT NULL CHECK(length(baseline_label) BETWEEN 1 AND 160),
 surveillance_or_control INTEGER NOT NULL CHECK(surveillance_or_control=0),
 status TEXT NOT NULL CHECK(status IN ('ACTIVE','INACTIVE','ARCHIVED')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(public_slug)
);

CREATE TABLE IF NOT EXISTS facilities_meter_readings(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 meter_id TEXT NOT NULL REFERENCES facilities_meters(id) ON DELETE RESTRICT,
 reading_value TEXT NOT NULL CHECK(length(reading_value) BETWEEN 1 AND 80),
 quality_label TEXT NOT NULL CHECK(length(quality_label) BETWEEN 1 AND 80),
 anomaly_flagged INTEGER NOT NULL CHECK(anomaly_flagged IN (0,1)),
 human_reviewed INTEGER NOT NULL CHECK(human_reviewed IN (0,1)),
 status TEXT NOT NULL CHECK(status IN ('RECORDED','REVIEW_REQUIRED','ACCEPTED')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS facilities_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN (
  'SUBMIT_MAINTENANCE_REPORT','OPEN_WORK_ORDER','TRANSITION_WORK_ORDER',
  'REGISTER_METER','INGEST_METER_READING'
 )),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=8000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id)
);

CREATE TRIGGER IF NOT EXISTS facilities_command_immutable_update
BEFORE UPDATE ON facilities_commands
BEGIN
  SELECT RAISE(ABORT,'FACILITIES_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS facilities_command_immutable_delete
BEFORE DELETE ON facilities_commands
BEGIN
  SELECT RAISE(ABORT,'FACILITIES_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS facilities_work_order_transition_immutable_update
BEFORE UPDATE ON facilities_work_order_transitions
BEGIN
  SELECT RAISE(ABORT,'FACILITIES_TRANSITION_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS facilities_work_order_transition_immutable_delete
BEFORE DELETE ON facilities_work_order_transitions
BEGIN
  SELECT RAISE(ABORT,'FACILITIES_TRANSITION_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS facilities_report_status
ON facilities_maintenance_reports(status);

CREATE INDEX IF NOT EXISTS facilities_work_order_report
ON facilities_work_orders(report_id,status);

CREATE INDEX IF NOT EXISTS facilities_transition_work_order
ON facilities_work_order_transitions(work_order_id);

CREATE INDEX IF NOT EXISTS facilities_meter_status
ON facilities_meters(status);

CREATE INDEX IF NOT EXISTS facilities_reading_meter
ON facilities_meter_readings(meter_id,status);

CREATE INDEX IF NOT EXISTS facilities_schema_v1
ON facilities_maintenance_reports(id);
