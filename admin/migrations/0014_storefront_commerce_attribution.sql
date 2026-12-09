CREATE TABLE IF NOT EXISTS commerce_quote_line_origins(
 quote_id TEXT NOT NULL,
 line_number INTEGER NOT NULL CHECK(typeof(line_number)='integer' AND line_number>=0),
 membership_id TEXT NOT NULL,
 membership_content_version INTEGER NOT NULL CHECK(typeof(membership_content_version)='integer' AND membership_content_version>=1),
 membership_content_hash TEXT NOT NULL CHECK(length(membership_content_hash)=64),
 artwork_revision_id TEXT NOT NULL,
 artwork_revision_hash TEXT NOT NULL CHECK(length(artwork_revision_hash) BETWEEN 16 AND 128),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 PRIMARY KEY(quote_id,line_number),
 FOREIGN KEY(quote_id,line_number) REFERENCES catalog_quote_lines(quote_id,line_number) ON DELETE RESTRICT,
 FOREIGN KEY(membership_id,membership_content_version)
  REFERENCES catalog_membership_revision_bindings(membership_id,membership_content_version) ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS commerce_order_line_origins(
 order_id TEXT NOT NULL,
 line_number INTEGER NOT NULL CHECK(typeof(line_number)='integer' AND line_number>=0),
 quote_id TEXT NOT NULL,
 quote_line_number INTEGER NOT NULL CHECK(typeof(quote_line_number)='integer' AND quote_line_number>=0),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 PRIMARY KEY(order_id,line_number),
 FOREIGN KEY(order_id,line_number) REFERENCES catalog_order_lines(order_id,line_number) ON DELETE RESTRICT,
 FOREIGN KEY(quote_id,quote_line_number) REFERENCES commerce_quote_line_origins(quote_id,line_number) ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS commerce_resource_origin_seals(
 resource_type TEXT NOT NULL CHECK(resource_type IN ('quote','order')),
 resource_id TEXT NOT NULL CHECK(length(resource_id) BETWEEN 8 AND 120),
 binding_id TEXT NOT NULL UNIQUE REFERENCES commerce_context_bindings(id) ON DELETE RESTRICT,
 source_kind TEXT NOT NULL CHECK(source_kind IN ('RUNTIME_EXACT','VERIFIED_LEGACY')),
 line_count INTEGER NOT NULL CHECK(typeof(line_count)='integer' AND line_count BETWEEN 1 AND 100),
 evidence_hash TEXT NOT NULL CHECK(length(evidence_hash)=64),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 PRIMARY KEY(resource_type,resource_id)
);

CREATE TABLE IF NOT EXISTS commerce_origin_backfill_exceptions(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 resource_type TEXT NOT NULL CHECK(resource_type IN ('quote','order','reservation','payment_attempt','payment_event','context')),
 resource_id TEXT NOT NULL CHECK(length(resource_id) BETWEEN 1 AND 160),
 reason_code TEXT NOT NULL CHECK(reason_code IN (
  'MISSING_LINES','MALFORMED_SNAPSHOT','MISSING_MEMBERSHIP','MISSING_REVISION_BINDING',
  'MIXED_STOREFRONTS','NON_CATHOLIC_LEGACY_UNAUTHORIZED','QUOTE_ORDER_MISMATCH','MONETARY_INTEGRITY_MISMATCH',
  'UNBOUND_PARENT','PAYMENT_PROVIDER_MISMATCH','DANGLING_CONTEXT','CONFLICTING_CONTEXT'
 )),
 evidence_hash TEXT NOT NULL CHECK(length(evidence_hash)=64),
 details_json TEXT NOT NULL DEFAULT('{}') CHECK(json_valid(details_json) AND json_type(details_json)='object'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(resource_type,resource_id,evidence_hash)
);

CREATE TABLE IF NOT EXISTS commerce_payment_event_exception_links(
 provider TEXT NOT NULL,
 provider_event_id TEXT NOT NULL,
 exception_id TEXT NOT NULL UNIQUE REFERENCES commerce_origin_backfill_exceptions(id) ON DELETE RESTRICT,
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 PRIMARY KEY(provider,provider_event_id),
 FOREIGN KEY(provider,provider_event_id)
  REFERENCES catalog_payment_events(provider,provider_event_id) ON DELETE RESTRICT
);

CREATE INDEX IF NOT EXISTS commerce_quote_origin_membership
ON commerce_quote_line_origins(membership_id,membership_content_version,quote_id,line_number);
CREATE INDEX IF NOT EXISTS commerce_order_origin_quote
ON commerce_order_line_origins(quote_id,quote_line_number,order_id,line_number);
CREATE INDEX IF NOT EXISTS commerce_origin_exception_resource
ON commerce_origin_backfill_exceptions(resource_type,resource_id,created_at);
CREATE UNIQUE INDEX IF NOT EXISTS commerce_origin_exception_once
ON commerce_origin_backfill_exceptions(resource_type,resource_id);

DROP INDEX IF EXISTS commerce_origin_schema_v1;
DROP TRIGGER IF EXISTS commerce_context_insert_collision;
DROP TRIGGER IF EXISTS commerce_context_storefront_immutable;
DROP TRIGGER IF EXISTS commerce_context_retained;
DROP TRIGGER IF EXISTS catalog_quote_origin_context_required;
DROP TRIGGER IF EXISTS catalog_quote_line_origin_context;
DROP TRIGGER IF EXISTS catalog_quote_line_origin_sealed_closed;
DROP TRIGGER IF EXISTS commerce_quote_line_origin_collision;
DROP TRIGGER IF EXISTS commerce_quote_line_origin_context;
DROP TRIGGER IF EXISTS commerce_quote_line_origin_immutable_update;
DROP TRIGGER IF EXISTS commerce_quote_line_origin_immutable_delete;
DROP TRIGGER IF EXISTS commerce_quote_seal_collision;
DROP TRIGGER IF EXISTS commerce_origin_seal_quarantine_exclusion;
DROP TRIGGER IF EXISTS commerce_origin_exception_seal_exclusion;
DROP TRIGGER IF EXISTS commerce_origin_exception_collision;
DROP TRIGGER IF EXISTS commerce_payment_event_exception_link_collision;
DROP TRIGGER IF EXISTS commerce_payment_event_exception_link_valid;
DROP TRIGGER IF EXISTS commerce_payment_event_exception_link_immutable_update;
DROP TRIGGER IF EXISTS commerce_payment_event_exception_link_immutable_delete;
DROP TRIGGER IF EXISTS commerce_quote_seal_complete;
DROP TRIGGER IF EXISTS commerce_order_seal_complete;
DROP TRIGGER IF EXISTS commerce_origin_seal_immutable_update;
DROP TRIGGER IF EXISTS commerce_origin_seal_immutable_delete;
DROP TRIGGER IF EXISTS catalog_order_origin_context_required;
DROP TRIGGER IF EXISTS catalog_order_line_origin_context;
DROP TRIGGER IF EXISTS commerce_order_line_origin_collision;
DROP TRIGGER IF EXISTS commerce_order_line_origin_context;
DROP TRIGGER IF EXISTS commerce_order_line_origin_immutable_update;
DROP TRIGGER IF EXISTS commerce_order_line_origin_immutable_delete;
DROP TRIGGER IF EXISTS catalog_quote_consumption_origin_required;
DROP TRIGGER IF EXISTS catalog_order_origin_required_update;
DROP TRIGGER IF EXISTS catalog_order_origin_immutable_delete;
DROP TRIGGER IF EXISTS catalog_reservation_origin_required_insert;
DROP TRIGGER IF EXISTS catalog_reservation_origin_required_update;
DROP TRIGGER IF EXISTS catalog_payment_attempt_origin_required_insert;
DROP TRIGGER IF EXISTS catalog_payment_attempt_origin_required_update;
DROP TRIGGER IF EXISTS catalog_payment_attempt_event_exception_conflict;
DROP TRIGGER IF EXISTS catalog_payment_event_origin_collision;
DROP TRIGGER IF EXISTS catalog_payment_event_origin_required_insert;
DROP TRIGGER IF EXISTS catalog_payment_event_origin_immutable_update;
DROP TRIGGER IF EXISTS catalog_payment_event_origin_immutable_delete;
DROP TRIGGER IF EXISTS commerce_origin_exception_immutable_update;
DROP TRIGGER IF EXISTS commerce_origin_exception_immutable_delete;

CREATE TRIGGER commerce_context_insert_collision
BEFORE INSERT ON commerce_context_bindings
WHEN EXISTS (
 SELECT 1 FROM commerce_context_bindings prior
 WHERE prior.id=NEW.id OR (prior.resource_type=NEW.resource_type AND prior.resource_id=NEW.resource_id)
)
BEGIN
SELECT RAISE(ABORT,'STOREFRONT_CONTEXT_IMMUTABLE');
END;

CREATE TRIGGER commerce_context_storefront_immutable
BEFORE UPDATE ON commerce_context_bindings
BEGIN
SELECT RAISE(ABORT,'STOREFRONT_IMMUTABLE');
END;

CREATE TRIGGER commerce_context_retained
BEFORE DELETE ON commerce_context_bindings
BEGIN
SELECT RAISE(ABORT,'STOREFRONT_CONTEXT_RETAINED');
END;

CREATE TRIGGER catalog_quote_origin_context_required
BEFORE INSERT ON catalog_quotes
WHEN NOT EXISTS (
 SELECT 1 FROM commerce_context_bindings context
 WHERE context.resource_type='quote' AND context.resource_id=NEW.id
)
BEGIN
SELECT RAISE(ABORT,'QUOTE_ORIGIN_CONTEXT_REQUIRED');
END;

CREATE TRIGGER catalog_quote_line_origin_context
BEFORE INSERT ON catalog_quote_lines
WHEN NOT EXISTS (
 SELECT 1
 FROM commerce_context_bindings context
 JOIN commerce_storefronts storefront
  ON storefront.id=context.storefront_id
  AND storefront.storefront_key='CATHOLIC_CHRISTIAN'
 JOIN catalog_memberships membership
  ON membership.id=json_extract(NEW.snapshot_json,'$.membership_id')
  AND membership.artwork_id=NEW.artwork_id
  AND membership.storefront_id=context.storefront_id
  AND membership.publication_state='PUBLISHED'
  AND membership.offered_for_sale=1
  AND membership.content_version=json_extract(NEW.snapshot_json,'$.membership_content_version')
  AND membership.content_hash=json_extract(NEW.snapshot_json,'$.membership_content_hash')
 JOIN catalog_artwork_heads head
  ON head.artwork_id=NEW.artwork_id
  AND head.archived_at IS NULL
  AND head.published_revision_id=NEW.revision_id
 JOIN catalog_artwork_revisions revision
  ON revision.id=NEW.revision_id
  AND revision.artwork_id=NEW.artwork_id
  AND revision.content_hash=json_extract(NEW.snapshot_json,'$.content_hash')
  AND revision.offered_for_sale=1
  AND json_type(revision.snapshot_json,'$.offered_for_sale')='true'
 JOIN catalog_membership_revision_bindings binding
  ON binding.membership_id=membership.id
  AND binding.storefront_id=context.storefront_id
  AND binding.membership_content_version=json_extract(NEW.snapshot_json,'$.membership_content_version')
  AND binding.membership_content_hash=json_extract(NEW.snapshot_json,'$.membership_content_hash')
  AND binding.artwork_revision_id=NEW.revision_id
  AND binding.artwork_revision_hash=revision.content_hash
 WHERE context.resource_type='quote' AND context.resource_id=NEW.quote_id
  AND json_type(NEW.snapshot_json,'$.membership_id')='text'
  AND json_type(NEW.snapshot_json,'$.membership_content_version')='integer'
  AND json_type(NEW.snapshot_json,'$.membership_content_hash')='text'
  AND json_type(NEW.snapshot_json,'$.revision_id')='text'
  AND json_type(NEW.snapshot_json,'$.content_hash')='text'
  AND json_type(NEW.snapshot_json,'$.configuration_id')='text'
  AND json_extract(NEW.snapshot_json,'$.revision_id')=NEW.revision_id
  AND json_extract(NEW.snapshot_json,'$.configuration_id')=NEW.configuration_id
)
BEGIN
SELECT RAISE(ABORT,'QUOTE_LINE_ORIGIN_INVALID');
END;

CREATE TRIGGER catalog_quote_line_origin_sealed_closed
BEFORE INSERT ON catalog_quote_lines
WHEN EXISTS (
 SELECT 1 FROM commerce_resource_origin_seals seal
 WHERE seal.resource_type='quote' AND seal.resource_id=NEW.quote_id
)
BEGIN
SELECT RAISE(ABORT,'QUOTE_ORIGIN_SEALED');
END;

CREATE TRIGGER commerce_quote_line_origin_collision
BEFORE INSERT ON commerce_quote_line_origins
WHEN EXISTS (
 SELECT 1 FROM commerce_quote_line_origins prior
 WHERE prior.quote_id=NEW.quote_id AND prior.line_number=NEW.line_number
)
BEGIN
SELECT RAISE(ABORT,'QUOTE_LINE_ORIGIN_IMMUTABLE');
END;

CREATE TRIGGER commerce_quote_line_origin_context
BEFORE INSERT ON commerce_quote_line_origins
WHEN NOT EXISTS (
 SELECT 1
 FROM catalog_quote_lines line
 JOIN commerce_context_bindings context
  ON context.resource_type='quote' AND context.resource_id=line.quote_id
 JOIN catalog_memberships membership
  ON membership.id=NEW.membership_id
  AND membership.artwork_id=line.artwork_id
  AND membership.storefront_id=context.storefront_id
 JOIN catalog_artwork_revisions revision
  ON revision.id=NEW.artwork_revision_id
  AND revision.artwork_id=line.artwork_id
  AND revision.content_hash=NEW.artwork_revision_hash
 JOIN catalog_membership_revision_bindings binding
  ON binding.membership_id=NEW.membership_id
  AND binding.storefront_id=context.storefront_id
  AND binding.membership_content_version=NEW.membership_content_version
  AND binding.membership_content_hash=NEW.membership_content_hash
  AND binding.artwork_revision_id=NEW.artwork_revision_id
  AND binding.artwork_revision_hash=NEW.artwork_revision_hash
 WHERE line.quote_id=NEW.quote_id AND line.line_number=NEW.line_number
  AND line.revision_id=NEW.artwork_revision_id
  AND json_type(line.snapshot_json,'$.membership_id')='text'
  AND json_type(line.snapshot_json,'$.membership_content_version')='integer'
  AND json_type(line.snapshot_json,'$.membership_content_hash')='text'
  AND json_type(line.snapshot_json,'$.revision_id')='text'
  AND json_type(line.snapshot_json,'$.content_hash')='text'
  AND json_type(line.snapshot_json,'$.configuration_id')='text'
  AND json_extract(line.snapshot_json,'$.membership_id')=NEW.membership_id
  AND json_extract(line.snapshot_json,'$.membership_content_version')=NEW.membership_content_version
  AND json_extract(line.snapshot_json,'$.membership_content_hash')=NEW.membership_content_hash
  AND json_extract(line.snapshot_json,'$.revision_id')=NEW.artwork_revision_id
  AND json_extract(line.snapshot_json,'$.content_hash')=NEW.artwork_revision_hash
  AND json_extract(line.snapshot_json,'$.configuration_id')=line.configuration_id
)
BEGIN
SELECT RAISE(ABORT,'QUOTE_LINE_ORIGIN_INVALID');
END;

CREATE TRIGGER commerce_quote_line_origin_immutable_update
BEFORE UPDATE ON commerce_quote_line_origins
BEGIN
SELECT RAISE(ABORT,'QUOTE_LINE_ORIGIN_IMMUTABLE');
END;

CREATE TRIGGER commerce_quote_line_origin_immutable_delete
BEFORE DELETE ON commerce_quote_line_origins
BEGIN
SELECT RAISE(ABORT,'QUOTE_LINE_ORIGIN_IMMUTABLE');
END;

CREATE TRIGGER commerce_quote_seal_collision
BEFORE INSERT ON commerce_resource_origin_seals
WHEN EXISTS (
 SELECT 1 FROM commerce_resource_origin_seals prior
 WHERE (prior.resource_type=NEW.resource_type AND prior.resource_id=NEW.resource_id)
  OR prior.binding_id=NEW.binding_id
)
BEGIN
SELECT RAISE(ABORT,'COMMERCE_ORIGIN_SEAL_IMMUTABLE');
END;

CREATE TRIGGER commerce_origin_seal_quarantine_exclusion
BEFORE INSERT ON commerce_resource_origin_seals
WHEN EXISTS (
 SELECT 1 FROM commerce_origin_backfill_exceptions exception
 WHERE (exception.resource_type=NEW.resource_type AND exception.resource_id=NEW.resource_id)
  OR (exception.resource_type='context' AND exception.resource_id=NEW.binding_id)
)
BEGIN
SELECT RAISE(ABORT,'COMMERCE_ORIGIN_QUARANTINED');
END;

CREATE TRIGGER commerce_origin_exception_collision
BEFORE INSERT ON commerce_origin_backfill_exceptions
WHEN EXISTS (
 SELECT 1 FROM commerce_origin_backfill_exceptions prior
 WHERE prior.id=NEW.id
  OR (prior.resource_type=NEW.resource_type AND prior.resource_id=NEW.resource_id)
)
BEGIN
SELECT RAISE(ABORT,'COMMERCE_ORIGIN_EXCEPTION_IMMUTABLE');
END;

CREATE TRIGGER commerce_origin_exception_seal_exclusion
BEFORE INSERT ON commerce_origin_backfill_exceptions
WHEN EXISTS (
 SELECT 1 FROM commerce_resource_origin_seals seal
 WHERE (NEW.resource_type IN ('quote','order')
   AND seal.resource_type=NEW.resource_type AND seal.resource_id=NEW.resource_id)
  OR (NEW.resource_type='context' AND seal.binding_id=NEW.resource_id)
)
BEGIN
SELECT RAISE(ABORT,'COMMERCE_ORIGIN_ALREADY_SEALED');
END;

CREATE TRIGGER commerce_payment_event_exception_link_collision
BEFORE INSERT ON commerce_payment_event_exception_links
WHEN EXISTS (
 SELECT 1 FROM commerce_payment_event_exception_links prior
 WHERE (prior.provider=NEW.provider AND prior.provider_event_id=NEW.provider_event_id)
  OR prior.exception_id=NEW.exception_id
)
BEGIN
SELECT RAISE(ABORT,'COMMERCE_PAYMENT_EVENT_EXCEPTION_LINK_IMMUTABLE');
END;

CREATE TRIGGER commerce_payment_event_exception_link_valid
BEFORE INSERT ON commerce_payment_event_exception_links
WHEN NOT EXISTS (
 SELECT 1
 FROM catalog_payment_events event
 JOIN commerce_origin_backfill_exceptions exception ON exception.id=NEW.exception_id
 WHERE event.provider=NEW.provider AND event.provider_event_id=NEW.provider_event_id
  AND exception.resource_type='payment_event'
  AND json_extract(exception.details_json,'$.event_provider')=event.provider
  AND json_extract(exception.details_json,'$.order_id') IS event.order_id
  AND json_extract(exception.details_json,'$.event_payload_hash')=event.payload_hash
  AND (
   (exception.reason_code='UNBOUND_PARENT' AND (
    event.order_id IS NULL OR NOT EXISTS (
     SELECT 1 FROM commerce_resource_origin_seals seal
     WHERE seal.resource_type='order' AND seal.resource_id=event.order_id
    )
   ))
   OR (exception.reason_code='PAYMENT_PROVIDER_MISMATCH' AND event.order_id IS NOT NULL
    AND EXISTS (
     SELECT 1 FROM commerce_resource_origin_seals seal
     WHERE seal.resource_type='order' AND seal.resource_id=event.order_id
    )
    AND NOT EXISTS (
     SELECT 1 FROM catalog_payment_attempts attempt
     WHERE attempt.order_id=event.order_id AND attempt.provider=event.provider
    )
   )
  )
)
BEGIN
SELECT RAISE(ABORT,'COMMERCE_PAYMENT_EVENT_EXCEPTION_LINK_INVALID');
END;

CREATE TRIGGER commerce_payment_event_exception_link_immutable_update
BEFORE UPDATE ON commerce_payment_event_exception_links
BEGIN
SELECT RAISE(ABORT,'COMMERCE_PAYMENT_EVENT_EXCEPTION_LINK_IMMUTABLE');
END;

CREATE TRIGGER commerce_payment_event_exception_link_immutable_delete
BEFORE DELETE ON commerce_payment_event_exception_links
BEGIN
SELECT RAISE(ABORT,'COMMERCE_PAYMENT_EVENT_EXCEPTION_LINK_IMMUTABLE');
END;

CREATE TRIGGER commerce_quote_seal_complete
BEFORE INSERT ON commerce_resource_origin_seals
WHEN NEW.resource_type='quote' AND (
 NOT EXISTS (
  SELECT 1 FROM commerce_context_bindings context
  JOIN commerce_storefronts storefront
   ON storefront.id=context.storefront_id AND storefront.storefront_key='CATHOLIC_CHRISTIAN'
  WHERE context.id=NEW.binding_id AND context.resource_type='quote' AND context.resource_id=NEW.resource_id
 )
 OR NOT EXISTS (SELECT 1 FROM catalog_quotes quote WHERE quote.id=NEW.resource_id)
 OR EXISTS (
  SELECT 1 FROM catalog_quotes quote
  WHERE quote.id=NEW.resource_id
   AND (typeof(quote.merchandise_cents)<>'integer' OR quote.merchandise_cents NOT BETWEEN 0 AND 9007199254740991)
 )
 OR NEW.line_count<>(SELECT count(*) FROM catalog_quote_lines line WHERE line.quote_id=NEW.resource_id)
 OR NEW.line_count<>(SELECT count(*) FROM commerce_quote_line_origins origin WHERE origin.quote_id=NEW.resource_id)
 OR (SELECT coalesce(min(line.line_number),-1) FROM catalog_quote_lines line WHERE line.quote_id=NEW.resource_id)<>0
 OR (SELECT coalesce(max(line.line_number),-1) FROM catalog_quote_lines line WHERE line.quote_id=NEW.resource_id)<>NEW.line_count-1
 OR EXISTS (
  SELECT 1 FROM catalog_quote_lines line
  WHERE line.quote_id=NEW.resource_id
   AND (
    typeof(line.line_number)<>'integer' OR line.line_number<0 OR
    typeof(line.quantity)<>'integer' OR line.quantity NOT BETWEEN 1 AND 99 OR
    typeof(line.unit_price_cents)<>'integer' OR line.unit_price_cents NOT BETWEEN 0 AND 9007199254740991 OR
    typeof(line.line_total_cents)<>'integer' OR line.line_total_cents NOT BETWEEN 0 AND 9007199254740991 OR
    line.unit_price_cents*line.quantity>9007199254740991 OR
    line.line_total_cents<>line.unit_price_cents*line.quantity
   )
 )
 OR (SELECT quote.merchandise_cents FROM catalog_quotes quote WHERE quote.id=NEW.resource_id)<>
     (SELECT coalesce(total(line.line_total_cents),0) FROM catalog_quote_lines line WHERE line.quote_id=NEW.resource_id)
 OR EXISTS (
  SELECT 1 FROM catalog_quotes quote
  WHERE quote.id=NEW.resource_id
   AND (quote.status IN ('ready','consumed') OR quote.grand_total_cents IS NOT NULL)
   AND (
     typeof(quote.shipping_cents)<>'integer' OR quote.shipping_cents NOT BETWEEN 0 AND 9007199254740991 OR
     typeof(quote.handling_cents)<>'integer' OR quote.handling_cents NOT BETWEEN 0 AND 9007199254740991 OR
     typeof(quote.tax_cents)<>'integer' OR quote.tax_cents NOT BETWEEN 0 AND 9007199254740991 OR
     typeof(quote.grand_total_cents)<>'integer' OR quote.grand_total_cents NOT BETWEEN 0 AND 9007199254740991 OR
    quote.grand_total_cents<>quote.merchandise_cents+quote.shipping_cents+quote.handling_cents+quote.tax_cents
   )
 )
 OR EXISTS (
  SELECT 1 FROM catalog_quote_lines line
  WHERE line.quote_id=NEW.resource_id AND NOT EXISTS (
   SELECT 1 FROM commerce_quote_line_origins origin
   WHERE origin.quote_id=line.quote_id AND origin.line_number=line.line_number
  )
 )
)
BEGIN
SELECT RAISE(ABORT,'QUOTE_ORIGIN_INCOMPLETE');
END;

CREATE TRIGGER commerce_order_seal_complete
BEFORE INSERT ON commerce_resource_origin_seals
WHEN NEW.resource_type='order' AND (
 NOT EXISTS (
  SELECT 1
  FROM catalog_orders ordered
  JOIN catalog_quotes quote
   ON quote.id=ordered.quote_id
   AND quote.status IN ('ready','consumed')
   AND quote.currency=ordered.currency
   AND quote.merchandise_cents=ordered.merchandise_cents
   AND quote.shipping_cents=ordered.shipping_cents
   AND quote.handling_cents=ordered.handling_cents
   AND quote.tax_cents=ordered.tax_cents
   AND quote.grand_total_cents=ordered.grand_total_cents
  JOIN commerce_context_bindings order_context
   ON order_context.id=NEW.binding_id
   AND order_context.resource_type='order'
   AND order_context.resource_id=ordered.id
  JOIN commerce_storefronts storefront
   ON storefront.id=order_context.storefront_id
   AND storefront.storefront_key='CATHOLIC_CHRISTIAN'
  JOIN commerce_context_bindings quote_context
   ON quote_context.resource_type='quote'
   AND quote_context.resource_id=ordered.quote_id
   AND quote_context.storefront_id=order_context.storefront_id
  JOIN commerce_resource_origin_seals quote_seal
   ON quote_seal.resource_type='quote'
   AND quote_seal.resource_id=ordered.quote_id
   AND quote_seal.binding_id=quote_context.id
   AND quote_seal.line_count=NEW.line_count
  WHERE ordered.id=NEW.resource_id
 )
 OR NEW.line_count<>(SELECT count(*) FROM catalog_order_lines line WHERE line.order_id=NEW.resource_id)
 OR NEW.line_count<>(SELECT count(*) FROM commerce_order_line_origins origin WHERE origin.order_id=NEW.resource_id)
 OR NEW.line_count<>(
  SELECT count(*) FROM catalog_quote_lines quote_line
  JOIN catalog_orders ordered ON ordered.quote_id=quote_line.quote_id
  WHERE ordered.id=NEW.resource_id
 )
 OR (SELECT coalesce(min(line.line_number),-1) FROM catalog_order_lines line WHERE line.order_id=NEW.resource_id)<>0
 OR (SELECT coalesce(max(line.line_number),-1) FROM catalog_order_lines line WHERE line.order_id=NEW.resource_id)<>NEW.line_count-1
 OR (SELECT coalesce(min(quote_line.line_number),-1) FROM catalog_quote_lines quote_line
     JOIN catalog_orders ordered ON ordered.quote_id=quote_line.quote_id WHERE ordered.id=NEW.resource_id)<>0
 OR (SELECT coalesce(max(quote_line.line_number),-1) FROM catalog_quote_lines quote_line
     JOIN catalog_orders ordered ON ordered.quote_id=quote_line.quote_id WHERE ordered.id=NEW.resource_id)<>NEW.line_count-1
 OR EXISTS (
  SELECT 1 FROM catalog_order_lines line
  WHERE line.order_id=NEW.resource_id AND NOT EXISTS (
   SELECT 1 FROM commerce_order_line_origins origin
   WHERE origin.order_id=line.order_id AND origin.line_number=line.line_number
  )
 )
 OR EXISTS (
  SELECT 1
  FROM catalog_payment_events event
  JOIN commerce_payment_event_exception_links link
   ON link.provider=event.provider AND link.provider_event_id=event.provider_event_id
  JOIN commerce_origin_backfill_exceptions exception ON exception.id=link.exception_id
  WHERE event.order_id=NEW.resource_id AND exception.reason_code='UNBOUND_PARENT'
 )
)
BEGIN
SELECT RAISE(ABORT,'ORDER_ORIGIN_INCOMPLETE');
END;

CREATE TRIGGER commerce_origin_seal_immutable_update
BEFORE UPDATE ON commerce_resource_origin_seals
BEGIN
SELECT RAISE(ABORT,'COMMERCE_ORIGIN_SEAL_IMMUTABLE');
END;

CREATE TRIGGER commerce_origin_seal_immutable_delete
BEFORE DELETE ON commerce_resource_origin_seals
BEGIN
SELECT RAISE(ABORT,'COMMERCE_ORIGIN_SEAL_IMMUTABLE');
END;

CREATE TRIGGER catalog_order_origin_context_required
BEFORE INSERT ON catalog_orders
WHEN NOT EXISTS (
 SELECT 1
 FROM commerce_context_bindings order_context
 JOIN commerce_context_bindings quote_context
  ON quote_context.resource_type='quote'
  AND quote_context.resource_id=NEW.quote_id
  AND quote_context.storefront_id=order_context.storefront_id
 JOIN commerce_resource_origin_seals quote_seal
  ON quote_seal.resource_type='quote'
  AND quote_seal.resource_id=NEW.quote_id
  AND quote_seal.binding_id=quote_context.id
 JOIN catalog_quotes quote ON quote.id=NEW.quote_id
 WHERE order_context.resource_type='order' AND order_context.resource_id=NEW.id
  AND quote.status='ready'
  AND quote.currency=NEW.currency
  AND quote.merchandise_cents=NEW.merchandise_cents
  AND quote.shipping_cents=NEW.shipping_cents
  AND quote.handling_cents=NEW.handling_cents
  AND quote.tax_cents=NEW.tax_cents
  AND quote.grand_total_cents=NEW.grand_total_cents
  AND quote_seal.line_count=(SELECT count(*) FROM catalog_quote_lines line WHERE line.quote_id=NEW.quote_id)
  AND quote_seal.line_count=(SELECT count(*) FROM commerce_quote_line_origins origin WHERE origin.quote_id=NEW.quote_id)
)
BEGIN
SELECT RAISE(ABORT,'ORDER_ORIGIN_CONTEXT_REQUIRED');
END;

CREATE TRIGGER catalog_order_line_origin_context
BEFORE INSERT ON catalog_order_lines
WHEN NOT EXISTS (
 SELECT 1
 FROM catalog_orders ordered
 JOIN catalog_quote_lines quote_line
  ON quote_line.quote_id=ordered.quote_id AND quote_line.line_number=NEW.line_number
 JOIN commerce_quote_line_origins quote_origin
  ON quote_origin.quote_id=quote_line.quote_id AND quote_origin.line_number=quote_line.line_number
 JOIN commerce_context_bindings order_context
  ON order_context.resource_type='order' AND order_context.resource_id=ordered.id
 JOIN commerce_context_bindings quote_context
  ON quote_context.resource_type='quote' AND quote_context.resource_id=ordered.quote_id
  AND quote_context.storefront_id=order_context.storefront_id
 JOIN commerce_resource_origin_seals quote_seal
  ON quote_seal.resource_type='quote' AND quote_seal.resource_id=ordered.quote_id
  AND quote_seal.binding_id=quote_context.id
 WHERE ordered.id=NEW.order_id
  AND quote_line.artwork_id IS NEW.artwork_id
  AND quote_line.configuration_id IS NEW.configuration_id
  AND quote_line.quantity IS NEW.quantity
  AND quote_line.unit_price_cents IS NEW.unit_price_cents
  AND quote_line.line_total_cents IS NEW.line_total_cents
  AND quote_line.snapshot_json IS NEW.snapshot_json
)
BEGIN
SELECT RAISE(ABORT,'ORDER_LINE_ORIGIN_INVALID');
END;

CREATE TRIGGER commerce_order_line_origin_collision
BEFORE INSERT ON commerce_order_line_origins
WHEN EXISTS (
 SELECT 1 FROM commerce_order_line_origins prior
 WHERE prior.order_id=NEW.order_id AND prior.line_number=NEW.line_number
)
BEGIN
SELECT RAISE(ABORT,'ORDER_LINE_ORIGIN_IMMUTABLE');
END;

CREATE TRIGGER commerce_order_line_origin_context
BEFORE INSERT ON commerce_order_line_origins
WHEN NOT EXISTS (
 SELECT 1
 FROM catalog_orders ordered
 JOIN catalog_order_lines order_line
  ON order_line.order_id=ordered.id AND order_line.line_number=NEW.line_number
 JOIN catalog_quote_lines quote_line
  ON quote_line.quote_id=ordered.quote_id AND quote_line.line_number=NEW.quote_line_number
 JOIN commerce_quote_line_origins quote_origin
  ON quote_origin.quote_id=quote_line.quote_id AND quote_origin.line_number=quote_line.line_number
 JOIN commerce_context_bindings order_context
  ON order_context.resource_type='order' AND order_context.resource_id=ordered.id
 JOIN commerce_context_bindings quote_context
  ON quote_context.resource_type='quote' AND quote_context.resource_id=ordered.quote_id
  AND quote_context.storefront_id=order_context.storefront_id
 WHERE ordered.id=NEW.order_id AND ordered.quote_id=NEW.quote_id
  AND order_line.line_number=quote_line.line_number
  AND order_line.artwork_id IS quote_line.artwork_id
  AND order_line.configuration_id IS quote_line.configuration_id
  AND order_line.quantity IS quote_line.quantity
  AND order_line.unit_price_cents IS quote_line.unit_price_cents
  AND order_line.line_total_cents IS quote_line.line_total_cents
  AND order_line.snapshot_json IS quote_line.snapshot_json
)
BEGIN
SELECT RAISE(ABORT,'ORDER_LINE_ORIGIN_INVALID');
END;

CREATE TRIGGER commerce_order_line_origin_immutable_update
BEFORE UPDATE ON commerce_order_line_origins
BEGIN
SELECT RAISE(ABORT,'ORDER_LINE_ORIGIN_IMMUTABLE');
END;

CREATE TRIGGER commerce_order_line_origin_immutable_delete
BEFORE DELETE ON commerce_order_line_origins
BEGIN
SELECT RAISE(ABORT,'ORDER_LINE_ORIGIN_IMMUTABLE');
END;

CREATE TRIGGER catalog_quote_consumption_origin_required
BEFORE UPDATE OF status ON catalog_quotes
WHEN NEW.status='consumed' AND OLD.status<>NEW.status AND NOT EXISTS (
 SELECT 1
 FROM commerce_resource_origin_seals quote_seal
 JOIN commerce_context_bindings quote_context
  ON quote_context.id=quote_seal.binding_id
  AND quote_context.resource_type='quote' AND quote_context.resource_id=NEW.id
 JOIN catalog_orders ordered ON ordered.quote_id=NEW.id
 JOIN commerce_context_bindings order_context
  ON order_context.resource_type='order' AND order_context.resource_id=ordered.id
  AND order_context.storefront_id=quote_context.storefront_id
 JOIN commerce_resource_origin_seals order_seal
  ON order_seal.resource_type='order' AND order_seal.resource_id=ordered.id
  AND order_seal.binding_id=order_context.id
 WHERE quote_seal.resource_type='quote' AND quote_seal.resource_id=NEW.id
)
BEGIN
SELECT RAISE(ABORT,'QUOTE_ORIGIN_UNSEALED');
END;

CREATE TRIGGER catalog_order_origin_required_update
BEFORE UPDATE ON catalog_orders
WHEN NOT EXISTS (
 SELECT 1 FROM commerce_resource_origin_seals seal
 JOIN commerce_context_bindings context ON context.id=seal.binding_id
 WHERE seal.resource_type='order' AND seal.resource_id=OLD.id
  AND context.resource_type='order' AND context.resource_id=OLD.id
)
 OR NEW.id IS NOT OLD.id
 OR NEW.order_number IS NOT OLD.order_number
 OR NEW.quote_id IS NOT OLD.quote_id
 OR NEW.idempotency_key IS NOT OLD.idempotency_key
 OR NEW.currency IS NOT OLD.currency
 OR NEW.merchandise_cents IS NOT OLD.merchandise_cents
 OR NEW.shipping_cents IS NOT OLD.shipping_cents
 OR NEW.handling_cents IS NOT OLD.handling_cents
 OR NEW.tax_cents IS NOT OLD.tax_cents
 OR NEW.grand_total_cents IS NOT OLD.grand_total_cents
 OR NEW.created_at IS NOT OLD.created_at
BEGIN
SELECT RAISE(ABORT,'ORDER_ORIGIN_UNSEALED');
END;

CREATE TRIGGER catalog_order_origin_immutable_delete
BEFORE DELETE ON catalog_orders
BEGIN
SELECT RAISE(ABORT,'ORDER_ORIGIN_RETAINED');
END;

CREATE TRIGGER catalog_reservation_origin_required_insert
BEFORE INSERT ON catalog_inventory_reservations
WHEN NOT EXISTS (
 SELECT 1 FROM commerce_resource_origin_seals seal
 WHERE seal.resource_type='order' AND seal.resource_id=NEW.order_id
)
BEGIN
SELECT RAISE(ABORT,'ORDER_ORIGIN_UNSEALED');
END;

CREATE TRIGGER catalog_reservation_origin_required_update
BEFORE UPDATE ON catalog_inventory_reservations
WHEN NOT EXISTS (
 SELECT 1 FROM commerce_resource_origin_seals seal
 WHERE seal.resource_type='order' AND seal.resource_id=OLD.order_id
)
BEGIN
SELECT RAISE(ABORT,'ORDER_ORIGIN_UNSEALED');
END;

CREATE TRIGGER catalog_payment_attempt_origin_required_insert
BEFORE INSERT ON catalog_payment_attempts
WHEN NOT EXISTS (
 SELECT 1 FROM commerce_resource_origin_seals seal
 WHERE seal.resource_type='order' AND seal.resource_id=NEW.order_id
)
BEGIN
SELECT RAISE(ABORT,'ORDER_ORIGIN_UNSEALED');
END;

CREATE TRIGGER catalog_payment_attempt_origin_required_update
BEFORE UPDATE ON catalog_payment_attempts
WHEN NOT EXISTS (
 SELECT 1 FROM commerce_resource_origin_seals seal
 WHERE seal.resource_type='order' AND seal.resource_id=OLD.order_id
)
BEGIN
SELECT RAISE(ABORT,'ORDER_ORIGIN_UNSEALED');
END;

CREATE TRIGGER catalog_payment_attempt_event_exception_conflict
BEFORE INSERT ON catalog_payment_attempts
WHEN EXISTS (
 SELECT 1
 FROM catalog_payment_events event
 JOIN commerce_payment_event_exception_links link
  ON link.provider=event.provider AND link.provider_event_id=event.provider_event_id
 JOIN commerce_origin_backfill_exceptions exception ON exception.id=link.exception_id
 WHERE event.order_id=NEW.order_id AND event.provider=NEW.provider
  AND exception.reason_code='PAYMENT_PROVIDER_MISMATCH'
)
BEGIN
SELECT RAISE(ABORT,'PAYMENT_EVENT_EXCEPTION_IMMUTABLE');
END;

CREATE TRIGGER catalog_payment_event_origin_collision
BEFORE INSERT ON catalog_payment_events
WHEN EXISTS (
 SELECT 1 FROM catalog_payment_events prior
 WHERE prior.provider=NEW.provider AND prior.provider_event_id=NEW.provider_event_id
)
BEGIN
SELECT RAISE(ABORT,'PAYMENT_EVENT_IMMUTABLE');
END;

CREATE TRIGGER catalog_payment_event_origin_required_insert
BEFORE INSERT ON catalog_payment_events
WHEN NEW.order_id IS NULL OR NOT EXISTS (
 SELECT 1
 FROM commerce_resource_origin_seals seal
 JOIN catalog_payment_attempts attempt
  ON attempt.order_id=seal.resource_id AND attempt.provider=NEW.provider
 WHERE seal.resource_type='order' AND seal.resource_id=NEW.order_id
)
BEGIN
SELECT RAISE(ABORT,'PAYMENT_ORIGIN_UNSEALED');
END;

CREATE TRIGGER catalog_payment_event_origin_immutable_update
BEFORE UPDATE ON catalog_payment_events
BEGIN
SELECT RAISE(ABORT,'PAYMENT_EVENT_IMMUTABLE');
END;

CREATE TRIGGER catalog_payment_event_origin_immutable_delete
BEFORE DELETE ON catalog_payment_events
BEGIN
SELECT RAISE(ABORT,'PAYMENT_EVENT_IMMUTABLE');
END;

CREATE TRIGGER commerce_origin_exception_immutable_update
BEFORE UPDATE ON commerce_origin_backfill_exceptions
BEGIN
SELECT RAISE(ABORT,'COMMERCE_ORIGIN_EXCEPTION_IMMUTABLE');
END;

CREATE TRIGGER commerce_origin_exception_immutable_delete
BEFORE DELETE ON commerce_origin_backfill_exceptions
BEGIN
SELECT RAISE(ABORT,'COMMERCE_ORIGIN_EXCEPTION_IMMUTABLE');
END;

CREATE UNIQUE INDEX commerce_origin_schema_v1
ON commerce_resource_origin_seals(resource_type,resource_id,evidence_hash);
