-- Durable invalidation fences for the sensitive-data-at-rest reconciliation
-- proof. The readiness row is only useful while every table which can add or
-- change protected commerce data atomically removes it in the same write.
--
-- These are separate from the commerce-origin fences. A quote or order write
-- invalidates both independent proofs, while settings and quote-idempotency
-- writes affect only the sensitive-data-at-rest proof.

CREATE TRIGGER IF NOT EXISTS reconciliation_invalidate_sensitive_store_settings_insert
AFTER INSERT ON catalog_store_settings BEGIN
 DELETE FROM catalog_reconciliation_readiness WHERE domain='sensitive-data-at-rest';
END;
CREATE TRIGGER IF NOT EXISTS reconciliation_invalidate_sensitive_store_settings_update
AFTER UPDATE OF shipping_origin_json,config_json ON catalog_store_settings BEGIN
 DELETE FROM catalog_reconciliation_readiness WHERE domain='sensitive-data-at-rest';
END;
CREATE TRIGGER IF NOT EXISTS reconciliation_invalidate_sensitive_store_settings_delete
AFTER DELETE ON catalog_store_settings BEGIN
 DELETE FROM catalog_reconciliation_readiness WHERE domain='sensitive-data-at-rest';
END;

CREATE TRIGGER IF NOT EXISTS reconciliation_invalidate_sensitive_settings_command_insert
AFTER INSERT ON catalog_settings_commands BEGIN
 DELETE FROM catalog_reconciliation_readiness WHERE domain='sensitive-data-at-rest';
END;
CREATE TRIGGER IF NOT EXISTS reconciliation_invalidate_sensitive_settings_command_update
AFTER UPDATE OF shipping_origin_json,config_json ON catalog_settings_commands BEGIN
 DELETE FROM catalog_reconciliation_readiness WHERE domain='sensitive-data-at-rest';
END;
CREATE TRIGGER IF NOT EXISTS reconciliation_invalidate_sensitive_settings_command_delete
AFTER DELETE ON catalog_settings_commands BEGIN
 DELETE FROM catalog_reconciliation_readiness WHERE domain='sensitive-data-at-rest';
END;

CREATE TRIGGER IF NOT EXISTS reconciliation_invalidate_sensitive_quote_insert
AFTER INSERT ON catalog_quotes BEGIN
 DELETE FROM catalog_reconciliation_readiness WHERE domain='sensitive-data-at-rest';
END;
CREATE TRIGGER IF NOT EXISTS reconciliation_invalidate_sensitive_quote_update
AFTER UPDATE OF address_json ON catalog_quotes BEGIN
 DELETE FROM catalog_reconciliation_readiness WHERE domain='sensitive-data-at-rest';
END;
CREATE TRIGGER IF NOT EXISTS reconciliation_invalidate_sensitive_quote_delete
AFTER DELETE ON catalog_quotes BEGIN
 DELETE FROM catalog_reconciliation_readiness WHERE domain='sensitive-data-at-rest';
END;

CREATE TRIGGER IF NOT EXISTS reconciliation_invalidate_sensitive_order_insert
AFTER INSERT ON catalog_orders BEGIN
 DELETE FROM catalog_reconciliation_readiness WHERE domain='sensitive-data-at-rest';
END;
CREATE TRIGGER IF NOT EXISTS reconciliation_invalidate_sensitive_order_update
AFTER UPDATE OF delivery_json,tracking_reference ON catalog_orders BEGIN
 DELETE FROM catalog_reconciliation_readiness WHERE domain='sensitive-data-at-rest';
END;
CREATE TRIGGER IF NOT EXISTS reconciliation_invalidate_sensitive_order_delete
AFTER DELETE ON catalog_orders BEGIN
 DELETE FROM catalog_reconciliation_readiness WHERE domain='sensitive-data-at-rest';
END;

CREATE TRIGGER IF NOT EXISTS reconciliation_invalidate_sensitive_quote_idempotency_insert
AFTER INSERT ON catalog_idempotency_records BEGIN
 DELETE FROM catalog_reconciliation_readiness WHERE domain='sensitive-data-at-rest';
END;
CREATE TRIGGER IF NOT EXISTS reconciliation_invalidate_sensitive_quote_idempotency_update
AFTER UPDATE OF scope,expires_at ON catalog_idempotency_records BEGIN
 DELETE FROM catalog_reconciliation_readiness WHERE domain='sensitive-data-at-rest';
END;
CREATE TRIGGER IF NOT EXISTS reconciliation_invalidate_sensitive_quote_idempotency_delete
AFTER DELETE ON catalog_idempotency_records BEGIN
 DELETE FROM catalog_reconciliation_readiness WHERE domain='sensitive-data-at-rest';
END;

-- No pre-fence readiness evidence can be retained: writes which landed before
-- these triggers existed were not observable by the certificate.
DELETE FROM catalog_reconciliation_readiness
WHERE domain='sensitive-data-at-rest';
