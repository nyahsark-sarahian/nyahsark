-- COM-26 / SRC-05-F026: Catholic technology offerings catalog.
-- LIVE_LOCAL rows may be presented. DEPENDENCY_GATED rows stay recorded
-- but live_presented=0 so unreleased native 01/02/03/08 are never shown as live.
CREATE TABLE IF NOT EXISTS commerce_technology_offerings(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 slug TEXT NOT NULL CHECK(length(slug) BETWEEN 4 AND 80 AND slug NOT GLOB '*[^a-z0-9-]*'),
 title TEXT NOT NULL CHECK(length(title) BETWEEN 4 AND 120),
 summary TEXT NOT NULL CHECK(length(summary) BETWEEN 8 AND 240),
 href TEXT NOT NULL CHECK(length(href) BETWEEN 2 AND 120 AND href GLOB '/*' AND href NOT GLOB '//*' AND href NOT LIKE '%?%' AND href NOT LIKE '%#%'),
 concept_code TEXT NOT NULL CHECK(concept_code IN (
  '04','05','06','07','09','10','26','GATED-01','GATED-02','GATED-03','GATED-08'
 )),
 availability TEXT NOT NULL CHECK(availability IN ('LIVE_LOCAL','DEPENDENCY_GATED')),
 live_presented INTEGER NOT NULL CHECK(live_presented IN (0,1)),
 native_app_listed INTEGER NOT NULL DEFAULT 0 CHECK(native_app_listed=0),
 storefront_id TEXT NOT NULL REFERENCES commerce_storefronts(id) ON DELETE RESTRICT,
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 CHECK(storefront_id='00000000-0000-5100-8000-000000000001'),
 CHECK((availability='LIVE_LOCAL' AND live_presented=1 AND concept_code NOT LIKE 'GATED-%')
    OR (availability='DEPENDENCY_GATED' AND live_presented=0)),
 UNIQUE(slug)
);

CREATE TABLE IF NOT EXISTS commerce_technology_offering_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN ('PUBLISH_TECHNOLOGY_OFFERING')),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=4000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id)
);

CREATE TRIGGER IF NOT EXISTS commerce_technology_offering_command_immutable_update
BEFORE UPDATE ON commerce_technology_offering_commands
BEGIN
  SELECT RAISE(ABORT,'COMMERCE_TECHNOLOGY_OFFERING_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS commerce_technology_offering_command_immutable_delete
BEFORE DELETE ON commerce_technology_offering_commands
BEGIN
  SELECT RAISE(ABORT,'COMMERCE_TECHNOLOGY_OFFERING_COMMAND_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS commerce_technology_offering_live
ON commerce_technology_offerings(availability,live_presented,slug);
CREATE INDEX IF NOT EXISTS commerce_technology_offering_schema_v1
ON commerce_technology_offerings(storefront_id);
