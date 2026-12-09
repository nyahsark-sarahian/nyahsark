CREATE TABLE IF NOT EXISTS sacrament_offerings(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 parish_id TEXT NOT NULL CHECK(length(parish_id) BETWEEN 8 AND 80),
 public_slug TEXT NOT NULL CHECK(length(public_slug) BETWEEN 3 AND 80),
 sacrament_type TEXT NOT NULL CHECK(sacrament_type IN (
  'BAPTISM','CONFIRMATION','FIRST_COMMUNION','MARRIAGE','RECONCILIATION','ANOINTING','OTHER'
 )),
 title TEXT NOT NULL CHECK(length(title) BETWEEN 1 AND 160),
 preparation_version TEXT NOT NULL CHECK(length(preparation_version) BETWEEN 1 AND 40),
 preparation_summary TEXT NOT NULL CHECK(length(preparation_summary) BETWEEN 1 AND 800),
 capacity_per_slot INTEGER NOT NULL CHECK(typeof(capacity_per_slot)='integer' AND capacity_per_slot BETWEEN 1 AND 200),
 status TEXT NOT NULL CHECK(status IN ('DRAFT','PUBLISHED','ARCHIVED')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(public_slug),
 UNIQUE(parish_id,sacrament_type,preparation_version)
);

CREATE TABLE IF NOT EXISTS sacramental_appointment_requests(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 requester_subject TEXT NOT NULL CHECK(length(requester_subject) BETWEEN 8 AND 120),
 offering_id TEXT NOT NULL REFERENCES sacrament_offerings(id) ON DELETE RESTRICT,
 candidate_given_name TEXT NOT NULL CHECK(length(candidate_given_name) BETWEEN 1 AND 80),
 candidate_family_name TEXT NOT NULL CHECK(length(candidate_family_name) BETWEEN 1 AND 80),
 preference_window TEXT NOT NULL CHECK(length(preference_window) BETWEEN 1 AND 200),
 authority_basis TEXT NOT NULL CHECK(authority_basis IN (
  'SELF','PARENT_GUARDIAN','SPONSOR','LEGAL_REP','CLERGY','OTHER'
 )),
 status TEXT NOT NULL CHECK(status IN (
  'SUBMITTED','PREPARING','OFFERED','CONFIRMED','CANCELLED','DECLINED'
 )),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS sacramental_preparation_items(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 request_id TEXT NOT NULL REFERENCES sacramental_appointment_requests(id) ON DELETE RESTRICT,
 item_code TEXT NOT NULL CHECK(length(item_code) BETWEEN 2 AND 40),
 label TEXT NOT NULL CHECK(length(label) BETWEEN 1 AND 160),
 status TEXT NOT NULL CHECK(status IN ('MISSING','SUBMITTED','REVIEWED','WAIVED')),
 evidence_private INTEGER NOT NULL CHECK(evidence_private=1),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id,item_code)
);

CREATE TABLE IF NOT EXISTS sacramental_appointment_offers(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 request_id TEXT NOT NULL REFERENCES sacramental_appointment_requests(id) ON DELETE RESTRICT,
 offering_id TEXT NOT NULL REFERENCES sacrament_offerings(id) ON DELETE RESTRICT,
 slot_start_at INTEGER NOT NULL CHECK(typeof(slot_start_at)='integer' AND slot_start_at > 0),
 expires_at INTEGER NOT NULL CHECK(typeof(expires_at)='integer' AND expires_at > 0),
 status TEXT NOT NULL CHECK(status IN ('OFFERED','ACCEPTED','EXPIRED','CANCELLED')),
 notification_status TEXT NOT NULL CHECK(notification_status IN ('QUEUED','SENT_QUEUED')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS sacramental_scheduling_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN (
  'PUBLISH_OFFERING','SUBMIT_REQUEST','RECORD_PREPARATION','OFFER_SLOT','ACCEPT_OFFER'
 )),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=8000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id)
);

CREATE TRIGGER IF NOT EXISTS sacramental_scheduling_command_immutable_update
BEFORE UPDATE ON sacramental_scheduling_commands
BEGIN
  SELECT RAISE(ABORT,'SACRAMENTAL_SCHEDULING_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS sacramental_scheduling_command_immutable_delete
BEFORE DELETE ON sacramental_scheduling_commands
BEGIN
  SELECT RAISE(ABORT,'SACRAMENTAL_SCHEDULING_COMMAND_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS sacrament_offering_parish_status
ON sacrament_offerings(parish_id,status);

CREATE INDEX IF NOT EXISTS sacramental_appt_request_status
ON sacramental_appointment_requests(requester_subject,status);

CREATE INDEX IF NOT EXISTS sacramental_prep_request
ON sacramental_preparation_items(request_id,status);

CREATE INDEX IF NOT EXISTS sacramental_offer_slot
ON sacramental_appointment_offers(offering_id,slot_start_at,status);

CREATE INDEX IF NOT EXISTS sacramental_scheduling_schema_v1
ON sacrament_offerings(id);
