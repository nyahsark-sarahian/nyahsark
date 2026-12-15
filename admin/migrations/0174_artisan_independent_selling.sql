-- SRC-06-F020 / IDD-20: Independent-artisan selling arrangements separate from employment.
-- Sandbox ledger only. Live payment stays off. Hebrew/Jewish goods are not invented.
-- Catalog/storefront assignment never changes classification or mixes employment earnings.

CREATE TABLE IF NOT EXISTS artisan_independent_arrangements(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 participant_id TEXT NOT NULL REFERENCES artisan_participants(id) ON DELETE RESTRICT,
 classification TEXT NOT NULL CHECK(classification='INDEPENDENT'),
 storefront_key TEXT NOT NULL CHECK(storefront_key IN ('UNASSIGNED','CATHOLIC_CHRISTIAN')),
 catalog_assigned INTEGER NOT NULL CHECK(catalog_assigned IN (0,1)),
 label TEXT NOT NULL CHECK(length(label) BETWEEN 1 AND 160),
 status TEXT NOT NULL CHECK(status IN ('DRAFT','APPROVED_SANDBOX')),
 live_payment_executed INTEGER NOT NULL CHECK(live_payment_executed=0),
 employment_mixed INTEGER NOT NULL CHECK(employment_mixed=0),
 created_by_subject TEXT NOT NULL CHECK(length(created_by_subject) BETWEEN 8 AND 120),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 CHECK(
   (storefront_key='UNASSIGNED' AND catalog_assigned=0)
   OR (storefront_key='CATHOLIC_CHRISTIAN' AND catalog_assigned=1)
 )
);

CREATE TABLE IF NOT EXISTS artisan_independent_arrangement_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 arrangement_id TEXT NOT NULL REFERENCES artisan_independent_arrangements(id) ON DELETE RESTRICT,
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN ('CREATE_ARRANGEMENT','ASSIGN_CATALOG')),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=4000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id)
);

CREATE TRIGGER IF NOT EXISTS artisan_independent_arrangement_command_immutable_update
BEFORE UPDATE ON artisan_independent_arrangement_commands
BEGIN
  SELECT RAISE(ABORT,'ARTISAN_INDEPENDENT_ARRANGEMENT_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS artisan_independent_arrangement_command_immutable_delete
BEFORE DELETE ON artisan_independent_arrangement_commands
BEGIN
  SELECT RAISE(ABORT,'ARTISAN_INDEPENDENT_ARRANGEMENT_COMMAND_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS artisan_independent_arrangement_participant
ON artisan_independent_arrangements(participant_id,status);

CREATE INDEX IF NOT EXISTS artisan_independent_arrangement_schema_v1
ON artisan_independent_arrangements(id);
