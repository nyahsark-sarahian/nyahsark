CREATE TABLE IF NOT EXISTS commerce_module_boundaries(
 boundary_code TEXT PRIMARY KEY CHECK(boundary_code IN (
  'ARTISAN_CATALOG_BRIDGE','CATHOLIC_MARKETPLACE_NO7','OFFERTORY_NO1'
 )),
 status TEXT NOT NULL CHECK(status IN ('AVAILABLE','DEPENDENCY_GATED','CATHOLIC_ONLY','UNAUTHORIZED')),
 target_storefront_policy TEXT NOT NULL CHECK(target_storefront_policy IN (
  'EXPLICIT_ONE_OR_BOTH','CATHOLIC_ONLY','NONE'
 )),
 donor_data_allowed INTEGER NOT NULL DEFAULT 0 CHECK(donor_data_allowed IN (0,1)),
 private_idd_allowed INTEGER NOT NULL DEFAULT 0 CHECK(private_idd_allowed IN (0,1)),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

INSERT OR IGNORE INTO commerce_module_boundaries(
 boundary_code,status,target_storefront_policy,donor_data_allowed,private_idd_allowed,content_hash
) VALUES
 ('ARTISAN_CATALOG_BRIDGE','AVAILABLE','EXPLICIT_ONE_OR_BOTH',0,0,
  'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa'),
 ('CATHOLIC_MARKETPLACE_NO7','DEPENDENCY_GATED','CATHOLIC_ONLY',0,0,
  'bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb'),
 ('OFFERTORY_NO1','CATHOLIC_ONLY','CATHOLIC_ONLY',0,0,
  'cccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccc');

CREATE TABLE IF NOT EXISTS commerce_module_boundary_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN (
  'ASSERT_ARTISAN_TARGET','ASSERT_MARKETPLACE_GATE','ASSERT_OFFERTORY_BOUNDARY'
 )),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=8000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id)
);

CREATE TABLE IF NOT EXISTS commerce_artisan_publication_targets(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 artifact_id TEXT NOT NULL CHECK(length(artifact_id) BETWEEN 8 AND 80),
 catholic_target INTEGER NOT NULL CHECK(catholic_target IN (0,1)),
 hebrew_target INTEGER NOT NULL CHECK(hebrew_target IN (0,1)),
 catholic_approval_state TEXT NOT NULL CHECK(catholic_approval_state IN ('NONE','PENDING','APPROVED','REJECTED')),
 hebrew_approval_state TEXT NOT NULL CHECK(hebrew_approval_state IN ('NONE','PENDING','APPROVED','REJECTED')),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 CHECK(catholic_target=1 OR hebrew_target=1),
 CHECK(hebrew_target=0 OR hebrew_approval_state<>'NONE'),
 CHECK(catholic_target=0 OR catholic_approval_state<>'NONE')
);

CREATE TRIGGER IF NOT EXISTS commerce_module_boundary_command_immutable_update
BEFORE UPDATE ON commerce_module_boundary_commands
BEGIN
  SELECT RAISE(ABORT,'MODULE_BOUNDARY_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS commerce_module_boundary_command_immutable_delete
BEFORE DELETE ON commerce_module_boundary_commands
BEGIN
  SELECT RAISE(ABORT,'MODULE_BOUNDARY_COMMAND_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS commerce_artisan_publication_target_artifact
ON commerce_artisan_publication_targets(artifact_id);

CREATE INDEX IF NOT EXISTS commerce_module_boundary_schema_v1
ON commerce_module_boundaries(boundary_code);
