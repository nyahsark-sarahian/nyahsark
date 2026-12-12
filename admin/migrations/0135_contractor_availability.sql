CREATE TABLE IF NOT EXISTS contractor_qualification_availability(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 listing_id TEXT NOT NULL REFERENCES contractor_qualification_listings(id) ON DELETE RESTRICT,
 account_id TEXT NOT NULL REFERENCES member_accounts(id) ON DELETE RESTRICT,
 availability_status TEXT NOT NULL CHECK(availability_status IN ('AVAILABLE','UNAVAILABLE','MADE_TO_ORDER')),
 note TEXT CHECK(note IS NULL OR (length(note) BETWEEN 1 AND 2000)),
 storefront_key TEXT NOT NULL CHECK(storefront_key='CATHOLIC_CHRISTIAN'),
 status TEXT NOT NULL CHECK(status='DRAFT'),
 published INTEGER NOT NULL DEFAULT 0 CHECK(published=0),
 photo_uploaded INTEGER NOT NULL DEFAULT 0 CHECK(photo_uploaded=0),
 price_set INTEGER NOT NULL DEFAULT 0 CHECK(price_set=0),
 kyc_live INTEGER NOT NULL DEFAULT 0 CHECK(kyc_live=0),
 payments_enabled INTEGER NOT NULL DEFAULT 0 CHECK(payments_enabled=0),
 live INTEGER NOT NULL DEFAULT 0 CHECK(live=0),
 hebrew_invented INTEGER NOT NULL DEFAULT 0 CHECK(hebrew_invented=0),
 faith_inferred INTEGER NOT NULL DEFAULT 0 CHECK(faith_inferred=0),
 counsel_placeholder TEXT NOT NULL CHECK(counsel_placeholder='COUNSEL_COPY_PLACEHOLDER'),
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id),
 UNIQUE(listing_id)
);

CREATE TABLE IF NOT EXISTS contractor_qualification_availability_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 availability_id TEXT NOT NULL REFERENCES contractor_qualification_availability(id) ON DELETE RESTRICT,
 account_id TEXT NOT NULL REFERENCES member_accounts(id) ON DELETE RESTRICT,
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action='SET_AVAILABILITY'),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=4000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id)
);

CREATE TRIGGER IF NOT EXISTS contractor_qualification_availability_immutable_update
BEFORE UPDATE ON contractor_qualification_availability
BEGIN
  SELECT RAISE(ABORT,'CONTRACTOR_QUALIFICATION_AVAILABILITY_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS contractor_qualification_availability_immutable_delete
BEFORE DELETE ON contractor_qualification_availability
BEGIN
  SELECT RAISE(ABORT,'CONTRACTOR_QUALIFICATION_AVAILABILITY_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS contractor_qualification_availability_command_immutable_update
BEFORE UPDATE ON contractor_qualification_availability_commands
BEGIN
  SELECT RAISE(ABORT,'CONTRACTOR_QUALIFICATION_AVAILABILITY_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS contractor_qualification_availability_command_immutable_delete
BEFORE DELETE ON contractor_qualification_availability_commands
BEGIN
  SELECT RAISE(ABORT,'CONTRACTOR_QUALIFICATION_AVAILABILITY_COMMAND_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS contractor_qualification_availability_listing
 ON contractor_qualification_availability(listing_id,account_id,created_at);
