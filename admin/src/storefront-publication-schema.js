export const WORKFLOW_EVENT_INDEX = 'catalog_membership_event_member';

export const WORKFLOW_OBJECTS = Object.freeze({
  table: Object.freeze([
    'catalog_membership_revision_bindings', 'catalog_membership_transition_commands',
    'catalog_membership_transition_events'
  ]),
  trigger: Object.freeze([
    'commerce_hebrew_membership_requires_approval', 'commerce_hebrew_membership_state_approval_guard',
    'commerce_hebrew_membership_update_requires_approval',
    'catalog_membership_artwork_immutable', 'catalog_membership_media_owner_update',
    'catalog_membership_bound_content_immutable', 'catalog_membership_sale_elevation_guard',
    'catalog_membership_bound_media_insert',
    'catalog_membership_bound_media_update', 'catalog_membership_bound_media_delete',
    'catalog_bound_media_asset_insert_guard', 'catalog_bound_media_asset_update',
    'catalog_bound_media_asset_delete', 'catalog_bound_media_object_insert_guard',
    'catalog_bound_media_object_insert_conflict', 'catalog_bound_media_object_delete',
    'catalog_quote_insert_conflict', 'catalog_quote_immutable_update', 'catalog_quote_immutable_delete',
    'catalog_quote_line_insert_conflict', 'catalog_quote_line_insert_closed',
    'catalog_quote_line_immutable_update', 'catalog_quote_line_immutable_delete',
    'catalog_order_line_insert_conflict', 'catalog_order_line_quote_guard', 'catalog_order_line_insert_closed',
    'catalog_order_line_immutable_update', 'catalog_order_line_immutable_delete',
    'catalog_reservation_order_lines_complete', 'catalog_payment_attempt_order_lines_complete',
    'catalog_membership_binding_guard', 'catalog_membership_binding_duplicate_guard',
    'catalog_membership_binding_immutable_update', 'catalog_membership_binding_immutable_delete',
    'catalog_membership_transition_request_conflict', 'catalog_membership_transition_context',
    'catalog_membership_publication_readiness_guard',
    'catalog_membership_state_transition_guard', 'catalog_membership_transition_apply',
    'catalog_membership_transition_command_immutable_update', 'catalog_membership_transition_command_immutable_delete',
    'catalog_membership_transition_event_immutable_update', 'catalog_membership_transition_event_immutable_delete',
    'catalog_membership_transition_event_insert_conflict', 'catalog_reservation_insert_conflict',
    'catalog_reservation_identity_immutable', 'catalog_reservation_immutable_delete', 'catalog_reservation_storefront_guard',
    'catalog_order_payment_storefront_guard', 'catalog_payment_attempt_insert_conflict',
    'catalog_payment_attempt_identity_immutable', 'catalog_payment_attempt_immutable_delete',
    'catalog_payment_session_compliance_insert_guard',
    'catalog_payment_session_storefront_insert_guard', 'catalog_payment_session_storefront_guard'
  ]),
  index: Object.freeze([
    'catalog_membership_binding_revision', 'catalog_membership_transition_member',
    'catalog_membership_transition_request', WORKFLOW_EVENT_INDEX
  ])
});

export async function dropWorkflowRepairSentinel(database) {
  if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
  await database.exec(`DROP INDEX IF EXISTS ${WORKFLOW_EVENT_INDEX};`);
}

export async function applyStorefrontPublicationWorkflow(database, workflowSchema, {
  storefrontRepaired = false,
  seoSchema = '',
  republishSchema = '',
  orderingSchema = '',
  schemaReady,
  applyIfMissing
} = {}) {
  if (typeof schemaReady !== 'function' || typeof applyIfMissing !== 'function') {
    throw Error('Catalog migration is required');
  }
  if (typeof workflowSchema !== 'string' || !workflowSchema.trim()) return false;
  const workflowWasReady = await schemaReady(database, WORKFLOW_OBJECTS);
  if (!workflowWasReady && seoSchema.trim()) {
    if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
    await database.exec('DROP INDEX IF EXISTS catalog_membership_seo_schema_v1;');
  }
  if (!workflowWasReady && republishSchema.trim()) {
    if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
    await database.exec('DROP INDEX IF EXISTS catalog_membership_republish_schema_v1;');
  }
  if (!workflowWasReady && orderingSchema.trim()) {
    if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
    await database.exec('DROP INDEX IF EXISTS catalog_storefront_membership_order_schema_v1;');
  }
  return applyIfMissing(database, WORKFLOW_OBJECTS, workflowSchema, storefrontRepaired);
}
