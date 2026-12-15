-- Phase-one data-reconciliation readiness markers.
-- These rows are evidence that a code-owned integrity proof completed; they
-- are not schema-presence markers and must never be written before that proof.

CREATE TABLE IF NOT EXISTS catalog_reconciliation_readiness(
 domain TEXT PRIMARY KEY
  CHECK(length(domain) BETWEEN 1 AND 80 AND domain=lower(domain)),
 target_version INTEGER NOT NULL
  CHECK(typeof(target_version)='integer' AND target_version>=1),
 evidence_hash TEXT NOT NULL
  CHECK(length(evidence_hash)=64 AND evidence_hash NOT GLOB '*[^0-9a-f]*'),
 schema_level INTEGER NOT NULL
  CHECK(typeof(schema_level)='integer' AND schema_level>=1),
 completed_at INTEGER NOT NULL
  CHECK(typeof(completed_at)='integer' AND completed_at BETWEEN 1 AND 9007199254740991)
) WITHOUT ROWID;

-- The readiness rows certify a full-database reconciliation, not merely that
-- its schema exists. A request which began on the pre-reconciliation Worker
-- can finish after the proof and change one of the proof's source tables. The
-- AFTER triggers below make that write observable by atomically removing the
-- affected certificate in the same transaction. The next initialization must
-- then repeat the repair and proof before it can certify the domain again.
-- Each trigger uses the marker table's primary key and deletes at most the two
-- fixed rows. Once a certificate is absent, later writes remain bounded no-op
-- deletes until a later initialization republishes the completed proof.
--
-- Reconciler-owned destination tables are intentionally excluded. They are
-- protected by the migration-specific integrity/immutability guards and are
-- populated by the proof callback itself. Invalidating on those writes would
-- turn a successful reconciliation into a permanently stale certificate.

CREATE TRIGGER IF NOT EXISTS reconciliation_invalidate_artwork_revision_insert
AFTER INSERT ON catalog_artwork_revisions BEGIN
 DELETE FROM catalog_reconciliation_readiness WHERE domain='commerce-origin-attribution';
END;
CREATE TRIGGER IF NOT EXISTS reconciliation_invalidate_artwork_revision_update
AFTER UPDATE ON catalog_artwork_revisions BEGIN
 DELETE FROM catalog_reconciliation_readiness WHERE domain='commerce-origin-attribution';
END;
CREATE TRIGGER IF NOT EXISTS reconciliation_invalidate_artwork_revision_delete
AFTER DELETE ON catalog_artwork_revisions BEGIN
 DELETE FROM catalog_reconciliation_readiness WHERE domain='commerce-origin-attribution';
END;

CREATE TRIGGER IF NOT EXISTS reconciliation_invalidate_quote_insert
AFTER INSERT ON catalog_quotes BEGIN
 DELETE FROM catalog_reconciliation_readiness WHERE domain='commerce-origin-attribution';
END;
CREATE TRIGGER IF NOT EXISTS reconciliation_invalidate_quote_update
AFTER UPDATE ON catalog_quotes BEGIN
 DELETE FROM catalog_reconciliation_readiness WHERE domain='commerce-origin-attribution';
END;
CREATE TRIGGER IF NOT EXISTS reconciliation_invalidate_quote_delete
AFTER DELETE ON catalog_quotes BEGIN
 DELETE FROM catalog_reconciliation_readiness WHERE domain='commerce-origin-attribution';
END;

CREATE TRIGGER IF NOT EXISTS reconciliation_invalidate_quote_line_insert
AFTER INSERT ON catalog_quote_lines BEGIN
 DELETE FROM catalog_reconciliation_readiness WHERE domain='commerce-origin-attribution';
END;
CREATE TRIGGER IF NOT EXISTS reconciliation_invalidate_quote_line_update
AFTER UPDATE ON catalog_quote_lines BEGIN
 DELETE FROM catalog_reconciliation_readiness WHERE domain='commerce-origin-attribution';
END;
CREATE TRIGGER IF NOT EXISTS reconciliation_invalidate_quote_line_delete
AFTER DELETE ON catalog_quote_lines BEGIN
 DELETE FROM catalog_reconciliation_readiness WHERE domain='commerce-origin-attribution';
END;

CREATE TRIGGER IF NOT EXISTS reconciliation_invalidate_order_insert
AFTER INSERT ON catalog_orders BEGIN
 DELETE FROM catalog_reconciliation_readiness WHERE domain='commerce-origin-attribution';
END;
CREATE TRIGGER IF NOT EXISTS reconciliation_invalidate_order_update
AFTER UPDATE ON catalog_orders BEGIN
 DELETE FROM catalog_reconciliation_readiness WHERE domain='commerce-origin-attribution';
END;
CREATE TRIGGER IF NOT EXISTS reconciliation_invalidate_order_delete
AFTER DELETE ON catalog_orders BEGIN
 DELETE FROM catalog_reconciliation_readiness WHERE domain='commerce-origin-attribution';
END;

CREATE TRIGGER IF NOT EXISTS reconciliation_invalidate_order_line_insert
AFTER INSERT ON catalog_order_lines BEGIN
 DELETE FROM catalog_reconciliation_readiness WHERE domain='commerce-origin-attribution';
END;
CREATE TRIGGER IF NOT EXISTS reconciliation_invalidate_order_line_update
AFTER UPDATE ON catalog_order_lines BEGIN
 DELETE FROM catalog_reconciliation_readiness WHERE domain='commerce-origin-attribution';
END;
CREATE TRIGGER IF NOT EXISTS reconciliation_invalidate_order_line_delete
AFTER DELETE ON catalog_order_lines BEGIN
 DELETE FROM catalog_reconciliation_readiness WHERE domain='commerce-origin-attribution';
END;

CREATE TRIGGER IF NOT EXISTS reconciliation_invalidate_reservation_insert
AFTER INSERT ON catalog_inventory_reservations BEGIN
 DELETE FROM catalog_reconciliation_readiness WHERE domain='commerce-origin-attribution';
END;
CREATE TRIGGER IF NOT EXISTS reconciliation_invalidate_reservation_update
AFTER UPDATE ON catalog_inventory_reservations BEGIN
 DELETE FROM catalog_reconciliation_readiness WHERE domain='commerce-origin-attribution';
END;
CREATE TRIGGER IF NOT EXISTS reconciliation_invalidate_reservation_delete
AFTER DELETE ON catalog_inventory_reservations BEGIN
 DELETE FROM catalog_reconciliation_readiness WHERE domain='commerce-origin-attribution';
END;

CREATE TRIGGER IF NOT EXISTS reconciliation_invalidate_payment_attempt_insert
AFTER INSERT ON catalog_payment_attempts BEGIN
 DELETE FROM catalog_reconciliation_readiness WHERE domain='commerce-origin-attribution';
END;
CREATE TRIGGER IF NOT EXISTS reconciliation_invalidate_payment_attempt_update
AFTER UPDATE ON catalog_payment_attempts BEGIN
 DELETE FROM catalog_reconciliation_readiness WHERE domain='commerce-origin-attribution';
END;
CREATE TRIGGER IF NOT EXISTS reconciliation_invalidate_payment_attempt_delete
AFTER DELETE ON catalog_payment_attempts BEGIN
 DELETE FROM catalog_reconciliation_readiness WHERE domain='commerce-origin-attribution';
END;

CREATE TRIGGER IF NOT EXISTS reconciliation_invalidate_payment_event_insert
AFTER INSERT ON catalog_payment_events BEGIN
 DELETE FROM catalog_reconciliation_readiness WHERE domain='commerce-origin-attribution';
END;
CREATE TRIGGER IF NOT EXISTS reconciliation_invalidate_payment_event_update
AFTER UPDATE ON catalog_payment_events BEGIN
 DELETE FROM catalog_reconciliation_readiness WHERE domain='commerce-origin-attribution';
END;
CREATE TRIGGER IF NOT EXISTS reconciliation_invalidate_payment_event_delete
AFTER DELETE ON catalog_payment_events BEGIN
 DELETE FROM catalog_reconciliation_readiness WHERE domain='commerce-origin-attribution';
END;

CREATE TRIGGER IF NOT EXISTS reconciliation_invalidate_storefront_insert
AFTER INSERT ON commerce_storefronts BEGIN
 DELETE FROM catalog_reconciliation_readiness
 WHERE domain IN ('commerce-origin-attribution','storefront-seo-baseline');
END;
CREATE TRIGGER IF NOT EXISTS reconciliation_invalidate_storefront_update
AFTER UPDATE ON commerce_storefronts BEGIN
 DELETE FROM catalog_reconciliation_readiness
 WHERE domain IN ('commerce-origin-attribution','storefront-seo-baseline');
END;
CREATE TRIGGER IF NOT EXISTS reconciliation_invalidate_storefront_delete
AFTER DELETE ON commerce_storefronts BEGIN
 DELETE FROM catalog_reconciliation_readiness
 WHERE domain IN ('commerce-origin-attribution','storefront-seo-baseline');
END;

CREATE TRIGGER IF NOT EXISTS reconciliation_invalidate_membership_insert
AFTER INSERT ON catalog_memberships BEGIN
 DELETE FROM catalog_reconciliation_readiness
 WHERE domain IN ('commerce-origin-attribution','storefront-seo-baseline');
END;
CREATE TRIGGER IF NOT EXISTS reconciliation_invalidate_membership_update
AFTER UPDATE ON catalog_memberships BEGIN
 DELETE FROM catalog_reconciliation_readiness
 WHERE domain IN ('commerce-origin-attribution','storefront-seo-baseline');
END;
CREATE TRIGGER IF NOT EXISTS reconciliation_invalidate_membership_delete
AFTER DELETE ON catalog_memberships BEGIN
 DELETE FROM catalog_reconciliation_readiness
 WHERE domain IN ('commerce-origin-attribution','storefront-seo-baseline');
END;

CREATE TRIGGER IF NOT EXISTS reconciliation_invalidate_membership_binding_insert
AFTER INSERT ON catalog_membership_revision_bindings BEGIN
 DELETE FROM catalog_reconciliation_readiness
 WHERE domain IN ('commerce-origin-attribution','storefront-seo-baseline');
END;
CREATE TRIGGER IF NOT EXISTS reconciliation_invalidate_membership_binding_update
AFTER UPDATE ON catalog_membership_revision_bindings BEGIN
 DELETE FROM catalog_reconciliation_readiness
 WHERE domain IN ('commerce-origin-attribution','storefront-seo-baseline');
END;
CREATE TRIGGER IF NOT EXISTS reconciliation_invalidate_membership_binding_delete
AFTER DELETE ON catalog_membership_revision_bindings BEGIN
 DELETE FROM catalog_reconciliation_readiness
 WHERE domain IN ('commerce-origin-attribution','storefront-seo-baseline');
END;

CREATE TRIGGER IF NOT EXISTS reconciliation_invalidate_context_binding_insert
AFTER INSERT ON commerce_context_bindings BEGIN
 DELETE FROM catalog_reconciliation_readiness WHERE domain='commerce-origin-attribution';
END;
CREATE TRIGGER IF NOT EXISTS reconciliation_invalidate_context_binding_update
AFTER UPDATE ON commerce_context_bindings BEGIN
 DELETE FROM catalog_reconciliation_readiness WHERE domain='commerce-origin-attribution';
END;
CREATE TRIGGER IF NOT EXISTS reconciliation_invalidate_context_binding_delete
AFTER DELETE ON commerce_context_bindings BEGIN
 DELETE FROM catalog_reconciliation_readiness WHERE domain='commerce-origin-attribution';
END;

-- A database that already had the marker table may be receiving these fences
-- as an additive repair. Its pre-fence certificates cannot prove that no
-- source write landed before the triggers existed, so require one fresh proof.
DELETE FROM catalog_reconciliation_readiness
WHERE domain IN ('commerce-origin-attribution','storefront-seo-baseline');
