CREATE TABLE IF NOT EXISTS contractor_qualification_storefronts(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 application_id TEXT NOT NULL REFERENCES contractor_qualification_applications(id) ON DELETE RESTRICT,
 account_id TEXT NOT NULL REFERENCES member_accounts(id) ON DELETE RESTRICT,
 display_name TEXT NOT NULL CHECK(length(display_name) BETWEEN 1 AND 160),
 slug TEXT NOT NULL CHECK(length(slug) BETWEEN 3 AND 48 AND slug GLOB '[a-z][a-z0-9-]*' AND slug NOT GLOB '*--*'),
 storefront_key TEXT NOT NULL CHECK(storefront_key='CATHOLIC_CHRISTIAN'),
 status TEXT NOT NULL CHECK(status='DRAFT'),
 published INTEGER NOT NULL DEFAULT 0 CHECK(published=0),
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
 UNIQUE(application_id),
 UNIQUE(slug)
);

CREATE TABLE IF NOT EXISTS contractor_qualification_storefront_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 storefront_id TEXT NOT NULL REFERENCES contractor_qualification_storefronts(id) ON DELETE RESTRICT,
 account_id TEXT NOT NULL REFERENCES member_accounts(id) ON DELETE RESTRICT,
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action='CREATE_STOREFRONT'),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=4000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id)
);

CREATE TRIGGER IF NOT EXISTS contractor_qualification_storefront_immutable_update
BEFORE UPDATE ON contractor_qualification_storefronts
BEGIN
  SELECT RAISE(ABORT,'CONTRACTOR_QUALIFICATION_STOREFRONT_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS contractor_qualification_storefront_immutable_delete
BEFORE DELETE ON contractor_qualification_storefronts
BEGIN
  SELECT RAISE(ABORT,'CONTRACTOR_QUALIFICATION_STOREFRONT_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS contractor_qualification_storefront_command_immutable_update
BEFORE UPDATE ON contractor_qualification_storefront_commands
BEGIN
  SELECT RAISE(ABORT,'CONTRACTOR_QUALIFICATION_STOREFRONT_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS contractor_qualification_storefront_command_immutable_delete
BEFORE DELETE ON contractor_qualification_storefront_commands
BEGIN
  SELECT RAISE(ABORT,'CONTRACTOR_QUALIFICATION_STOREFRONT_COMMAND_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS contractor_qualification_storefront_account
 ON contractor_qualification_storefronts(account_id,created_at);
