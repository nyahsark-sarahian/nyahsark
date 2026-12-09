CREATE TABLE IF NOT EXISTS commerce_membership_stock_policies(
 membership_id TEXT PRIMARY KEY REFERENCES catalog_memberships(id) ON DELETE RESTRICT,
 storefront_id TEXT NOT NULL REFERENCES commerce_storefronts(id) ON DELETE RESTRICT,
 stock_policy TEXT NOT NULL CHECK(stock_policy IN ('STOCKED','MADE_TO_ORDER','QUOTE_REQUIRED')),
 lead_time_days_estimate INTEGER CHECK(lead_time_days_estimate IS NULL OR (typeof(lead_time_days_estimate)='integer' AND lead_time_days_estimate BETWEEN 0 AND 365)),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 CHECK(storefront_id='00000000-0000-5100-8000-000000000001'),
 CHECK(stock_policy<>'MADE_TO_ORDER' OR lead_time_days_estimate IS NOT NULL)
);

CREATE TABLE IF NOT EXISTS commerce_mto_material_pools(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 storefront_id TEXT NOT NULL REFERENCES commerce_storefronts(id) ON DELETE RESTRICT,
 material_code TEXT NOT NULL CHECK(length(material_code) BETWEEN 2 AND 40),
 on_hand_units INTEGER NOT NULL CHECK(typeof(on_hand_units)='integer' AND on_hand_units BETWEEN 0 AND 1000000),
 reserved_units INTEGER NOT NULL DEFAULT 0 CHECK(typeof(reserved_units)='integer' AND reserved_units BETWEEN 0 AND 1000000),
 version INTEGER NOT NULL DEFAULT 0 CHECK(typeof(version)='integer' AND version>=0),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 CHECK(storefront_id='00000000-0000-5100-8000-000000000001'),
 CHECK(reserved_units<=on_hand_units),
 UNIQUE(storefront_id,material_code)
);

CREATE TABLE IF NOT EXISTS commerce_mto_capacity_slots(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 storefront_id TEXT NOT NULL REFERENCES commerce_storefronts(id) ON DELETE RESTRICT,
 work_date TEXT NOT NULL CHECK(length(work_date)=10 AND work_date GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]'),
 capacity_units INTEGER NOT NULL CHECK(typeof(capacity_units)='integer' AND capacity_units BETWEEN 1 AND 10000),
 reserved_units INTEGER NOT NULL DEFAULT 0 CHECK(typeof(reserved_units)='integer' AND reserved_units BETWEEN 0 AND 10000),
 version INTEGER NOT NULL DEFAULT 0 CHECK(typeof(version)='integer' AND version>=0),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 CHECK(storefront_id='00000000-0000-5100-8000-000000000001'),
 CHECK(reserved_units<=capacity_units),
 UNIQUE(storefront_id,work_date)
);

CREATE TABLE IF NOT EXISTS commerce_mto_reservations(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 storefront_id TEXT NOT NULL REFERENCES commerce_storefronts(id) ON DELETE RESTRICT,
 membership_id TEXT NOT NULL REFERENCES catalog_memberships(id) ON DELETE RESTRICT,
 material_pool_id TEXT NOT NULL REFERENCES commerce_mto_material_pools(id) ON DELETE RESTRICT,
 capacity_slot_id TEXT NOT NULL REFERENCES commerce_mto_capacity_slots(id) ON DELETE RESTRICT,
 material_units INTEGER NOT NULL CHECK(typeof(material_units)='integer' AND material_units BETWEEN 1 AND 10000),
 capacity_units INTEGER NOT NULL CHECK(typeof(capacity_units)='integer' AND capacity_units BETWEEN 1 AND 10000),
 promise_date TEXT NOT NULL CHECK(length(promise_date)=10 AND promise_date GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]'),
 status TEXT NOT NULL CHECK(status IN ('ACTIVE','RELEASED','CONSUMED','EXPIRED')),
 expires_at INTEGER NOT NULL CHECK(typeof(expires_at)='integer' AND expires_at>=0),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 CHECK(storefront_id='00000000-0000-5100-8000-000000000001')
);

CREATE TABLE IF NOT EXISTS commerce_mto_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN (
  'SET_STOCK_POLICY','UPSERT_MATERIAL_POOL','UPSERT_CAPACITY_SLOT','RESERVE_MTO','RELEASE_MTO'
 )),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=8000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id)
);

CREATE TRIGGER IF NOT EXISTS commerce_mto_command_immutable_update
BEFORE UPDATE ON commerce_mto_commands
BEGIN
  SELECT RAISE(ABORT,'MTO_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS commerce_mto_command_immutable_delete
BEFORE DELETE ON commerce_mto_commands
BEGIN
  SELECT RAISE(ABORT,'MTO_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS commerce_mto_catholic_only_policy
BEFORE INSERT ON commerce_membership_stock_policies
BEGIN
  SELECT CASE
    WHEN NEW.storefront_id <> '00000000-0000-5100-8000-000000000001'
      THEN RAISE(ABORT,'STOCK_POLICY_CATHOLIC_ONLY')
  END;
END;

CREATE INDEX IF NOT EXISTS commerce_mto_reservation_active
ON commerce_mto_reservations(status,expires_at);

CREATE INDEX IF NOT EXISTS commerce_mto_capacity_date
ON commerce_mto_capacity_slots(work_date,storefront_id);

CREATE INDEX IF NOT EXISTS commerce_mto_schema_v1
ON commerce_membership_stock_policies(membership_id);
