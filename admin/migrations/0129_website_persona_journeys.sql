CREATE TABLE IF NOT EXISTS member_sandbox_checkouts(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 account_id TEXT NOT NULL REFERENCES member_accounts(id) ON DELETE RESTRICT,
 cart_id TEXT NOT NULL CHECK(length(cart_id) BETWEEN 8 AND 80),
 storefront_key TEXT NOT NULL CHECK(storefront_key='CATHOLIC_CHRISTIAN'),
 status TEXT NOT NULL CHECK(status='SANDBOX_RECORDED'),
 charged INTEGER NOT NULL DEFAULT 0 CHECK(charged=0),
 live_payment INTEGER NOT NULL DEFAULT 0 CHECK(live_payment=0),
 hebrew_inventory INTEGER NOT NULL DEFAULT 0 CHECK(hebrew_inventory=0),
 line_count INTEGER NOT NULL CHECK(typeof(line_count)='integer' AND line_count>=0),
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=4000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id)
);

CREATE TABLE IF NOT EXISTS marketplace_test_listings(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 storefront_key TEXT NOT NULL CHECK(storefront_key='CATHOLIC_CHRISTIAN'),
 title TEXT NOT NULL CHECK(length(title) BETWEEN 1 AND 160),
 status TEXT NOT NULL CHECK(status='TEST_ONLY'),
 payments_enabled INTEGER NOT NULL DEFAULT 0 CHECK(payments_enabled=0),
 live INTEGER NOT NULL DEFAULT 0 CHECK(live=0),
 hebrew_invented INTEGER NOT NULL DEFAULT 0 CHECK(hebrew_invented=0),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TRIGGER IF NOT EXISTS member_sandbox_checkout_immutable_update
BEFORE UPDATE ON member_sandbox_checkouts
BEGIN
  SELECT RAISE(ABORT,'MEMBER_SANDBOX_CHECKOUT_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS member_sandbox_checkout_immutable_delete
BEFORE DELETE ON member_sandbox_checkouts
BEGIN
  SELECT RAISE(ABORT,'MEMBER_SANDBOX_CHECKOUT_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS member_sandbox_checkout_account
 ON member_sandbox_checkouts(account_id,created_at);

CREATE INDEX IF NOT EXISTS marketplace_test_listing_store
 ON marketplace_test_listings(storefront_key,status);

CREATE TABLE IF NOT EXISTS marketplace_test_interests(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 listing_id TEXT NOT NULL REFERENCES marketplace_test_listings(id) ON DELETE RESTRICT,
 account_id TEXT NOT NULL REFERENCES member_accounts(id) ON DELETE RESTRICT,
 storefront_key TEXT NOT NULL CHECK(storefront_key='CATHOLIC_CHRISTIAN'),
 status TEXT NOT NULL CHECK(status='TEST_ONLY'),
 payments_enabled INTEGER NOT NULL DEFAULT 0 CHECK(payments_enabled=0),
 live INTEGER NOT NULL DEFAULT 0 CHECK(live=0),
 hebrew_invented INTEGER NOT NULL DEFAULT 0 CHECK(hebrew_invented=0),
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id),
 UNIQUE(listing_id,account_id)
);

CREATE TRIGGER IF NOT EXISTS marketplace_test_interest_immutable_update
BEFORE UPDATE ON marketplace_test_interests
BEGIN
  SELECT RAISE(ABORT,'MARKETPLACE_TEST_INTEREST_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS marketplace_test_interest_immutable_delete
BEFORE DELETE ON marketplace_test_interests
BEGIN
  SELECT RAISE(ABORT,'MARKETPLACE_TEST_INTEREST_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS marketplace_test_interest_listing
 ON marketplace_test_interests(listing_id,account_id);

CREATE INDEX IF NOT EXISTS website_persona_journey_schema_v1
 ON member_accounts(id);

CREATE TABLE IF NOT EXISTS member_sandbox_cart_lines(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 account_id TEXT NOT NULL REFERENCES member_accounts(id) ON DELETE RESTRICT,
 cart_id TEXT NOT NULL CHECK(length(cart_id) BETWEEN 8 AND 80),
 membership_id TEXT NOT NULL CHECK(length(membership_id) BETWEEN 8 AND 80),
 title TEXT NOT NULL CHECK(length(title) BETWEEN 1 AND 160),
 quantity INTEGER NOT NULL CHECK(typeof(quantity)='integer' AND quantity BETWEEN 1 AND 99),
 storefront_key TEXT NOT NULL CHECK(storefront_key='CATHOLIC_CHRISTIAN'),
 hebrew_inventory INTEGER NOT NULL DEFAULT 0 CHECK(hebrew_inventory=0),
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id),
 UNIQUE(account_id,membership_id)
);

CREATE INDEX IF NOT EXISTS member_sandbox_cart_line_account
 ON member_sandbox_cart_lines(account_id,cart_id);

CREATE TABLE IF NOT EXISTS family_invitation_decline_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 family_id TEXT NOT NULL REFERENCES family_spaces(id) ON DELETE RESTRICT,
 invitation_id TEXT NOT NULL REFERENCES family_invitations(id) ON DELETE RESTRICT,
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action='DECLINE_INVITATION'),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=4000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id)
);

CREATE TRIGGER IF NOT EXISTS family_invitation_decline_command_immutable_update
BEFORE UPDATE ON family_invitation_decline_commands
BEGIN
  SELECT RAISE(ABORT,'FAMILY_INVITATION_DECLINE_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS family_invitation_decline_command_immutable_delete
BEFORE DELETE ON family_invitation_decline_commands
BEGIN
  SELECT RAISE(ABORT,'FAMILY_INVITATION_DECLINE_COMMAND_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS family_invitation_decline_invitation
 ON family_invitation_decline_commands(invitation_id);

CREATE TABLE IF NOT EXISTS member_sandbox_cart_quantity_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 line_id TEXT NOT NULL CHECK(length(line_id) BETWEEN 8 AND 80),
 account_id TEXT NOT NULL REFERENCES member_accounts(id) ON DELETE RESTRICT,
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 quantity INTEGER NOT NULL CHECK(typeof(quantity)='integer' AND quantity BETWEEN 1 AND 99),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=4000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id)
);

CREATE TRIGGER IF NOT EXISTS member_sandbox_cart_quantity_command_immutable_update
BEFORE UPDATE ON member_sandbox_cart_quantity_commands
BEGIN
  SELECT RAISE(ABORT,'MEMBER_SANDBOX_CART_QUANTITY_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS member_sandbox_cart_quantity_command_immutable_delete
BEFORE DELETE ON member_sandbox_cart_quantity_commands
BEGIN
  SELECT RAISE(ABORT,'MEMBER_SANDBOX_CART_QUANTITY_COMMAND_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS member_sandbox_cart_quantity_line
 ON member_sandbox_cart_quantity_commands(line_id,account_id);
