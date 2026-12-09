DROP INDEX IF EXISTS catalog_membership_event_member;

CREATE TABLE IF NOT EXISTS catalog_membership_revision_bindings(
 membership_id TEXT NOT NULL REFERENCES catalog_memberships(id) ON DELETE RESTRICT,
 storefront_id TEXT NOT NULL REFERENCES commerce_storefronts(id) ON DELETE RESTRICT,
 artwork_revision_id TEXT NOT NULL REFERENCES catalog_artwork_revisions(id) ON DELETE RESTRICT,
 artwork_revision_hash TEXT NOT NULL CHECK(length(artwork_revision_hash) BETWEEN 16 AND 128),
 membership_content_version INTEGER NOT NULL CHECK(typeof(membership_content_version)='integer' AND membership_content_version>=1),
 membership_content_hash TEXT NOT NULL CHECK(length(membership_content_hash)=64),
 approval_command_id TEXT UNIQUE REFERENCES catalog_membership_transition_commands(id) ON DELETE RESTRICT,
 approved_at INTEGER NOT NULL,
 PRIMARY KEY(membership_id,membership_content_version)
);

CREATE TABLE IF NOT EXISTS catalog_membership_transition_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64),
 membership_id TEXT NOT NULL REFERENCES catalog_memberships(id) ON DELETE RESTRICT,
 storefront_id TEXT NOT NULL REFERENCES commerce_storefronts(id) ON DELETE RESTRICT,
 expected_content_version INTEGER NOT NULL CHECK(typeof(expected_content_version)='integer' AND expected_content_version>=1),
 expected_content_hash TEXT NOT NULL CHECK(length(expected_content_hash)=64),
 expected_state TEXT NOT NULL CHECK(expected_state IN ('DRAFT','CONTENT_REVIEW','APPROVED','CHANGES_REQUIRED','REJECTED','CATALOG_APPROVED','PUBLISHED','UNPUBLISHED','ARCHIVED')),
 target_state TEXT NOT NULL CHECK(target_state IN ('CONTENT_REVIEW','APPROVED','CHANGES_REQUIRED','REJECTED','CATALOG_APPROVED','PUBLISHED','UNPUBLISHED')),
 action TEXT NOT NULL CHECK(action IN ('SUBMIT_REVIEW','APPROVE','CHANGES_REQUIRED','REJECT','CATALOG_APPROVE','PUBLISH','UNPUBLISH')),
 artwork_revision_id TEXT NOT NULL REFERENCES catalog_artwork_revisions(id) ON DELETE RESTRICT,
 artwork_revision_hash TEXT NOT NULL CHECK(length(artwork_revision_hash) BETWEEN 16 AND 128),
 actor_subject TEXT NOT NULL CHECK(length(actor_subject) BETWEEN 8 AND 160),
 note TEXT CHECK(note IS NULL OR length(trim(note)) BETWEEN 8 AND 2000),
 approval_ref TEXT CHECK(approval_ref IS NULL OR length(trim(approval_ref)) BETWEEN 8 AND 160),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 CHECK(
  (action='SUBMIT_REVIEW' AND expected_state IN ('DRAFT','CHANGES_REQUIRED') AND target_state='CONTENT_REVIEW') OR
  (action='APPROVE' AND expected_state='CONTENT_REVIEW' AND target_state='APPROVED') OR
  (action='CHANGES_REQUIRED' AND expected_state='CONTENT_REVIEW' AND target_state='CHANGES_REQUIRED') OR
  (action='REJECT' AND expected_state='CONTENT_REVIEW' AND target_state='REJECTED') OR
  (action='CATALOG_APPROVE' AND expected_state='APPROVED' AND target_state='CATALOG_APPROVED') OR
  (action='PUBLISH' AND expected_state='CATALOG_APPROVED' AND target_state='PUBLISHED') OR
  (action='UNPUBLISH' AND expected_state='PUBLISHED' AND target_state='UNPUBLISHED')
 ),
 CHECK(action NOT IN ('APPROVE','CHANGES_REQUIRED','REJECT') OR note IS NOT NULL),
 CHECK(action<>'APPROVE' OR approval_ref IS NOT NULL)
);

CREATE TABLE IF NOT EXISTS catalog_membership_transition_events(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 command_id TEXT NOT NULL UNIQUE REFERENCES catalog_membership_transition_commands(id) ON DELETE RESTRICT,
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64),
 membership_id TEXT NOT NULL REFERENCES catalog_memberships(id) ON DELETE RESTRICT,
 storefront_id TEXT NOT NULL REFERENCES commerce_storefronts(id) ON DELETE RESTRICT,
 expected_content_version INTEGER NOT NULL CHECK(typeof(expected_content_version)='integer' AND expected_content_version>=1),
 expected_content_hash TEXT NOT NULL CHECK(length(expected_content_hash)=64),
 from_state TEXT NOT NULL,
 to_state TEXT NOT NULL,
 action TEXT NOT NULL,
 artwork_revision_id TEXT NOT NULL REFERENCES catalog_artwork_revisions(id) ON DELETE RESTRICT,
 artwork_revision_hash TEXT NOT NULL CHECK(length(artwork_revision_hash) BETWEEN 16 AND 128),
 actor_subject TEXT NOT NULL CHECK(length(actor_subject) BETWEEN 8 AND 160),
 note TEXT,
 approval_ref TEXT,
 created_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS catalog_membership_binding_revision ON catalog_membership_revision_bindings(artwork_revision_id,membership_id);
CREATE INDEX IF NOT EXISTS catalog_membership_transition_member ON catalog_membership_transition_commands(membership_id,created_at,id);
CREATE INDEX IF NOT EXISTS catalog_membership_transition_request ON catalog_membership_transition_commands(request_hash);

CREATE TRIGGER IF NOT EXISTS commerce_hebrew_membership_state_approval_guard
BEFORE INSERT ON catalog_memberships
WHEN NEW.storefront_id=(SELECT id FROM commerce_storefronts WHERE storefront_key='HEBREW_JEWISH')
 AND NEW.publication_state IN ('APPROVED','CATALOG_APPROVED','PUBLISHED')
 AND (NEW.approval_ref IS NULL OR length(trim(NEW.approval_ref))<8)
BEGIN
SELECT RAISE(ABORT,'HEBREW_MEMBERSHIP_UNAPPROVED');
END;

CREATE TRIGGER IF NOT EXISTS commerce_hebrew_membership_update_requires_approval
BEFORE UPDATE OF publication_state,approval_ref ON catalog_memberships
WHEN NEW.storefront_id=(SELECT id FROM commerce_storefronts WHERE storefront_key='HEBREW_JEWISH')
 AND NEW.publication_state IN ('APPROVED','CATALOG_APPROVED','PUBLISHED')
 AND (NEW.approval_ref IS NULL OR length(trim(NEW.approval_ref))<8)
BEGIN
SELECT RAISE(ABORT,'HEBREW_MEMBERSHIP_UNAPPROVED');
END;

DROP TRIGGER IF EXISTS commerce_hebrew_membership_requires_approval;

CREATE TRIGGER IF NOT EXISTS commerce_hebrew_membership_requires_approval
BEFORE INSERT ON catalog_memberships
WHEN NEW.storefront_id=(SELECT id FROM commerce_storefronts WHERE storefront_key='HEBREW_JEWISH')
 AND NEW.publication_state IN ('APPROVED','CATALOG_APPROVED','PUBLISHED')
 AND (NEW.approval_ref IS NULL OR length(trim(NEW.approval_ref))<8)
BEGIN
SELECT RAISE(ABORT,'HEBREW_MEMBERSHIP_UNAPPROVED');
END;

CREATE TRIGGER IF NOT EXISTS catalog_membership_artwork_immutable
BEFORE UPDATE OF artwork_id ON catalog_memberships
BEGIN
SELECT RAISE(ABORT,'MEMBERSHIP_ARTWORK_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS catalog_membership_media_owner_update
BEFORE UPDATE OF membership_id,media_asset_id ON catalog_membership_media
WHEN NOT EXISTS (
 SELECT 1 FROM catalog_memberships m
 JOIN catalog_media_assets a ON a.id=NEW.media_asset_id AND a.artwork_id=m.artwork_id
 WHERE m.id=NEW.membership_id
)
BEGIN
SELECT RAISE(ABORT,'MEMBERSHIP_MEDIA_OWNER');
END;

CREATE TRIGGER IF NOT EXISTS catalog_membership_bound_content_immutable
BEFORE UPDATE OF storefront_slug,public_title,public_description,taxonomy_label,offered_for_sale,locale,direction,approval_ref,content_version,content_hash
ON catalog_memberships
WHEN EXISTS (
 SELECT 1 FROM catalog_membership_revision_bindings b
 WHERE b.membership_id=OLD.id
)
AND (
 NEW.storefront_slug IS NOT OLD.storefront_slug OR
 NEW.public_title IS NOT OLD.public_title OR
 NEW.public_description IS NOT OLD.public_description OR
 NEW.taxonomy_label IS NOT OLD.taxonomy_label OR
 NEW.offered_for_sale IS NOT OLD.offered_for_sale OR
 NEW.locale IS NOT OLD.locale OR
 NEW.direction IS NOT OLD.direction OR
 NEW.approval_ref IS NOT OLD.approval_ref OR
 NEW.content_version IS NOT OLD.content_version OR
 NEW.content_hash IS NOT OLD.content_hash
)
BEGIN
SELECT RAISE(ABORT,'MEMBERSHIP_BOUND_CONTENT_IMMUTABLE');
END;

DROP TRIGGER IF EXISTS catalog_membership_sale_elevation_guard;

CREATE TRIGGER IF NOT EXISTS catalog_membership_sale_elevation_guard
BEFORE UPDATE OF offered_for_sale ON catalog_memberships
WHEN NEW.offered_for_sale IS NOT OLD.offered_for_sale
 AND OLD.publication_state NOT IN ('DRAFT','CHANGES_REQUIRED')
 AND NOT EXISTS (
  SELECT 1 FROM catalog_membership_revision_bindings b
  WHERE b.membership_id=OLD.id
 )
BEGIN
SELECT RAISE(ABORT,'MEMBERSHIP_SALE_ELEVATION_FORBIDDEN');
END;

CREATE TRIGGER IF NOT EXISTS catalog_membership_bound_media_insert
BEFORE INSERT ON catalog_membership_media
WHEN (
 EXISTS (
  SELECT 1
  FROM catalog_memberships m
  JOIN catalog_membership_revision_bindings b
   ON b.membership_id=m.id
  WHERE m.id=NEW.membership_id
 )
 OR EXISTS (
  SELECT 1
  FROM catalog_membership_media prior
  JOIN catalog_memberships m ON m.id=prior.membership_id
  JOIN catalog_membership_revision_bindings b
   ON b.membership_id=m.id
  WHERE prior.id=NEW.id
 )
)
BEGIN
SELECT RAISE(ABORT,'MEMBERSHIP_BOUND_MEDIA_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS catalog_membership_bound_media_update
BEFORE UPDATE ON catalog_membership_media
WHEN (
 NEW.id IS NOT OLD.id OR
 NEW.membership_id IS NOT OLD.membership_id OR
 NEW.media_asset_id IS NOT OLD.media_asset_id OR
 NEW.alt_text IS NOT OLD.alt_text OR
 NEW.locale IS NOT OLD.locale OR
 NEW.direction IS NOT OLD.direction OR
 NEW.sort_order IS NOT OLD.sort_order OR
 NEW.is_primary IS NOT OLD.is_primary OR
 NEW.approval_ref IS NOT OLD.approval_ref OR
 NEW.content_version IS NOT OLD.content_version
)
AND (
 EXISTS (
  SELECT 1
  FROM catalog_memberships m
  JOIN catalog_membership_revision_bindings b
   ON b.membership_id=m.id
  WHERE m.id=OLD.membership_id
 )
 OR EXISTS (
  SELECT 1
  FROM catalog_memberships m
  JOIN catalog_membership_revision_bindings b
   ON b.membership_id=m.id
  WHERE m.id=NEW.membership_id
 )
)
BEGIN
SELECT RAISE(ABORT,'MEMBERSHIP_BOUND_MEDIA_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS catalog_membership_bound_media_delete
BEFORE DELETE ON catalog_membership_media
WHEN EXISTS (
 SELECT 1
 FROM catalog_memberships m
 JOIN catalog_membership_revision_bindings b
  ON b.membership_id=m.id
 WHERE m.id=OLD.membership_id
)
BEGIN
SELECT RAISE(ABORT,'MEMBERSHIP_BOUND_MEDIA_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS catalog_bound_media_asset_insert_guard
BEFORE INSERT ON catalog_media_assets
WHEN EXISTS (
 SELECT 1
 FROM catalog_media_assets prior
 JOIN catalog_membership_media mm ON mm.media_asset_id=prior.id
 JOIN catalog_membership_revision_bindings b ON b.membership_id=mm.membership_id
 WHERE (
   prior.id=NEW.id
   OR (NEW.legacy_path IS NOT NULL AND prior.legacy_path=NEW.legacy_path)
  )
  AND (
   prior.id IS NOT NEW.id OR
   prior.artwork_id IS NOT NEW.artwork_id OR
   prior.source_kind IS NOT NEW.source_kind OR
   prior.legacy_path IS NOT NEW.legacy_path OR
   prior.mime_type IS NOT NEW.mime_type OR
   prior.width IS NOT NEW.width OR
   prior.height IS NOT NEW.height OR
   prior.byte_size IS NOT NEW.byte_size OR
   prior.checksum IS NOT NEW.checksum OR
   prior.state IS NOT NEW.state OR
   prior.created_at IS NOT NEW.created_at
  )
)
BEGIN
SELECT RAISE(ABORT,'BOUND_MEDIA_ASSET_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS catalog_bound_media_asset_update
BEFORE UPDATE ON catalog_media_assets
WHEN (
 NEW.id IS NOT OLD.id OR
 NEW.artwork_id IS NOT OLD.artwork_id OR
 NEW.source_kind IS NOT OLD.source_kind OR
 NEW.legacy_path IS NOT OLD.legacy_path OR
 NEW.mime_type IS NOT OLD.mime_type OR
 NEW.width IS NOT OLD.width OR
 NEW.height IS NOT OLD.height OR
 NEW.byte_size IS NOT OLD.byte_size OR
 NEW.checksum IS NOT OLD.checksum OR
 NEW.state IS NOT OLD.state OR
 NEW.created_at IS NOT OLD.created_at
)
AND (
 EXISTS (
  SELECT 1
  FROM catalog_membership_media mm
  JOIN catalog_membership_revision_bindings b ON b.membership_id=mm.membership_id
  WHERE mm.media_asset_id=OLD.id
 )
 OR EXISTS (
  SELECT 1
  FROM catalog_media_assets prior
  JOIN catalog_membership_media mm ON mm.media_asset_id=prior.id
  JOIN catalog_membership_revision_bindings b ON b.membership_id=mm.membership_id
  WHERE prior.id=NEW.id
   OR (NEW.legacy_path IS NOT NULL AND prior.legacy_path=NEW.legacy_path)
 )
)
BEGIN
SELECT RAISE(ABORT,'BOUND_MEDIA_ASSET_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS catalog_bound_media_asset_delete
BEFORE DELETE ON catalog_media_assets
WHEN EXISTS (
 SELECT 1
 FROM catalog_membership_media mm
 JOIN catalog_membership_revision_bindings b ON b.membership_id=mm.membership_id
 WHERE mm.media_asset_id=OLD.id
)
BEGIN
SELECT RAISE(ABORT,'BOUND_MEDIA_ASSET_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS catalog_bound_media_object_insert_guard
BEFORE INSERT ON catalog_media_objects
WHEN EXISTS (
 SELECT 1
 FROM catalog_membership_media mm
 JOIN catalog_membership_revision_bindings b ON b.membership_id=mm.membership_id
 WHERE mm.media_asset_id=NEW.asset_id
)
AND NOT EXISTS (
 SELECT 1
 FROM catalog_media_objects prior
 WHERE prior.object_key=NEW.object_key
  AND prior.asset_id=NEW.asset_id
  AND prior.role=NEW.role
  AND prior.content_type=NEW.content_type
  AND prior.body=NEW.body
  AND prior.created_at=NEW.created_at
)
BEGIN
SELECT RAISE(ABORT,'BOUND_MEDIA_OBJECT_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS catalog_bound_media_object_insert_conflict
BEFORE INSERT ON catalog_media_objects
WHEN EXISTS (
 SELECT 1
 FROM catalog_media_objects prior
 JOIN catalog_membership_media mm ON mm.media_asset_id=prior.asset_id
 JOIN catalog_membership_revision_bindings b ON b.membership_id=mm.membership_id
 WHERE (
   prior.object_key=NEW.object_key
   OR (prior.asset_id=NEW.asset_id AND prior.role=NEW.role)
  )
  AND (
   prior.object_key IS NOT NEW.object_key OR
   prior.asset_id IS NOT NEW.asset_id OR
   prior.role IS NOT NEW.role OR
   prior.content_type IS NOT NEW.content_type OR
   prior.body IS NOT NEW.body OR
   prior.created_at IS NOT NEW.created_at
  )
)
BEGIN
SELECT RAISE(ABORT,'BOUND_MEDIA_OBJECT_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS catalog_bound_media_object_delete
BEFORE DELETE ON catalog_media_objects
WHEN EXISTS (
 SELECT 1
 FROM catalog_membership_media mm
 JOIN catalog_membership_revision_bindings b ON b.membership_id=mm.membership_id
 WHERE mm.media_asset_id=OLD.asset_id
)
BEGIN
SELECT RAISE(ABORT,'BOUND_MEDIA_OBJECT_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS catalog_quote_insert_conflict
BEFORE INSERT ON catalog_quotes
WHEN EXISTS (
 SELECT 1
 FROM catalog_quotes prior
 WHERE (
   prior.id=NEW.id
   OR (NEW.idempotency_key IS NOT NULL AND prior.idempotency_key=NEW.idempotency_key)
  )
  AND (
   prior.id IS NOT NEW.id OR
   prior.idempotency_key IS NOT NEW.idempotency_key OR
   prior.status IS NOT NEW.status OR
   prior.currency IS NOT NEW.currency OR
   prior.merchandise_cents IS NOT NEW.merchandise_cents OR
   prior.shipping_cents IS NOT NEW.shipping_cents OR
   prior.handling_cents IS NOT NEW.handling_cents OR
   prior.tax_cents IS NOT NEW.tax_cents OR
   prior.grand_total_cents IS NOT NEW.grand_total_cents OR
   prior.address_json IS NOT NEW.address_json OR
   prior.service_reference IS NOT NEW.service_reference OR
   prior.tax_breakdown_json IS NOT NEW.tax_breakdown_json OR
   prior.catalog_version IS NOT NEW.catalog_version OR
   prior.settings_version IS NOT NEW.settings_version OR
   prior.expires_at IS NOT NEW.expires_at OR
   prior.created_at IS NOT NEW.created_at
  )
)
BEGIN
SELECT RAISE(ABORT,'QUOTE_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS catalog_quote_immutable_update
BEFORE UPDATE ON catalog_quotes
WHEN NEW.id IS NOT OLD.id
 OR NEW.idempotency_key IS NOT OLD.idempotency_key
 OR NEW.currency IS NOT OLD.currency
 OR NEW.merchandise_cents IS NOT OLD.merchandise_cents
 OR NEW.shipping_cents IS NOT OLD.shipping_cents
 OR NEW.handling_cents IS NOT OLD.handling_cents
 OR NEW.tax_cents IS NOT OLD.tax_cents
 OR NEW.grand_total_cents IS NOT OLD.grand_total_cents
 OR NEW.address_json IS NOT OLD.address_json
 OR NEW.service_reference IS NOT OLD.service_reference
 OR NEW.tax_breakdown_json IS NOT OLD.tax_breakdown_json
 OR NEW.catalog_version IS NOT OLD.catalog_version
 OR NEW.settings_version IS NOT OLD.settings_version
 OR NEW.expires_at IS NOT OLD.expires_at
 OR NEW.created_at IS NOT OLD.created_at
 OR (
  NEW.status IS NOT OLD.status
  AND NOT (OLD.status='ready' AND NEW.status='consumed')
 )
BEGIN
SELECT RAISE(ABORT,'QUOTE_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS catalog_quote_immutable_delete
BEFORE DELETE ON catalog_quotes
BEGIN
SELECT RAISE(ABORT,'QUOTE_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS catalog_quote_line_insert_conflict
BEFORE INSERT ON catalog_quote_lines
WHEN EXISTS (
 SELECT 1
 FROM catalog_quote_lines prior
 WHERE prior.quote_id=NEW.quote_id
  AND prior.line_number=NEW.line_number
  AND (
   prior.artwork_id IS NOT NEW.artwork_id OR
   prior.revision_id IS NOT NEW.revision_id OR
   prior.configuration_id IS NOT NEW.configuration_id OR
   prior.quantity IS NOT NEW.quantity OR
   prior.unit_price_cents IS NOT NEW.unit_price_cents OR
   prior.line_total_cents IS NOT NEW.line_total_cents OR
   prior.snapshot_json IS NOT NEW.snapshot_json
  )
)
BEGIN
SELECT RAISE(ABORT,'QUOTE_LINE_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS catalog_quote_line_insert_closed
BEFORE INSERT ON catalog_quote_lines
WHEN NOT EXISTS (
 SELECT 1 FROM catalog_quote_lines prior
 WHERE prior.quote_id=NEW.quote_id AND prior.line_number=NEW.line_number
)
AND (
 EXISTS (SELECT 1 FROM catalog_orders o WHERE o.quote_id=NEW.quote_id)
 OR EXISTS (SELECT 1 FROM catalog_quotes q WHERE q.id=NEW.quote_id AND q.status='consumed')
)
BEGIN
SELECT RAISE(ABORT,'QUOTE_LINES_CLOSED');
END;

CREATE TRIGGER IF NOT EXISTS catalog_quote_line_immutable_update
BEFORE UPDATE ON catalog_quote_lines
WHEN NEW.quote_id IS NOT OLD.quote_id
 OR NEW.line_number IS NOT OLD.line_number
 OR NEW.artwork_id IS NOT OLD.artwork_id
 OR NEW.revision_id IS NOT OLD.revision_id
 OR NEW.configuration_id IS NOT OLD.configuration_id
 OR NEW.quantity IS NOT OLD.quantity
 OR NEW.unit_price_cents IS NOT OLD.unit_price_cents
 OR NEW.line_total_cents IS NOT OLD.line_total_cents
 OR NEW.snapshot_json IS NOT OLD.snapshot_json
BEGIN
SELECT RAISE(ABORT,'QUOTE_LINE_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS catalog_quote_line_immutable_delete
BEFORE DELETE ON catalog_quote_lines
BEGIN
SELECT RAISE(ABORT,'QUOTE_LINE_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS catalog_order_line_insert_conflict
BEFORE INSERT ON catalog_order_lines
WHEN EXISTS (
 SELECT 1
 FROM catalog_order_lines prior
 WHERE prior.order_id=NEW.order_id
  AND prior.line_number=NEW.line_number
  AND (
   prior.artwork_id IS NOT NEW.artwork_id OR
   prior.configuration_id IS NOT NEW.configuration_id OR
   prior.quantity IS NOT NEW.quantity OR
   prior.unit_price_cents IS NOT NEW.unit_price_cents OR
   prior.line_total_cents IS NOT NEW.line_total_cents OR
   prior.snapshot_json IS NOT NEW.snapshot_json
  )
)
BEGIN
SELECT RAISE(ABORT,'ORDER_LINE_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS catalog_order_line_quote_guard
BEFORE INSERT ON catalog_order_lines
WHEN NOT EXISTS (
 SELECT 1
 FROM catalog_orders o
 JOIN catalog_quote_lines ql
  ON ql.quote_id=o.quote_id
  AND ql.line_number=NEW.line_number
 WHERE o.id=NEW.order_id
  AND ql.artwork_id IS NEW.artwork_id
  AND ql.configuration_id IS NEW.configuration_id
  AND ql.quantity IS NEW.quantity
  AND ql.unit_price_cents IS NEW.unit_price_cents
  AND ql.line_total_cents IS NEW.line_total_cents
  AND ql.snapshot_json IS NEW.snapshot_json
)
BEGIN
SELECT RAISE(ABORT,'ORDER_LINE_QUOTE_MISMATCH');
END;

CREATE TRIGGER IF NOT EXISTS catalog_order_line_insert_closed
BEFORE INSERT ON catalog_order_lines
WHEN NOT EXISTS (
 SELECT 1 FROM catalog_order_lines prior
 WHERE prior.order_id=NEW.order_id AND prior.line_number=NEW.line_number
)
AND (
 EXISTS (SELECT 1 FROM catalog_inventory_reservations r WHERE r.order_id=NEW.order_id)
 OR EXISTS (SELECT 1 FROM catalog_payment_attempts p WHERE p.order_id=NEW.order_id)
 OR EXISTS (SELECT 1 FROM catalog_orders o WHERE o.id=NEW.order_id AND o.payment_status<>'pending')
)
BEGIN
SELECT RAISE(ABORT,'ORDER_LINES_CLOSED');
END;

CREATE TRIGGER IF NOT EXISTS catalog_order_line_immutable_update
BEFORE UPDATE ON catalog_order_lines
WHEN NEW.order_id IS NOT OLD.order_id
 OR NEW.line_number IS NOT OLD.line_number
 OR NEW.artwork_id IS NOT OLD.artwork_id
 OR NEW.configuration_id IS NOT OLD.configuration_id
 OR NEW.quantity IS NOT OLD.quantity
 OR NEW.unit_price_cents IS NOT OLD.unit_price_cents
 OR NEW.line_total_cents IS NOT OLD.line_total_cents
 OR NEW.snapshot_json IS NOT OLD.snapshot_json
BEGIN
SELECT RAISE(ABORT,'ORDER_LINE_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS catalog_order_line_immutable_delete
BEFORE DELETE ON catalog_order_lines
BEGIN
SELECT RAISE(ABORT,'ORDER_LINE_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS catalog_reservation_order_lines_complete
BEFORE INSERT ON catalog_inventory_reservations
WHEN NOT EXISTS (SELECT 1 FROM catalog_orders o WHERE o.id=NEW.order_id)
 OR (SELECT count(*) FROM catalog_order_lines ol WHERE ol.order_id=NEW.order_id)<>
    (SELECT count(*) FROM catalog_quote_lines ql JOIN catalog_orders o ON o.quote_id=ql.quote_id WHERE o.id=NEW.order_id)
 OR EXISTS (
  SELECT 1
  FROM catalog_quote_lines ql
  JOIN catalog_orders o ON o.quote_id=ql.quote_id
  WHERE o.id=NEW.order_id
   AND NOT EXISTS (
    SELECT 1 FROM catalog_order_lines ol
    WHERE ol.order_id=o.id
     AND ol.line_number=ql.line_number
     AND ol.artwork_id IS ql.artwork_id
     AND ol.configuration_id IS ql.configuration_id
     AND ol.quantity IS ql.quantity
     AND ol.unit_price_cents IS ql.unit_price_cents
     AND ol.line_total_cents IS ql.line_total_cents
     AND ol.snapshot_json IS ql.snapshot_json
   )
 )
 OR EXISTS (
  SELECT 1
  FROM catalog_order_lines ol
  JOIN catalog_orders o ON o.id=ol.order_id
  WHERE o.id=NEW.order_id
   AND NOT EXISTS (
    SELECT 1 FROM catalog_quote_lines ql
    WHERE ql.quote_id=o.quote_id
     AND ql.line_number=ol.line_number
     AND ql.artwork_id IS ol.artwork_id
     AND ql.configuration_id IS ol.configuration_id
     AND ql.quantity IS ol.quantity
     AND ql.unit_price_cents IS ol.unit_price_cents
     AND ql.line_total_cents IS ol.line_total_cents
     AND ql.snapshot_json IS ol.snapshot_json
   )
 )
BEGIN
SELECT RAISE(ABORT,'ORDER_LINES_INCOMPLETE');
END;

CREATE TRIGGER IF NOT EXISTS catalog_payment_attempt_order_lines_complete
BEFORE INSERT ON catalog_payment_attempts
WHEN NOT EXISTS (SELECT 1 FROM catalog_orders o WHERE o.id=NEW.order_id)
 OR (SELECT count(*) FROM catalog_order_lines ol WHERE ol.order_id=NEW.order_id)<>
    (SELECT count(*) FROM catalog_quote_lines ql JOIN catalog_orders o ON o.quote_id=ql.quote_id WHERE o.id=NEW.order_id)
 OR EXISTS (
  SELECT 1
  FROM catalog_quote_lines ql
  JOIN catalog_orders o ON o.quote_id=ql.quote_id
  WHERE o.id=NEW.order_id
   AND NOT EXISTS (
    SELECT 1 FROM catalog_order_lines ol
    WHERE ol.order_id=o.id
     AND ol.line_number=ql.line_number
     AND ol.artwork_id IS ql.artwork_id
     AND ol.configuration_id IS ql.configuration_id
     AND ol.quantity IS ql.quantity
     AND ol.unit_price_cents IS ql.unit_price_cents
     AND ol.line_total_cents IS ql.line_total_cents
     AND ol.snapshot_json IS ql.snapshot_json
   )
 )
 OR EXISTS (
  SELECT 1
  FROM catalog_order_lines ol
  JOIN catalog_orders o ON o.id=ol.order_id
  WHERE o.id=NEW.order_id
   AND NOT EXISTS (
    SELECT 1 FROM catalog_quote_lines ql
    WHERE ql.quote_id=o.quote_id
     AND ql.line_number=ol.line_number
     AND ql.artwork_id IS ol.artwork_id
     AND ql.configuration_id IS ol.configuration_id
     AND ql.quantity IS ol.quantity
     AND ql.unit_price_cents IS ol.unit_price_cents
     AND ql.line_total_cents IS ol.line_total_cents
     AND ql.snapshot_json IS ol.snapshot_json
   )
 )
BEGIN
SELECT RAISE(ABORT,'ORDER_LINES_INCOMPLETE');
END;

CREATE TRIGGER IF NOT EXISTS catalog_reservation_insert_conflict
BEFORE INSERT ON catalog_inventory_reservations
WHEN EXISTS (
 SELECT 1
 FROM catalog_inventory_reservations prior
 WHERE prior.id=NEW.id
  OR (prior.order_id=NEW.order_id AND prior.artwork_id=NEW.artwork_id)
)
BEGIN
SELECT RAISE(ABORT,'RESERVATION_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS catalog_reservation_identity_immutable
BEFORE UPDATE OF id,order_id,artwork_id,quantity,expires_at,created_at ON catalog_inventory_reservations
WHEN NEW.id IS NOT OLD.id
 OR NEW.order_id IS NOT OLD.order_id
 OR NEW.artwork_id IS NOT OLD.artwork_id
 OR NEW.quantity IS NOT OLD.quantity
 OR NEW.expires_at IS NOT OLD.expires_at
 OR NEW.created_at IS NOT OLD.created_at
BEGIN
SELECT RAISE(ABORT,'RESERVATION_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS catalog_reservation_immutable_delete
BEFORE DELETE ON catalog_inventory_reservations
BEGIN
SELECT RAISE(ABORT,'RESERVATION_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS catalog_reservation_storefront_guard
BEFORE UPDATE OF state ON catalog_inventory_reservations
WHEN NEW.state='committed' AND OLD.state<>'committed' AND (
 NOT EXISTS (SELECT 1 FROM catalog_order_lines WHERE order_id=NEW.order_id)
 OR (SELECT count(*) FROM catalog_order_lines ol WHERE ol.order_id=NEW.order_id)<>
    (SELECT count(*) FROM catalog_quote_lines ql JOIN catalog_orders o ON o.quote_id=ql.quote_id WHERE o.id=NEW.order_id)
 OR EXISTS (
  SELECT 1
  FROM catalog_quote_lines ql
  JOIN catalog_orders o ON o.quote_id=ql.quote_id
  WHERE o.id=NEW.order_id
   AND NOT EXISTS (
    SELECT 1 FROM catalog_order_lines ol
    WHERE ol.order_id=o.id
     AND ol.line_number=ql.line_number
     AND ol.artwork_id IS ql.artwork_id
     AND ol.configuration_id IS ql.configuration_id
     AND ol.quantity IS ql.quantity
     AND ol.unit_price_cents IS ql.unit_price_cents
     AND ol.line_total_cents IS ql.line_total_cents
     AND ol.snapshot_json IS ql.snapshot_json
   )
 )
 OR EXISTS (
  SELECT 1
  FROM catalog_order_lines ol
  JOIN catalog_orders o ON o.id=ol.order_id
  WHERE o.id=NEW.order_id
   AND NOT EXISTS (
    SELECT 1 FROM catalog_quote_lines ql
    WHERE ql.quote_id=o.quote_id
     AND ql.line_number=ol.line_number
     AND ql.artwork_id IS ol.artwork_id
     AND ql.configuration_id IS ol.configuration_id
     AND ql.quantity IS ol.quantity
     AND ql.unit_price_cents IS ol.unit_price_cents
     AND ql.line_total_cents IS ol.line_total_cents
     AND ql.snapshot_json IS ol.snapshot_json
   )
 )
 OR NEW.quantity IS NOT (
  SELECT coalesce(sum(ol.quantity),0)
  FROM catalog_order_lines ol
  WHERE ol.order_id=NEW.order_id AND ol.artwork_id=NEW.artwork_id
 )
 OR EXISTS (
  SELECT 1
  FROM (
   SELECT ol.artwork_id,sum(ol.quantity) AS quantity
   FROM catalog_order_lines ol
   WHERE ol.order_id=NEW.order_id
   GROUP BY ol.artwork_id
  ) expected
  WHERE NOT EXISTS (
   SELECT 1 FROM catalog_inventory_reservations reservation
   WHERE reservation.order_id=NEW.order_id
    AND reservation.artwork_id=expected.artwork_id
    AND reservation.quantity=expected.quantity
  )
 )
 OR EXISTS (
  SELECT 1 FROM catalog_inventory_reservations reservation
  WHERE reservation.order_id=NEW.order_id
   AND NOT EXISTS (
    SELECT 1 FROM catalog_order_lines ol
    WHERE ol.order_id=NEW.order_id AND ol.artwork_id=reservation.artwork_id
   )
 )
 OR EXISTS (
  SELECT 1
  FROM catalog_order_lines ol
  WHERE ol.order_id=NEW.order_id
   AND NOT EXISTS (
    SELECT 1
    FROM catalog_memberships m
    JOIN commerce_storefronts storefront
     ON storefront.id=m.storefront_id
     AND storefront.storefront_key='CATHOLIC_CHRISTIAN'
    JOIN catalog_artwork_heads h
     ON h.artwork_id=m.artwork_id
     AND h.archived_at IS NULL
     AND h.published_revision_id=json_extract(ol.snapshot_json,'$.revision_id')
    JOIN catalog_artwork_revisions r
     ON r.id=h.published_revision_id
     AND r.artwork_id=m.artwork_id
     AND r.content_hash=json_extract(ol.snapshot_json,'$.content_hash')
     AND r.offered_for_sale=1
     AND json_type(r.snapshot_json,'$.offered_for_sale')='true'
    JOIN catalog_membership_revision_bindings b
     ON b.membership_id=m.id
     AND b.storefront_id=m.storefront_id
     AND b.membership_content_version=m.content_version
     AND b.membership_content_hash=m.content_hash
     AND b.artwork_revision_id=r.id
     AND b.artwork_revision_hash=r.content_hash
    WHERE m.id=json_extract(ol.snapshot_json,'$.membership_id')
     AND m.artwork_id=ol.artwork_id
     AND m.publication_state='PUBLISHED'
     AND m.offered_for_sale=1
     AND m.content_version=json_extract(ol.snapshot_json,'$.membership_content_version')
     AND m.content_hash=json_extract(ol.snapshot_json,'$.membership_content_hash')
   )
 )
)
BEGIN
SELECT RAISE(ABORT,'STOREFRONT_OFFER_CHANGED');
END;

CREATE TRIGGER IF NOT EXISTS catalog_order_payment_storefront_guard
BEFORE UPDATE OF payment_status ON catalog_orders
WHEN NEW.payment_status IN ('paid','authorized')
 AND OLD.payment_status<>NEW.payment_status
 AND (
  (NEW.payment_status='paid' AND OLD.payment_status IN ('pending','session_uncertain','authorized'))
  OR (NEW.payment_status='authorized' AND OLD.payment_status IN ('pending','session_uncertain'))
 )
 AND (
 NOT EXISTS (SELECT 1 FROM catalog_order_lines WHERE order_id=NEW.id)
 OR (SELECT count(*) FROM catalog_order_lines ol WHERE ol.order_id=NEW.id)<>
    (SELECT count(*) FROM catalog_quote_lines ql JOIN catalog_orders o ON o.quote_id=ql.quote_id WHERE o.id=NEW.id)
 OR EXISTS (
  SELECT 1
  FROM catalog_quote_lines ql
  JOIN catalog_orders o ON o.quote_id=ql.quote_id
  WHERE o.id=NEW.id
   AND NOT EXISTS (
    SELECT 1 FROM catalog_order_lines ol
    WHERE ol.order_id=o.id
     AND ol.line_number=ql.line_number
     AND ol.artwork_id IS ql.artwork_id
     AND ol.configuration_id IS ql.configuration_id
     AND ol.quantity IS ql.quantity
     AND ol.unit_price_cents IS ql.unit_price_cents
     AND ol.line_total_cents IS ql.line_total_cents
     AND ol.snapshot_json IS ql.snapshot_json
   )
 )
 OR EXISTS (
  SELECT 1
  FROM catalog_order_lines ol
  JOIN catalog_orders o ON o.id=ol.order_id
  WHERE o.id=NEW.id
   AND NOT EXISTS (
    SELECT 1 FROM catalog_quote_lines ql
    WHERE ql.quote_id=o.quote_id
     AND ql.line_number=ol.line_number
     AND ql.artwork_id IS ol.artwork_id
     AND ql.configuration_id IS ol.configuration_id
     AND ql.quantity IS ol.quantity
     AND ql.unit_price_cents IS ol.unit_price_cents
     AND ql.line_total_cents IS ol.line_total_cents
     AND ql.snapshot_json IS ol.snapshot_json
   )
 )
 OR EXISTS (
  SELECT 1
  FROM (
   SELECT ol.artwork_id,sum(ol.quantity) AS quantity
   FROM catalog_order_lines ol
   WHERE ol.order_id=NEW.id
   GROUP BY ol.artwork_id
  ) expected
  WHERE NOT EXISTS (
   SELECT 1 FROM catalog_inventory_reservations reservation
   WHERE reservation.order_id=NEW.id
    AND reservation.artwork_id=expected.artwork_id
    AND reservation.quantity=expected.quantity
    AND reservation.state=CASE WHEN NEW.payment_status='paid' THEN 'committed' ELSE 'active' END
  )
 )
 OR EXISTS (
  SELECT 1 FROM catalog_inventory_reservations reservation
  WHERE reservation.order_id=NEW.id
   AND (
    reservation.state<>CASE WHEN NEW.payment_status='paid' THEN 'committed' ELSE 'active' END
    OR reservation.quantity IS NOT (
     SELECT coalesce(sum(ol.quantity),0)
     FROM catalog_order_lines ol
     WHERE ol.order_id=NEW.id AND ol.artwork_id=reservation.artwork_id
    )
   )
 )
 OR EXISTS (
  SELECT 1
  FROM catalog_order_lines ol
  WHERE ol.order_id=NEW.id
   AND NOT EXISTS (
    SELECT 1
    FROM catalog_memberships m
    JOIN commerce_storefronts storefront
     ON storefront.id=m.storefront_id
     AND storefront.storefront_key='CATHOLIC_CHRISTIAN'
    JOIN catalog_artwork_heads h
     ON h.artwork_id=m.artwork_id
     AND h.archived_at IS NULL
     AND h.published_revision_id=json_extract(ol.snapshot_json,'$.revision_id')
    JOIN catalog_artwork_revisions r
     ON r.id=h.published_revision_id
     AND r.artwork_id=m.artwork_id
     AND r.content_hash=json_extract(ol.snapshot_json,'$.content_hash')
     AND r.offered_for_sale=1
     AND json_type(r.snapshot_json,'$.offered_for_sale')='true'
    JOIN catalog_membership_revision_bindings b
     ON b.membership_id=m.id
     AND b.storefront_id=m.storefront_id
     AND b.membership_content_version=m.content_version
     AND b.membership_content_hash=m.content_hash
     AND b.artwork_revision_id=r.id
     AND b.artwork_revision_hash=r.content_hash
    WHERE m.id=json_extract(ol.snapshot_json,'$.membership_id')
     AND m.artwork_id=ol.artwork_id
     AND m.publication_state='PUBLISHED'
     AND m.offered_for_sale=1
     AND m.content_version=json_extract(ol.snapshot_json,'$.membership_content_version')
     AND m.content_hash=json_extract(ol.snapshot_json,'$.membership_content_hash')
   )
 )
)
BEGIN
SELECT RAISE(ABORT,'STOREFRONT_OFFER_CHANGED');
END;

CREATE TRIGGER IF NOT EXISTS catalog_payment_attempt_insert_conflict
BEFORE INSERT ON catalog_payment_attempts
WHEN EXISTS (
 SELECT 1
 FROM catalog_payment_attempts prior
 WHERE (
   prior.id=NEW.id
   OR prior.idempotency_key=NEW.idempotency_key
   OR (NEW.provider_session_id IS NOT NULL AND prior.provider_session_id=NEW.provider_session_id)
  )
  AND (
   prior.id IS NOT NEW.id OR
   prior.order_id IS NOT NEW.order_id OR
   prior.provider IS NOT NEW.provider OR
   prior.provider_session_id IS NOT NEW.provider_session_id OR
   prior.mode IS NOT NEW.mode OR
   prior.status IS NOT NEW.status OR
   prior.idempotency_key IS NOT NEW.idempotency_key OR
   prior.created_at IS NOT NEW.created_at OR
   prior.updated_at IS NOT NEW.updated_at
  )
)
BEGIN
SELECT RAISE(ABORT,'PAYMENT_ATTEMPT_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS catalog_payment_attempt_identity_immutable
BEFORE UPDATE OF id,order_id,provider,provider_session_id,mode,idempotency_key,created_at ON catalog_payment_attempts
WHEN NEW.id IS NOT OLD.id
 OR NEW.order_id IS NOT OLD.order_id
 OR NEW.provider IS NOT OLD.provider
 OR NEW.mode IS NOT OLD.mode
 OR NEW.idempotency_key IS NOT OLD.idempotency_key
 OR NEW.created_at IS NOT OLD.created_at
 OR (
  NEW.provider_session_id IS NOT OLD.provider_session_id
  AND (
   OLD.provider_session_id IS NOT NULL
   OR NEW.provider_session_id IS NULL
   OR EXISTS (
    SELECT 1 FROM catalog_payment_attempts prior
    WHERE prior.id<>OLD.id AND prior.provider_session_id=NEW.provider_session_id
   )
  )
 )
BEGIN
SELECT RAISE(ABORT,'PAYMENT_ATTEMPT_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS catalog_payment_attempt_immutable_delete
BEFORE DELETE ON catalog_payment_attempts
BEGIN
SELECT RAISE(ABORT,'PAYMENT_ATTEMPT_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS catalog_payment_session_compliance_insert_guard
BEFORE INSERT ON catalog_payment_attempts
WHEN NEW.status='ready' AND (
 NOT EXISTS (SELECT 1 FROM catalog_order_lines WHERE order_id=NEW.order_id)
 OR EXISTS (
  SELECT 1
  FROM catalog_order_lines ol
  WHERE ol.order_id=NEW.order_id
   AND NOT EXISTS (
    SELECT 1 FROM catalog_compliance_effective effective
    WHERE effective.revision_id=json_extract(ol.snapshot_json,'$.revision_id')
     AND effective.policy_version=(
      SELECT id FROM catalog_policy_versions WHERE status='active'
      ORDER BY activated_at DESC,id DESC LIMIT 1
     )
     AND effective.id=(
      SELECT assessment.id FROM catalog_compliance_assessments assessment
      WHERE assessment.revision_id=json_extract(ol.snapshot_json,'$.revision_id')
       AND assessment.policy_version=effective.policy_version
      ORDER BY assessment.created_at DESC,assessment.rowid DESC LIMIT 1
     )
     AND effective.effective_decision IN ('allow','human_approved')
   )
 )
)
BEGIN
SELECT RAISE(ABORT,'COMPLIANCE_CHANGED');
END;

CREATE TRIGGER IF NOT EXISTS catalog_payment_session_storefront_insert_guard
BEFORE INSERT ON catalog_payment_attempts
WHEN NEW.status='ready' AND (
 NOT EXISTS (SELECT 1 FROM catalog_order_lines WHERE order_id=NEW.order_id)
 OR EXISTS (
  SELECT 1
  FROM catalog_order_lines ol
  WHERE ol.order_id=NEW.order_id
   AND NOT EXISTS (
    SELECT 1
    FROM catalog_memberships m
    JOIN commerce_storefronts storefront
     ON storefront.id=m.storefront_id
     AND storefront.storefront_key='CATHOLIC_CHRISTIAN'
    JOIN catalog_artwork_heads h
     ON h.artwork_id=m.artwork_id
     AND h.archived_at IS NULL
     AND h.published_revision_id=json_extract(ol.snapshot_json,'$.revision_id')
    JOIN catalog_artwork_revisions r
     ON r.id=h.published_revision_id
     AND r.artwork_id=m.artwork_id
     AND r.content_hash=json_extract(ol.snapshot_json,'$.content_hash')
     AND r.offered_for_sale=1
     AND json_type(r.snapshot_json,'$.offered_for_sale')='true'
    JOIN catalog_membership_revision_bindings b
     ON b.membership_id=m.id
     AND b.storefront_id=m.storefront_id
     AND b.membership_content_version=m.content_version
     AND b.membership_content_hash=m.content_hash
     AND b.artwork_revision_id=r.id
     AND b.artwork_revision_hash=r.content_hash
    WHERE m.id=json_extract(ol.snapshot_json,'$.membership_id')
     AND m.artwork_id=ol.artwork_id
     AND m.publication_state='PUBLISHED'
     AND m.offered_for_sale=1
     AND m.content_version=json_extract(ol.snapshot_json,'$.membership_content_version')
     AND m.content_hash=json_extract(ol.snapshot_json,'$.membership_content_hash')
   )
 )
)
BEGIN
SELECT RAISE(ABORT,'STOREFRONT_OFFER_CHANGED');
END;

CREATE TRIGGER IF NOT EXISTS catalog_payment_session_storefront_guard
BEFORE UPDATE OF status ON catalog_payment_attempts
WHEN NEW.status='ready' AND OLD.status<>NEW.status AND (
 NOT EXISTS (SELECT 1 FROM catalog_order_lines WHERE order_id=NEW.order_id)
 OR (SELECT count(*) FROM catalog_order_lines ol WHERE ol.order_id=NEW.order_id)<>
    (SELECT count(*) FROM catalog_quote_lines ql JOIN catalog_orders o ON o.quote_id=ql.quote_id WHERE o.id=NEW.order_id)
 OR EXISTS (
  SELECT 1
  FROM catalog_quote_lines ql
  JOIN catalog_orders o ON o.quote_id=ql.quote_id
  WHERE o.id=NEW.order_id
   AND NOT EXISTS (
    SELECT 1 FROM catalog_order_lines ol
    WHERE ol.order_id=o.id
     AND ol.line_number=ql.line_number
     AND ol.artwork_id IS ql.artwork_id
     AND ol.configuration_id IS ql.configuration_id
     AND ol.quantity IS ql.quantity
     AND ol.unit_price_cents IS ql.unit_price_cents
     AND ol.line_total_cents IS ql.line_total_cents
     AND ol.snapshot_json IS ql.snapshot_json
   )
 )
 OR EXISTS (
  SELECT 1
  FROM catalog_order_lines ol
  JOIN catalog_orders o ON o.id=ol.order_id
  WHERE o.id=NEW.order_id
   AND NOT EXISTS (
    SELECT 1 FROM catalog_quote_lines ql
    WHERE ql.quote_id=o.quote_id
     AND ql.line_number=ol.line_number
     AND ql.artwork_id IS ol.artwork_id
     AND ql.configuration_id IS ol.configuration_id
     AND ql.quantity IS ol.quantity
     AND ql.unit_price_cents IS ol.unit_price_cents
     AND ql.line_total_cents IS ol.line_total_cents
     AND ql.snapshot_json IS ol.snapshot_json
   )
 )
 OR EXISTS (
  SELECT 1
  FROM catalog_order_lines ol
  WHERE ol.order_id=NEW.order_id
   AND NOT EXISTS (
    SELECT 1
    FROM catalog_memberships m
    JOIN commerce_storefronts storefront
     ON storefront.id=m.storefront_id
     AND storefront.storefront_key='CATHOLIC_CHRISTIAN'
    JOIN catalog_artwork_heads h
     ON h.artwork_id=m.artwork_id
     AND h.archived_at IS NULL
     AND h.published_revision_id=json_extract(ol.snapshot_json,'$.revision_id')
    JOIN catalog_artwork_revisions r
     ON r.id=h.published_revision_id
     AND r.artwork_id=m.artwork_id
     AND r.content_hash=json_extract(ol.snapshot_json,'$.content_hash')
     AND r.offered_for_sale=1
     AND json_type(r.snapshot_json,'$.offered_for_sale')='true'
    JOIN catalog_membership_revision_bindings b
     ON b.membership_id=m.id
     AND b.storefront_id=m.storefront_id
     AND b.membership_content_version=m.content_version
     AND b.membership_content_hash=m.content_hash
     AND b.artwork_revision_id=r.id
     AND b.artwork_revision_hash=r.content_hash
    WHERE m.id=json_extract(ol.snapshot_json,'$.membership_id')
     AND m.artwork_id=ol.artwork_id
     AND m.publication_state='PUBLISHED'
     AND m.offered_for_sale=1
     AND m.content_version=json_extract(ol.snapshot_json,'$.membership_content_version')
     AND m.content_hash=json_extract(ol.snapshot_json,'$.membership_content_hash')
   )
 )
)
BEGIN
SELECT RAISE(ABORT,'STOREFRONT_OFFER_CHANGED');
END;

CREATE TRIGGER IF NOT EXISTS catalog_membership_binding_guard
BEFORE INSERT ON catalog_membership_revision_bindings
WHEN NOT EXISTS (
 SELECT 1 FROM catalog_memberships m
 JOIN catalog_artwork_revisions r ON r.id=NEW.artwork_revision_id AND r.artwork_id=m.artwork_id
 JOIN catalog_artwork_heads h ON h.artwork_id=m.artwork_id AND h.archived_at IS NULL AND h.published_revision_id=NEW.artwork_revision_id
 WHERE m.id=NEW.membership_id
  AND m.storefront_id=NEW.storefront_id
  AND m.content_version=NEW.membership_content_version
  AND m.content_hash=NEW.membership_content_hash
  AND r.content_hash=NEW.artwork_revision_hash
  AND (
   (NEW.approval_command_id IS NOT NULL AND EXISTS (
    SELECT 1 FROM catalog_membership_transition_commands c
    WHERE c.id=NEW.approval_command_id
     AND c.membership_id=NEW.membership_id
     AND c.storefront_id=NEW.storefront_id
     AND c.expected_content_version=NEW.membership_content_version
     AND c.expected_content_hash=NEW.membership_content_hash
     AND c.artwork_revision_id=NEW.artwork_revision_id
     AND c.artwork_revision_hash=NEW.artwork_revision_hash
     AND c.action='APPROVE'
     AND c.target_state='APPROVED'
   ))
   OR
   (NEW.approval_command_id IS NULL
    AND m.publication_state='PUBLISHED'
    AND m.approval_ref='legacy-catholic-baseline-v1'
    AND EXISTS (
     SELECT 1 FROM commerce_storefronts s
     JOIN catalog_artworks a ON a.id=m.artwork_id
     WHERE s.id=m.storefront_id
      AND s.storefront_key='CATHOLIC_CHRISTIAN'
      AND a.stable_id IN ('art-001','art-002','art-003','art-004','art-005','art-006','art-007','art-008','art-009')
    )
    AND EXISTS (
     SELECT 1 FROM catalog_audit_events e
     WHERE e.artwork_id=m.artwork_id
      AND e.actor='system:storefront-backfill'
      AND e.action='storefront_backfill'
      AND json_extract(e.details_json,'$.storefront_key')='CATHOLIC_CHRISTIAN'
      AND json_extract(e.details_json,'$.content_hash')=m.content_hash
    )
   )
  )
)
BEGIN
SELECT RAISE(ABORT,'MEMBERSHIP_BINDING_MISMATCH');
END;

CREATE TRIGGER IF NOT EXISTS catalog_membership_binding_duplicate_guard
BEFORE INSERT ON catalog_membership_revision_bindings
WHEN EXISTS (
 SELECT 1 FROM catalog_membership_revision_bindings b
 WHERE (
   (b.membership_id=NEW.membership_id AND b.membership_content_version=NEW.membership_content_version)
   OR (NEW.approval_command_id IS NOT NULL AND b.approval_command_id=NEW.approval_command_id)
  )
  AND (
   b.membership_id<>NEW.membership_id OR
   b.storefront_id<>NEW.storefront_id OR
   b.artwork_revision_id<>NEW.artwork_revision_id OR
   b.artwork_revision_hash<>NEW.artwork_revision_hash OR
   b.membership_content_version<>NEW.membership_content_version OR
   b.membership_content_hash<>NEW.membership_content_hash OR
   coalesce(b.approval_command_id,'')<>coalesce(NEW.approval_command_id,'') OR
   b.approved_at<>NEW.approved_at
  )
)
BEGIN
SELECT RAISE(ABORT,'MEMBERSHIP_BINDING_MISMATCH');
END;

CREATE TRIGGER IF NOT EXISTS catalog_membership_binding_immutable_update
BEFORE UPDATE ON catalog_membership_revision_bindings
BEGIN
SELECT RAISE(ABORT,'MEMBERSHIP_BINDING_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS catalog_membership_binding_immutable_delete
BEFORE DELETE ON catalog_membership_revision_bindings
BEGIN
SELECT RAISE(ABORT,'MEMBERSHIP_BINDING_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS catalog_membership_transition_request_conflict
BEFORE INSERT ON catalog_membership_transition_commands
WHEN EXISTS (
 SELECT 1 FROM catalog_membership_transition_commands prior
 WHERE prior.id=NEW.id
  AND (
   prior.request_hash<>NEW.request_hash OR
   prior.membership_id<>NEW.membership_id OR
   prior.storefront_id<>NEW.storefront_id OR
   prior.expected_content_version<>NEW.expected_content_version OR
   prior.expected_content_hash<>NEW.expected_content_hash OR
   prior.expected_state<>NEW.expected_state OR
   prior.target_state<>NEW.target_state OR
   prior.action<>NEW.action OR
   prior.artwork_revision_id<>NEW.artwork_revision_id OR
   prior.artwork_revision_hash<>NEW.artwork_revision_hash OR
   prior.actor_subject<>NEW.actor_subject OR
   coalesce(prior.note,'')<>coalesce(NEW.note,'') OR
   coalesce(prior.approval_ref,'')<>coalesce(NEW.approval_ref,'') OR
   prior.created_at<>NEW.created_at
  )
)
BEGIN
SELECT RAISE(ABORT,'MEMBERSHIP_TRANSITION_REQUEST_CONFLICT');
END;

CREATE TRIGGER IF NOT EXISTS catalog_membership_transition_context
BEFORE INSERT ON catalog_membership_transition_commands
WHEN NOT EXISTS (
 SELECT 1 FROM catalog_membership_transition_commands prior
 WHERE prior.id=NEW.id
)
AND NOT EXISTS (
 SELECT 1 FROM catalog_memberships m
 JOIN catalog_artwork_revisions r ON r.id=NEW.artwork_revision_id AND r.artwork_id=m.artwork_id
 JOIN catalog_artwork_heads h ON h.artwork_id=m.artwork_id AND h.archived_at IS NULL AND h.published_revision_id=NEW.artwork_revision_id
 WHERE m.id=NEW.membership_id
  AND m.storefront_id=NEW.storefront_id
  AND m.content_version=NEW.expected_content_version
  AND m.content_hash=NEW.expected_content_hash
  AND m.publication_state=NEW.expected_state
  AND r.content_hash=NEW.artwork_revision_hash
  AND (
   NEW.action NOT IN ('CATALOG_APPROVE','PUBLISH','UNPUBLISH')
   OR EXISTS (
    SELECT 1 FROM catalog_membership_revision_bindings b
    WHERE b.membership_id=m.id
     AND b.storefront_id=m.storefront_id
     AND b.membership_content_version=m.content_version
     AND b.membership_content_hash=m.content_hash
     AND b.artwork_revision_id=NEW.artwork_revision_id
     AND b.artwork_revision_hash=NEW.artwork_revision_hash
   )
  )
)
BEGIN
SELECT RAISE(ABORT,'MEMBERSHIP_TRANSITION_CONTEXT');
END;

CREATE TRIGGER IF NOT EXISTS catalog_membership_publication_readiness_guard
BEFORE INSERT ON catalog_membership_transition_commands
WHEN NEW.action IN ('CATALOG_APPROVE','PUBLISH')
 AND NOT EXISTS (
  SELECT 1 FROM catalog_membership_transition_commands prior
  WHERE prior.id=NEW.id
 )
 AND NOT EXISTS (
  SELECT 1
  FROM catalog_memberships m
  JOIN catalog_artwork_revisions r
   ON r.id=NEW.artwork_revision_id
   AND r.artwork_id=m.artwork_id
   AND r.content_hash=NEW.artwork_revision_hash
  JOIN catalog_artwork_heads h
   ON h.artwork_id=m.artwork_id
   AND h.archived_at IS NULL
   AND h.published_revision_id=r.id
  JOIN catalog_membership_revision_bindings b
   ON b.membership_id=m.id
   AND b.storefront_id=m.storefront_id
   AND b.membership_content_version=m.content_version
   AND b.membership_content_hash=m.content_hash
   AND b.artwork_revision_id=r.id
   AND b.artwork_revision_hash=r.content_hash
  WHERE m.id=NEW.membership_id
   AND m.storefront_id=NEW.storefront_id
   AND m.content_version=NEW.expected_content_version
   AND m.content_hash=NEW.expected_content_hash
   AND m.publication_state=NEW.expected_state
   AND length(trim(replace(replace(replace(m.public_title,char(9),''),char(10),''),char(13),''))) BETWEEN 1 AND 160
   AND (m.taxonomy_label IS NULL OR length(trim(m.taxonomy_label)) BETWEEN 1 AND 100)
   AND length(m.locale) BETWEEN 2 AND 16
   AND substr(m.locale,1,1) GLOB '[A-Za-z]'
   AND substr(m.locale,2,1) GLOB '[A-Za-z]'
   AND m.locale NOT GLOB '*[^A-Za-z0-9-]*'
   AND substr(m.locale,-1,1) GLOB '[A-Za-z0-9]'
   AND instr(m.locale,'--')=0
   AND NOT EXISTS (
    WITH RECURSIVE public_codepoints(field,value,position,codepoint) AS (
     SELECT 'title',m.public_title,1,unicode(substr(m.public_title,1,1))
     UNION ALL
     SELECT 'description',m.public_description,1,unicode(substr(m.public_description,1,1))
     UNION ALL
     SELECT 'taxonomy',coalesce(m.taxonomy_label,''),1,unicode(substr(coalesce(m.taxonomy_label,''),1,1))
     UNION ALL
     SELECT field,value,position+1,unicode(substr(value,position+1,1))
     FROM public_codepoints
     WHERE position<length(value)
    )
    SELECT 1 FROM public_codepoints
    WHERE (field IN ('title','taxonomy') AND codepoint BETWEEN 0 AND 31)
     OR (field='description' AND (
      codepoint BETWEEN 0 AND 8
      OR codepoint BETWEEN 11 AND 12
      OR codepoint BETWEEN 14 AND 31
     ))
     OR codepoint BETWEEN 127 AND 159
     OR codepoint=173
     OR codepoint BETWEEN 1536 AND 1541
     OR codepoint IN (1564,1757,1807,2192,2193,2274,6158)
     OR codepoint BETWEEN 8203 AND 8207
     OR codepoint BETWEEN 8234 AND 8238
     OR codepoint BETWEEN 8288 AND 8292
     OR codepoint BETWEEN 8294 AND 8303
     OR codepoint=65279
     OR codepoint BETWEEN 65529 AND 65531
     OR codepoint IN (69821,69837)
     OR codepoint BETWEEN 78896 AND 78911
     OR codepoint BETWEEN 113824 AND 113827
     OR codepoint BETWEEN 119155 AND 119162
     OR codepoint=917505
     OR codepoint BETWEEN 917536 AND 917631
   )
   AND m.approval_ref IS NOT NULL
   AND length(trim(m.approval_ref)) BETWEEN 8 AND 160
   AND (SELECT count(*) FROM catalog_membership_media mm WHERE mm.membership_id=m.id) BETWEEN 1 AND 4
   AND (SELECT count(*) FROM catalog_membership_media mm WHERE mm.membership_id=m.id AND mm.is_primary=1)=1
   AND NOT EXISTS (
    SELECT 1
    FROM catalog_membership_media mm
    LEFT JOIN catalog_media_assets asset ON asset.id=mm.media_asset_id
    WHERE mm.membership_id=m.id
     AND (
      mm.approval_ref IS NULL
      OR length(trim(mm.approval_ref)) NOT BETWEEN 8 AND 160
      OR asset.id IS NULL
      OR asset.state<>'ready'
      OR asset.artwork_id<>m.artwork_id
      OR NOT EXISTS (
       SELECT 1 FROM catalog_revision_photos rp
       WHERE rp.revision_id=r.id AND rp.asset_id=mm.media_asset_id
      )
     )
   )
   AND (
    m.offered_for_sale=0
    OR (
     r.offered_for_sale=1
     AND json_type(r.snapshot_json,'$.offered_for_sale')='true'
     AND r.base_price_cents>0
     AND r.width_eighths>0
     AND r.height_eighths>0
     AND json_type(r.snapshot_json,'$.base_price_cents')='integer'
     AND json_extract(r.snapshot_json,'$.base_price_cents')>0
     AND json_extract(r.snapshot_json,'$.base_price_cents')=r.base_price_cents
     AND json_type(r.snapshot_json,'$.width_eighths')='integer'
     AND json_extract(r.snapshot_json,'$.width_eighths')>0
     AND json_extract(r.snapshot_json,'$.width_eighths')=r.width_eighths
     AND json_type(r.snapshot_json,'$.height_eighths')='integer'
     AND json_extract(r.snapshot_json,'$.height_eighths')>0
     AND json_extract(r.snapshot_json,'$.height_eighths')=r.height_eighths
     AND EXISTS (
      SELECT 1 FROM catalog_inventory inventory
      WHERE inventory.artwork_id=m.artwork_id
       AND inventory.physical_stock IS NOT NULL
       AND inventory.physical_stock-inventory.reserved_stock>0
     )
     AND EXISTS (
      SELECT 1
      FROM catalog_revision_configurations rc
      JOIN catalog_configurations configuration
       ON configuration.id=rc.configuration_id
       AND configuration.artwork_id=m.artwork_id
      JOIN catalog_packing_profiles packing
       ON packing.id=rc.packing_profile_id
       AND packing.enabled=1
       AND packing.length_value>0
       AND packing.width_value>0
       AND packing.height_value>0
       AND packing.dimension_unit IN ('in','cm')
       AND packing.weight_value>0
       AND packing.weight_unit IN ('oz','lb','g','kg')
      WHERE rc.revision_id=r.id AND rc.enabled=1
     )
     AND EXISTS (
      SELECT 1 FROM catalog_compliance_effective effective
      WHERE effective.revision_id=r.id
       AND effective.policy_version=(
        SELECT policy.id FROM catalog_policy_versions policy
        WHERE policy.status='active'
        ORDER BY policy.activated_at DESC,policy.id DESC LIMIT 1
       )
       AND effective.id=(
        SELECT assessment.id FROM catalog_compliance_assessments assessment
        WHERE assessment.revision_id=r.id
         AND assessment.policy_version=effective.policy_version
        ORDER BY assessment.created_at DESC,assessment.rowid DESC LIMIT 1
       )
       AND effective.effective_decision IN ('allow','human_approved')
     )
    )
   )
 )
BEGIN
SELECT RAISE(ABORT,'MEMBERSHIP_PUBLICATION_NOT_READY');
END;

CREATE TRIGGER IF NOT EXISTS catalog_membership_state_transition_guard
BEFORE UPDATE OF publication_state ON catalog_memberships
WHEN OLD.publication_state<>NEW.publication_state
 AND NOT EXISTS (
  SELECT 1 FROM catalog_membership_transition_commands c
  WHERE c.membership_id=OLD.id
   AND c.storefront_id=OLD.storefront_id
   AND c.expected_content_version=OLD.content_version
   AND c.expected_content_hash=OLD.content_hash
   AND c.expected_state=OLD.publication_state
   AND c.target_state=NEW.publication_state
   AND NOT EXISTS (SELECT 1 FROM catalog_membership_transition_events e WHERE e.command_id=c.id)
 )
BEGIN
SELECT RAISE(ABORT,'MEMBERSHIP_STATE_TRANSITION_REQUIRED');
END;

CREATE TRIGGER IF NOT EXISTS catalog_membership_transition_apply
AFTER INSERT ON catalog_membership_transition_commands
BEGIN
 UPDATE catalog_memberships
 SET publication_state=NEW.target_state,
  approval_ref=CASE
   WHEN NEW.action='APPROVE' THEN NEW.approval_ref
   WHEN NEW.action IN ('SUBMIT_REVIEW','CHANGES_REQUIRED','REJECT') THEN NULL
   ELSE approval_ref
  END,
  published_at=CASE WHEN NEW.action='PUBLISH' THEN coalesce(published_at,NEW.created_at) ELSE published_at END,
  updated_at=NEW.created_at
 WHERE id=NEW.membership_id
  AND storefront_id=NEW.storefront_id
  AND content_version=NEW.expected_content_version
  AND content_hash=NEW.expected_content_hash
  AND publication_state=NEW.expected_state;
 INSERT OR IGNORE INTO catalog_membership_revision_bindings(
  membership_id,storefront_id,artwork_revision_id,artwork_revision_hash,
  membership_content_version,membership_content_hash,approval_command_id,approved_at
 )
 SELECT NEW.membership_id,NEW.storefront_id,NEW.artwork_revision_id,NEW.artwork_revision_hash,
  NEW.expected_content_version,NEW.expected_content_hash,NEW.id,NEW.created_at
 WHERE NEW.action='APPROVE';
 INSERT INTO catalog_membership_transition_events(
  id,command_id,request_hash,membership_id,storefront_id,expected_content_version,expected_content_hash,
  from_state,to_state,action,artwork_revision_id,artwork_revision_hash,actor_subject,note,approval_ref,created_at
 ) VALUES(
  NEW.id,NEW.id,NEW.request_hash,NEW.membership_id,NEW.storefront_id,NEW.expected_content_version,NEW.expected_content_hash,
  NEW.expected_state,NEW.target_state,NEW.action,NEW.artwork_revision_id,NEW.artwork_revision_hash,NEW.actor_subject,NEW.note,NEW.approval_ref,NEW.created_at
 );
END;

CREATE TRIGGER IF NOT EXISTS catalog_membership_transition_command_immutable_update
BEFORE UPDATE ON catalog_membership_transition_commands
BEGIN
SELECT RAISE(ABORT,'MEMBERSHIP_TRANSITION_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS catalog_membership_transition_command_immutable_delete
BEFORE DELETE ON catalog_membership_transition_commands
BEGIN
SELECT RAISE(ABORT,'MEMBERSHIP_TRANSITION_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS catalog_membership_transition_event_immutable_update
BEFORE UPDATE ON catalog_membership_transition_events
BEGIN
SELECT RAISE(ABORT,'MEMBERSHIP_EVENT_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS catalog_membership_transition_event_insert_conflict
BEFORE INSERT ON catalog_membership_transition_events
WHEN EXISTS (
 SELECT 1 FROM catalog_membership_transition_events prior
 WHERE (prior.id=NEW.id OR prior.command_id=NEW.command_id)
  AND (
   prior.id<>NEW.id OR
   prior.command_id<>NEW.command_id OR
   prior.request_hash<>NEW.request_hash OR
   prior.membership_id<>NEW.membership_id OR
   prior.storefront_id<>NEW.storefront_id OR
   prior.expected_content_version<>NEW.expected_content_version OR
   prior.expected_content_hash<>NEW.expected_content_hash OR
   prior.from_state<>NEW.from_state OR
   prior.to_state<>NEW.to_state OR
   prior.action<>NEW.action OR
   prior.artwork_revision_id<>NEW.artwork_revision_id OR
   prior.artwork_revision_hash<>NEW.artwork_revision_hash OR
   prior.actor_subject<>NEW.actor_subject OR
   coalesce(prior.note,'')<>coalesce(NEW.note,'') OR
   coalesce(prior.approval_ref,'')<>coalesce(NEW.approval_ref,'') OR
   prior.created_at<>NEW.created_at
  )
)
BEGIN
SELECT RAISE(ABORT,'MEMBERSHIP_EVENT_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS catalog_membership_transition_event_immutable_delete
BEFORE DELETE ON catalog_membership_transition_events
BEGIN
SELECT RAISE(ABORT,'MEMBERSHIP_EVENT_IMMUTABLE');
END;

INSERT OR IGNORE INTO catalog_membership_revision_bindings(
 membership_id,storefront_id,artwork_revision_id,artwork_revision_hash,
 membership_content_version,membership_content_hash,approval_command_id,approved_at
)
SELECT m.id,m.storefront_id,h.published_revision_id,r.content_hash,
 m.content_version,m.content_hash,NULL,
 coalesce(m.published_at,m.updated_at,m.created_at)
FROM catalog_memberships m
JOIN commerce_storefronts s ON s.id=m.storefront_id AND s.storefront_key='CATHOLIC_CHRISTIAN'
JOIN catalog_artworks a ON a.id=m.artwork_id
JOIN catalog_artwork_heads h ON h.artwork_id=m.artwork_id AND h.archived_at IS NULL AND h.published_revision_id IS NOT NULL
JOIN catalog_artwork_revisions r ON r.id=h.published_revision_id AND r.artwork_id=m.artwork_id
WHERE m.publication_state='PUBLISHED'
 AND m.approval_ref='legacy-catholic-baseline-v1'
 AND a.stable_id IN ('art-001','art-002','art-003','art-004','art-005','art-006','art-007','art-008','art-009')
 AND EXISTS (
  SELECT 1 FROM catalog_audit_events e
  WHERE e.artwork_id=m.artwork_id
   AND e.actor='system:storefront-backfill'
   AND e.action='storefront_backfill'
   AND json_extract(e.details_json,'$.storefront_key')='CATHOLIC_CHRISTIAN'
   AND json_extract(e.details_json,'$.content_hash')=m.content_hash
 )
 AND NOT EXISTS (
  SELECT 1 FROM catalog_membership_revision_bindings b
  WHERE b.membership_id=m.id AND b.membership_content_version=m.content_version
 );

CREATE INDEX IF NOT EXISTS catalog_membership_event_member ON catalog_membership_transition_events(membership_id,created_at,id);
