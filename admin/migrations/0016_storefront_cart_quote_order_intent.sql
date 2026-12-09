CREATE TABLE IF NOT EXISTS commerce_server_cart_quote_sources(
 quote_id TEXT PRIMARY KEY REFERENCES catalog_quotes(id) ON DELETE RESTRICT,
 storefront_id TEXT NOT NULL REFERENCES commerce_storefronts(id) ON DELETE RESTRICT,
 cart_id TEXT NOT NULL,
 cart_version INTEGER NOT NULL CHECK(typeof(cart_version)='integer' AND cart_version>=1),
 cart_last_command_id TEXT NOT NULL REFERENCES commerce_server_cart_commands(id) ON DELETE RESTRICT,
 cart_snapshot_hash TEXT NOT NULL CHECK(length(cart_snapshot_hash)=64 AND cart_snapshot_hash NOT GLOB '*[^0-9a-f]*'),
 idempotency_scope_hash TEXT NOT NULL CHECK(length(idempotency_scope_hash)=64 AND idempotency_scope_hash NOT GLOB '*[^0-9a-f]*'),
 idempotency_key_hash TEXT NOT NULL CHECK(length(idempotency_key_hash)=64 AND idempotency_key_hash NOT GLOB '*[^0-9a-f]*'),
 intent_hash TEXT NOT NULL CHECK(length(intent_hash)=64 AND intent_hash NOT GLOB '*[^0-9a-f]*'),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL CHECK(typeof(created_at)='integer' AND created_at>=0),
 FOREIGN KEY(cart_id,storefront_id) REFERENCES commerce_server_cart_heads(cart_id,storefront_id) ON DELETE RESTRICT,
 UNIQUE(storefront_id,cart_id,idempotency_scope_hash,idempotency_key_hash)
);

CREATE TABLE IF NOT EXISTS commerce_server_cart_quote_source_lines(
 quote_id TEXT NOT NULL REFERENCES commerce_server_cart_quote_sources(quote_id) ON DELETE RESTRICT,
 line_number INTEGER NOT NULL CHECK(typeof(line_number)='integer' AND line_number>=0),
 cart_line_id TEXT NOT NULL REFERENCES commerce_server_cart_items(id) ON DELETE RESTRICT,
 cart_line_last_command_id TEXT NOT NULL REFERENCES commerce_server_cart_commands(id) ON DELETE RESTRICT,
 cart_line_updated_version INTEGER NOT NULL CHECK(typeof(cart_line_updated_version)='integer' AND cart_line_updated_version>=2),
 source_quantity INTEGER NOT NULL CHECK(typeof(source_quantity)='integer' AND source_quantity BETWEEN 1 AND 99),
 created_at INTEGER NOT NULL CHECK(typeof(created_at)='integer' AND created_at>=0),
 PRIMARY KEY(quote_id,line_number),
 UNIQUE(quote_id,cart_line_id),
 FOREIGN KEY(quote_id,line_number) REFERENCES catalog_quote_lines(quote_id,line_number) ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS commerce_server_cart_quote_source_seals(
 quote_id TEXT PRIMARY KEY REFERENCES commerce_server_cart_quote_sources(quote_id) ON DELETE RESTRICT,
 line_count INTEGER NOT NULL CHECK(typeof(line_count)='integer' AND line_count BETWEEN 1 AND 50),
 evidence_hash TEXT NOT NULL CHECK(length(evidence_hash)=64 AND evidence_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL CHECK(typeof(created_at)='integer' AND created_at>=0)
);

CREATE TABLE IF NOT EXISTS commerce_storefront_order_operation_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 storefront_id TEXT NOT NULL REFERENCES commerce_storefronts(id) ON DELETE RESTRICT,
 operation TEXT NOT NULL CHECK(operation='PREPARE_ORDER'),
 quote_id TEXT NOT NULL REFERENCES commerce_server_cart_quote_source_seals(quote_id) ON DELETE RESTRICT,
 quote_binding_id TEXT NOT NULL REFERENCES commerce_context_bindings(id) ON DELETE RESTRICT,
 quote_origin_evidence_hash TEXT NOT NULL CHECK(length(quote_origin_evidence_hash)=64 AND quote_origin_evidence_hash NOT GLOB '*[^0-9a-f]*'),
 quote_source_evidence_hash TEXT NOT NULL CHECK(length(quote_source_evidence_hash)=64 AND quote_source_evidence_hash NOT GLOB '*[^0-9a-f]*'),
 idempotency_scope_hash TEXT NOT NULL CHECK(length(idempotency_scope_hash)=64 AND idempotency_scope_hash NOT GLOB '*[^0-9a-f]*'),
 idempotency_key_hash TEXT NOT NULL CHECK(length(idempotency_key_hash)=64 AND idempotency_key_hash NOT GLOB '*[^0-9a-f]*'),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 occurred_at INTEGER NOT NULL CHECK(typeof(occurred_at)='integer' AND occurred_at>=0),
 UNIQUE(storefront_id,operation,quote_id,idempotency_scope_hash,idempotency_key_hash)
);

CREATE TABLE IF NOT EXISTS commerce_storefront_order_operation_events(
 command_id TEXT PRIMARY KEY REFERENCES commerce_storefront_order_operation_commands(id) ON DELETE RESTRICT,
 storefront_id TEXT NOT NULL REFERENCES commerce_storefronts(id) ON DELETE RESTRICT,
 operation TEXT NOT NULL CHECK(operation='PREPARE_ORDER'),
 quote_id TEXT NOT NULL REFERENCES commerce_server_cart_quote_source_seals(quote_id) ON DELETE RESTRICT,
 result TEXT NOT NULL CHECK(result='PREPARED'),
 quote_source_evidence_hash TEXT NOT NULL CHECK(length(quote_source_evidence_hash)=64 AND quote_source_evidence_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL CHECK(typeof(created_at)='integer' AND created_at>=0)
);

CREATE INDEX IF NOT EXISTS commerce_server_cart_quote_source_cart
ON commerce_server_cart_quote_sources(storefront_id,cart_id,cart_version,quote_id);
CREATE INDEX IF NOT EXISTS commerce_storefront_order_operation_scope
ON commerce_storefront_order_operation_commands(storefront_id,operation,idempotency_scope_hash,idempotency_key_hash);

DROP INDEX IF EXISTS commerce_cart_quote_order_intent_schema_v1;
DROP TRIGGER IF EXISTS commerce_server_cart_quote_source_collision;
DROP TRIGGER IF EXISTS commerce_server_cart_quote_source_context;
DROP TRIGGER IF EXISTS commerce_server_cart_quote_source_update_guard;
DROP TRIGGER IF EXISTS commerce_server_cart_quote_source_delete_guard;
DROP TRIGGER IF EXISTS commerce_server_cart_quote_source_line_collision;
DROP TRIGGER IF EXISTS commerce_server_cart_quote_source_line_context;
DROP TRIGGER IF EXISTS commerce_server_cart_quote_source_line_update_guard;
DROP TRIGGER IF EXISTS commerce_server_cart_quote_source_line_delete_guard;
DROP TRIGGER IF EXISTS commerce_server_cart_quote_source_seal_collision;
DROP TRIGGER IF EXISTS commerce_server_cart_quote_source_seal_context;
DROP TRIGGER IF EXISTS commerce_server_cart_quote_source_seal_update_guard;
DROP TRIGGER IF EXISTS commerce_server_cart_quote_source_seal_delete_guard;
DROP TRIGGER IF EXISTS commerce_server_cart_quote_checkout_source_guard;
DROP TRIGGER IF EXISTS commerce_storefront_order_operation_command_collision;
DROP TRIGGER IF EXISTS commerce_storefront_order_operation_command_context;
DROP TRIGGER IF EXISTS commerce_storefront_order_operation_command_apply;
DROP TRIGGER IF EXISTS commerce_storefront_order_operation_command_update_guard;
DROP TRIGGER IF EXISTS commerce_storefront_order_operation_command_delete_guard;
DROP TRIGGER IF EXISTS commerce_storefront_order_operation_event_collision;
DROP TRIGGER IF EXISTS commerce_storefront_order_operation_event_context;
DROP TRIGGER IF EXISTS commerce_storefront_order_operation_event_update_guard;
DROP TRIGGER IF EXISTS commerce_storefront_order_operation_event_delete_guard;

CREATE TRIGGER commerce_server_cart_quote_source_collision
BEFORE INSERT ON commerce_server_cart_quote_sources
WHEN EXISTS(
 SELECT 1 FROM commerce_server_cart_quote_sources prior
 WHERE prior.quote_id=NEW.quote_id OR (
  prior.storefront_id=NEW.storefront_id AND prior.cart_id=NEW.cart_id
  AND prior.idempotency_scope_hash=NEW.idempotency_scope_hash
  AND prior.idempotency_key_hash=NEW.idempotency_key_hash
 )
)
BEGIN SELECT RAISE(ABORT,'SERVER_CART_QUOTE_SOURCE_COLLISION'); END;

CREATE TRIGGER commerce_server_cart_quote_source_context
BEFORE INSERT ON commerce_server_cart_quote_sources
WHEN NOT EXISTS(
 SELECT 1
 FROM commerce_storefront_carts cart
 JOIN commerce_server_cart_heads head
  ON head.cart_id=cart.id AND head.storefront_id=cart.storefront_id
  AND head.version=NEW.cart_version AND head.last_command_id=NEW.cart_last_command_id
 JOIN commerce_server_cart_commands last_command
  ON last_command.id=head.last_command_id AND last_command.storefront_id=head.storefront_id
  AND last_command.cart_id=head.cart_id AND last_command.owner_hash=head.owner_hash
  AND last_command.idempotency_scope_hash=head.owner_hash
  AND last_command.target_version=head.version AND last_command.occurred_at=head.updated_at
 JOIN commerce_server_cart_events last_event
  ON last_event.command_id=last_command.id AND last_event.storefront_id=last_command.storefront_id
  AND last_event.cart_id=last_command.cart_id AND last_event.operation=last_command.operation
  AND last_event.request_hash=last_command.request_hash
  AND last_event.from_version=last_command.expected_version AND last_event.to_version=last_command.target_version
  AND last_event.created_at=last_command.occurred_at AND last_event.result_expires_at=cart.expires_at
  AND (
   (last_command.operation='OPEN_CART' AND last_event.result_line_id IS NULL
    AND last_event.result_quantity IS NULL AND last_event.result_active IS NULL)
   OR (last_command.operation IN ('ADD_LINE','SET_QUANTITY')
    AND last_event.result_line_id=last_command.line_id
    AND last_event.result_quantity=last_command.quantity AND last_event.result_active=1)
   OR (last_command.operation='REMOVE_LINE' AND last_event.result_line_id=last_command.line_id
    AND last_event.result_quantity IS NOT NULL AND last_event.result_active=0)
  )
 JOIN commerce_storefronts storefront
  ON storefront.id=head.storefront_id AND storefront.storefront_key='CATHOLIC_CHRISTIAN'
 JOIN commerce_context_bindings quote_context
  ON quote_context.resource_type='quote' AND quote_context.resource_id=NEW.quote_id
  AND quote_context.storefront_id=head.storefront_id
 JOIN commerce_resource_origin_seals quote_seal
  ON quote_seal.resource_type='quote' AND quote_seal.resource_id=NEW.quote_id
  AND quote_seal.binding_id=quote_context.id AND quote_seal.source_kind='RUNTIME_EXACT'
 WHERE cart.id=NEW.cart_id AND cart.storefront_id=NEW.storefront_id
  AND cart.status='active' AND cart.expires_at>NEW.created_at
  AND cart.owner_key='g1:'||NEW.idempotency_scope_hash
  AND head.owner_hash=NEW.idempotency_scope_hash AND last_command.occurred_at<=NEW.created_at
)
BEGIN SELECT RAISE(ABORT,'SERVER_CART_QUOTE_SOURCE_CONTEXT'); END;

CREATE TRIGGER commerce_server_cart_quote_source_update_guard
BEFORE UPDATE ON commerce_server_cart_quote_sources
BEGIN SELECT RAISE(ABORT,'SERVER_CART_QUOTE_SOURCE_IMMUTABLE'); END;
CREATE TRIGGER commerce_server_cart_quote_source_delete_guard
BEFORE DELETE ON commerce_server_cart_quote_sources
BEGIN SELECT RAISE(ABORT,'SERVER_CART_QUOTE_SOURCE_IMMUTABLE'); END;

CREATE TRIGGER commerce_server_cart_quote_source_line_collision
BEFORE INSERT ON commerce_server_cart_quote_source_lines
WHEN EXISTS(
 SELECT 1 FROM commerce_server_cart_quote_source_lines prior
 WHERE (prior.quote_id=NEW.quote_id AND prior.line_number=NEW.line_number)
    OR (prior.quote_id=NEW.quote_id AND prior.cart_line_id=NEW.cart_line_id)
)
BEGIN SELECT RAISE(ABORT,'SERVER_CART_QUOTE_LINE_SOURCE_COLLISION'); END;

CREATE TRIGGER commerce_server_cart_quote_source_line_context
BEFORE INSERT ON commerce_server_cart_quote_source_lines
WHEN NOT EXISTS(
 SELECT 1
 FROM commerce_server_cart_quote_sources source
 JOIN commerce_storefront_carts cart
  ON cart.id=source.cart_id AND cart.storefront_id=source.storefront_id
 JOIN commerce_server_cart_heads head
  ON head.cart_id=source.cart_id AND head.storefront_id=source.storefront_id
  AND head.version=source.cart_version AND head.last_command_id=source.cart_last_command_id
 JOIN commerce_server_cart_items item
  ON item.id=NEW.cart_line_id AND item.cart_id=source.cart_id AND item.storefront_id=source.storefront_id
  AND item.active=1 AND item.last_command_id=NEW.cart_line_last_command_id
  AND item.updated_version=NEW.cart_line_updated_version AND item.quantity=NEW.source_quantity
 JOIN commerce_server_cart_commands created_command
  ON created_command.id=item.created_command_id AND created_command.storefront_id=item.storefront_id
  AND created_command.cart_id=item.cart_id AND created_command.owner_hash=source.idempotency_scope_hash
  AND created_command.idempotency_scope_hash=source.idempotency_scope_hash
  AND created_command.operation='ADD_LINE' AND created_command.line_id=item.id
  AND created_command.target_version=item.created_version AND created_command.occurred_at=item.created_at
  AND created_command.artwork_id=item.artwork_id AND created_command.stable_id=item.stable_id
  AND created_command.membership_id=item.membership_id
  AND created_command.membership_content_version=item.membership_content_version
  AND created_command.membership_content_hash=item.membership_content_hash
  AND created_command.artwork_revision_id=item.artwork_revision_id
  AND created_command.artwork_revision_hash=item.artwork_revision_hash
  AND created_command.configuration_id=item.configuration_id
 JOIN commerce_server_cart_events created_event
  ON created_event.command_id=created_command.id AND created_event.storefront_id=created_command.storefront_id
  AND created_event.cart_id=created_command.cart_id AND created_event.operation=created_command.operation
  AND created_event.request_hash=created_command.request_hash
  AND created_event.from_version=created_command.expected_version
  AND created_event.to_version=created_command.target_version
  AND created_event.result_line_id=created_command.line_id
  AND created_event.result_quantity=created_command.quantity AND created_event.result_active=1
  AND created_event.result_expires_at=cart.expires_at AND created_event.created_at=created_command.occurred_at
 JOIN commerce_server_cart_commands state_command
  ON state_command.id=item.last_command_id AND state_command.cart_id=item.cart_id
  AND state_command.storefront_id=item.storefront_id AND state_command.owner_hash=source.idempotency_scope_hash
  AND state_command.idempotency_scope_hash=source.idempotency_scope_hash
  AND state_command.line_id=item.id AND state_command.target_version=item.updated_version
  AND state_command.operation IN ('ADD_LINE','SET_QUANTITY') AND state_command.quantity=item.quantity
  AND state_command.occurred_at=item.updated_at AND state_command.occurred_at<=source.created_at
  AND NOT EXISTS(
   SELECT 1 FROM commerce_server_cart_commands later
   WHERE later.cart_id=source.cart_id AND later.line_id=item.id
    AND later.target_version>state_command.target_version AND later.target_version<=source.cart_version
  )
  AND (
   (state_command.operation='ADD_LINE' AND item.created_command_id=state_command.id
    AND item.created_version=state_command.target_version AND item.created_at=state_command.occurred_at
    AND state_command.artwork_id=item.artwork_id AND state_command.stable_id=item.stable_id
    AND state_command.membership_id=item.membership_id
    AND state_command.membership_content_version=item.membership_content_version
    AND state_command.membership_content_hash=item.membership_content_hash
    AND state_command.artwork_revision_id=item.artwork_revision_id
    AND state_command.artwork_revision_hash=item.artwork_revision_hash
    AND state_command.configuration_id=item.configuration_id)
   OR (state_command.operation='SET_QUANTITY' AND item.created_version<state_command.target_version
    AND item.created_at<=state_command.occurred_at)
  )
 JOIN commerce_server_cart_events state_event
  ON state_event.command_id=state_command.id AND state_event.storefront_id=state_command.storefront_id
  AND state_event.cart_id=state_command.cart_id AND state_event.operation=state_command.operation
  AND state_event.request_hash=state_command.request_hash
  AND state_event.from_version=state_command.expected_version AND state_event.to_version=state_command.target_version
  AND state_event.result_line_id=state_command.line_id AND state_event.result_quantity=state_command.quantity
  AND state_event.result_active=1 AND state_event.result_expires_at=cart.expires_at
  AND state_event.created_at=state_command.occurred_at
 JOIN catalog_quote_lines quote_line
  ON quote_line.quote_id=source.quote_id AND quote_line.line_number=NEW.line_number
  AND quote_line.artwork_id=item.artwork_id AND quote_line.configuration_id=item.configuration_id
  AND quote_line.quantity=item.quantity
  AND json_extract(quote_line.snapshot_json,'$.stable_id')=item.stable_id
  AND json_extract(quote_line.snapshot_json,'$.membership_id')=item.membership_id
  AND json_extract(quote_line.snapshot_json,'$.membership_content_version')=item.membership_content_version
  AND json_extract(quote_line.snapshot_json,'$.membership_content_hash')=item.membership_content_hash
  AND quote_line.revision_id=item.artwork_revision_id
  AND json_extract(quote_line.snapshot_json,'$.content_hash')=item.artwork_revision_hash
 JOIN commerce_quote_line_origins quote_origin
  ON quote_origin.quote_id=quote_line.quote_id AND quote_origin.line_number=quote_line.line_number
  AND quote_origin.membership_id=item.membership_id
  AND quote_origin.membership_content_version=item.membership_content_version
  AND quote_origin.membership_content_hash=item.membership_content_hash
  AND quote_origin.artwork_revision_id=item.artwork_revision_id
  AND quote_origin.artwork_revision_hash=item.artwork_revision_hash
 WHERE source.quote_id=NEW.quote_id AND NEW.created_at=source.created_at
  AND NEW.line_number=(SELECT count(*) FROM commerce_server_cart_items prior
   WHERE prior.cart_id=source.cart_id AND prior.active=1 AND prior.id<item.id)
)
BEGIN SELECT RAISE(ABORT,'SERVER_CART_QUOTE_LINE_SOURCE_CONTEXT'); END;

CREATE TRIGGER commerce_server_cart_quote_source_line_update_guard
BEFORE UPDATE ON commerce_server_cart_quote_source_lines
BEGIN SELECT RAISE(ABORT,'SERVER_CART_QUOTE_LINE_SOURCE_IMMUTABLE'); END;
CREATE TRIGGER commerce_server_cart_quote_source_line_delete_guard
BEFORE DELETE ON commerce_server_cart_quote_source_lines
BEGIN SELECT RAISE(ABORT,'SERVER_CART_QUOTE_LINE_SOURCE_IMMUTABLE'); END;

CREATE TRIGGER commerce_server_cart_quote_source_seal_collision
BEFORE INSERT ON commerce_server_cart_quote_source_seals
WHEN EXISTS(SELECT 1 FROM commerce_server_cart_quote_source_seals prior WHERE prior.quote_id=NEW.quote_id)
BEGIN SELECT RAISE(ABORT,'SERVER_CART_QUOTE_SOURCE_SEAL_COLLISION'); END;

CREATE TRIGGER commerce_server_cart_quote_source_seal_context
BEFORE INSERT ON commerce_server_cart_quote_source_seals
WHEN NOT EXISTS(
 SELECT 1
 FROM commerce_server_cart_quote_sources source
 JOIN commerce_resource_origin_seals quote_seal
  ON quote_seal.resource_type='quote' AND quote_seal.resource_id=source.quote_id
  AND quote_seal.source_kind='RUNTIME_EXACT' AND quote_seal.line_count=NEW.line_count
 WHERE source.quote_id=NEW.quote_id AND source.created_at=NEW.created_at
  AND NEW.line_count=(SELECT count(*) FROM commerce_server_cart_quote_source_lines line WHERE line.quote_id=NEW.quote_id)
  AND NEW.line_count=(SELECT count(*) FROM catalog_quote_lines line WHERE line.quote_id=NEW.quote_id)
  AND NEW.line_count=(SELECT count(*) FROM commerce_quote_line_origins origin WHERE origin.quote_id=NEW.quote_id)
  AND NEW.line_count=(SELECT count(*) FROM commerce_server_cart_items item WHERE item.cart_id=source.cart_id AND item.active=1)
  AND NOT EXISTS(
   SELECT 1 FROM catalog_quote_lines quote_line
   WHERE quote_line.quote_id=NEW.quote_id AND NOT EXISTS(
    SELECT 1 FROM commerce_server_cart_quote_source_lines source_line
    WHERE source_line.quote_id=quote_line.quote_id AND source_line.line_number=quote_line.line_number
   )
  )
  AND NOT EXISTS(
   SELECT 1 FROM commerce_server_cart_items item
   WHERE item.cart_id=source.cart_id AND item.active=1 AND NOT EXISTS(
    SELECT 1 FROM commerce_server_cart_quote_source_lines source_line
    WHERE source_line.quote_id=NEW.quote_id AND source_line.cart_line_id=item.id
   )
  )
)
BEGIN SELECT RAISE(ABORT,'SERVER_CART_QUOTE_SOURCE_INCOMPLETE'); END;

CREATE TRIGGER commerce_server_cart_quote_source_seal_update_guard
BEFORE UPDATE ON commerce_server_cart_quote_source_seals
BEGIN SELECT RAISE(ABORT,'SERVER_CART_QUOTE_SOURCE_SEAL_IMMUTABLE'); END;
CREATE TRIGGER commerce_server_cart_quote_source_seal_delete_guard
BEFORE DELETE ON commerce_server_cart_quote_source_seals
BEGIN SELECT RAISE(ABORT,'SERVER_CART_QUOTE_SOURCE_SEAL_IMMUTABLE'); END;

CREATE TRIGGER commerce_server_cart_quote_checkout_source_guard
BEFORE INSERT ON catalog_orders
WHEN EXISTS(SELECT 1 FROM commerce_server_cart_quote_sources source WHERE source.quote_id=NEW.quote_id)
 AND NOT EXISTS(
  SELECT 1
  FROM commerce_server_cart_quote_sources source
  JOIN commerce_server_cart_quote_source_seals source_seal
   ON source_seal.quote_id=source.quote_id AND source_seal.created_at=source.created_at
  JOIN commerce_server_cart_commands last_command
   ON last_command.id=source.cart_last_command_id AND last_command.storefront_id=source.storefront_id
   AND last_command.cart_id=source.cart_id AND last_command.owner_hash=source.idempotency_scope_hash
   AND last_command.idempotency_scope_hash=source.idempotency_scope_hash
   AND last_command.target_version=source.cart_version AND last_command.occurred_at<=source.created_at
  JOIN commerce_server_cart_events last_event
   ON last_event.command_id=last_command.id AND last_event.storefront_id=last_command.storefront_id
   AND last_event.cart_id=last_command.cart_id AND last_event.operation=last_command.operation
   AND last_event.request_hash=last_command.request_hash
   AND last_event.from_version=last_command.expected_version AND last_event.to_version=last_command.target_version
   AND last_event.created_at=last_command.occurred_at
  WHERE source.quote_id=NEW.quote_id
   AND source_seal.line_count=(SELECT count(*) FROM commerce_server_cart_quote_source_lines line WHERE line.quote_id=source.quote_id)
   AND source_seal.line_count=(SELECT count(*) FROM catalog_quote_lines line WHERE line.quote_id=source.quote_id)
   AND source_seal.line_count=(SELECT count(*) FROM commerce_quote_line_origins origin WHERE origin.quote_id=source.quote_id)
   AND NOT EXISTS(
    SELECT 1 FROM commerce_server_cart_quote_source_lines source_line
    WHERE source_line.quote_id=source.quote_id AND (
     source_line.created_at<>source.created_at
     OR NOT EXISTS(
      SELECT 1
      FROM catalog_quote_lines quote_line
      JOIN commerce_server_cart_items item ON item.id=source_line.cart_line_id
      JOIN commerce_server_cart_commands state_command ON state_command.id=source_line.cart_line_last_command_id
      JOIN commerce_server_cart_events state_event ON state_event.command_id=state_command.id
      WHERE quote_line.quote_id=source_line.quote_id AND quote_line.line_number=source_line.line_number
       AND quote_line.quantity=source_line.source_quantity
       AND item.cart_id=source.cart_id AND item.storefront_id=source.storefront_id
       AND state_command.storefront_id=source.storefront_id AND state_command.cart_id=source.cart_id
       AND state_command.owner_hash=source.idempotency_scope_hash
       AND state_command.idempotency_scope_hash=source.idempotency_scope_hash
       AND state_command.line_id=item.id AND state_command.operation IN ('ADD_LINE','SET_QUANTITY')
       AND state_command.quantity=source_line.source_quantity
       AND state_command.target_version=source_line.cart_line_updated_version
       AND state_command.target_version<=source.cart_version AND state_command.occurred_at<=source.created_at
       AND state_event.storefront_id=state_command.storefront_id AND state_event.cart_id=state_command.cart_id
       AND state_event.operation=state_command.operation AND state_event.request_hash=state_command.request_hash
       AND state_event.from_version=state_command.expected_version AND state_event.to_version=state_command.target_version
       AND state_event.result_line_id=state_command.line_id
       AND state_event.result_quantity=state_command.quantity AND state_event.result_active=1
       AND state_event.created_at=state_command.occurred_at
       AND NOT EXISTS(
        SELECT 1 FROM commerce_server_cart_commands later
        WHERE later.cart_id=source.cart_id AND later.line_id=item.id
         AND later.target_version>state_command.target_version AND later.target_version<=source.cart_version
       )
     )
    )
   )
 )
BEGIN SELECT RAISE(ABORT,'SERVER_CART_QUOTE_CHECKOUT_SOURCE_INVALID'); END;

CREATE TRIGGER commerce_storefront_order_operation_command_collision
BEFORE INSERT ON commerce_storefront_order_operation_commands
WHEN EXISTS(
 SELECT 1 FROM commerce_storefront_order_operation_commands prior
 WHERE prior.id=NEW.id OR (
  prior.storefront_id=NEW.storefront_id AND prior.operation=NEW.operation AND prior.quote_id=NEW.quote_id
  AND prior.idempotency_scope_hash=NEW.idempotency_scope_hash
  AND prior.idempotency_key_hash=NEW.idempotency_key_hash
 )
)
BEGIN SELECT RAISE(ABORT,'STOREFRONT_ORDER_OPERATION_COLLISION'); END;

CREATE TRIGGER commerce_storefront_order_operation_command_context
BEFORE INSERT ON commerce_storefront_order_operation_commands
WHEN NOT EXISTS(
 SELECT 1
 FROM commerce_server_cart_quote_sources source
 JOIN commerce_server_cart_quote_source_seals source_seal
  ON source_seal.quote_id=source.quote_id AND source_seal.evidence_hash=NEW.quote_source_evidence_hash
 JOIN commerce_context_bindings quote_context
  ON quote_context.id=NEW.quote_binding_id AND quote_context.resource_type='quote'
  AND quote_context.resource_id=source.quote_id AND quote_context.storefront_id=source.storefront_id
 JOIN commerce_storefronts storefront
  ON storefront.id=source.storefront_id AND storefront.storefront_key='CATHOLIC_CHRISTIAN'
 JOIN commerce_resource_origin_seals quote_seal
  ON quote_seal.resource_type='quote' AND quote_seal.resource_id=source.quote_id
  AND quote_seal.binding_id=quote_context.id AND quote_seal.source_kind='RUNTIME_EXACT'
  AND quote_seal.evidence_hash=NEW.quote_origin_evidence_hash
 JOIN catalog_quotes quote ON quote.id=source.quote_id
 WHERE source.quote_id=NEW.quote_id AND source.storefront_id=NEW.storefront_id
  AND source.idempotency_scope_hash=NEW.idempotency_scope_hash
  AND quote.status='ready' AND quote.currency='USD' AND quote.expires_at>NEW.occurred_at
  AND quote.shipping_cents IS NOT NULL AND quote.handling_cents IS NOT NULL
  AND quote.tax_cents IS NOT NULL AND quote.grand_total_cents IS NOT NULL
  AND typeof(quote.merchandise_cents)='integer' AND quote.merchandise_cents BETWEEN 0 AND 100000000000
  AND typeof(quote.shipping_cents)='integer' AND quote.shipping_cents BETWEEN 0 AND 100000000000
  AND typeof(quote.handling_cents)='integer' AND quote.handling_cents BETWEEN 0 AND 100000000000
  AND typeof(quote.tax_cents)='integer' AND quote.tax_cents BETWEEN 0 AND 100000000000
  AND typeof(quote.grand_total_cents)='integer' AND quote.grand_total_cents BETWEEN 0 AND 100000000000
  AND quote.grand_total_cents=quote.merchandise_cents+quote.shipping_cents+quote.handling_cents+quote.tax_cents
  AND length(quote.catalog_version)>0
  AND quote.settings_version=(SELECT settings.version FROM catalog_store_settings settings WHERE settings.id=1)
  AND source_seal.line_count=(SELECT count(*) FROM catalog_quote_lines line WHERE line.quote_id=quote.id)
  AND source_seal.line_count=(SELECT count(DISTINCT line.line_number) FROM catalog_quote_lines line WHERE line.quote_id=quote.id)
  AND 0=(SELECT min(line.line_number) FROM catalog_quote_lines line WHERE line.quote_id=quote.id)
  AND source_seal.line_count-1=(SELECT max(line.line_number) FROM catalog_quote_lines line WHERE line.quote_id=quote.id)
  AND quote.merchandise_cents=(SELECT sum(line.line_total_cents) FROM catalog_quote_lines line WHERE line.quote_id=quote.id)
  AND NOT EXISTS(
   SELECT 1 FROM catalog_quote_lines line WHERE line.quote_id=quote.id AND (
    typeof(line.quantity)<>'integer' OR line.quantity NOT BETWEEN 1 AND 99
    OR typeof(line.unit_price_cents)<>'integer' OR line.unit_price_cents NOT BETWEEN 0 AND 100000000000
    OR typeof(line.line_total_cents)<>'integer' OR line.line_total_cents NOT BETWEEN 0 AND 100000000000
    OR line.line_total_cents<>line.unit_price_cents*line.quantity
   )
  )
  AND NOT EXISTS(
   SELECT 1 FROM catalog_quote_lines line
   WHERE line.quote_id=quote.id AND NOT EXISTS(
    SELECT 1
    FROM catalog_artworks artwork
    JOIN catalog_memberships membership
     ON membership.artwork_id=artwork.id AND membership.storefront_id=source.storefront_id
     AND membership.publication_state='PUBLISHED' AND membership.offered_for_sale=1
    JOIN commerce_storefronts current_storefront
     ON current_storefront.id=membership.storefront_id
     AND current_storefront.storefront_key='CATHOLIC_CHRISTIAN'
    JOIN catalog_artwork_heads head
     ON head.artwork_id=artwork.id AND head.archived_at IS NULL
    JOIN catalog_artwork_revisions revision
     ON revision.id=head.published_revision_id AND revision.artwork_id=artwork.id
     AND revision.offered_for_sale=1
     AND json_type(revision.snapshot_json,'$.offered_for_sale')='true'
     AND json_type(revision.snapshot_json,'$.base_price_cents')='integer'
     AND json_extract(revision.snapshot_json,'$.base_price_cents')=revision.base_price_cents
     AND json_type(revision.snapshot_json,'$.width_eighths')='integer'
     AND json_extract(revision.snapshot_json,'$.width_eighths')=revision.width_eighths
     AND json_type(revision.snapshot_json,'$.height_eighths')='integer'
     AND json_extract(revision.snapshot_json,'$.height_eighths')=revision.height_eighths
    JOIN catalog_membership_revision_bindings binding
     ON binding.membership_id=membership.id AND binding.storefront_id=membership.storefront_id
     AND binding.membership_content_version=membership.content_version
     AND binding.membership_content_hash=membership.content_hash
     AND binding.artwork_revision_id=revision.id AND binding.artwork_revision_hash=revision.content_hash
    JOIN catalog_revision_configurations revision_configuration
     ON revision_configuration.revision_id=revision.id
     AND revision_configuration.configuration_id=line.configuration_id
     AND revision_configuration.enabled=1
    JOIN catalog_packing_profiles packing
     ON packing.id=revision_configuration.packing_profile_id AND packing.enabled=1
    JOIN catalog_inventory inventory ON inventory.artwork_id=artwork.id
    WHERE artwork.id=line.artwork_id AND revision.id=line.revision_id
     AND artwork.stable_id=json_extract(line.snapshot_json,'$.stable_id')
     AND membership.id=json_extract(line.snapshot_json,'$.membership_id')
     AND membership.content_version=json_extract(line.snapshot_json,'$.membership_content_version')
     AND membership.content_hash=json_extract(line.snapshot_json,'$.membership_content_hash')
     AND membership.public_title=json_extract(line.snapshot_json,'$.title')
     AND revision.content_hash=json_extract(line.snapshot_json,'$.content_hash')
     AND revision.base_price_cents=json_extract(line.snapshot_json,'$.base_price_cents')
     AND revision_configuration.label=json_extract(line.snapshot_json,'$.configuration_label')
     AND revision_configuration.price_add_on_cents=json_extract(line.snapshot_json,'$.price_add_on_cents')
     AND revision.base_price_cents+revision_configuration.price_add_on_cents=line.unit_price_cents
     AND packing.id=json_extract(line.snapshot_json,'$.packing_profile.id')
     AND packing.version=json_extract(line.snapshot_json,'$.packing_profile.version')
     AND packing.label=json_extract(line.snapshot_json,'$.packing_profile.label')
     AND packing.length_value=json_extract(line.snapshot_json,'$.packing_profile.length_value')
     AND packing.width_value=json_extract(line.snapshot_json,'$.packing_profile.width_value')
     AND packing.height_value=json_extract(line.snapshot_json,'$.packing_profile.height_value')
     AND packing.dimension_unit=json_extract(line.snapshot_json,'$.packing_profile.dimension_unit')
     AND packing.weight_value=json_extract(line.snapshot_json,'$.packing_profile.weight_value')
     AND packing.weight_unit=json_extract(line.snapshot_json,'$.packing_profile.weight_unit')
     AND json_extract(line.snapshot_json,'$.packing_profile.value_scale')=1000
     AND inventory.version=json_extract(line.snapshot_json,'$.inventory_version')
     AND inventory.physical_stock IS NOT NULL
     AND inventory.physical_stock-inventory.reserved_stock>=(
      SELECT sum(required.quantity) FROM catalog_quote_lines required
      WHERE required.quote_id=quote.id AND required.artwork_id=line.artwork_id
     )
     AND EXISTS(
      SELECT 1 FROM catalog_compliance_effective compliance
      WHERE compliance.revision_id=revision.id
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
     )
   )
  )
)
BEGIN SELECT RAISE(ABORT,'STOREFRONT_ORDER_OPERATION_CONTEXT'); END;

CREATE TRIGGER commerce_storefront_order_operation_command_apply
AFTER INSERT ON commerce_storefront_order_operation_commands
BEGIN
 INSERT INTO commerce_storefront_order_operation_events(
  command_id,storefront_id,operation,quote_id,result,quote_source_evidence_hash,created_at
 ) VALUES(NEW.id,NEW.storefront_id,NEW.operation,NEW.quote_id,'PREPARED',NEW.quote_source_evidence_hash,NEW.occurred_at);
END;

CREATE TRIGGER commerce_storefront_order_operation_command_update_guard
BEFORE UPDATE ON commerce_storefront_order_operation_commands
BEGIN SELECT RAISE(ABORT,'STOREFRONT_ORDER_OPERATION_IMMUTABLE'); END;
CREATE TRIGGER commerce_storefront_order_operation_command_delete_guard
BEFORE DELETE ON commerce_storefront_order_operation_commands
BEGIN SELECT RAISE(ABORT,'STOREFRONT_ORDER_OPERATION_IMMUTABLE'); END;

CREATE TRIGGER commerce_storefront_order_operation_event_collision
BEFORE INSERT ON commerce_storefront_order_operation_events
WHEN EXISTS(SELECT 1 FROM commerce_storefront_order_operation_events prior WHERE prior.command_id=NEW.command_id)
BEGIN SELECT RAISE(ABORT,'STOREFRONT_ORDER_EVENT_COLLISION'); END;

CREATE TRIGGER commerce_storefront_order_operation_event_context
BEFORE INSERT ON commerce_storefront_order_operation_events
WHEN NOT EXISTS(
 SELECT 1 FROM commerce_storefront_order_operation_commands command
 WHERE command.id=NEW.command_id AND command.storefront_id=NEW.storefront_id
  AND command.operation=NEW.operation AND command.quote_id=NEW.quote_id
  AND command.quote_source_evidence_hash=NEW.quote_source_evidence_hash
  AND command.occurred_at=NEW.created_at
)
BEGIN SELECT RAISE(ABORT,'STOREFRONT_ORDER_EVENT_CONTEXT'); END;

CREATE TRIGGER commerce_storefront_order_operation_event_update_guard
BEFORE UPDATE ON commerce_storefront_order_operation_events
BEGIN SELECT RAISE(ABORT,'STOREFRONT_ORDER_EVENT_IMMUTABLE'); END;
CREATE TRIGGER commerce_storefront_order_operation_event_delete_guard
BEFORE DELETE ON commerce_storefront_order_operation_events
BEGIN SELECT RAISE(ABORT,'STOREFRONT_ORDER_EVENT_IMMUTABLE'); END;

CREATE UNIQUE INDEX commerce_cart_quote_order_intent_schema_v1
ON commerce_storefront_order_operation_events(command_id,quote_id,result);
