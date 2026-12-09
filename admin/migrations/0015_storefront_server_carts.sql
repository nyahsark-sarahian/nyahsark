CREATE TABLE IF NOT EXISTS commerce_server_cart_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 storefront_id TEXT NOT NULL REFERENCES commerce_storefronts(id) ON DELETE RESTRICT,
 cart_id TEXT NOT NULL CHECK(length(cart_id) BETWEEN 8 AND 80),
 operation TEXT NOT NULL CHECK(operation IN ('OPEN_CART','ADD_LINE','SET_QUANTITY','REMOVE_LINE')),
 idempotency_scope_hash TEXT NOT NULL CHECK(length(idempotency_scope_hash)=64 AND idempotency_scope_hash NOT GLOB '*[^0-9a-f]*'),
 idempotency_key_hash TEXT NOT NULL CHECK(length(idempotency_key_hash)=64 AND idempotency_key_hash NOT GLOB '*[^0-9a-f]*'),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 owner_hash TEXT NOT NULL CHECK(length(owner_hash)=64 AND owner_hash NOT GLOB '*[^0-9a-f]*'),
 expected_version INTEGER NOT NULL CHECK(typeof(expected_version)='integer' AND expected_version>=0),
 target_version INTEGER NOT NULL CHECK(typeof(target_version)='integer' AND target_version=expected_version+1),
 line_id TEXT CHECK(line_id IS NULL OR length(line_id) BETWEEN 8 AND 80),
 artwork_id TEXT REFERENCES catalog_artworks(id) ON DELETE RESTRICT,
 stable_id TEXT CHECK(stable_id IS NULL OR length(stable_id) BETWEEN 1 AND 80),
 membership_id TEXT REFERENCES catalog_memberships(id) ON DELETE RESTRICT,
 membership_content_version INTEGER CHECK(membership_content_version IS NULL OR (typeof(membership_content_version)='integer' AND membership_content_version>=1)),
 membership_content_hash TEXT CHECK(membership_content_hash IS NULL OR (length(membership_content_hash)=64 AND membership_content_hash NOT GLOB '*[^0-9a-f]*')),
 artwork_revision_id TEXT REFERENCES catalog_artwork_revisions(id) ON DELETE RESTRICT,
 artwork_revision_hash TEXT CHECK(artwork_revision_hash IS NULL OR length(artwork_revision_hash) BETWEEN 16 AND 128),
 configuration_id TEXT REFERENCES catalog_configurations(id) ON DELETE RESTRICT,
 quantity INTEGER CHECK(quantity IS NULL OR (typeof(quantity)='integer' AND quantity BETWEEN 1 AND 99)),
 expiration_policy_version TEXT CHECK(expiration_policy_version IS NULL OR length(expiration_policy_version) BETWEEN 1 AND 80),
 expires_at INTEGER CHECK(expires_at IS NULL OR (typeof(expires_at)='integer' AND expires_at>=0)),
 occurred_at INTEGER NOT NULL CHECK(typeof(occurred_at)='integer' AND occurred_at>=0),
 CHECK(idempotency_scope_hash=owner_hash),
 CHECK(
  (operation='OPEN_CART' AND expected_version=0 AND target_version=1 AND line_id IS NULL
   AND artwork_id IS NULL AND stable_id IS NULL AND membership_id IS NULL AND membership_content_version IS NULL
   AND membership_content_hash IS NULL AND artwork_revision_id IS NULL AND artwork_revision_hash IS NULL
   AND configuration_id IS NULL AND quantity IS NULL AND expiration_policy_version IS NOT NULL
   AND expires_at IS NOT NULL AND expires_at>occurred_at)
  OR
  (operation='ADD_LINE' AND expected_version>=1 AND line_id IS NOT NULL
   AND artwork_id IS NOT NULL AND stable_id IS NOT NULL AND membership_id IS NOT NULL AND membership_content_version IS NOT NULL
   AND membership_content_hash IS NOT NULL AND artwork_revision_id IS NOT NULL AND artwork_revision_hash IS NOT NULL
   AND configuration_id IS NOT NULL AND quantity IS NOT NULL AND expiration_policy_version IS NULL AND expires_at IS NULL)
  OR
  (operation='SET_QUANTITY' AND expected_version>=1 AND line_id IS NOT NULL
   AND artwork_id IS NULL AND stable_id IS NULL AND membership_id IS NULL AND membership_content_version IS NULL
   AND membership_content_hash IS NULL AND artwork_revision_id IS NULL AND artwork_revision_hash IS NULL
   AND configuration_id IS NULL AND quantity IS NOT NULL AND expiration_policy_version IS NULL AND expires_at IS NULL)
  OR
  (operation='REMOVE_LINE' AND expected_version>=1 AND line_id IS NOT NULL
   AND artwork_id IS NULL AND stable_id IS NULL AND membership_id IS NULL AND membership_content_version IS NULL
   AND membership_content_hash IS NULL AND artwork_revision_id IS NULL AND artwork_revision_hash IS NULL
   AND configuration_id IS NULL AND quantity IS NULL AND expiration_policy_version IS NULL AND expires_at IS NULL)
 )
);

CREATE UNIQUE INDEX IF NOT EXISTS commerce_server_cart_command_scope
ON commerce_server_cart_commands(storefront_id,operation,idempotency_scope_hash,idempotency_key_hash);
CREATE UNIQUE INDEX IF NOT EXISTS commerce_server_cart_command_version
ON commerce_server_cart_commands(cart_id,target_version);
CREATE INDEX IF NOT EXISTS commerce_server_cart_command_history
ON commerce_server_cart_commands(cart_id,occurred_at,id);

CREATE TABLE IF NOT EXISTS commerce_server_cart_heads(
 cart_id TEXT PRIMARY KEY REFERENCES commerce_storefront_carts(id) ON DELETE RESTRICT,
 storefront_id TEXT NOT NULL REFERENCES commerce_storefronts(id) ON DELETE RESTRICT,
 owner_hash TEXT NOT NULL CHECK(length(owner_hash)=64 AND owner_hash NOT GLOB '*[^0-9a-f]*'),
 version INTEGER NOT NULL CHECK(typeof(version)='integer' AND version>=1),
 expiration_policy_version TEXT NOT NULL CHECK(length(expiration_policy_version) BETWEEN 1 AND 80),
 created_command_id TEXT NOT NULL UNIQUE REFERENCES commerce_server_cart_commands(id) ON DELETE RESTRICT,
 last_command_id TEXT NOT NULL UNIQUE REFERENCES commerce_server_cart_commands(id) ON DELETE RESTRICT,
 created_at INTEGER NOT NULL CHECK(typeof(created_at)='integer' AND created_at>=0),
 updated_at INTEGER NOT NULL CHECK(typeof(updated_at)='integer' AND updated_at>=created_at),
 UNIQUE(cart_id,storefront_id),
 UNIQUE(storefront_id,owner_hash)
);

CREATE TABLE IF NOT EXISTS commerce_server_cart_items(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 cart_id TEXT NOT NULL,
 storefront_id TEXT NOT NULL,
 artwork_id TEXT NOT NULL REFERENCES catalog_artworks(id) ON DELETE RESTRICT,
 stable_id TEXT NOT NULL CHECK(length(stable_id) BETWEEN 1 AND 80),
 membership_id TEXT NOT NULL REFERENCES catalog_memberships(id) ON DELETE RESTRICT,
 membership_content_version INTEGER NOT NULL CHECK(typeof(membership_content_version)='integer' AND membership_content_version>=1),
 membership_content_hash TEXT NOT NULL CHECK(length(membership_content_hash)=64 AND membership_content_hash NOT GLOB '*[^0-9a-f]*'),
 artwork_revision_id TEXT NOT NULL REFERENCES catalog_artwork_revisions(id) ON DELETE RESTRICT,
 artwork_revision_hash TEXT NOT NULL CHECK(length(artwork_revision_hash) BETWEEN 16 AND 128),
 configuration_id TEXT NOT NULL REFERENCES catalog_configurations(id) ON DELETE RESTRICT,
 quantity INTEGER NOT NULL CHECK(typeof(quantity)='integer' AND quantity BETWEEN 1 AND 99),
 active INTEGER NOT NULL CHECK(active IN (0,1)),
 created_version INTEGER NOT NULL CHECK(typeof(created_version)='integer' AND created_version>=2),
 updated_version INTEGER NOT NULL CHECK(typeof(updated_version)='integer' AND updated_version>=created_version),
 created_command_id TEXT NOT NULL UNIQUE REFERENCES commerce_server_cart_commands(id) ON DELETE RESTRICT,
 last_command_id TEXT NOT NULL UNIQUE REFERENCES commerce_server_cart_commands(id) ON DELETE RESTRICT,
 created_at INTEGER NOT NULL CHECK(typeof(created_at)='integer' AND created_at>=0),
 updated_at INTEGER NOT NULL CHECK(typeof(updated_at)='integer' AND updated_at>=created_at),
 FOREIGN KEY(cart_id,storefront_id) REFERENCES commerce_server_cart_heads(cart_id,storefront_id) ON DELETE RESTRICT
);

CREATE UNIQUE INDEX IF NOT EXISTS commerce_server_cart_item_active_identity
ON commerce_server_cart_items(cart_id,membership_id,configuration_id) WHERE active=1;
CREATE INDEX IF NOT EXISTS commerce_server_cart_item_manifest
ON commerce_server_cart_items(cart_id,active,id);

CREATE TABLE IF NOT EXISTS commerce_server_cart_events(
 command_id TEXT PRIMARY KEY REFERENCES commerce_server_cart_commands(id) ON DELETE RESTRICT,
 storefront_id TEXT NOT NULL REFERENCES commerce_storefronts(id) ON DELETE RESTRICT,
 cart_id TEXT NOT NULL,
 operation TEXT NOT NULL CHECK(operation IN ('OPEN_CART','ADD_LINE','SET_QUANTITY','REMOVE_LINE')),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 from_version INTEGER NOT NULL CHECK(typeof(from_version)='integer' AND from_version>=0),
 to_version INTEGER NOT NULL CHECK(typeof(to_version)='integer' AND to_version=from_version+1),
 result_line_id TEXT CHECK(result_line_id IS NULL OR length(result_line_id) BETWEEN 8 AND 80),
 result_quantity INTEGER CHECK(result_quantity IS NULL OR (typeof(result_quantity)='integer' AND result_quantity BETWEEN 1 AND 99)),
 result_active INTEGER CHECK(result_active IS NULL OR result_active IN (0,1)),
 result_expires_at INTEGER NOT NULL CHECK(typeof(result_expires_at)='integer' AND result_expires_at>=0),
 created_at INTEGER NOT NULL CHECK(typeof(created_at)='integer' AND created_at>=0),
 UNIQUE(cart_id,to_version),
 FOREIGN KEY(cart_id,storefront_id) REFERENCES commerce_server_cart_heads(cart_id,storefront_id) ON DELETE RESTRICT,
 CHECK(
  (operation='OPEN_CART' AND from_version=0 AND to_version=1 AND result_line_id IS NULL AND result_quantity IS NULL AND result_active IS NULL)
  OR (operation IN ('ADD_LINE','SET_QUANTITY') AND result_line_id IS NOT NULL AND result_quantity IS NOT NULL AND result_active=1)
  OR (operation='REMOVE_LINE' AND result_line_id IS NOT NULL AND result_quantity IS NOT NULL AND result_active=0)
 )
);

CREATE INDEX IF NOT EXISTS commerce_server_cart_event_history
ON commerce_server_cart_events(cart_id,to_version);

DROP TRIGGER IF EXISTS commerce_server_cart_command_collision;
DROP TRIGGER IF EXISTS commerce_server_cart_command_context;
DROP TRIGGER IF EXISTS commerce_server_cart_command_update_guard;
DROP TRIGGER IF EXISTS commerce_server_cart_command_delete_guard;
DROP TRIGGER IF EXISTS commerce_server_cart_base_insert_guard;
DROP TRIGGER IF EXISTS commerce_server_cart_base_update_guard;
DROP TRIGGER IF EXISTS commerce_server_cart_base_delete_guard;
DROP TRIGGER IF EXISTS commerce_server_cart_legacy_line_insert_guard;
DROP TRIGGER IF EXISTS commerce_server_cart_legacy_line_update_guard;
DROP TRIGGER IF EXISTS commerce_server_cart_legacy_line_delete_guard;
DROP TRIGGER IF EXISTS commerce_server_cart_head_collision;
DROP TRIGGER IF EXISTS commerce_server_cart_head_context;
DROP TRIGGER IF EXISTS commerce_server_cart_head_update_guard;
DROP TRIGGER IF EXISTS commerce_server_cart_head_delete_guard;
DROP TRIGGER IF EXISTS commerce_server_cart_item_collision;
DROP TRIGGER IF EXISTS commerce_server_cart_item_context;
DROP TRIGGER IF EXISTS commerce_server_cart_item_update_guard;
DROP TRIGGER IF EXISTS commerce_server_cart_item_delete_guard;
DROP TRIGGER IF EXISTS commerce_server_cart_event_collision;
DROP TRIGGER IF EXISTS commerce_server_cart_event_context;
DROP TRIGGER IF EXISTS commerce_server_cart_event_update_guard;
DROP TRIGGER IF EXISTS commerce_server_cart_event_delete_guard;
DROP TRIGGER IF EXISTS commerce_server_cart_open_apply;
DROP TRIGGER IF EXISTS commerce_server_cart_add_apply;
DROP TRIGGER IF EXISTS commerce_server_cart_set_apply;
DROP TRIGGER IF EXISTS commerce_server_cart_remove_apply;

CREATE TRIGGER commerce_server_cart_command_collision
BEFORE INSERT ON commerce_server_cart_commands
WHEN EXISTS(SELECT 1 FROM commerce_server_cart_commands prior WHERE prior.id=NEW.id)
 OR EXISTS(
  SELECT 1 FROM commerce_server_cart_commands prior
  WHERE prior.storefront_id=NEW.storefront_id AND prior.operation=NEW.operation
   AND prior.idempotency_scope_hash=NEW.idempotency_scope_hash
   AND prior.idempotency_key_hash=NEW.idempotency_key_hash
 )
 OR EXISTS(SELECT 1 FROM commerce_server_cart_commands prior WHERE prior.cart_id=NEW.cart_id AND prior.target_version=NEW.target_version)
BEGIN
 SELECT RAISE(ABORT,'SERVER_CART_COMMAND_COLLISION');
END;

CREATE TRIGGER commerce_server_cart_command_context
BEFORE INSERT ON commerce_server_cart_commands
BEGIN
 SELECT CASE WHEN NOT EXISTS(
  SELECT 1 FROM commerce_storefronts storefront WHERE storefront.id=NEW.storefront_id
   AND storefront.storefront_key IN ('CATHOLIC_CHRISTIAN','HEBREW_JEWISH')
 ) THEN RAISE(ABORT,'SERVER_CART_STOREFRONT_INVALID') END;
 SELECT CASE WHEN NEW.operation='OPEN_CART' AND (
  EXISTS(SELECT 1 FROM commerce_storefront_carts cart WHERE cart.id=NEW.cart_id)
  OR EXISTS(SELECT 1 FROM commerce_server_cart_heads head WHERE head.cart_id=NEW.cart_id)
  OR EXISTS(SELECT 1 FROM commerce_storefront_carts cart WHERE cart.storefront_id=NEW.storefront_id AND cart.owner_key='g1:'||NEW.owner_hash AND cart.status='active')
 ) THEN RAISE(ABORT,'SERVER_CART_OPEN_CONFLICT') END;
 SELECT CASE WHEN NEW.operation<>'OPEN_CART' AND NOT EXISTS(
  SELECT 1 FROM commerce_storefront_carts cart
  JOIN commerce_server_cart_heads head ON head.cart_id=cart.id AND head.storefront_id=cart.storefront_id
  WHERE cart.id=NEW.cart_id AND cart.storefront_id=NEW.storefront_id
   AND cart.owner_key='g1:'||NEW.owner_hash AND head.owner_hash=NEW.owner_hash
   AND cart.status='active' AND cart.expires_at>NEW.occurred_at
   AND head.version=NEW.expected_version AND head.updated_at<=NEW.occurred_at
 ) THEN RAISE(ABORT,'SERVER_CART_NOT_FOUND_OR_CHANGED') END;
 SELECT CASE WHEN NEW.operation='ADD_LINE' AND (
  (SELECT count(*) FROM commerce_server_cart_items item WHERE item.cart_id=NEW.cart_id AND item.active=1)>=50
 ) THEN RAISE(ABORT,'SERVER_CART_LINE_LIMIT') END;
 SELECT CASE WHEN NEW.operation='ADD_LINE' AND EXISTS(
  SELECT 1 FROM commerce_server_cart_items item
  WHERE item.id=NEW.line_id OR (item.cart_id=NEW.cart_id AND item.membership_id=NEW.membership_id AND item.configuration_id=NEW.configuration_id AND item.active=1)
 ) THEN RAISE(ABORT,'SERVER_CART_LINE_CONFLICT') END;
 SELECT CASE WHEN NEW.operation='ADD_LINE' AND NOT EXISTS(
  SELECT 1
  FROM catalog_memberships membership
  JOIN catalog_artworks artwork ON artwork.id=membership.artwork_id AND artwork.stable_id=NEW.stable_id
  JOIN catalog_artwork_heads head ON head.artwork_id=membership.artwork_id
  JOIN catalog_artwork_revisions revision
   ON revision.id=head.published_revision_id AND revision.artwork_id=membership.artwork_id
  JOIN catalog_membership_revision_bindings binding
   ON binding.membership_id=membership.id AND binding.storefront_id=membership.storefront_id
   AND binding.membership_content_version=membership.content_version
   AND binding.membership_content_hash=membership.content_hash
   AND binding.artwork_revision_id=revision.id AND binding.artwork_revision_hash=revision.content_hash
  JOIN catalog_configurations configuration
   ON configuration.id=NEW.configuration_id AND configuration.artwork_id=membership.artwork_id
  JOIN catalog_revision_configurations revision_configuration
   ON revision_configuration.revision_id=revision.id
   AND revision_configuration.configuration_id=configuration.id
   AND revision_configuration.enabled=1 AND revision_configuration.packing_profile_id IS NOT NULL
  JOIN catalog_packing_profiles packing
   ON packing.id=revision_configuration.packing_profile_id AND packing.enabled=1
   AND packing.length_value>0 AND packing.width_value>0 AND packing.height_value>0
   AND packing.dimension_unit IN ('in','cm') AND packing.weight_value>0 AND packing.weight_unit IN ('oz','lb','g','kg')
  JOIN catalog_compliance_effective compliance
   ON compliance.revision_id=revision.id
   AND compliance.policy_version=(
    SELECT policy.id FROM catalog_policy_versions policy WHERE policy.status='active'
    ORDER BY policy.activated_at DESC,policy.id DESC LIMIT 1
   )
   AND compliance.id=(
    SELECT assessment.id FROM catalog_compliance_assessments assessment
    WHERE assessment.revision_id=revision.id AND assessment.policy_version=compliance.policy_version
    ORDER BY assessment.created_at DESC,assessment.rowid DESC LIMIT 1
   )
   AND compliance.effective_decision IN ('allow','human_approved')
  WHERE membership.id=NEW.membership_id AND membership.artwork_id=NEW.artwork_id
   AND membership.storefront_id=NEW.storefront_id AND membership.publication_state='PUBLISHED'
   AND membership.offered_for_sale=1 AND membership.content_version=NEW.membership_content_version
   AND membership.content_hash=NEW.membership_content_hash
   AND head.archived_at IS NULL AND revision.id=NEW.artwork_revision_id
   AND revision.content_hash=NEW.artwork_revision_hash AND revision.offered_for_sale=1
   AND json_type(revision.snapshot_json,'$.offered_for_sale')='true'
   AND json_type(revision.snapshot_json,'$.base_price_cents')='integer'
   AND json_extract(revision.snapshot_json,'$.base_price_cents')=revision.base_price_cents
   AND revision.base_price_cents>0
   AND json_type(revision.snapshot_json,'$.width_eighths')='integer'
   AND json_extract(revision.snapshot_json,'$.width_eighths')=revision.width_eighths
   AND revision.width_eighths>0
   AND json_type(revision.snapshot_json,'$.height_eighths')='integer'
   AND json_extract(revision.snapshot_json,'$.height_eighths')=revision.height_eighths
   AND revision.height_eighths>0
 ) THEN RAISE(ABORT,'SERVER_CART_OFFER_CHANGED') END;
 SELECT CASE WHEN NEW.operation IN ('SET_QUANTITY','REMOVE_LINE') AND NOT EXISTS(
  SELECT 1 FROM commerce_server_cart_items item
  WHERE item.id=NEW.line_id AND item.cart_id=NEW.cart_id AND item.storefront_id=NEW.storefront_id AND item.active=1
 ) THEN RAISE(ABORT,'SERVER_CART_LINE_NOT_FOUND') END;
END;

CREATE TRIGGER commerce_server_cart_command_update_guard
BEFORE UPDATE ON commerce_server_cart_commands
BEGIN SELECT RAISE(ABORT,'SERVER_CART_COMMAND_IMMUTABLE'); END;
CREATE TRIGGER commerce_server_cart_command_delete_guard
BEFORE DELETE ON commerce_server_cart_commands
BEGIN SELECT RAISE(ABORT,'SERVER_CART_COMMAND_IMMUTABLE'); END;

CREATE TRIGGER commerce_server_cart_base_insert_guard
BEFORE INSERT ON commerce_storefront_carts
WHEN EXISTS(
 SELECT 1 FROM commerce_storefront_carts prior
 JOIN commerce_server_cart_heads head ON head.cart_id=prior.id
 WHERE prior.id=NEW.id
)
 OR (substr(NEW.owner_key,1,3)='g1:' AND NOT EXISTS(
  SELECT 1 FROM commerce_server_cart_commands command
  WHERE command.cart_id=NEW.id AND command.storefront_id=NEW.storefront_id
   AND command.operation='OPEN_CART' AND NEW.owner_key='g1:'||command.owner_hash
   AND NEW.status='active' AND NEW.created_at=command.occurred_at AND NEW.expires_at=command.expires_at
   AND NOT EXISTS(SELECT 1 FROM commerce_server_cart_events event WHERE event.command_id=command.id)
 ))
BEGIN SELECT RAISE(ABORT,'SERVER_CART_OPEN_COMMAND_REQUIRED'); END;

CREATE TRIGGER commerce_server_cart_base_update_guard
BEFORE UPDATE ON commerce_storefront_carts
WHEN EXISTS(SELECT 1 FROM commerce_server_cart_heads head WHERE head.cart_id=OLD.id)
BEGIN SELECT RAISE(ABORT,'SERVER_CART_BASE_IMMUTABLE'); END;
CREATE TRIGGER commerce_server_cart_base_delete_guard
BEFORE DELETE ON commerce_storefront_carts
WHEN EXISTS(SELECT 1 FROM commerce_server_cart_heads head WHERE head.cart_id=OLD.id)
BEGIN SELECT RAISE(ABORT,'SERVER_CART_BASE_IMMUTABLE'); END;

CREATE TRIGGER commerce_server_cart_legacy_line_insert_guard
BEFORE INSERT ON commerce_storefront_cart_lines
WHEN EXISTS(SELECT 1 FROM commerce_server_cart_heads head WHERE head.cart_id=NEW.cart_id)
BEGIN SELECT RAISE(ABORT,'SERVER_CART_LEGACY_LINE_FORBIDDEN'); END;
CREATE TRIGGER commerce_server_cart_legacy_line_update_guard
BEFORE UPDATE ON commerce_storefront_cart_lines
WHEN EXISTS(SELECT 1 FROM commerce_server_cart_heads head WHERE head.cart_id IN (OLD.cart_id,NEW.cart_id))
BEGIN SELECT RAISE(ABORT,'SERVER_CART_LEGACY_LINE_FORBIDDEN'); END;
CREATE TRIGGER commerce_server_cart_legacy_line_delete_guard
BEFORE DELETE ON commerce_storefront_cart_lines
WHEN EXISTS(SELECT 1 FROM commerce_server_cart_heads head WHERE head.cart_id=OLD.cart_id)
BEGIN SELECT RAISE(ABORT,'SERVER_CART_LEGACY_LINE_FORBIDDEN'); END;

CREATE TRIGGER commerce_server_cart_head_collision
BEFORE INSERT ON commerce_server_cart_heads
WHEN EXISTS(SELECT 1 FROM commerce_server_cart_heads prior WHERE prior.cart_id=NEW.cart_id)
 OR EXISTS(SELECT 1 FROM commerce_server_cart_heads prior WHERE prior.storefront_id=NEW.storefront_id AND prior.owner_hash=NEW.owner_hash)
BEGIN SELECT RAISE(ABORT,'SERVER_CART_HEAD_COLLISION'); END;

CREATE TRIGGER commerce_server_cart_head_context
BEFORE INSERT ON commerce_server_cart_heads
WHEN NOT EXISTS(
 SELECT 1 FROM commerce_server_cart_commands command
 JOIN commerce_storefront_carts cart
  ON cart.id=command.cart_id AND cart.storefront_id=command.storefront_id
 WHERE command.id=NEW.created_command_id AND command.id=NEW.last_command_id
  AND command.operation='OPEN_CART' AND command.cart_id=NEW.cart_id
  AND command.storefront_id=NEW.storefront_id AND command.owner_hash=NEW.owner_hash
  AND command.target_version=NEW.version AND command.expiration_policy_version=NEW.expiration_policy_version
  AND command.occurred_at=NEW.created_at AND command.occurred_at=NEW.updated_at
  AND cart.owner_key='g1:'||NEW.owner_hash AND cart.status='active'
  AND cart.created_at=NEW.created_at AND cart.expires_at=command.expires_at
  AND NOT EXISTS(SELECT 1 FROM commerce_storefront_cart_lines legacy WHERE legacy.cart_id=NEW.cart_id)
  AND NOT EXISTS(SELECT 1 FROM commerce_server_cart_events event WHERE event.command_id=command.id)
)
BEGIN SELECT RAISE(ABORT,'SERVER_CART_HEAD_CONTEXT'); END;

CREATE TRIGGER commerce_server_cart_head_update_guard
BEFORE UPDATE ON commerce_server_cart_heads
WHEN NEW.cart_id IS NOT OLD.cart_id OR NEW.storefront_id IS NOT OLD.storefront_id
 OR NEW.owner_hash IS NOT OLD.owner_hash OR NEW.expiration_policy_version IS NOT OLD.expiration_policy_version
 OR NEW.created_command_id IS NOT OLD.created_command_id OR NEW.created_at IS NOT OLD.created_at
 OR NOT EXISTS(
  SELECT 1 FROM commerce_server_cart_commands command
  WHERE command.id=NEW.last_command_id AND command.cart_id=OLD.cart_id
   AND command.storefront_id=OLD.storefront_id AND command.owner_hash=OLD.owner_hash
   AND command.operation IN ('ADD_LINE','SET_QUANTITY','REMOVE_LINE')
   AND command.expected_version=OLD.version AND command.target_version=NEW.version
   AND NEW.version=OLD.version+1 AND command.occurred_at=NEW.updated_at AND NEW.updated_at>=OLD.updated_at
   AND NOT EXISTS(SELECT 1 FROM commerce_server_cart_events event WHERE event.command_id=command.id)
 )
BEGIN SELECT RAISE(ABORT,'SERVER_CART_HEAD_COMMAND_REQUIRED'); END;
CREATE TRIGGER commerce_server_cart_head_delete_guard
BEFORE DELETE ON commerce_server_cart_heads
BEGIN SELECT RAISE(ABORT,'SERVER_CART_HEAD_IMMUTABLE'); END;

CREATE TRIGGER commerce_server_cart_item_collision
BEFORE INSERT ON commerce_server_cart_items
WHEN EXISTS(SELECT 1 FROM commerce_server_cart_items prior WHERE prior.id=NEW.id)
 OR (NEW.active=1 AND EXISTS(
  SELECT 1 FROM commerce_server_cart_items prior
  WHERE prior.cart_id=NEW.cart_id AND prior.membership_id=NEW.membership_id
   AND prior.configuration_id=NEW.configuration_id AND prior.active=1
 ))
BEGIN SELECT RAISE(ABORT,'SERVER_CART_ITEM_COLLISION'); END;

CREATE TRIGGER commerce_server_cart_item_context
BEFORE INSERT ON commerce_server_cart_items
WHEN NOT EXISTS(
 SELECT 1 FROM commerce_server_cart_commands command
 JOIN commerce_server_cart_heads head
  ON head.cart_id=command.cart_id AND head.storefront_id=command.storefront_id
 JOIN catalog_artworks artwork ON artwork.id=command.artwork_id
 WHERE command.id=NEW.created_command_id AND command.id=NEW.last_command_id
  AND command.operation='ADD_LINE' AND command.cart_id=NEW.cart_id
  AND command.storefront_id=NEW.storefront_id AND command.line_id=NEW.id
  AND command.artwork_id=NEW.artwork_id AND command.stable_id=NEW.stable_id AND artwork.stable_id=NEW.stable_id
  AND command.membership_id=NEW.membership_id
  AND command.membership_content_version=NEW.membership_content_version
  AND command.membership_content_hash=NEW.membership_content_hash
  AND command.artwork_revision_id=NEW.artwork_revision_id
  AND command.artwork_revision_hash=NEW.artwork_revision_hash
  AND command.configuration_id=NEW.configuration_id AND command.quantity=NEW.quantity
  AND NEW.active=1 AND command.target_version=NEW.created_version
  AND NEW.updated_version=NEW.created_version AND command.occurred_at=NEW.created_at
  AND command.occurred_at=NEW.updated_at AND head.version=command.expected_version
  AND NOT EXISTS(SELECT 1 FROM commerce_server_cart_events event WHERE event.command_id=command.id)
)
BEGIN SELECT RAISE(ABORT,'SERVER_CART_ITEM_CONTEXT'); END;

CREATE TRIGGER commerce_server_cart_item_update_guard
BEFORE UPDATE ON commerce_server_cart_items
WHEN NEW.id IS NOT OLD.id OR NEW.cart_id IS NOT OLD.cart_id OR NEW.storefront_id IS NOT OLD.storefront_id
 OR NEW.artwork_id IS NOT OLD.artwork_id OR NEW.stable_id IS NOT OLD.stable_id
 OR NEW.membership_id IS NOT OLD.membership_id OR NEW.membership_content_version IS NOT OLD.membership_content_version
 OR NEW.membership_content_hash IS NOT OLD.membership_content_hash
 OR NEW.artwork_revision_id IS NOT OLD.artwork_revision_id OR NEW.artwork_revision_hash IS NOT OLD.artwork_revision_hash
 OR NEW.configuration_id IS NOT OLD.configuration_id OR NEW.created_version IS NOT OLD.created_version
 OR NEW.created_command_id IS NOT OLD.created_command_id OR NEW.created_at IS NOT OLD.created_at
 OR NOT EXISTS(
  SELECT 1 FROM commerce_server_cart_commands command
  JOIN commerce_server_cart_heads head
   ON head.cart_id=command.cart_id AND head.storefront_id=command.storefront_id
  WHERE command.id=NEW.last_command_id AND command.cart_id=OLD.cart_id
   AND command.storefront_id=OLD.storefront_id AND command.line_id=OLD.id
   AND command.expected_version=head.version AND command.target_version=NEW.updated_version
   AND NEW.updated_version>OLD.updated_version AND command.occurred_at=NEW.updated_at
   AND NEW.updated_at>=OLD.updated_at
   AND ((command.operation='SET_QUANTITY' AND OLD.active=1 AND NEW.active=1 AND NEW.quantity=command.quantity)
     OR (command.operation='REMOVE_LINE' AND OLD.active=1 AND NEW.active=0 AND NEW.quantity=OLD.quantity))
   AND NOT EXISTS(SELECT 1 FROM commerce_server_cart_events event WHERE event.command_id=command.id)
 )
BEGIN SELECT RAISE(ABORT,'SERVER_CART_ITEM_COMMAND_REQUIRED'); END;
CREATE TRIGGER commerce_server_cart_item_delete_guard
BEFORE DELETE ON commerce_server_cart_items
BEGIN SELECT RAISE(ABORT,'SERVER_CART_ITEM_IMMUTABLE'); END;

CREATE TRIGGER commerce_server_cart_event_collision
BEFORE INSERT ON commerce_server_cart_events
WHEN EXISTS(SELECT 1 FROM commerce_server_cart_events prior WHERE prior.command_id=NEW.command_id)
 OR EXISTS(SELECT 1 FROM commerce_server_cart_events prior WHERE prior.cart_id=NEW.cart_id AND prior.to_version=NEW.to_version)
BEGIN SELECT RAISE(ABORT,'SERVER_CART_EVENT_COLLISION'); END;

CREATE TRIGGER commerce_server_cart_event_context
BEFORE INSERT ON commerce_server_cart_events
WHEN NOT EXISTS(
 SELECT 1 FROM commerce_server_cart_commands command
 JOIN commerce_server_cart_heads head
  ON head.cart_id=command.cart_id AND head.storefront_id=command.storefront_id
 JOIN commerce_storefront_carts cart
  ON cart.id=head.cart_id AND cart.storefront_id=head.storefront_id
 WHERE command.id=NEW.command_id AND command.storefront_id=NEW.storefront_id
  AND command.cart_id=NEW.cart_id AND command.operation=NEW.operation
  AND command.request_hash=NEW.request_hash AND command.expected_version=NEW.from_version
  AND command.target_version=NEW.to_version AND command.occurred_at=NEW.created_at
  AND head.version=NEW.to_version AND head.last_command_id=command.id
  AND cart.status='active' AND cart.expires_at=NEW.result_expires_at
  AND (
   (command.operation='OPEN_CART' AND NEW.result_line_id IS NULL AND NEW.result_quantity IS NULL AND NEW.result_active IS NULL)
   OR
   (command.operation IN ('ADD_LINE','SET_QUANTITY') AND EXISTS(
    SELECT 1 FROM commerce_server_cart_items item
    WHERE item.id=command.line_id AND item.cart_id=command.cart_id AND item.storefront_id=command.storefront_id
     AND item.active=1 AND item.quantity=command.quantity AND item.last_command_id=command.id
     AND item.updated_version=command.target_version AND NEW.result_line_id=item.id
     AND NEW.result_quantity=item.quantity AND NEW.result_active=1
   ))
   OR
   (command.operation='REMOVE_LINE' AND EXISTS(
    SELECT 1 FROM commerce_server_cart_items item
    WHERE item.id=command.line_id AND item.cart_id=command.cart_id AND item.storefront_id=command.storefront_id
     AND item.active=0 AND item.last_command_id=command.id AND item.updated_version=command.target_version
     AND NEW.result_line_id=item.id AND NEW.result_quantity=item.quantity AND NEW.result_active=0
   ))
  )
)
BEGIN SELECT RAISE(ABORT,'SERVER_CART_EVENT_INCOMPLETE'); END;

CREATE TRIGGER commerce_server_cart_event_update_guard
BEFORE UPDATE ON commerce_server_cart_events
BEGIN SELECT RAISE(ABORT,'SERVER_CART_EVENT_IMMUTABLE'); END;
CREATE TRIGGER commerce_server_cart_event_delete_guard
BEFORE DELETE ON commerce_server_cart_events
BEGIN SELECT RAISE(ABORT,'SERVER_CART_EVENT_IMMUTABLE'); END;

CREATE TRIGGER commerce_server_cart_open_apply
AFTER INSERT ON commerce_server_cart_commands
WHEN NEW.operation='OPEN_CART'
BEGIN
 INSERT INTO commerce_storefront_carts(id,storefront_id,owner_key,status,created_at,expires_at)
 VALUES(NEW.cart_id,NEW.storefront_id,'g1:'||NEW.owner_hash,'active',NEW.occurred_at,NEW.expires_at);
 INSERT INTO commerce_server_cart_heads(
  cart_id,storefront_id,owner_hash,version,expiration_policy_version,
  created_command_id,last_command_id,created_at,updated_at
 ) VALUES(
  NEW.cart_id,NEW.storefront_id,NEW.owner_hash,NEW.target_version,NEW.expiration_policy_version,
  NEW.id,NEW.id,NEW.occurred_at,NEW.occurred_at
 );
 INSERT INTO commerce_server_cart_events(
  command_id,storefront_id,cart_id,operation,request_hash,from_version,to_version,
  result_line_id,result_quantity,result_active,result_expires_at,created_at
 ) VALUES(
  NEW.id,NEW.storefront_id,NEW.cart_id,NEW.operation,NEW.request_hash,NEW.expected_version,NEW.target_version,
  NULL,NULL,NULL,NEW.expires_at,NEW.occurred_at
 );
END;

CREATE TRIGGER commerce_server_cart_add_apply
AFTER INSERT ON commerce_server_cart_commands
WHEN NEW.operation='ADD_LINE'
BEGIN
 INSERT INTO commerce_server_cart_items(
  id,cart_id,storefront_id,artwork_id,stable_id,membership_id,membership_content_version,membership_content_hash,
  artwork_revision_id,artwork_revision_hash,configuration_id,quantity,active,created_version,updated_version,
  created_command_id,last_command_id,created_at,updated_at
 ) SELECT
  NEW.line_id,NEW.cart_id,NEW.storefront_id,NEW.artwork_id,NEW.stable_id,NEW.membership_id,
  NEW.membership_content_version,NEW.membership_content_hash,NEW.artwork_revision_id,
  NEW.artwork_revision_hash,NEW.configuration_id,NEW.quantity,1,NEW.target_version,NEW.target_version,
  NEW.id,NEW.id,NEW.occurred_at,NEW.occurred_at
 WHERE EXISTS(SELECT 1 FROM catalog_artworks artwork WHERE artwork.id=NEW.artwork_id AND artwork.stable_id=NEW.stable_id);
 UPDATE commerce_server_cart_heads SET version=NEW.target_version,last_command_id=NEW.id,updated_at=NEW.occurred_at
 WHERE cart_id=NEW.cart_id AND storefront_id=NEW.storefront_id AND version=NEW.expected_version;
 INSERT INTO commerce_server_cart_events(
  command_id,storefront_id,cart_id,operation,request_hash,from_version,to_version,
  result_line_id,result_quantity,result_active,result_expires_at,created_at
 ) SELECT NEW.id,NEW.storefront_id,NEW.cart_id,NEW.operation,NEW.request_hash,NEW.expected_version,NEW.target_version,
  NEW.line_id,NEW.quantity,1,cart.expires_at,NEW.occurred_at
 FROM commerce_storefront_carts cart WHERE cart.id=NEW.cart_id AND cart.storefront_id=NEW.storefront_id;
END;

CREATE TRIGGER commerce_server_cart_set_apply
AFTER INSERT ON commerce_server_cart_commands
WHEN NEW.operation='SET_QUANTITY'
BEGIN
 UPDATE commerce_server_cart_items
 SET quantity=NEW.quantity,updated_version=NEW.target_version,last_command_id=NEW.id,updated_at=NEW.occurred_at
 WHERE id=NEW.line_id AND cart_id=NEW.cart_id AND storefront_id=NEW.storefront_id AND active=1;
 UPDATE commerce_server_cart_heads SET version=NEW.target_version,last_command_id=NEW.id,updated_at=NEW.occurred_at
 WHERE cart_id=NEW.cart_id AND storefront_id=NEW.storefront_id AND version=NEW.expected_version;
 INSERT INTO commerce_server_cart_events(
  command_id,storefront_id,cart_id,operation,request_hash,from_version,to_version,
  result_line_id,result_quantity,result_active,result_expires_at,created_at
 ) SELECT NEW.id,NEW.storefront_id,NEW.cart_id,NEW.operation,NEW.request_hash,NEW.expected_version,NEW.target_version,
  NEW.line_id,NEW.quantity,1,cart.expires_at,NEW.occurred_at
 FROM commerce_storefront_carts cart WHERE cart.id=NEW.cart_id AND cart.storefront_id=NEW.storefront_id;
END;

CREATE TRIGGER commerce_server_cart_remove_apply
AFTER INSERT ON commerce_server_cart_commands
WHEN NEW.operation='REMOVE_LINE'
BEGIN
 UPDATE commerce_server_cart_items
 SET active=0,updated_version=NEW.target_version,last_command_id=NEW.id,updated_at=NEW.occurred_at
 WHERE id=NEW.line_id AND cart_id=NEW.cart_id AND storefront_id=NEW.storefront_id AND active=1;
 UPDATE commerce_server_cart_heads SET version=NEW.target_version,last_command_id=NEW.id,updated_at=NEW.occurred_at
 WHERE cart_id=NEW.cart_id AND storefront_id=NEW.storefront_id AND version=NEW.expected_version;
 INSERT INTO commerce_server_cart_events(
  command_id,storefront_id,cart_id,operation,request_hash,from_version,to_version,
  result_line_id,result_quantity,result_active,result_expires_at,created_at
 ) SELECT NEW.id,NEW.storefront_id,NEW.cart_id,NEW.operation,NEW.request_hash,NEW.expected_version,NEW.target_version,
  NEW.line_id,item.quantity,0,cart.expires_at,NEW.occurred_at
 FROM commerce_storefront_carts cart
 JOIN commerce_server_cart_items item ON item.cart_id=cart.id AND item.id=NEW.line_id
 WHERE cart.id=NEW.cart_id AND cart.storefront_id=NEW.storefront_id;
END;

CREATE UNIQUE INDEX IF NOT EXISTS commerce_server_cart_schema_v1
ON commerce_server_cart_events(command_id,storefront_id,to_version);
