import {
  dropWorkflowRepairSentinel,
  applyStorefrontPublicationWorkflow
} from './storefront-publication-schema.js';

let readiness;
let readinessLevel = 0;
let schemaSnapshots = new WeakMap();
let schemaProofObjects = new WeakMap();
let schemaReadinessProofs = new WeakMap();

// This value is deliberately independent from the isolate bundle version. Bump
// it whenever an existing migration's expected final definition changes without
// adding a new schema level. New additive migrations naturally change the level.
// Rollout contract: the first marker-aware bundle is deployed while admin
// traffic remains disabled, then traffic is enabled only after pre-marker
// requests have drained. Older bundles cannot honor the invalidation generation.
const SCHEMA_READINESS_REVISION = 'nyahsark-schema-readiness-2026-12-15-c';
const SCHEMA_READINESS_TABLE = 'catalog_schema_readiness';
const SCHEMA_UNREADY_REVISION = '!';
const schemaReadinessObjects = {table: [SCHEMA_READINESS_TABLE], index: [], trigger: [], view: []};
// `schema_version` is an application-owned invalidation generation. D1 does
// not authorize SQLite's schema_version PRAGMA through Worker-bound SQL.
const schemaReadinessSql = `
CREATE TABLE IF NOT EXISTS catalog_schema_readiness(
  schema_level INTEGER PRIMARY KEY CHECK(schema_level BETWEEN 1 AND 999),
  schema_revision TEXT NOT NULL CHECK(length(schema_revision) BETWEEN 1 AND 160),
  schema_version INTEGER NOT NULL DEFAULT 0 CHECK(schema_version>=0),
  verified_at INTEGER NOT NULL DEFAULT (unixepoch())
);`;

function missingReadinessTable(error) {
  let current = error;
  for (let depth = 0; current != null && depth < 5; depth += 1) {
    const message = typeof current === 'string' ? current : current?.message;
    const normalized = String(message || '').toLowerCase();
    if (normalized.includes('no such table') && normalized.includes(SCHEMA_READINESS_TABLE)) return true;
    current = typeof current === 'object' ? current.cause : null;
  }
  return false;
}

function readinessRevision(level) {
  return `${SCHEMA_READINESS_REVISION}:level-${level}`;
}

async function markedSchemaReady(database, level, revision) {
  try {
    const row = await database.prepare(
      `SELECT marker.schema_revision,
         CASE WHEN EXISTS (
           SELECT 1 FROM sqlite_master
           WHERE type='index'
             AND name='admin_password_reset_schema_v1'
             AND tbl_name='admin_password_resets'
         ) THEN 1 ELSE 0 END AS admin_password_reset_schema_ready
       FROM catalog_schema_readiness marker
       WHERE marker.schema_level=?`
    ).bind(level).first();
    if (row?.schema_revision !== revision) return {ready: false, proof: undefined};
    if (row.admin_password_reset_schema_ready !== 0 && row.admin_password_reset_schema_ready !== 1) {
      throw Error('Catalog schema readiness proof is invalid');
    }
    const proof = Object.freeze({});
    schemaReadinessProofs.set(proof, Object.freeze({
      database,
      adminPasswordResetSchemaReady: row.admin_password_reset_schema_ready === 1
    }));
    return {ready: true, proof};
  } catch (error) {
    // A legacy database has no marker table yet. Only that exact condition may
    // fall back to the full inventory; quota and transient failures propagate.
    if (missingReadinessTable(error)) return {ready: false, proof: undefined};
    throw error;
  }
}

export function schemaProofIncludesAdminPasswordReset(database, proof) {
  const readinessProof = schemaReadinessProofs.get(proof);
  return readinessProof?.database === database
    && readinessProof.adminPasswordResetSchemaReady === true;
}

async function invalidateDurableSchemaReadiness(database) {
  try {
    const statement = database.prepare(
      `UPDATE catalog_schema_readiness
       SET schema_revision=?,schema_version=schema_version+1,verified_at=unixepoch()`
    ).bind(SCHEMA_UNREADY_REVISION);
    if (typeof statement.run !== 'function') throw Error('Catalog schema readiness invalidation is unavailable');
    await statement.run();
  } catch (error) {
    // The first bootstrap necessarily performs DDL before the additive marker
    // table exists. Once present, every schema write must invalidate it first.
    if (missingReadinessTable(error)) return;
    throw error;
  }
}

function recordSchemaProof(database, objects) {
  const proof = schemaProofObjects.get(database);
  if (!proof) return;
  for (const [type, names] of Object.entries(objects || {})) {
    let expected = proof.get(type);
    if (!expected) {
      expected = new Set();
      proof.set(type, expected);
    }
    for (const name of names || []) expected.add(name);
  }
}

function snapshotContains(snapshot, objects) {
  return Object.entries(objects).every(([type, names]) => {
    const available = snapshot.get(type);
    return [...names].every((name) => available?.has(name));
  });
}

async function sealSchemaReadiness(database, level, revision) {
  await applyIfMissing(database, schemaReadinessObjects, schemaReadinessSql);
  const initial = database.prepare(
    `INSERT OR IGNORE INTO catalog_schema_readiness(schema_level,schema_revision,schema_version,verified_at)
     VALUES(?,?,0,unixepoch())`
  ).bind(level, SCHEMA_UNREADY_REVISION);
  if (typeof initial.run !== 'function') throw Error('Catalog schema readiness marker is unavailable');
  await initial.run();
  const generationRow = await database.prepare(
    `SELECT marker.schema_version AS invalidation_version
     FROM catalog_schema_readiness marker
     WHERE marker.schema_level=?`
  ).bind(level).first();
  const invalidationVersion = Number(generationRow?.invalidation_version);
  if (!Number.isSafeInteger(invalidationVersion) || invalidationVersion < 0) {
    throw Error('Catalog schema invalidation generation is invalid');
  }
  // Every object set checked during this bootstrap is re-proved against one
  // fresh post-DDL inventory before the durable marker can be written.
  invalidateSchemaSnapshot(database);
  const snapshot = await schemaSnapshot(database);
  const proof = schemaProofObjects.get(database);
  if (!proof || !snapshotContains(snapshot, proof)) throw Error('Catalog schema final proof failed');
  const statement = database.prepare(
    `UPDATE catalog_schema_readiness
     SET schema_revision=?,verified_at=unixepoch()
     WHERE schema_level=? AND schema_version=?`
  ).bind(revision, level, invalidationVersion);
  if (typeof statement.run !== 'function') throw Error('Catalog schema readiness marker is unavailable');
  const result = await statement.run();
  const changes = Number(result?.meta?.changes ?? result?.changes);
  if (changes !== 1) throw Error('Catalog schema changed during final proof');
}

function d1MigrationStatements(sql) {
  if (typeof sql !== 'string') throw Error('Migration SQL is required');
  const statements = [];
  let current = [];
  let trigger = false;
  let triggerCaseDepth = 0;
  for (const rawLine of sql.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('--')) continue;
    if (!current.length) {
      trigger = /^CREATE\s+TRIGGER\b/i.test(line);
      triggerCaseDepth = 0;
    }
    current.push(line);
    let complete = /;\s*$/.test(line);
    if (trigger) {
      const syntax = line.replace(/'(?:''|[^'])*'/g, "''");
      const caseCount = syntax.match(/\bCASE\b/gi)?.length || 0;
      const endCount = syntax.match(/\bEND\b/gi)?.length || 0;
      const singleLineBody = triggerCaseDepth === 0
        && /\bBEGIN\b.*\bEND;\s*$/i.test(syntax)
        && endCount > caseCount;
      if ((/^END;$/i.test(syntax) && triggerCaseDepth === 0) || singleLineBody) {
        complete = true;
      } else {
        triggerCaseDepth += caseCount - endCount;
        complete = false;
      }
    }
    if (complete) {
      statements.push(current.join(' '));
      current = [];
      trigger = false;
      triggerCaseDepth = 0;
    }
  }
  if (current.length) throw Error('Migration contains an incomplete statement');
  return statements;
}

export function d1MigrationScript(sql) {
  return d1MigrationStatements(sql).join('\n');
}

async function schemaSnapshot(database) {
  // A ready level-156 cold start used to issue separate sqlite_master counts
  // for every object type at every migration level. One isolate-local
  // inventory provides the same exact name/type proof and is discarded before
  // every schema write, so repairs still require a fresh post-write read.
  let pending = schemaSnapshots.get(database);
  if (!pending) {
    pending = (async () => {
      const result = await database.prepare(
        `SELECT type,name,
           CASE WHEN type='trigger' AND name='commerce_server_cart_quote_checkout_source_guard'
             THEN sql ELSE NULL END AS repair_sql
         FROM sqlite_master
         WHERE name NOT LIKE 'sqlite_%' AND type IN ('table','index','trigger','view')`
      ).all();
      const rows = Array.isArray(result) ? result : result?.results;
      if (!Array.isArray(rows)) throw Error('Catalog schema inventory is invalid');
      const snapshot = new Map();
      for (const row of rows) {
        if (!row || typeof row.type !== 'string' || typeof row.name !== 'string') {
          throw Error('Catalog schema inventory is invalid');
        }
        let names = snapshot.get(row.type);
        if (!names) {
          names = new Map();
          snapshot.set(row.type, names);
        }
        names.set(row.name, typeof row.repair_sql === 'string' ? row.repair_sql : null);
      }
      return snapshot;
    })();
    schemaSnapshots.set(database, pending);
  }
  try {
    return await pending;
  } catch (error) {
    if (schemaSnapshots.get(database) === pending) schemaSnapshots.delete(database);
    throw error;
  }
}

function invalidateSchemaSnapshot(database) {
  schemaSnapshots.delete(database);
}

async function schemaReady(database, objects) {
  // Inventory failures are not evidence that objects are absent. Propagate
  // them so a transient D1/quota failure cannot turn into an attempted repair.
  recordSchemaProof(database, objects);
  const snapshot = await schemaSnapshot(database);
  return snapshotContains(snapshot, objects);
}

async function executeSchemaSql(database, sql, markerInvalidated = false) {
  if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
  if (!markerInvalidated) await invalidateDurableSchemaReadiness(database);
  invalidateSchemaSnapshot(database);
  try {
    return await database.exec(sql);
  } finally {
    invalidateSchemaSnapshot(database);
  }
}

const coreObjects = {
  table: [
    'catalog_artworks','catalog_legacy_artwork_links','catalog_artwork_revisions','catalog_artwork_heads',
    'catalog_media_assets','catalog_media_objects','catalog_revision_photos','catalog_store_settings',
    'catalog_packing_profiles','catalog_configurations','catalog_revision_configurations','catalog_inventory',
    'catalog_store_order_state','catalog_store_order','catalog_shipping_services','catalog_supported_destinations',
    'catalog_fulfillment_methods','catalog_upload_sessions','catalog_idempotency_records','catalog_quotes',
    'catalog_quote_lines','catalog_orders','catalog_order_lines','catalog_inventory_reservations',
    'catalog_payment_attempts','catalog_payment_events','catalog_audit_events','catalog_publish_commands',
    'catalog_archive_commands','catalog_restore_commands','catalog_order_commands'
  ],
  trigger: [
    'catalog_revision_cas','catalog_revision_immutable_update','catalog_revision_immutable_delete',
    'catalog_photo_cap','catalog_photo_asset_owner','catalog_photo_head_immutable_insert',
    'catalog_photo_head_immutable_update','catalog_photo_head_immutable_delete','catalog_configuration_owner',
    'catalog_configuration_head_immutable_insert','catalog_configuration_immutable_update',
    'catalog_configuration_immutable_delete','catalog_media_object_immutable_update',
    'catalog_media_object_referenced_delete','catalog_publish_guard','catalog_publish_apply',
    'catalog_archive_guard','catalog_archive_apply','catalog_restore_guard','catalog_restore_apply',
    'catalog_order_guard','catalog_order_apply','catalog_reservation_guard','catalog_reservation_apply',
    'catalog_reservation_transition_guard','catalog_reservation_release','catalog_reservation_commit'
  ],
  index: [
    'catalog_revisions_artwork','catalog_revisions_title','catalog_heads_public','catalog_media_artwork',
    'catalog_revision_one_main','catalog_revision_photos_asset','catalog_store_order_position','catalog_upload_expiry','catalog_quotes_expiry',
    'catalog_reservations_expiry','catalog_audit_artwork'
  ]
};
const commandObjects = {
  table: ['catalog_settings_commands'],
  trigger: ['catalog_settings_guard','catalog_settings_apply'],
  index: []
};
const complianceObjects = {
  table: [
    'catalog_policy_versions','catalog_revision_disclosures','catalog_asset_observations',
    'catalog_compliance_assessments','catalog_review_decisions','catalog_ai_suggestions'
  ],
  trigger: [
    'catalog_disclosure_owner','catalog_disclosure_head_immutable_insert','catalog_disclosure_immutable_update',
    'catalog_disclosure_immutable_delete','catalog_observation_owner','catalog_observation_immutable_update',
    'catalog_observation_immutable_delete','catalog_assessment_owner','catalog_assessment_active_policy_guard','catalog_assessment_immutable_update',
    'catalog_assessment_immutable_delete','catalog_review_approve_guard','catalog_review_active_policy_guard','catalog_review_latest_guard','catalog_review_immutable_update',
    'catalog_review_immutable_delete','catalog_suggestion_owner','catalog_suggestion_immutable_update',
    'catalog_suggestion_immutable_delete','catalog_compliance_publish_guard',
    'catalog_quote_line_compliance_guard','catalog_order_line_compliance_guard',
    'catalog_reservation_compliance_guard','catalog_order_payment_compliance_guard',
    'catalog_payment_session_compliance_guard','catalog_order_payment_state_guard'
  ],
  index: [
    'catalog_asset_observations_lookup','catalog_compliance_revision','catalog_compliance_artwork',
    'catalog_review_assessment','catalog_ai_suggestions_revision'
  ],
  view: ['catalog_compliance_effective']
};
const governanceObjects = {
  table: [
    'catalog_ai_budget_months','catalog_ai_inference_ledger','catalog_listing_price_floors',
    'catalog_review_escalations'
  ],
  trigger: [
    'catalog_ai_reservation_state_guard','catalog_ai_reservation_month_guard','catalog_ai_reservation_action_guard',
    'catalog_ai_reservation_image_cap_guard','catalog_ai_reservation_budget_guard','catalog_ai_reservation_apply',
    'catalog_ai_reconcile_guard','catalog_ai_reconcile_apply','catalog_ai_inference_delete_guard',
    'catalog_listing_price_floor_immutable_update','catalog_listing_price_floor_immutable_delete',
    'catalog_review_escalation_owner','catalog_review_escalation_active_policy_guard',
    'catalog_review_escalation_latest_guard','catalog_review_escalation_unresolved_guard',
    'catalog_review_escalation_seller_clearance_guard',
    'catalog_review_escalation_terminal_guard','catalog_review_escalation_sequence_guard',
    'catalog_review_escalation_immutable_update','catalog_review_escalation_immutable_delete',
    'catalog_review_consultation_guard'
  ],
  index: [
    'catalog_ai_inference_month','catalog_ai_inference_state','catalog_listing_price_floor_lookup',
    'catalog_review_escalation_assessment'
  ]
};
const storefrontObjects = {
  table: [
    'commerce_storefronts','catalog_memberships','catalog_membership_media','catalog_membership_review_queue',
    'catalog_storefront_categories','commerce_storefront_grants','commerce_storefront_carts',
    'commerce_storefront_cart_lines','commerce_storefront_quotes','commerce_context_bindings'
  ],
  trigger: [
    'commerce_hebrew_membership_requires_approval','commerce_hebrew_category_requires_approval',
    'catalog_membership_storefront_immutable','catalog_membership_media_owner',
    'commerce_cart_line_same_storefront','commerce_quote_same_storefront',
    'commerce_context_storefront_immutable','commerce_context_retained'
  ],
  index: [
    'catalog_membership_publication','catalog_membership_one_primary',
    'commerce_cart_one_active','catalog_review_queue_open'
  ]
};
const authoringObjects = {
  table: [
    'catalog_membership_authoring_commands','catalog_membership_authoring_events'
  ],
  trigger: [
    'catalog_membership_authoring_request_conflict','catalog_membership_authoring_context',
    'catalog_membership_authoring_command_immutable_update','catalog_membership_authoring_command_immutable_delete',
    'catalog_membership_authoring_event_insert_conflict','catalog_membership_authoring_completion_guard',
    'catalog_membership_authoring_event_immutable_update','catalog_membership_authoring_event_immutable_delete',
    'catalog_membership_transition_apply'
  ],
  index: [
    'catalog_membership_authoring_member','catalog_membership_authoring_request',
    'catalog_membership_authoring_event_member','catalog_membership_authoring_schema_v1'
  ]
};
const lifecycleObjects = {
  table: [
    'catalog_membership_lifecycle_commands','catalog_membership_lifecycle_events'
  ],
  trigger: [
    'catalog_membership_lifecycle_request_conflict','catalog_membership_lifecycle_context',
    'catalog_membership_lifecycle_command_immutable_update','catalog_membership_lifecycle_command_immutable_delete',
    'catalog_membership_lifecycle_event_insert_conflict','catalog_membership_lifecycle_completion_guard',
    'catalog_membership_lifecycle_event_immutable_update','catalog_membership_lifecycle_event_immutable_delete',
    'catalog_membership_state_transition_guard','catalog_membership_lifecycle_apply'
  ],
  index: [
    'catalog_membership_lifecycle_member','catalog_membership_lifecycle_request',
    'catalog_membership_lifecycle_event_member','catalog_membership_lifecycle_schema_v1'
  ]
};
const orderingObjects = {
  table: [
    'catalog_storefront_membership_order_state','catalog_storefront_membership_order',
    'catalog_storefront_membership_order_commands','catalog_storefront_membership_order_events'
  ],
  trigger: [
    'catalog_storefront_membership_order_insert_conflict','catalog_storefront_membership_order_insert_guard',
    'catalog_storefront_membership_order_identity_immutable',
    'catalog_storefront_membership_order_delete_immutable','catalog_storefront_membership_order_position_guard',
    'catalog_storefront_membership_order_state_insert_conflict',
    'catalog_storefront_membership_order_state_identity_immutable','catalog_storefront_membership_order_state_delete_immutable',
    'catalog_storefront_membership_order_state_version_guard','catalog_storefront_membership_order_request_conflict',
    'catalog_storefront_membership_order_context','catalog_storefront_membership_order_command_immutable_update',
    'catalog_storefront_membership_order_command_immutable_delete',
    'catalog_storefront_membership_order_event_insert_conflict','catalog_storefront_membership_order_event_guard',
    'catalog_storefront_membership_order_event_immutable_update','catalog_storefront_membership_order_event_immutable_delete',
    'catalog_storefront_membership_order_apply','catalog_storefront_membership_order_append'
  ],
  index: [
    'catalog_storefront_membership_order_position','catalog_storefront_membership_order_request',
    'catalog_storefront_membership_order_event_command','catalog_storefront_membership_order_event_version',
    'catalog_storefront_membership_order_event_store',
    'catalog_storefront_membership_order_schema_v1'
  ]
};
const seoObjects = {
  table: [
    'catalog_membership_seo_migration_state','catalog_membership_seo_backfill_candidates',
    'catalog_membership_seo_versions','catalog_membership_seo_heads',
    'catalog_membership_seo_commands','catalog_membership_seo_events',
    'catalog_membership_seo_bindings','catalog_membership_transition_seo_contexts'
  ],
  trigger: [
    'catalog_membership_seo_migration_state_immutable_update','catalog_membership_seo_migration_state_immutable_delete',
    'catalog_membership_seo_candidate_capture_guard','catalog_membership_seo_candidate_immutable_update',
    'catalog_membership_seo_candidate_immutable_delete','catalog_membership_seo_version_text_guard',
    'catalog_membership_seo_version_context','catalog_membership_seo_version_immutable_update',
    'catalog_membership_seo_version_immutable_delete','catalog_membership_seo_command_context',
    'catalog_membership_seo_command_text_guard','catalog_membership_seo_command_request_conflict',
    'catalog_membership_seo_command_immutable_update',
    'catalog_membership_seo_command_immutable_delete','catalog_membership_seo_head_insert_context',
    'catalog_membership_seo_head_update_context','catalog_membership_seo_head_immutable_delete',
    'catalog_membership_seo_event_completion','catalog_membership_seo_event_insert_conflict',
    'catalog_membership_seo_event_immutable_update','catalog_membership_seo_event_immutable_delete',
    'catalog_membership_seo_binding_context','catalog_membership_seo_binding_immutable_update',
    'catalog_membership_seo_binding_immutable_delete','catalog_membership_transition_seo_context_insert',
    'catalog_membership_transition_seo_context_immutable_update','catalog_membership_transition_seo_context_immutable_delete',
    'catalog_membership_transition_seo_required','catalog_membership_transition_event_requires_seo_context',
    'catalog_membership_transition_apply'
  ],
  index: [
    'catalog_membership_seo_version_context','catalog_membership_seo_command_member',
    'catalog_membership_seo_event_member','catalog_membership_seo_binding_store',
    'catalog_membership_seo_schema_v1'
  ]
};
const republishObjects = {
  table: [
    'catalog_membership_republish_commands','catalog_membership_republish_events'
  ],
  trigger: [
    'catalog_membership_republish_request_conflict','catalog_membership_republish_request_scope',
    'catalog_membership_transition_republish_request_scope',
    'catalog_membership_republish_context','catalog_membership_republish_readiness',
    'catalog_membership_republish_command_immutable_update','catalog_membership_republish_command_immutable_delete',
    'catalog_membership_republish_event_conflict','catalog_membership_republish_event_completion',
    'catalog_membership_republish_event_immutable_update','catalog_membership_republish_event_immutable_delete',
    'catalog_membership_state_transition_guard','catalog_membership_republish_apply'
  ],
  index: [
    'catalog_membership_republish_command_member','catalog_membership_republish_event_member',
    'catalog_membership_republish_schema_v1'
  ]
};
const commerceOriginObjects = {
  table: [
    'commerce_quote_line_origins','commerce_order_line_origins',
    'commerce_resource_origin_seals','commerce_origin_backfill_exceptions',
    'commerce_payment_event_exception_links'
  ],
  trigger: [
    'commerce_context_insert_collision','commerce_context_storefront_immutable','commerce_context_retained',
    'catalog_quote_origin_context_required','catalog_quote_line_origin_context','catalog_quote_line_origin_sealed_closed',
    'commerce_quote_line_origin_collision','commerce_quote_line_origin_context',
    'commerce_quote_line_origin_immutable_update','commerce_quote_line_origin_immutable_delete',
    'commerce_quote_seal_collision','commerce_origin_seal_quarantine_exclusion',
    'commerce_origin_exception_collision','commerce_origin_exception_seal_exclusion',
    'commerce_payment_event_exception_link_collision','commerce_payment_event_exception_link_valid',
    'commerce_payment_event_exception_link_immutable_update','commerce_payment_event_exception_link_immutable_delete',
    'commerce_quote_seal_complete','commerce_order_seal_complete',
    'commerce_origin_seal_immutable_update','commerce_origin_seal_immutable_delete',
    'catalog_order_origin_context_required','catalog_order_line_origin_context',
    'commerce_order_line_origin_collision','commerce_order_line_origin_context',
    'commerce_order_line_origin_immutable_update','commerce_order_line_origin_immutable_delete',
    'catalog_quote_consumption_origin_required','catalog_order_origin_required_update',
    'catalog_order_origin_immutable_delete','catalog_reservation_origin_required_insert',
    'catalog_reservation_origin_required_update','catalog_payment_attempt_origin_required_insert',
    'catalog_payment_attempt_origin_required_update','catalog_payment_attempt_event_exception_conflict',
    'catalog_payment_event_origin_collision',
    'catalog_payment_event_origin_required_insert',
    'catalog_payment_event_origin_immutable_update','catalog_payment_event_origin_immutable_delete',
    'commerce_origin_exception_immutable_update','commerce_origin_exception_immutable_delete'
  ],
  index: [
    'commerce_quote_origin_membership','commerce_order_origin_quote',
    'commerce_origin_exception_resource','commerce_origin_exception_once','commerce_origin_schema_v1'
  ]
};
const serverCartObjects = {
  table: [
    'commerce_server_cart_commands','commerce_server_cart_heads',
    'commerce_server_cart_items','commerce_server_cart_events'
  ],
  trigger: [
    'commerce_server_cart_command_collision','commerce_server_cart_command_context',
    'commerce_server_cart_command_update_guard','commerce_server_cart_command_delete_guard',
    'commerce_server_cart_base_insert_guard','commerce_server_cart_base_update_guard',
    'commerce_server_cart_base_delete_guard','commerce_server_cart_legacy_line_insert_guard',
    'commerce_server_cart_legacy_line_update_guard','commerce_server_cart_legacy_line_delete_guard',
    'commerce_server_cart_head_collision','commerce_server_cart_head_context',
    'commerce_server_cart_head_update_guard','commerce_server_cart_head_delete_guard',
    'commerce_server_cart_item_collision','commerce_server_cart_item_context',
    'commerce_server_cart_item_update_guard','commerce_server_cart_item_delete_guard',
    'commerce_server_cart_event_collision','commerce_server_cart_event_context',
    'commerce_server_cart_event_update_guard','commerce_server_cart_event_delete_guard',
    'commerce_server_cart_open_apply','commerce_server_cart_add_apply',
    'commerce_server_cart_set_apply','commerce_server_cart_remove_apply'
  ],
  index: [
    'commerce_server_cart_command_scope','commerce_server_cart_command_version',
    'commerce_server_cart_command_history','commerce_server_cart_item_active_identity',
    'commerce_server_cart_item_manifest','commerce_server_cart_event_history',
    'commerce_server_cart_schema_v1'
  ]
};
const cartQuoteOrderIntentObjects = {
  table: [
    'commerce_server_cart_quote_sources','commerce_server_cart_quote_source_lines',
    'commerce_server_cart_quote_source_seals','commerce_storefront_order_operation_commands',
    'commerce_storefront_order_operation_events'
  ],
  trigger: [
    'commerce_server_cart_quote_source_collision','commerce_server_cart_quote_source_context',
    'commerce_server_cart_quote_source_update_guard','commerce_server_cart_quote_source_delete_guard',
    'commerce_server_cart_quote_source_line_collision','commerce_server_cart_quote_source_line_context',
    'commerce_server_cart_quote_source_line_update_guard','commerce_server_cart_quote_source_line_delete_guard',
    'commerce_server_cart_quote_source_seal_collision','commerce_server_cart_quote_source_seal_context',
    'commerce_server_cart_quote_source_seal_update_guard','commerce_server_cart_quote_source_seal_delete_guard',
    'commerce_server_cart_quote_checkout_source_guard',
    'commerce_server_cart_quote_checkout_source_cart_event_guard',
    'commerce_server_cart_quote_checkout_source_line_timestamp_guard',
    'commerce_server_cart_quote_checkout_source_line_quote_guard',
    'commerce_server_cart_quote_checkout_source_line_item_guard',
    'commerce_server_cart_quote_checkout_source_line_state_guard',
    'commerce_server_cart_quote_checkout_source_line_superseded_guard',
    'commerce_storefront_order_operation_command_collision','commerce_storefront_order_operation_command_context',
    'commerce_storefront_order_operation_command_apply','commerce_storefront_order_operation_command_update_guard',
    'commerce_storefront_order_operation_command_delete_guard','commerce_storefront_order_operation_event_collision',
    'commerce_storefront_order_operation_event_context','commerce_storefront_order_operation_event_update_guard',
    'commerce_storefront_order_operation_event_delete_guard'
  ],
  index: [
    'commerce_server_cart_quote_source_cart','commerce_storefront_order_operation_scope',
    'commerce_cart_quote_order_intent_schema_v1'
  ]
};

const CART_QUOTE_CHECKOUT_SPLIT_MARKER = 'NYAHS_CART_QUOTE_CHECKOUT_SPLIT_V2';
const CART_QUOTE_CHECKOUT_LEGACY_TRIGGER = 'commerce_server_cart_quote_checkout_source_guard';

async function repairOversizedCartQuoteCheckoutGuard(database, cartQuoteOrderIntentSchema) {
  // D1 reparses stored trigger SQL during later schema writes. The original
  // combined checkout guard exceeds D1's expression-depth limit, so repair it
  // atomically before any other bootstrap DDL. Keeping the original trigger
  // name on one shallow replacement preserves rolling old-Worker readiness.
  const snapshot = await schemaSnapshot(database);
  const triggers = snapshot.get('trigger');
  if (!triggers?.has(CART_QUOTE_CHECKOUT_LEGACY_TRIGGER)) return false;
  if (String(triggers.get(CART_QUOTE_CHECKOUT_LEGACY_TRIGGER) || '').includes(CART_QUOTE_CHECKOUT_SPLIT_MARKER)) return false;
  if (typeof cartQuoteOrderIntentSchema !== 'string' || !cartQuoteOrderIntentSchema.trim()) {
    throw Error('Cart quote checkout trigger repair migration is required');
  }
  const statements = d1MigrationStatements(cartQuoteOrderIntentSchema);
  const expectedFirst = `DROP TRIGGER IF EXISTS ${CART_QUOTE_CHECKOUT_LEGACY_TRIGGER};`;
  if (statements[0]?.replace(/\s+/g, ' ').trim() !== expectedFirst) {
    throw Error('Cart quote checkout trigger repair must be the first migration statement');
  }
  if (typeof database.batch !== 'function' || typeof database.prepare !== 'function') {
    throw Error('Atomic cart quote checkout trigger repair is required');
  }
  await applyIfMissing(database, cartQuoteOrderIntentObjects, cartQuoteOrderIntentSchema, true);
  return true;
}

async function orderingDataReady(database) {
  try {
    const row = await database.prepare(`SELECT
      (SELECT count(*) FROM catalog_storefront_membership_order_state) AS state_count,
      count(*) AS invalid_count
    FROM catalog_storefront_membership_order_state state
    WHERE
      (SELECT count(*) FROM catalog_storefront_membership_order ranked WHERE ranked.storefront_id=state.storefront_id)
        <>(SELECT count(*) FROM catalog_memberships membership WHERE membership.storefront_id=state.storefront_id)
      OR NOT EXISTS (
        SELECT 1 FROM catalog_storefront_membership_order_events event WHERE event.storefront_id=state.storefront_id
      )
      OR state.version<>coalesce((
        SELECT max(event.to_version) FROM catalog_storefront_membership_order_events event
        WHERE event.storefront_id=state.storefront_id
      ),-1)
      OR EXISTS (
        SELECT 1 FROM catalog_storefront_membership_order ranked
        LEFT JOIN catalog_memberships membership
          ON membership.id=ranked.membership_id AND membership.storefront_id=ranked.storefront_id
        WHERE ranked.storefront_id=state.storefront_id AND membership.id IS NULL
      )
      OR (SELECT count(DISTINCT ranked.position) FROM catalog_storefront_membership_order ranked WHERE ranked.storefront_id=state.storefront_id)
        <>(SELECT count(*) FROM catalog_storefront_membership_order ranked WHERE ranked.storefront_id=state.storefront_id)
      OR (
        (SELECT count(*) FROM catalog_storefront_membership_order ranked WHERE ranked.storefront_id=state.storefront_id)>0
        AND (
          (SELECT min(ranked.position) FROM catalog_storefront_membership_order ranked WHERE ranked.storefront_id=state.storefront_id)<>0
          OR (SELECT max(ranked.position) FROM catalog_storefront_membership_order ranked WHERE ranked.storefront_id=state.storefront_id)
            <>(SELECT count(*)-1 FROM catalog_storefront_membership_order ranked WHERE ranked.storefront_id=state.storefront_id)
        )
      )`).first();
    return Number(row?.state_count) === 2 && Number(row?.invalid_count) === 0;
  } catch {
    return false;
  }
}

async function applyIfMissing(database, objects, sql, force = false) {
  if (!force && await schemaReady(database, objects)) return false;
  if (typeof database.exec !== 'function' || typeof sql !== 'string' || !sql.trim()) throw Error('Catalog migration is required');
  await invalidateDurableSchemaReadiness(database);
  invalidateSchemaSnapshot(database);
  try {
    try {
      const statements = d1MigrationStatements(sql);
      if (typeof database.batch === 'function' && typeof database.prepare === 'function') {
        // D1 batches are transactional. Keeping table-rebuild migrations in one
        // transaction prevents concurrent cold starts from observing (or
        // mutating) an intermediate schema after the old table has been dropped.
        await database.batch(statements.map((statement) => database.prepare(statement)));
      } else {
        await executeSchemaSql(database, statements.join('\n'), true);
      }
    } finally {
      // A concurrent request in this isolate could have populated an old
      // inventory while the DDL awaited D1. Always force post-write proof.
      invalidateSchemaSnapshot(database);
    }
  } catch (error) {
    // A forced rerun repairs object definitions, not merely object names. If
    // exec rejects before its first statement (or at any later point), the
    // existing names cannot prove that the repaired definitions were applied.
    if (force) throw error;
    // Concurrent cold starts can both observe an absent schema. Treat the
    // second create attempt as successful only after every required object is
    // independently visible; partial migrations still fail closed.
    if (!(await schemaReady(database, objects))) throw error;
  }
  if (!(await schemaReady(database, objects))) throw Error('Catalog migration did not complete');
  return true;
}

const subjectTagObjects = {
  table: ['catalog_membership_subject_tags', 'catalog_subject_tag_commands'],
  trigger: [
    'catalog_subject_tag_context',
    'catalog_subject_tag_command_immutable_update',
    'catalog_subject_tag_command_immutable_delete'
  ],
  index: ['catalog_subject_tag_store', 'catalog_subject_tag_schema_v1']
};

const artisanApplicationObjects = {
  table: ['artisan_applications', 'artisan_application_events'],
  trigger: [
    'artisan_application_immutable_update',
    'artisan_application_event_immutable_update',
    'artisan_application_event_immutable_delete'
  ],
  index: ['artisan_application_status', 'artisan_application_schema_v1']
};

const artisanParticipantObjects = {
  table: ['artisan_participants', 'artisan_participant_commands'],
  trigger: [
    'artisan_participant_command_immutable_update',
    'artisan_participant_command_immutable_delete'
  ],
  index: ['artisan_participant_language', 'artisan_participant_schema_v1']
};

const artisanAssignmentObjects = {
  table: ['artisan_assignments', 'artisan_assignment_commands'],
  trigger: [
    'artisan_assignment_command_immutable_update',
    'artisan_assignment_command_immutable_delete'
  ],
  index: ['artisan_assignment_participant', 'artisan_assignment_schema_v1']
};

const artisanTimeObjects = {
  table: ['artisan_time_entries', 'artisan_time_commands'],
  trigger: [
    'artisan_time_command_immutable_update',
    'artisan_time_command_immutable_delete'
  ],
  index: ['artisan_time_participant', 'artisan_time_schema_v1']
};

const artisanEarningsObjects = {
  table: [
    'artisan_agreements',
    'artisan_agreement_commands',
    'artisan_earnings_entries',
    'artisan_earnings_commands'
  ],
  trigger: [
    'artisan_agreement_command_immutable_update',
    'artisan_agreement_command_immutable_delete',
    'artisan_earnings_command_immutable_update',
    'artisan_earnings_command_immutable_delete'
  ],
  index: ['artisan_earnings_participant', 'artisan_earnings_schema_v1']
};

const artisanSubmissionObjects = {
  table: ['artisan_submissions', 'artisan_qc_reviews', 'artisan_submission_commands'],
  trigger: [
    'artisan_qc_review_immutable_update',
    'artisan_qc_review_immutable_delete',
    'artisan_submission_command_immutable_update',
    'artisan_submission_command_immutable_delete'
  ],
  index: ['artisan_submission_queue', 'artisan_submission_schema_v1']
};

const artisanCoachingObjects = {
  table: ['artisan_help_requests', 'artisan_help_commands'],
  trigger: [
    'artisan_help_command_immutable_update',
    'artisan_help_command_immutable_delete'
  ],
  index: ['artisan_help_participant', 'artisan_help_schema_v1']
};

const offertoryParishObjects = {
  table: ['offertory_parishes', 'offertory_parish_commands'],
  trigger: [
    'offertory_parish_command_immutable_update',
    'offertory_parish_command_immutable_delete'
  ],
  index: ['offertory_parish_directory', 'offertory_parish_schema_v1']
};

const offertoryHomeParishObjects = {
  table: ['offertory_donor_preferences', 'offertory_saved_parishes', 'offertory_preference_commands'],
  trigger: [
    'offertory_preference_command_immutable_update',
    'offertory_preference_command_immutable_delete'
  ],
  index: ['offertory_saved_parish_home', 'offertory_home_parish_schema_v1']
};

const artisanScheduleObjects = {
  table: ['artisan_schedule_entries', 'artisan_schedule_change_requests', 'artisan_schedule_commands'],
  trigger: [
    'artisan_schedule_command_immutable_update',
    'artisan_schedule_command_immutable_delete',
    'artisan_schedule_change_immutable_update',
    'artisan_schedule_change_immutable_delete'
  ],
  index: ['artisan_schedule_participant', 'artisan_schedule_schema_v1']
};

const artisanCatalogBridgeObjects = {
  table: ['artisan_artifacts', 'artisan_catalog_publications', 'artisan_catalog_bridge_commands'],
  trigger: [
    'artisan_catalog_bridge_command_immutable_update',
    'artisan_catalog_bridge_command_immutable_delete'
  ],
  index: ['artisan_catalog_publication_queue', 'artisan_catalog_bridge_schema_v1']
};

const artisanSkillAssessmentObjects = {
  table: ['artisan_skill_assessments', 'artisan_skill_assessment_commands'],
  trigger: [
    'artisan_skill_assessment_command_immutable_update',
    'artisan_skill_assessment_command_immutable_delete'
  ],
  index: ['artisan_skill_assessment_participant', 'artisan_skill_assessment_schema_v1']
};

const offertoryDonationIntentObjects = {
  table: ['offertory_funds', 'offertory_donation_intents', 'offertory_donation_commands'],
  trigger: [
    'offertory_donation_command_immutable_update',
    'offertory_donation_command_immutable_delete',
    'offertory_donation_intent_no_payment_update'
  ],
  index: ['offertory_donation_intent_donor', 'offertory_donation_intent_reference', 'offertory_donation_intent_schema_v1']
};

const artisanAssignmentAbilityObjects = {
  table: ['artisan_assignment_ability_links', 'artisan_assignment_ability_commands'],
  trigger: [
    'artisan_assignment_ability_command_immutable_update',
    'artisan_assignment_ability_command_immutable_delete'
  ],
  index: ['artisan_assignment_ability_assessment', 'artisan_assignment_ability_schema_v1']
};

const rosaryAccountObjects = {
  table: ['rosary_accounts', 'rosary_account_commands'],
  trigger: [
    'rosary_account_command_immutable_update',
    'rosary_account_command_immutable_delete'
  ],
  index: ['rosary_account_subject', 'rosary_account_schema_v1']
};

const artisanInstructionObjects = {
  table: [
    'artisan_assignment_instruction_packs',
    'artisan_assignment_instruction_steps',
    'artisan_assignment_instruction_commands'
  ],
  trigger: [
    'artisan_assignment_instruction_command_immutable_update',
    'artisan_assignment_instruction_command_immutable_delete'
  ],
  index: ['artisan_assignment_instruction_pack_status', 'artisan_assignment_instruction_schema_v1']
};

const rosaryDeviceObjects = {
  table: ['rosary_supported_capabilities', 'rosary_devices', 'rosary_device_commands'],
  trigger: [
    'rosary_device_command_immutable_update',
    'rosary_device_command_immutable_delete'
  ],
  index: ['rosary_device_account', 'rosary_device_schema_v1']
};

const rosaryPrayerObjects = {
  table: ['rosary_prayer_sessions', 'rosary_prayer_commands'],
  trigger: [
    'rosary_prayer_command_immutable_update',
    'rosary_prayer_command_immutable_delete'
  ],
  index: ['rosary_prayer_session_account', 'rosary_prayer_session_schema_v1']
};

const myworksProfileObjects = {
  table: ['myworks_profiles', 'myworks_profile_commands'],
  trigger: [
    'myworks_profile_command_immutable_update',
    'myworks_profile_command_immutable_delete'
  ],
  index: ['myworks_profile_subject', 'myworks_profile_schema_v1']
};

const rosaryReminderObjects = {
  table: ['rosary_reminder_preferences', 'rosary_reminder_commands'],
  trigger: [
    'rosary_reminder_command_immutable_update',
    'rosary_reminder_command_immutable_delete'
  ],
  index: ['rosary_reminder_preference_schema_v1']
};

const myworksPastoralRequestObjects = {
  table: ['myworks_pastoral_requests', 'myworks_pastoral_request_commands'],
  trigger: [
    'myworks_pastoral_request_command_immutable_update',
    'myworks_pastoral_request_command_immutable_delete',
    'myworks_pastoral_request_no_availability_promise'
  ],
  index: ['myworks_pastoral_request_requester', 'myworks_pastoral_request_schema_v1']
};

const myworksChurchObjects = {
  table: ['myworks_participating_churches', 'myworks_participating_church_commands'],
  trigger: [
    'myworks_participating_church_command_immutable_update',
    'myworks_participating_church_command_immutable_delete'
  ],
  index: ['myworks_participating_church_directory', 'myworks_participating_church_schema_v1']
};

const familyInvitationObjects = {
  table: ['family_spaces', 'family_memberships', 'family_invitations', 'family_invitation_commands'],
  trigger: [
    'family_invitation_command_immutable_update',
    'family_invitation_command_immutable_delete'
  ],
  index: ['family_membership_subject', 'family_invitation_invitee', 'family_invitation_schema_v1']
};

const familyPeopleObjects = {
  table: ['family_people', 'family_relationship_versions', 'family_people_commands'],
  trigger: [
    'family_people_command_immutable_update',
    'family_people_command_immutable_delete'
  ],
  index: ['family_people_family', 'family_relationship_family', 'family_people_schema_v1']
};

const myworksPrayerIntentionObjects = {
  table: ['myworks_prayer_intentions', 'myworks_prayer_intention_commands'],
  trigger: [
    'myworks_prayer_intention_command_immutable_update',
    'myworks_prayer_intention_command_immutable_delete'
  ],
  index: ['myworks_prayer_intention_owner', 'myworks_prayer_intention_schema_v1']
};

const familyCalendarObjects = {
  table: ['family_calendar_events', 'family_event_rsvps', 'family_calendar_commands'],
  trigger: [
    'family_calendar_command_immutable_update',
    'family_calendar_command_immutable_delete'
  ],
  index: ['family_calendar_event_family', 'family_calendar_schema_v1']
};

const myworksMercyObjects = {
  table: ['myworks_mercy_opportunities', 'myworks_volunteer_signups', 'myworks_mercy_commands'],
  trigger: [
    'myworks_mercy_command_immutable_update',
    'myworks_mercy_command_immutable_delete'
  ],
  index: ['myworks_mercy_opportunity_status', 'myworks_mercy_schema_v1']
};

const familyForumObjects = {
  table: ['family_posts', 'family_post_comments', 'family_forum_commands'],
  trigger: [
    'family_forum_command_immutable_update',
    'family_forum_command_immutable_delete'
  ],
  index: ['family_forum_post_family', 'family_forum_schema_v1']
};

const rosaryGroupObjects = {
  table: ['rosary_groups', 'rosary_group_memberships', 'rosary_group_commands'],
  trigger: [
    'rosary_group_command_immutable_update',
    'rosary_group_command_immutable_delete'
  ],
  index: ['rosary_group_kind_status', 'rosary_group_schema_v1']
};

const rosaryCoordinatedObjects = {
  table: ['rosary_coordinated_sessions', 'rosary_coordinated_participations', 'rosary_coordinated_commands'],
  trigger: [
    'rosary_coordinated_command_immutable_update',
    'rosary_coordinated_command_immutable_delete',
    'rosary_coordinated_no_enumeration'
  ],
  index: ['rosary_coordinated_session_status', 'rosary_coordinated_schema_v1']
};

const parishAssistanceCategoryObjects = {
  table: ['parish_service_categories', 'parish_service_category_commands'],
  trigger: [
    'parish_service_category_command_immutable_update',
    'parish_service_category_command_immutable_delete'
  ],
  index: ['parish_service_category_tree', 'parish_service_category_schema_v1']
};

const parishAssistanceRequestObjects = {
  table: ['parish_assistance_requests', 'parish_assistance_request_commands'],
  trigger: [
    'parish_assistance_request_command_immutable_update',
    'parish_assistance_request_command_immutable_delete'
  ],
  index: ['parish_assistance_request_requester', 'parish_assistance_request_schema_v1']
};

const vaultProjectObjects = {
  table: ['vault_projects', 'vault_memberships', 'vault_project_commands'],
  trigger: [
    'vault_project_command_immutable_update',
    'vault_project_command_immutable_delete'
  ],
  index: ['vault_membership_subject', 'vault_project_schema_v1']
};

const vaultFolderObjects = {
  table: ['vault_folders', 'vault_folder_commands'],
  trigger: [
    'vault_folder_command_immutable_update',
    'vault_folder_command_immutable_delete'
  ],
  index: ['vault_folder_project', 'vault_folder_schema_v1']
};

const vaultDocumentObjects = {
  table: ['vault_documents', 'vault_document_versions', 'vault_document_commands'],
  trigger: [
    'vault_document_command_immutable_update',
    'vault_document_command_immutable_delete'
  ],
  index: ['vault_document_project', 'vault_document_schema_v1']
};

const vaultSearchObjects = {
  table: ['vault_search_documents', 'vault_search_commands'],
  trigger: [
    'vault_search_command_immutable_update',
    'vault_search_command_immutable_delete'
  ],
  index: ['vault_search_project_title', 'vault_search_schema_v1']
};

const vaultIpObjects = {
  table: ['vault_ip_records', 'vault_ip_commands'],
  trigger: [
    'vault_ip_command_immutable_update',
    'vault_ip_command_immutable_delete'
  ],
  index: ['vault_ip_project_type', 'vault_ip_schema_v1']
};

const vaultApprovalObjects = {
  table: ['vault_approval_runs', 'vault_approval_decisions', 'vault_approval_commands'],
  trigger: [
    'vault_approval_decision_immutable_update',
    'vault_approval_decision_immutable_delete',
    'vault_approval_command_immutable_update',
    'vault_approval_command_immutable_delete'
  ],
  index: ['vault_approval_run_reviewer', 'vault_approval_schema_v1']
};

const vaultArchiveObjects = {
  table: ['vault_archives', 'vault_backup_manifests', 'vault_archive_commands'],
  trigger: [
    'vault_archive_command_immutable_update',
    'vault_archive_command_immutable_delete'
  ],
  index: ['vault_archive_document_state', 'vault_backup_project_state', 'vault_archive_schema_v1']
};

const parishAssignmentObjects = {
  table: ['parish_verified_responders', 'parish_request_assignments', 'parish_assignment_commands'],
  trigger: [
    'parish_assignment_command_immutable_update',
    'parish_assignment_command_immutable_delete'
  ],
  index: ['parish_assignment_request_state', 'parish_assignment_schema_v1']
};

const parishAppointmentObjects = {
  table: ['parish_appointments', 'parish_appointment_commands'],
  trigger: [
    'parish_appointment_command_immutable_update',
    'parish_appointment_command_immutable_delete'
  ],
  index: ['parish_appointment_request_state', 'parish_appointment_schema_v1']
};

const parishNotificationObjects = {
  table: ['parish_notification_deliveries', 'parish_notification_commands'],
  trigger: [
    'parish_notification_command_immutable_update',
    'parish_notification_command_immutable_delete'
  ],
  index: ['parish_notification_request_recipient', 'parish_notification_schema_v1']
};

const parishStatusObjects = {
  table: ['parish_request_status_events', 'parish_status_commands'],
  trigger: [
    'parish_status_command_immutable_update',
    'parish_status_command_immutable_delete'
  ],
  index: ['parish_status_event_request', 'parish_status_schema_v1']
};

const verifiedCommsObjects = {
  table: ['verified_announcements', 'verification_checks', 'impersonation_reviews', 'verified_comms_commands'],
  trigger: [
    'verified_comms_command_immutable_update',
    'verified_comms_command_immutable_delete'
  ],
  index: ['verified_announcement_code', 'verified_comms_schema_v1']
};

const familyArchiveObjects = {
  table: ['family_archive_records', 'family_archive_commands'],
  trigger: [
    'family_archive_command_immutable_update',
    'family_archive_command_immutable_delete'
  ],
  index: ['family_archive_family_type', 'family_archive_schema_v1']
};

const familyReunionObjects = {
  table: [
    'family_reunions',
    'family_reunion_location_proposals',
    'family_reunion_votes',
    'family_reunion_rsvps',
    'family_reunion_commands'
  ],
  trigger: [
    'family_reunion_command_immutable_update',
    'family_reunion_command_immutable_delete'
  ],
  index: ['family_reunion_family_status', 'family_reunion_schema_v1']
};

const myworksLearnObjects = {
  table: ['myworks_educational_resources', 'myworks_testimonies', 'myworks_learn_commands'],
  trigger: [
    'myworks_learn_command_immutable_update',
    'myworks_learn_command_immutable_delete'
  ],
  index: ['myworks_resource_status', 'myworks_testimony_status', 'myworks_learn_schema_v1']
};

const familyExpenseObjects = {
  table: [
    'family_reunion_expenses',
    'family_reunion_expense_shares',
    'family_reunion_expense_commands'
  ],
  trigger: [
    'family_reunion_expense_command_immutable_update',
    'family_reunion_expense_command_immutable_delete'
  ],
  index: ['family_reunion_expense_reunion_status', 'family_reunion_expense_schema_v1']
};

const parishAccessibilityObjects = {
  table: [
    'accessibility_facts',
    'accessible_media',
    'accommodation_requests',
    'parish_accessibility_commands'
  ],
  trigger: [
    'parish_accessibility_command_immutable_update',
    'parish_accessibility_command_immutable_delete'
  ],
  index: [
    'accessibility_fact_parish_status',
    'accessible_media_status',
    'accommodation_request_requester',
    'parish_accessibility_schema_v1'
  ]
};

const familyGovernanceObjects = {
  table: [
    'family_proposals',
    'family_ballots',
    'family_ballot_proposals',
    'family_ballot_votes',
    'family_governance_commands'
  ],
  trigger: [
    'family_governance_command_immutable_update',
    'family_governance_command_immutable_delete'
  ],
  index: ['family_proposal_family_status', 'family_ballot_family_status', 'family_governance_schema_v1']
};

const safeguardingObjects = {
  table: [
    'safeguarding_reports',
    'safeguarding_resources',
    'safeguarding_referrals',
    'safeguarding_commands'
  ],
  trigger: [
    'safeguarding_command_immutable_update',
    'safeguarding_command_immutable_delete'
  ],
  index: ['safeguarding_report_status', 'safeguarding_resource_status', 'safeguarding_schema_v1']
};

const sacramentalRecordsObjects = {
  table: [
    'sacramental_custodians',
    'sacramental_record_requests',
    'sacramental_records_commands'
  ],
  trigger: [
    'sacramental_records_command_immutable_update',
    'sacramental_records_command_immutable_delete'
  ],
  index: [
    'sacramental_custodian_region_status',
    'sacramental_request_requester_status',
    'sacramental_records_schema_v1'
  ]
};

const charityNavigatorObjects = {
  table: [
    'catholic_charities',
    'charity_programs',
    'charity_comparison_snapshots',
    'charity_assistance_inquiries',
    'charity_navigator_commands'
  ],
  trigger: [
    'charity_navigator_command_immutable_update',
    'charity_navigator_command_immutable_delete'
  ],
  index: [
    'catholic_charity_status_focus',
    'charity_program_status_kind',
    'charity_navigator_schema_v1'
  ]
};

const cyberCoachObjects = {
  table: [
    'cyber_learning_modules',
    'cyber_guidance_versions',
    'cyber_check_submissions',
    'cyber_coach_commands'
  ],
  trigger: [
    'cyber_coach_command_immutable_update',
    'cyber_coach_command_immutable_delete'
  ],
  index: [
    'cyber_module_status_topic',
    'cyber_guidance_status_risk',
    'cyber_check_requester_status',
    'cyber_coach_schema_v1'
  ]
};

const supportToolkitObjects = {
  table: [
    'pct_resources',
    'pct_communication_guides',
    'pct_support_requests',
    'support_toolkit_commands'
  ],
  trigger: [
    'support_toolkit_command_immutable_update',
    'support_toolkit_command_immutable_delete'
  ],
  index: [
    'pct_resource_status_kind',
    'pct_guide_status',
    'pct_support_status_region',
    'support_toolkit_schema_v1'
  ]
};

const volunteerComplianceObjects = {
  table: [
    'volunteer_applications',
    'volunteer_training_modules',
    'volunteer_training_completions',
    'volunteer_renewal_notifications',
    'volunteer_compliance_commands'
  ],
  trigger: [
    'volunteer_compliance_command_immutable_update',
    'volunteer_compliance_command_immutable_delete'
  ],
  index: [
    'volunteer_application_subject_status',
    'volunteer_training_status',
    'volunteer_completion_subject',
    'volunteer_compliance_schema_v1'
  ]
};

const factCheckerObjects = {
  table: [
    'fact_claims',
    'authority_sources',
    'fact_reviews',
    'fact_checker_commands'
  ],
  trigger: [
    'fact_checker_command_immutable_update',
    'fact_checker_command_immutable_delete'
  ],
  index: [
    'fact_claim_status',
    'authority_source_status',
    'fact_review_claim_status',
    'fact_checker_schema_v1'
  ]
};

const ethicsResearchObjects = {
  table: [
    'ethics_projects',
    'magisterial_documents',
    'ethics_comparisons',
    'ethics_research_commands'
  ],
  trigger: [
    'ethics_research_command_immutable_update',
    'ethics_research_command_immutable_delete'
  ],
  index: [
    'ethics_project_owner_status',
    'magisterial_document_status',
    'ethics_comparison_project',
    'ethics_research_schema_v1'
  ]
};

const sacramentalSchedulingObjects = {
  table: [
    'sacrament_offerings',
    'sacramental_appointment_requests',
    'sacramental_preparation_items',
    'sacramental_appointment_offers',
    'sacramental_scheduling_commands'
  ],
  trigger: [
    'sacramental_scheduling_command_immutable_update',
    'sacramental_scheduling_command_immutable_delete'
  ],
  index: [
    'sacrament_offering_parish_status',
    'sacramental_appt_request_status',
    'sacramental_prep_request',
    'sacramental_offer_slot',
    'sacramental_scheduling_schema_v1'
  ]
};

const tribunalTrackerObjects = {
  table: [
    'tribunal_cases',
    'tribunal_case_grants',
    'tribunal_documents',
    'tribunal_status_events',
    'tribunal_tracker_commands'
  ],
  trigger: [
    'tribunal_tracker_command_immutable_update',
    'tribunal_tracker_command_immutable_delete'
  ],
  index: [
    'tribunal_case_tribunal_status',
    'tribunal_grant_subject',
    'tribunal_document_case',
    'tribunal_status_case',
    'tribunal_tracker_schema_v1'
  ]
};

const translationObjects = {
  table: [
    'translation_source_documents',
    'translation_projects',
    'translation_segments',
    'translation_terminology_entries',
    'translation_issues',
    'translation_commands'
  ],
  trigger: [
    'translation_command_immutable_update',
    'translation_command_immutable_delete'
  ],
  index: [
    'translation_source_status',
    'translation_project_owner',
    'translation_segment_project',
    'translation_term_version',
    'translation_issue_project',
    'translation_schema_v1'
  ]
};

const healthcareEthicsObjects = {
  table: [
    'health_ethics_projects',
    'healthcare_directives',
    'health_ethics_findings',
    'health_ethics_commands'
  ],
  trigger: [
    'health_ethics_command_immutable_update',
    'health_ethics_command_immutable_delete'
  ],
  index: [
    'health_ethics_project_owner',
    'healthcare_directive_status',
    'health_ethics_finding_project',
    'health_ethics_schema_v1'
  ]
};

const seekerOciaObjects = {
  table: [
    'formation_topics',
    'ocia_programs',
    'formation_plans',
    'ocia_inquiries',
    'seeker_ocia_commands'
  ],
  trigger: [
    'seeker_ocia_command_immutable_update',
    'seeker_ocia_command_immutable_delete'
  ],
  index: [
    'formation_topic_status',
    'ocia_program_region_status',
    'formation_plan_owner',
    'ocia_inquiry_program',
    'seeker_ocia_schema_v1'
  ]
};

const assistanceTriageObjects = {
  table: [
    'assistance_triage_requests',
    'ministry_profiles',
    'triage_decisions',
    'assistance_triage_referrals',
    'assistance_triage_commands'
  ],
  trigger: [
    'assistance_triage_command_immutable_update',
    'assistance_triage_command_immutable_delete'
  ],
  index: [
    'assistance_triage_request_status',
    'ministry_profile_parish',
    'triage_decision_request',
    'assistance_triage_referral_request',
    'assistance_triage_schema_v1'
  ]
};

const disabilityAccommodationObjects = {
  table: [
    'disability_accessibility_profiles',
    'disability_accommodation_requests',
    'disability_accommodation_plans',
    'disability_adapted_resources',
    'disability_accommodation_commands'
  ],
  trigger: [
    'disability_accommodation_command_immutable_update',
    'disability_accommodation_command_immutable_delete'
  ],
  index: [
    'disability_accessibility_profile_owner',
    'disability_accommodation_request_owner',
    'disability_accommodation_plan_request',
    'disability_adapted_resource_status',
    'disability_accommodation_schema_v1'
  ]
};

const financialIntegrityObjects = {
  table: [
    'financial_import_batches',
    'financial_transactions',
    'financial_reports',
    'designated_funds',
    'financial_anomaly_candidates',
    'financial_integrity_commands'
  ],
  trigger: [
    'financial_integrity_command_immutable_update',
    'financial_integrity_command_immutable_delete'
  ],
  index: [
    'financial_batch_org',
    'financial_txn_batch',
    'financial_report_org',
    'designated_fund_org',
    'financial_anomaly_org',
    'financial_integrity_schema_v1'
  ]
};

const ecumenicalResearchObjects = {
  table: [
    'ecumenical_projects',
    'ecumenical_sources',
    'ecumenical_reviews',
    'ecumenical_research_commands'
  ],
  trigger: [
    'ecumenical_research_command_immutable_update',
    'ecumenical_research_command_immutable_delete'
  ],
  index: [
    'ecumenical_project_owner',
    'ecumenical_source_tradition',
    'ecumenical_review_project',
    'ecumenical_research_schema_v1'
  ]
};

const catholicAiLiteracyObjects = {
  table: [
    'ai_literacy_courses',
    'ai_literacy_lessons',
    'ai_literacy_exercises',
    'ai_literacy_attempts',
    'ai_literacy_commands'
  ],
  trigger: [
    'ai_literacy_command_immutable_update',
    'ai_literacy_command_immutable_delete'
  ],
  index: [
    'ai_literacy_course_status',
    'ai_literacy_lesson_course',
    'ai_literacy_exercise_lesson',
    'ai_literacy_attempt_learner',
    'ai_literacy_schema_v1'
  ]
};

const religiousInstituteKnowledgeObjects = {
  table: [
    'religious_institutes',
    'archive_collections',
    'archive_records',
    'knowledge_contributions',
    'preservation_events',
    'religious_institute_knowledge_commands'
  ],
  trigger: [
    'rik_command_immutable_update',
    'rik_command_immutable_delete'
  ],
  index: [
    'religious_institute_status',
    'archive_collection_institute',
    'archive_record_institute',
    'knowledge_contribution_institute',
    'preservation_event_contribution',
    'religious_institute_knowledge_schema_v1'
  ]
};

const churchCrisisObjects = {
  table: [
    'crisis_reports',
    'crisis_incidents',
    'crisis_alerts',
    'crisis_tasks',
    'church_crisis_commands'
  ],
  trigger: [
    'church_crisis_command_immutable_update',
    'church_crisis_command_immutable_delete'
  ],
  index: [
    'crisis_report_status',
    'crisis_incident_org',
    'crisis_alert_incident',
    'crisis_task_incident',
    'church_crisis_schema_v1'
  ]
};

const clergyAdminObjects = {
  table: [
    'clergy_offices',
    'clergy_appointment_requests',
    'clergy_calendar_offers',
    'clergy_correspondence_items',
    'clergy_correspondence_drafts',
    'clergy_office_tasks',
    'clergy_admin_commands'
  ],
  trigger: [
    'clergy_admin_command_immutable_update',
    'clergy_admin_command_immutable_delete'
  ],
  index: [
    'clergy_office_status',
    'clergy_appointment_office',
    'clergy_calendar_offer_request',
    'clergy_correspondence_office',
    'clergy_draft_item',
    'clergy_office_task_office',
    'clergy_admin_schema_v1'
  ]
};

const seminaryFormationObjects = {
  table: [
    'seminary_formation_programs',
    'seminary_enrollments',
    'seminary_study_modules',
    'seminary_formation_assignments',
    'seminary_assignment_submissions',
    'seminary_formation_reviews',
    'seminary_research_resources',
    'seminary_formation_commands'
  ],
  trigger: [
    'seminary_formation_command_immutable_update',
    'seminary_formation_command_immutable_delete'
  ],
  index: [
    'seminary_program_status',
    'seminary_enrollment_learner',
    'seminary_module_program',
    'seminary_assignment_enrollment',
    'seminary_submission_assignment',
    'seminary_review_assignment',
    'seminary_resource_access',
    'seminary_formation_schema_v1'
  ]
};

const ecclesiasticalArchiveVerificationObjects = {
  table: [
    'ecclesiastical_archives',
    'archive_documents',
    'transcription_segments',
    'archive_assertions',
    'archive_inconsistencies',
    'archive_verification_reviews',
    'ecclesiastical_archive_verification_commands'
  ],
  trigger: [
    'eav_command_immutable_update',
    'eav_command_immutable_delete'
  ],
  index: [
    'ecclesiastical_archive_status',
    'archive_document_archive',
    'transcription_segment_document',
    'archive_assertion_document',
    'archive_inconsistency_document',
    'archive_verification_subject',
    'ecclesiastical_archive_verification_schema_v1'
  ]
};

const catholicHeritageObjects = {
  table: [
    'heritage_sites',
    'heritage_artifacts',
    'heritage_preservation_needs',
    'heritage_need_transitions',
    'heritage_inventory_runs',
    'heritage_inventory_entries',
    'catholic_heritage_commands'
  ],
  trigger: [
    'catholic_heritage_command_immutable_update',
    'catholic_heritage_command_immutable_delete',
    'heritage_inventory_run_immutable_update'
  ],
  index: [
    'heritage_site_status',
    'heritage_artifact_site',
    'heritage_need_site',
    'heritage_need_transition_need',
    'heritage_inventory_run_site',
    'heritage_inventory_entry_run',
    'catholic_heritage_schema_v1'
  ]
};

const curialDraftingObjects = {
  table: [
    'curial_matters',
    'curial_document_drafts',
    'curial_draft_revisions',
    'curial_precedent_documents',
    'curial_check_findings',
    'curial_drafting_commands'
  ],
  trigger: [
    'curial_drafting_command_immutable_update',
    'curial_drafting_command_immutable_delete'
  ],
  index: [
    'curial_matter_status',
    'curial_draft_matter',
    'curial_revision_draft',
    'curial_precedent_status',
    'curial_finding_draft',
    'curial_drafting_schema_v1'
  ]
};

const archiveRightsObjects = {
  table: [
    'archive_rights_works',
    'archive_rights_ownership_assertions',
    'archive_rights_ownership_evidence',
    'archive_rights_permission_requests',
    'archive_rights_request_messages',
    'archive_rights_licenses',
    'archive_rights_license_terms',
    'archive_rights_use_checks',
    'archive_rights_commands'
  ],
  trigger: [
    'archive_rights_command_immutable_update',
    'archive_rights_command_immutable_delete'
  ],
  index: [
    'archive_rights_work_status',
    'archive_rights_assertion_work',
    'archive_rights_evidence_assertion',
    'archive_rights_request_work',
    'archive_rights_message_request',
    'archive_rights_license_work',
    'archive_rights_term_license',
    'archive_rights_use_check_license',
    'archive_rights_schema_v1'
  ]
};

const appointmentDossierObjects = {
  table: [
    'appt_dossiers',
    'appt_dossier_documents',
    'appt_dossier_grants',
    'appt_requirement_sets',
    'appt_dossier_requirements',
    'appt_review_stages',
    'appt_review_transitions',
    'appt_dossier_commands'
  ],
  trigger: [
    'appt_dossier_command_immutable_update',
    'appt_dossier_command_immutable_delete'
  ],
  index: [
    'appt_dossier_status',
    'appt_document_dossier',
    'appt_grant_dossier',
    'appt_requirement_set_status',
    'appt_requirement_dossier',
    'appt_review_stage_dossier',
    'appt_review_transition_stage',
    'appt_dossier_schema_v1'
  ]
};

const synodalConsultationObjects = {
  table: [
    'synod_consultations',
    'synod_participation_grants',
    'synod_consultation_responses',
    'synod_discussion_materials',
    'synod_material_progress',
    'synod_synthesis_runs',
    'synod_synthesis_themes',
    'synod_consultation_commands'
  ],
  trigger: [
    'synod_consultation_command_immutable_update',
    'synod_consultation_command_immutable_delete'
  ],
  index: [
    'synod_consultation_status',
    'synod_grant_consultation',
    'synod_response_consultation',
    'synod_material_consultation',
    'synod_progress_material',
    'synod_synthesis_consultation',
    'synod_theme_run',
    'synod_consultation_schema_v1'
  ]
};

const canonLawObjects = {
  table: [
    'canon_sources',
    'canon_provisions',
    'canon_search_runs',
    'canon_jurisprudence_records',
    'canon_research_matters',
    'canon_issue_flags',
    'canon_law_commands'
  ],
  trigger: [
    'canon_law_command_immutable_update',
    'canon_law_command_immutable_delete'
  ],
  index: [
    'canon_source_status',
    'canon_provision_source',
    'canon_search_run_created',
    'canon_jurisprudence_access',
    'canon_matter_status',
    'canon_issue_matter',
    'canon_law_schema_v1'
  ]
};

const homilyResearchObjects = {
  table: [
    'homily_scripture_editions',
    'homily_scripture_passages',
    'homily_patristic_works',
    'homily_patristic_passages',
    'homily_context_entries',
    'homily_research_packets',
    'homily_research_commands'
  ],
  trigger: [
    'homily_research_command_immutable_update',
    'homily_research_command_immutable_delete'
  ],
  index: [
    'homily_edition_status',
    'homily_passage_edition',
    'homily_patristic_work_status',
    'homily_patristic_passage_work',
    'homily_context_status',
    'homily_packet_status',
    'homily_research_schema_v1'
  ]
};

const liturgicalRubricsObjects = {
  table: [
    'liturgy_norms',
    'liturgy_rubric_passages',
    'liturgy_applicability_runs',
    'liturgy_celebration_plans',
    'liturgy_plan_items',
    'liturgy_rubrics_commands'
  ],
  trigger: [
    'liturgy_rubrics_command_immutable_update',
    'liturgy_rubrics_command_immutable_delete'
  ],
  index: [
    'liturgy_norm_search',
    'liturgy_rubric_norm',
    'liturgy_applicability_status',
    'liturgy_plan_status',
    'liturgy_plan_item_plan',
    'liturgy_rubrics_schema_v1'
  ]
};

const sacredMusicObjects = {
  table: [
    'sacred_music_works',
    'sacred_music_plans',
    'sacred_music_rehearsal_resources',
    'sacred_music_ensembles',
    'sacred_music_rehearsals',
    'sacred_music_commands'
  ],
  trigger: [
    'sacred_music_command_immutable_update',
    'sacred_music_command_immutable_delete'
  ],
  index: [
    'sacred_music_work_status',
    'sacred_music_plan_status',
    'sacred_music_resource_plan',
    'sacred_music_ensemble_status',
    'sacred_music_rehearsal_ensemble',
    'sacred_music_schema_v1'
  ]
};

const spiritualFormationJournalObjects = {
  table: [
    'formation_encrypted_entries',
    'formation_reading_items',
    'formation_reading_progress',
    'formation_goals',
    'formation_goal_checkins',
    'formation_journal_commands'
  ],
  trigger: [
    'formation_journal_command_immutable_update',
    'formation_journal_command_immutable_delete'
  ],
  index: [
    'formation_entry_owner',
    'formation_reading_owner',
    'formation_progress_item',
    'formation_goal_owner',
    'formation_checkin_goal',
    'formation_journal_schema_v1'
  ]
};

const catholicEvangelizationObjects = {
  table: [
    'evangel_formation_resources',
    'evangel_research_questions',
    'evangel_research_packets',
    'evangel_pastoral_contacts',
    'evangel_assistance_referrals',
    'evangel_commands'
  ],
  trigger: [
    'evangel_command_immutable_update',
    'evangel_command_immutable_delete'
  ],
  index: [
    'evangel_resource_status',
    'evangel_question_status',
    'evangel_packet_question',
    'evangel_contact_status',
    'evangel_referral_contact',
    'evangel_schema_v1'
  ]
};

const catholicVocationResourcesObjects = {
  table: [
    'vocation_paths',
    'vocation_religious_communities',
    'vocation_directors',
    'vocation_inquiries',
    'vocation_commands'
  ],
  trigger: [
    'vocation_command_immutable_update',
    'vocation_command_immutable_delete'
  ],
  index: [
    'vocation_path_status',
    'vocation_community_status',
    'vocation_director_community',
    'vocation_inquiry_director',
    'vocation_schema_v1'
  ]
};

const eucharisticAdorationObjects = {
  table: [
    'adoration_schedules',
    'adoration_commitments',
    'adoration_reminder_preferences',
    'adoration_reminders',
    'adoration_substitute_requests',
    'adoration_substitute_offers',
    'adoration_commands'
  ],
  trigger: [
    'adoration_command_immutable_update',
    'adoration_command_immutable_delete'
  ],
  index: [
    'adoration_schedule_status',
    'adoration_commitment_holder',
    'adoration_preference_owner',
    'adoration_reminder_commitment',
    'adoration_substitute_request_status',
    'adoration_substitute_offer_request',
    'adoration_schema_v1'
  ]
};

const churchFacilitiesObjects = {
  table: [
    'facilities_maintenance_reports',
    'facilities_work_orders',
    'facilities_work_order_transitions',
    'facilities_meters',
    'facilities_meter_readings',
    'facilities_commands'
  ],
  trigger: [
    'facilities_command_immutable_update',
    'facilities_command_immutable_delete',
    'facilities_work_order_transition_immutable_update',
    'facilities_work_order_transition_immutable_delete'
  ],
  index: [
    'facilities_report_status',
    'facilities_work_order_report',
    'facilities_transition_work_order',
    'facilities_meter_status',
    'facilities_reading_meter',
    'facilities_schema_v1'
  ]
};

const historicalManuscriptObjects = {
  table: [
    'manuscript_works',
    'manuscript_pages',
    'manuscript_transcriptions',
    'manuscript_translations',
    'manuscript_commands'
  ],
  trigger: [
    'manuscript_command_immutable_update',
    'manuscript_command_immutable_delete'
  ],
  index: [
    'manuscript_work_status',
    'manuscript_page_order',
    'manuscript_transcription_page',
    'manuscript_translation_transcription',
    'manuscript_schema_v1'
  ]
};

const catholicLanguagePreservationObjects = {
  table: [
    'language_resources',
    'language_resource_publications',
    'language_contributions',
    'language_contribution_reviews',
    'language_preservation_commands'
  ],
  trigger: [
    'language_preservation_command_immutable_update',
    'language_preservation_command_immutable_delete'
  ],
  index: [
    'language_resource_code',
    'language_publication_resource',
    'language_contribution_status',
    'language_review_contribution',
    'language_preservation_schema_v1'
  ]
};

const artisanVideoProgressObjects = {
  table: [
    'artisan_instructional_videos',
    'artisan_video_access_grants',
    'artisan_work_progress',
    'artisan_video_progress_commands'
  ],
  trigger: [
    'artisan_video_progress_command_immutable_update',
    'artisan_video_progress_command_immutable_delete'
  ],
  index: [
    'artisan_video_assignment',
    'artisan_video_grant_participant',
    'artisan_progress_participant',
    'artisan_video_progress_schema_v1'
  ]
};

const artisanSkillsProgramObjects = {
  table: [
    'artisan_skills_programs',
    'artisan_skills_modules',
    'artisan_skills_enrollments',
    'artisan_skills_module_progress',
    'artisan_skills_program_commands'
  ],
  trigger: [
    'artisan_skills_program_command_immutable_update',
    'artisan_skills_program_command_immutable_delete'
  ],
  index: [
    'artisan_skills_program_status',
    'artisan_skills_module_program',
    'artisan_skills_enrollment_participant',
    'artisan_skills_progress_enrollment',
    'artisan_skills_program_schema_v1'
  ]
};

const artisanSupportSurfaceObjects = {
  table: [
    'artisan_benefits_resources',
    'artisan_support_grants',
    'artisan_support_messages',
    'artisan_portfolio_items',
    'artisan_recognitions',
    'artisan_support_surface_commands'
  ],
  trigger: [
    'artisan_support_surface_command_immutable_update',
    'artisan_support_surface_command_immutable_delete'
  ],
  index: [
    'artisan_benefits_status',
    'artisan_support_grant_participant',
    'artisan_support_message_grant',
    'artisan_portfolio_participant',
    'artisan_recognition_participant',
    'artisan_support_surface_schema_v1'
  ]
};

const artisanEnablingControlObjects = {
  table: [
    'artisan_assignment_templates',
    'artisan_material_reservations',
    'artisan_settlement_reconciliations',
    'artisan_privacy_incidents',
    'artisan_enabling_control_commands'
  ],
  trigger: [
    'artisan_enabling_control_command_immutable_update',
    'artisan_enabling_control_command_immutable_delete'
  ],
  index: [
    'artisan_template_status',
    'artisan_material_template',
    'artisan_settlement_participant',
    'artisan_privacy_incident_status',
    'artisan_enabling_control_schema_v1'
  ]
};


const catalogProductKindObjects = {
  table: [
    'catalog_product_kinds',
    'catalog_membership_product_kinds',
    'catalog_product_kind_commands'
  ],
  trigger: [
    'catalog_product_kind_command_immutable_update',
    'catalog_product_kind_command_immutable_delete',
    'catalog_membership_product_kind_catholic_only'
  ],
  index: [
    'catalog_membership_product_kind_code',
    'catalog_product_kind_schema_v1'
  ]
};

const storefrontQuoteProofObjects = {
  table: [
    'commerce_quote_proofs',
    'commerce_quote_proof_commands'
  ],
  trigger: [
    'commerce_quote_proof_command_immutable_update',
    'commerce_quote_proof_command_immutable_delete',
    'commerce_quote_proof_catholic_only'
  ],
  index: [
    'commerce_quote_proof_membership',
    'commerce_quote_proof_kind',
    'commerce_quote_proof_schema_v1'
  ]
};

const storefrontStockMtoObjects = {
  table: [
    'commerce_membership_stock_policies',
    'commerce_mto_material_pools',
    'commerce_mto_capacity_slots',
    'commerce_mto_reservations',
    'commerce_mto_commands'
  ],
  trigger: [
    'commerce_mto_command_immutable_update',
    'commerce_mto_command_immutable_delete',
    'commerce_mto_catholic_only_policy'
  ],
  index: [
    'commerce_mto_reservation_active',
    'commerce_mto_capacity_date',
    'commerce_mto_schema_v1'
  ]
};

const storefrontOrderSupportObjects = {
  table: [
    'commerce_order_confirmations',
    'commerce_support_cases',
    'commerce_support_case_messages',
    'commerce_refund_requests',
    'commerce_order_shipments',
    'commerce_order_support_commands'
  ],
  trigger: [
    'commerce_order_support_command_immutable_update',
    'commerce_order_support_command_immutable_delete'
  ],
  index: [
    'commerce_support_case_order',
    'commerce_refund_request_order',
    'commerce_order_support_schema_v1'
  ]
};

const storefrontModuleBoundaryObjects = {
  table: [
    'commerce_module_boundaries',
    'commerce_module_boundary_commands',
    'commerce_artisan_publication_targets'
  ],
  trigger: [
    'commerce_module_boundary_command_immutable_update',
    'commerce_module_boundary_command_immutable_delete'
  ],
  index: [
    'commerce_artisan_publication_target_artifact',
    'commerce_module_boundary_schema_v1'
  ]
};

const storefrontCheckoutContextObjects = {
  table: [
    'commerce_checkout_shipping_options',
    'commerce_checkout_tax_profiles',
    'commerce_checkout_contexts',
    'commerce_checkout_context_commands'
  ],
  trigger: [
    'commerce_checkout_context_command_immutable_update',
    'commerce_checkout_context_command_immutable_delete',
    'commerce_checkout_context_catholic_only'
  ],
  index: [
    'commerce_checkout_context_cart',
    'commerce_checkout_context_schema_v1'
  ]
};

const quoteProofCheckoutBindObjects = {
  table: [
    'commerce_quote_proof_checkout_binds',
    'commerce_quote_proof_checkout_commands'
  ],
  trigger: [
    'commerce_quote_proof_checkout_command_immutable_update',
    'commerce_quote_proof_checkout_command_immutable_delete'
  ],
  index: [
    'commerce_quote_proof_checkout_bind_proof',
    'commerce_quote_proof_checkout_schema_v1'
  ]
};

const catalogProductKindVariantObjects = {
  table: [
    'catalog_product_kind_variants',
    'catalog_product_kind_variant_commands'
  ],
  trigger: [
    'catalog_product_kind_variant_command_immutable_update',
    'catalog_product_kind_variant_command_immutable_delete',
    'catalog_product_kind_variant_requires_support'
  ],
  index: [
    'catalog_product_kind_variant_kind',
    'catalog_product_kind_variant_schema_v1'
  ]
};

const apparelOptionObjects = {
  table: [
    'commerce_apparel_options',
    'commerce_apparel_option_commands'
  ],
  trigger: [
    'commerce_apparel_option_command_immutable_update',
    'commerce_apparel_option_command_immutable_delete'
  ],
  index: [
    'commerce_apparel_option_enabled',
    'commerce_apparel_option_schema_v1'
  ]
};

const mtoDelayObjects = {
  table: [
    'commerce_mto_delay_notices',
    'commerce_mto_delay_commands'
  ],
  trigger: [
    'commerce_mto_delay_command_immutable_update',
    'commerce_mto_delay_command_immutable_delete'
  ],
  index: [
    'commerce_mto_delay_notice_task',
    'commerce_mto_delay_notice_schema_v1'
  ]
};

const mtoDelayAckObjects = {
  table: [
    'commerce_mto_delay_acknowledgements',
    'commerce_mto_delay_ack_commands'
  ],
  trigger: [
    'commerce_mto_delay_ack_command_immutable_update',
    'commerce_mto_delay_ack_command_immutable_delete',
    'commerce_mto_delay_ack_immutable_update',
    'commerce_mto_delay_ack_immutable_delete'
  ],
  index: [
    'commerce_mto_delay_ack_schema_v1'
  ]
};

const offertoryRecurringObjects = {
  table: [
    'offertory_recurring_plans',
    'offertory_recurring_plan_events'
  ],
  trigger: [
    'offertory_recurring_plan_event_immutable_update',
    'offertory_recurring_plan_event_immutable_delete',
    'offertory_recurring_plan_no_delete',
    'offertory_recurring_plan_update_guard'
  ],
  index: [
    'offertory_recurring_plan_donor',
    'offertory_recurring_plan_schema_v1'
  ]
};
const offertoryCampaignObjects = {
  table: [
    'offertory_campaigns',
    'offertory_campaign_events'
  ],
  trigger: [
    'offertory_campaign_event_immutable_update',
    'offertory_campaign_event_immutable_delete',
    'offertory_campaign_no_delete',
    'offertory_campaign_update_guard'
  ],
  index: [
    'offertory_campaign_parish',
    'offertory_campaign_schema_v1'
  ]
};

const offertoryParishContentObjects = {
  table: [
    'offertory_parish_service_times',
    'offertory_parish_posts',
    'offertory_parish_content_events'
  ],
  trigger: [
    'offertory_parish_content_event_immutable_update',
    'offertory_parish_content_event_immutable_delete',
    'offertory_parish_service_time_no_delete',
    'offertory_parish_service_time_update_guard',
    'offertory_parish_post_no_delete',
    'offertory_parish_post_update_guard'
  ],
  index: [
    'offertory_parish_service_time_unique_active',
    'offertory_parish_service_time_parish',
    'offertory_parish_post_parish',
    'offertory_parish_content_schema_v1'
  ]
};

const offertoryGivingBudgetObjects = {
  table: [
    'offertory_giving_budgets',
    'offertory_giving_budget_events'
  ],
  trigger: [
    'offertory_giving_budget_event_immutable_update',
    'offertory_giving_budget_event_immutable_delete',
    'offertory_giving_budget_no_delete',
    'offertory_giving_budget_update_guard'
  ],
  index: [
    'offertory_giving_budget_donor',
    'offertory_giving_budget_schema_v1'
  ]
};

const offertoryAnonymousGivingObjects = {
  table: [
    'offertory_confirmation_outbox',
    'offertory_annual_statements'
  ],
  trigger: [
    'offertory_confirmation_outbox_immutable_update',
    'offertory_confirmation_outbox_immutable_delete',
    'offertory_annual_statement_immutable_update',
    'offertory_annual_statement_immutable_delete'
  ],
  index: [
    'offertory_confirmation_outbox_reference',
    'offertory_confirmation_outbox_schema_v1',
    'offertory_annual_statement_reference',
    'offertory_anonymous_giving_schema_v1'
  ]
};

const memberIdentityObjects = {
  table: [
    'member_accounts',
    'member_credentials',
    'member_role_assignments',
    'member_sessions',
    'member_commands',
    'member_audit_events'
  ],
  trigger: [
    'member_command_immutable_update',
    'member_command_immutable_delete',
    'member_audit_immutable_update',
    'member_audit_immutable_delete'
  ],
  index: [
    'member_account_handle',
    'member_credential_account',
    'member_role_account',
    'member_session_hash',
    'member_identity_schema_v1'
  ]
};

const websiteJourneyObjects = {
  table: [
    'member_sandbox_checkouts',
    'marketplace_test_listings',
    'marketplace_test_interests',
    'member_sandbox_cart_lines',
    'family_invitation_decline_commands',
    'member_sandbox_cart_quantity_commands'
  ],
  trigger: [
    'member_sandbox_checkout_immutable_update',
    'member_sandbox_checkout_immutable_delete',
    'marketplace_test_interest_immutable_update',
    'marketplace_test_interest_immutable_delete',
    'family_invitation_decline_command_immutable_update',
    'family_invitation_decline_command_immutable_delete',
    'member_sandbox_cart_quantity_command_immutable_update',
    'member_sandbox_cart_quantity_command_immutable_delete'
  ],
  index: [
    'member_sandbox_checkout_account',
    'marketplace_test_listing_store',
    'marketplace_test_interest_listing',
    'member_sandbox_cart_line_account',
    'family_invitation_decline_invitation',
    'member_sandbox_cart_quantity_line',
    'website_persona_journey_schema_v1'
  ]
};

const offertoryTravelObjects = {
  table: [
    'offertory_travel_visits',
    'offertory_travel_visit_events'
  ],
  trigger: [
    'offertory_travel_visit_event_immutable_update',
    'offertory_travel_visit_event_immutable_delete',
    'offertory_travel_visit_no_delete',
    'offertory_travel_visit_update_guard'
  ],
  index: [
    'offertory_travel_visit_visitor',
    'offertory_travel_visit_schema_v1'
  ]
};

const storefrontPublicSupportObjects = {
  table: [
    'commerce_order_support_commands'
  ],
  trigger: [
    'commerce_order_support_command_immutable_update',
    'commerce_order_support_command_immutable_delete'
  ],
  index: [
    'commerce_order_support_public_case_schema_v1'
  ]
};

const artisanCatalogPublishObjects = {
  table: [
    'artisan_catalog_sandbox_orders',
    'artisan_catalog_bridge_commands'
  ],
  trigger: [
    'artisan_catalog_bridge_command_immutable_update',
    'artisan_catalog_bridge_command_immutable_delete'
  ],
  index: [
    'artisan_catalog_sandbox_order_publication',
    'artisan_catalog_publish_schema_v1'
  ]
};

const offertoryPrivacyPreferenceObjects = {
  table: [
    'offertory_privacy_preferences',
    'offertory_privacy_preference_commands'
  ],
  trigger: [
    'offertory_privacy_preference_command_immutable_update',
    'offertory_privacy_preference_command_immutable_delete'
  ],
  index: [
    'offertory_privacy_preference_updated',
    'offertory_privacy_preference_schema_v1'
  ]
};

const offertoryDonorSupportObjects = {
  table: [
    'offertory_donor_support_cases',
    'offertory_donor_support_messages',
    'offertory_donor_support_commands'
  ],
  trigger: [
    'offertory_donor_support_command_immutable_update',
    'offertory_donor_support_command_immutable_delete'
  ],
  index: [
    'offertory_donor_support_case_subject',
    'offertory_donor_support_message_case',
    'offertory_donor_support_schema_v1'
  ]
};

const artisanBenefitsObjects = {
  table: [
    'artisan_benefits_referrals',
    'artisan_benefits_referral_commands'
  ],
  trigger: [
    'artisan_benefits_referral_command_immutable_update',
    'artisan_benefits_referral_command_immutable_delete'
  ],
  index: [
    'artisan_benefits_referral_participant',
    'artisan_benefits_referral_schema_v1'
  ]
};

const offertoryParishBeneficiaryObjects = {
  table: [
    'offertory_parish_beneficiaries',
    'offertory_parish_beneficiary_commands'
  ],
  trigger: [
    'offertory_parish_beneficiary_command_immutable_update',
    'offertory_parish_beneficiary_command_immutable_delete'
  ],
  index: [
    'offertory_parish_beneficiary_parish',
    'offertory_parish_beneficiary_schema_v1'
  ]
};

const offertoryParishFinanceAdminObjects = {
  table: [
    'offertory_donation_commands'
  ],
  trigger: [
    'offertory_donation_command_immutable_update',
    'offertory_donation_command_immutable_delete'
  ],
  index: [
    'offertory_parish_finance_admin_schema_v1'
  ]
};

const offertoryTransactionIntegrityObjects = {
  table: [
    'offertory_provider_events',
    'offertory_settlement_runs',
    'offertory_donation_refunds',
    'offertory_transaction_commands'
  ],
  trigger: [
    'offertory_transaction_command_immutable_update',
    'offertory_transaction_command_immutable_delete'
  ],
  index: [
    'offertory_provider_event_parish',
    'offertory_settlement_run_parish',
    'offertory_donation_refund_intent',
    'offertory_transaction_integrity_schema_v1'
  ]
};

const offertoryPastoralWorkflowObjects = {
  table: [
    'offertory_pastoral_role_grants',
    'offertory_pastoral_assignments',
    'offertory_pastoral_escalations',
    'offertory_pastoral_messages',
    'offertory_pastoral_workflow_commands'
  ],
  trigger: [
    'offertory_pastoral_workflow_command_immutable_update',
    'offertory_pastoral_workflow_command_immutable_delete'
  ],
  index: [
    'offertory_pastoral_role_grant_subject',
    'offertory_pastoral_assignment_request',
    'offertory_pastoral_escalation_request',
    'offertory_pastoral_message_request',
    'offertory_pastoral_workflow_schema_v1'
  ]
};

const offertoryParishContentModerationObjects = {
  table: [
    'offertory_parish_publisher_grants',
    'offertory_parish_content_sources',
    'offertory_parish_safe_notices',
    'offertory_parish_moderation_commands'
  ],
  trigger: [
    'offertory_parish_moderation_command_immutable_update',
    'offertory_parish_moderation_command_immutable_delete'
  ],
  index: [
    'offertory_parish_publisher_grant_parish',
    'offertory_parish_content_source_parish',
    'offertory_parish_safe_notice_parish',
    'offertory_parish_content_moderation_schema_v1'
  ]
};

const offertoryPolicyOversightObjects = {
  table: [
    'offertory_policy_records',
    'offertory_policy_commands'
  ],
  trigger: [
    'offertory_policy_command_immutable_update',
    'offertory_policy_command_immutable_delete',
    'offertory_policy_record_no_delete',
    'offertory_policy_record_update_guard'
  ],
  index: [
    'offertory_policy_record_kind',
    'offertory_policy_oversight_schema_v1'
  ]
};

const storefrontCartRetentionObjects = {
  table: [
    'commerce_cart_retention_runs',
    'commerce_cart_retention_marks',
    'commerce_cart_retention_commands'
  ],
  trigger: [
    'commerce_cart_retention_command_immutable_update',
    'commerce_cart_retention_command_immutable_delete'
  ],
  index: [
    'commerce_cart_retention_run_storefront',
    'commerce_cart_retention_mark_storefront',
    'commerce_cart_retention_schema_v1'
  ]
};

const rosaryReminderDeliveryObjects = {
  table: [
    'rosary_reminder_delivery_jobs',
    'rosary_reminder_delivery_commands'
  ],
  trigger: [
    'rosary_reminder_delivery_command_immutable_update',
    'rosary_reminder_delivery_command_immutable_delete'
  ],
  index: [
    'rosary_reminder_delivery_job_schedule',
    'rosary_reminder_delivery_schema_v1'
  ]
};

const familytiesTvPairingObjects = {
  table: [
    'family_tv_devices',
    'family_tv_pair_challenges',
    'family_tv_receiver_grants',
    'family_tv_pairing_commands'
  ],
  trigger: [
    'family_tv_pairing_command_immutable_update',
    'family_tv_pairing_command_immutable_delete'
  ],
  index: [
    'family_tv_device_family',
    'family_tv_pair_challenge_family',
    'family_tv_pairing_schema_v1'
  ]
};

const parishAssistanceTaxonomyObjects = {
  table: [
    'parish_service_taxonomy_versions',
    'parish_service_taxonomy_categories',
    'parish_taxonomy_commands'
  ],
  trigger: [
    'parish_taxonomy_command_immutable_update',
    'parish_taxonomy_command_immutable_delete'
  ],
  index: [
    'parish_taxonomy_version_status',
    'parish_taxonomy_category_version',
    'parish_assistance_taxonomy_schema_v1'
  ]
};

const familytiesTvRoomObjects = {
  table: [
    'family_tv_rooms',
    'family_tv_room_memberships',
    'family_tv_room_commands'
  ],
  trigger: [
    'family_tv_room_command_immutable_update',
    'family_tv_room_command_immutable_delete'
  ],
  index: [
    'family_tv_room_host_status',
    'family_tv_room_membership_room',
    'family_tv_rooms_schema_v1'
  ]
};

const parishTaxonomyIntakeObjects = {
  table: [
    'parish_assistance_delegations',
    'parish_taxonomy_intake_requests',
    'parish_taxonomy_intake_commands'
  ],
  trigger: [
    'parish_taxonomy_intake_command_immutable_update',
    'parish_taxonomy_intake_command_immutable_delete'
  ],
  index: [
    'parish_assistance_delegation_delegate',
    'parish_taxonomy_intake_requester',
    'parish_taxonomy_intake_schema_v1'
  ]
};

const myworksVolunteerReviewObjects = {
  table: [
    'myworks_volunteer_reviews',
    'myworks_charity_gift_previews',
    'myworks_volunteer_review_commands'
  ],
  trigger: [
    'myworks_volunteer_review_command_immutable_update',
    'myworks_volunteer_review_command_immutable_delete'
  ],
  index: [
    'myworks_volunteer_review_signup',
    'myworks_charity_gift_preview_opportunity',
    'myworks_volunteer_review_schema_v1'
  ]
};

const rosaryMemorialDonationObjects = {
  table: [
    'rosary_memorial_campaigns',
    'rosary_memorial_donations',
    'rosary_memorial_commands'
  ],
  trigger: [
    'rosary_memorial_command_immutable_update',
    'rosary_memorial_command_immutable_delete'
  ],
  index: [
    'rosary_memorial_campaign_org',
    'rosary_memorial_donation_campaign',
    'rosary_memorial_schema_v1'
  ]
};

const familytiesTvMediaObjects = {
  table: [
    'family_tv_media_grants',
    'family_tv_media_commands'
  ],
  trigger: [
    'family_tv_media_command_immutable_update',
    'family_tv_media_command_immutable_delete'
  ],
  index: [
    'family_tv_media_grant_room',
    'family_tv_media_schema_v1'
  ]
};

const parishResponderObjects = {
  table: [
    'parish_responder_credentials',
    'parish_responder_dispositions',
    'parish_responder_commands'
  ],
  trigger: [
    'parish_responder_command_immutable_update',
    'parish_responder_command_immutable_delete'
  ],
  index: [
    'parish_responder_credential_subject',
    'parish_responder_disposition_intake',
    'parish_responder_schema_v1'
  ]
};

const parishRoutingObjects = {
  table: [
    'parish_routing_proposals',
    'parish_routing_assignments',
    'parish_routing_commands'
  ],
  trigger: [
    'parish_routing_command_immutable_update',
    'parish_routing_command_immutable_delete'
  ],
  index: [
    'parish_routing_proposal_intake',
    'parish_routing_assignment_status',
    'parish_routing_assignment_one_active',
    'parish_routing_schema_v1'
  ]
};

const parishSchedulingObjects = {
  table: [
    'parish_taxonomy_appointments',
    'parish_taxonomy_notice_outbox',
    'parish_taxonomy_schedule_commands'
  ],
  trigger: [
    'parish_taxonomy_schedule_command_immutable_update',
    'parish_taxonomy_schedule_command_immutable_delete'
  ],
  index: [
    'parish_taxonomy_appointment_intake',
    'parish_taxonomy_schedule_schema_v1'
  ]
};

const rosaryOrganizationObjects = {
  table: [
    'rosary_organizations',
    'rosary_organization_role_grants',
    'rosary_organization_finance_summaries',
    'rosary_organization_commands'
  ],
  trigger: [
    'rosary_organization_command_immutable_update',
    'rosary_organization_command_immutable_delete'
  ],
  index: [
    'rosary_organization_grant_org',
    'rosary_organization_schema_v1'
  ]
};

const familytiesTvPrivacyObjects = {
  table: [
    'family_tv_room_privacy_settings',
    'family_tv_room_caption_tracks',
    'family_tv_room_recording_previews',
    'family_tv_privacy_commands'
  ],
  trigger: [
    'family_tv_privacy_command_immutable_update',
    'family_tv_privacy_command_immutable_delete'
  ],
  index: [
    'family_tv_caption_track_room',
    'family_tv_caption_track_published_lang',
    'family_tv_privacy_schema_v1'
  ]
};

const storefrontListShellObjects = {
  table: [
    'storefront_list_shell_projections',
    'storefront_list_shell_commands'
  ],
  trigger: [
    'storefront_list_shell_command_immutable_update',
    'storefront_list_shell_command_immutable_delete'
  ],
  index: [
    'storefront_list_shell_status',
    'storefront_list_shell_schema_v1'
  ]
};

const myworksOpportunityPublicObjects = {
  table: [
    'myworks_opportunity_public_listings',
    'myworks_opportunity_public_commands'
  ],
  trigger: [
    'myworks_opportunity_public_command_immutable_update',
    'myworks_opportunity_public_command_immutable_delete'
  ],
  index: [
    'myworks_opportunity_public_category',
    'myworks_opportunity_public_schema_v1'
  ]
};

const reconciliationReadinessObjects = {
  table: ['catalog_reconciliation_readiness'],
  trigger: [
    'reconciliation_invalidate_artwork_revision_insert',
    'reconciliation_invalidate_artwork_revision_update',
    'reconciliation_invalidate_artwork_revision_delete',
    'reconciliation_invalidate_quote_insert',
    'reconciliation_invalidate_quote_update',
    'reconciliation_invalidate_quote_delete',
    'reconciliation_invalidate_quote_line_insert',
    'reconciliation_invalidate_quote_line_update',
    'reconciliation_invalidate_quote_line_delete',
    'reconciliation_invalidate_order_insert',
    'reconciliation_invalidate_order_update',
    'reconciliation_invalidate_order_delete',
    'reconciliation_invalidate_order_line_insert',
    'reconciliation_invalidate_order_line_update',
    'reconciliation_invalidate_order_line_delete',
    'reconciliation_invalidate_reservation_insert',
    'reconciliation_invalidate_reservation_update',
    'reconciliation_invalidate_reservation_delete',
    'reconciliation_invalidate_payment_attempt_insert',
    'reconciliation_invalidate_payment_attempt_update',
    'reconciliation_invalidate_payment_attempt_delete',
    'reconciliation_invalidate_payment_event_insert',
    'reconciliation_invalidate_payment_event_update',
    'reconciliation_invalidate_payment_event_delete',
    'reconciliation_invalidate_storefront_insert',
    'reconciliation_invalidate_storefront_update',
    'reconciliation_invalidate_storefront_delete',
    'reconciliation_invalidate_membership_insert',
    'reconciliation_invalidate_membership_update',
    'reconciliation_invalidate_membership_delete',
    'reconciliation_invalidate_membership_binding_insert',
    'reconciliation_invalidate_membership_binding_update',
    'reconciliation_invalidate_membership_binding_delete',
    'reconciliation_invalidate_context_binding_insert',
    'reconciliation_invalidate_context_binding_update',
    'reconciliation_invalidate_context_binding_delete'
  ]
};

const sensitiveDataReadinessObjects = {
  trigger: [
    'reconciliation_invalidate_sensitive_store_settings_insert',
    'reconciliation_invalidate_sensitive_store_settings_update',
    'reconciliation_invalidate_sensitive_store_settings_delete',
    'reconciliation_invalidate_sensitive_settings_command_insert',
    'reconciliation_invalidate_sensitive_settings_command_update',
    'reconciliation_invalidate_sensitive_settings_command_delete',
    'reconciliation_invalidate_sensitive_quote_insert',
    'reconciliation_invalidate_sensitive_quote_update',
    'reconciliation_invalidate_sensitive_quote_delete',
    'reconciliation_invalidate_sensitive_order_insert',
    'reconciliation_invalidate_sensitive_order_update',
    'reconciliation_invalidate_sensitive_order_delete',
    'reconciliation_invalidate_sensitive_quote_idempotency_insert',
    'reconciliation_invalidate_sensitive_quote_idempotency_update',
    'reconciliation_invalidate_sensitive_quote_idempotency_delete'
  ]
};

const offertoryPastoralObjects = {
  table: [
    'offertory_pastoral_resources',
    'offertory_pastoral_requests',
    'offertory_memorial_gift_intents',
    'offertory_pastoral_resource_events'
  ],
  trigger: [
    'offertory_pastoral_resource_event_immutable_update',
    'offertory_pastoral_resource_event_immutable_delete',
    'offertory_pastoral_resource_no_delete',
    'offertory_pastoral_resource_update_guard',
    'offertory_pastoral_request_no_delete',
    'offertory_pastoral_request_update_guard',
    'offertory_memorial_gift_intent_no_delete',
    'offertory_memorial_gift_intent_no_update'
  ],
  index: [
    'offertory_pastoral_resource_category',
    'offertory_pastoral_request_requester',
    'offertory_pastoral_resource_schema_v1'
  ]
};

const engravingConstraintObjects = {
  table: [
    'commerce_engraving_constraint_profiles',
    'commerce_engraving_constraint_commands'
  ],
  trigger: [
    'commerce_engraving_constraint_command_immutable_update',
    'commerce_engraving_constraint_command_immutable_delete'
  ],
  index: [
    'commerce_engraving_constraint_enabled',
    'commerce_engraving_constraint_schema_v1'
  ]
};

const customerReturnReviewObjects = {
  table: [
    'commerce_customer_order_snapshots',
    'commerce_customer_return_reviews',
    'commerce_customer_order_commands'
  ],
  trigger: [
    'commerce_customer_order_command_immutable_update',
    'commerce_customer_order_command_immutable_delete'
  ],
  index: [
    'commerce_customer_order_customer',
    'commerce_customer_return_review_order',
    'commerce_customer_return_review_operation',
    'commerce_customer_order_schema_v1'
  ]
};

const customerSupportThreadObjects = {
  table: ['commerce_order_support_commands'],
  trigger: [
    'commerce_order_support_command_immutable_update',
    'commerce_order_support_command_immutable_delete'
  ],
  index: [
    'commerce_order_support_public_case_schema_v1',
    'commerce_order_support_member_case_schema_v1'
  ]
};

const technologyOfferingObjects = {
  table: [
    'commerce_technology_offerings',
    'commerce_technology_offering_commands'
  ],
  trigger: [
    'commerce_technology_offering_command_immutable_update',
    'commerce_technology_offering_command_immutable_delete'
  ],
  index: [
    'commerce_technology_offering_live',
    'commerce_technology_offering_schema_v1'
  ]
};

const staffOrderAdminObjects = {
  table: [
    'commerce_staff_order_commands',
    'commerce_staff_order_audit'
  ],
  trigger: [
    'commerce_staff_order_command_immutable_update',
    'commerce_staff_order_command_immutable_delete',
    'commerce_staff_order_audit_immutable_update',
    'commerce_staff_order_audit_immutable_delete'
  ],
  index: [
    'commerce_staff_order_audit_order',
    'commerce_staff_order_admin_schema_v1'
  ]
};

const snapshotConfirmationObjects = {
  table: ['commerce_snapshot_confirmation_commands'],
  trigger: [
    'commerce_snapshot_confirmation_command_immutable_update',
    'commerce_snapshot_confirmation_command_immutable_delete'
  ],
  index: ['commerce_snapshot_confirmation_schema_v1']
};

const snapshotShipmentObjects = {
  table: ['commerce_snapshot_shipment_commands'],
  trigger: [
    'commerce_snapshot_shipment_command_immutable_update',
    'commerce_snapshot_shipment_command_immutable_delete'
  ],
  index: ['commerce_snapshot_shipment_schema_v1']
};

const familyMediaObjects = {
  table: [
    'family_media',
    'family_media_commands',
    'family_occasion_notices',
    'family_occasion_notice_commands'
  ],
  trigger: [
    'family_media_command_immutable_update',
    'family_media_command_immutable_delete',
    'family_occasion_notice_command_immutable_update',
    'family_occasion_notice_command_immutable_delete'
  ],
  index: [
    'family_media_schema_v1',
    'family_occasion_notice_schema_v1'
  ]
};

const artisanIndependentSellingObjects = {
  table: [
    'artisan_independent_arrangements',
    'artisan_independent_arrangement_commands'
  ],
  trigger: [
    'artisan_independent_arrangement_command_immutable_update',
    'artisan_independent_arrangement_command_immutable_delete'
  ],
  index: ['artisan_independent_arrangement_schema_v1']
};

const commerceCartControlObjects = {
  table: [
    'commerce_shared_stock_skus',
    'commerce_storefront_cart_contexts',
    'commerce_cart_reservations',
    'commerce_configuration_quotes',
    'commerce_cart_control_events',
    'commerce_storefront_reconciliation_runs',
    'commerce_cart_control_commands'
  ],
  trigger: [
    'commerce_cart_control_command_immutable_update',
    'commerce_cart_control_command_immutable_delete'
  ],
  index: ['commerce_cart_control_schema_v1']
};

const commercePrivacyHealthObjects = {
  table: [
    'commerce_privacy_preferences',
    'commerce_health_snapshots',
    'commerce_health_alerts',
    'commerce_rollback_smokes',
    'commerce_privacy_health_commands'
  ],
  trigger: [
    'commerce_privacy_health_command_immutable_update',
    'commerce_privacy_health_command_immutable_delete'
  ],
  index: ['commerce_privacy_health_schema_v1']
};
export function ensureSchema(database, revisionedSchema, commandSchema = '', complianceSchema = '', governanceSchema = '', storefrontSchema = '', workflowSchema = '', authoringSchema = '', lifecycleSchema = '', orderingSchema = '', seoSchema = '', republishSchema = '', commerceOriginSchema = '', serverCartSchema = '', cartQuoteOrderIntentSchema = '', subjectTagSchema = '', artisanApplicationSchema = '', artisanParticipantSchema = '', artisanAssignmentSchema = '', artisanTimeSchema = '', artisanEarningsSchema = '', artisanSubmissionSchema = '', artisanCoachingSchema = '', offertoryParishSchema = '', offertoryHomeParishSchema = '', artisanScheduleSchema = '', artisanCatalogBridgeSchema = '', artisanSkillAssessmentSchema = '', offertoryDonationIntentSchema = '', artisanAssignmentAbilitySchema = '', rosaryAccountSchema = '', artisanInstructionSchema = '', rosaryDeviceSchema = '', rosaryPrayerSchema = '', myworksProfileSchema = '', rosaryReminderSchema = '', myworksPastoralRequestSchema = '', myworksChurchSchema = '', familyInvitationSchema = '', familyPeopleSchema = '', myworksPrayerIntentionSchema = '', familyCalendarSchema = '', myworksMercySchema = '', familyForumSchema = '', rosaryGroupSchema = '', rosaryCoordinatedSchema = '', parishAssistanceCategorySchema = '', parishAssistanceRequestSchema = '', vaultProjectSchema = '', vaultFolderSchema = '', vaultDocumentSchema = '', vaultSearchSchema = '', vaultIpSchema = '', vaultApprovalSchema = '', vaultArchiveSchema = '', parishAssignmentSchema = '', parishAppointmentSchema = '', parishNotificationSchema = '', parishStatusSchema = '', verifiedCommsSchema = '', familyArchiveSchema = '', familyReunionSchema = '', myworksLearnSchema = '', familyExpenseSchema = '', parishAccessibilitySchema = '', familyGovernanceSchema = '', safeguardingSchema = '', sacramentalRecordsSchema = '', charityNavigatorSchema = '', cyberCoachSchema = '', supportToolkitSchema = '', volunteerComplianceSchema = '', factCheckerSchema = '', ethicsResearchSchema = '', sacramentalSchedulingSchema = '', tribunalTrackerSchema = '', translationSchema = '', healthcareEthicsSchema = '', seekerOciaSchema = '', assistanceTriageSchema = '', disabilityAccommodationSchema = '', financialIntegritySchema = '', ecumenicalResearchSchema = '', catholicAiLiteracySchema = '', religiousInstituteKnowledgeSchema = '', churchCrisisSchema = '', clergyAdminSchema = '', seminaryFormationSchema = '', ecclesiasticalArchiveVerificationSchema = '', catholicHeritageSchema = '', curialDraftingSchema = '', archiveRightsSchema = '', appointmentDossierSchema = '', synodalConsultationSchema = '', canonLawSchema = '', homilyResearchSchema = '', liturgicalRubricsSchema = '', sacredMusicSchema = '', spiritualFormationJournalSchema = '', catholicEvangelizationSchema = '', catholicVocationResourcesSchema = '', eucharisticAdorationSchema = '', churchFacilitiesSchema = '', historicalManuscriptSchema = '', catholicLanguagePreservationSchema = '', artisanVideoProgressSchema = '', artisanSkillsProgramSchema = '', artisanSupportSurfaceSchema = '', artisanEnablingControlSchema = '', catalogProductKindSchema = '', storefrontQuoteProofSchema = '', storefrontStockMtoSchema = '', storefrontOrderSupportSchema = '', storefrontModuleBoundarySchema = '', storefrontCheckoutContextSchema = '', quoteProofCheckoutBindSchema = '', catalogProductKindVariantSchema = '', apparelOptionSchema = '', engravingConstraintSchema = '', mtoDelaySchema = '', mtoDelayAckSchema = '', offertoryRecurringSchema = '', offertoryCampaignSchema = '', offertoryParishContentSchema = '', offertoryGivingBudgetSchema = '', offertoryAnonymousGivingSchema = '', memberIdentitySchema = '', websiteJourneySchema = '', offertoryTravelSchema = '', offertoryPastoralSchema = '', storefrontPublicSupportSchema = '', artisanCatalogPublishSchema = '', offertoryPrivacyPreferenceSchema = '', offertoryDonorSupportSchema = '', artisanBenefitsSchema = '', offertoryParishBeneficiarySchema = '', offertoryParishFinanceAdminSchema = '', offertoryTransactionIntegritySchema = '', offertoryPastoralWorkflowSchema = '', offertoryParishContentModerationSchema = '', offertoryPolicyOversightSchema = '', storefrontCartRetentionSchema = '', rosaryReminderDeliverySchema = '', familytiesTvPairingSchema = '', parishAssistanceTaxonomySchema = '', familytiesTvRoomSchema = '', parishTaxonomyIntakeSchema = '', myworksVolunteerReviewSchema = '', rosaryMemorialDonationSchema = '', familytiesTvMediaSchema = '', parishResponderSchema = '', parishRoutingSchema = '', parishSchedulingSchema = '', rosaryOrganizationRoleSchema = '', familytiesTvPrivacySchema = '', storefrontListShellSchema = '', myworksOpportunityPublicSchema = '', reconciliationReadinessSchema = '', sensitiveDataReadinessSchema = '', customerReturnReviewSchema = '', customerSupportThreadSchema = '', technologyOfferingSchema = '', staffOrderAdminSchema = '', snapshotConfirmationSchema = '', snapshotShipmentSchema = '', familyMediaSchema = '', artisanIndependentSellingSchema = '', commerceCartControlSchema = '', commercePrivacyHealthSchema = '') {
  const requestedLevel = commercePrivacyHealthSchema.trim() ? 168 : commerceCartControlSchema.trim() ? 167 : artisanIndependentSellingSchema.trim() ? 166 : familyMediaSchema.trim() ? 165 : snapshotShipmentSchema.trim() ? 164 : snapshotConfirmationSchema.trim() ? 163 : staffOrderAdminSchema.trim() ? 162 : technologyOfferingSchema.trim() ? 161 : customerSupportThreadSchema.trim() ? 160 : customerReturnReviewSchema.trim() ? 159 : sensitiveDataReadinessSchema.trim() ? 158 : reconciliationReadinessSchema.trim() ? 157 : myworksOpportunityPublicSchema.trim() ? 156 : storefrontListShellSchema.trim() ? 155 : familytiesTvPrivacySchema.trim() ? 154 : rosaryOrganizationRoleSchema.trim() ? 153 : parishSchedulingSchema.trim() ? 152 : parishRoutingSchema.trim() ? 151 : parishResponderSchema.trim() ? 150 : familytiesTvMediaSchema.trim() ? 149 : rosaryMemorialDonationSchema.trim() ? 148 : myworksVolunteerReviewSchema.trim() ? 147 : parishTaxonomyIntakeSchema.trim() ? 146 : familytiesTvRoomSchema.trim() ? 145 : parishAssistanceTaxonomySchema.trim() ? 144 : familytiesTvPairingSchema.trim() ? 143 : rosaryReminderDeliverySchema.trim() ? 142 : storefrontCartRetentionSchema.trim() ? 141 : offertoryPolicyOversightSchema.trim() ? 140 : offertoryParishContentModerationSchema.trim() ? 139 : offertoryPastoralWorkflowSchema.trim() ? 138 : offertoryTransactionIntegritySchema.trim() ? 137 : offertoryParishFinanceAdminSchema.trim() ? 136 : offertoryParishBeneficiarySchema.trim() ? 135 : artisanBenefitsSchema.trim() ? 134 : offertoryDonorSupportSchema.trim() ? 133 : offertoryPrivacyPreferenceSchema.trim() ? 132 : artisanCatalogPublishSchema.trim() ? 131 : storefrontPublicSupportSchema.trim() ? 130 : offertoryPastoralSchema.trim() ? 129 : offertoryTravelSchema.trim() ? 128 : websiteJourneySchema.trim() ? 127 : memberIdentitySchema.trim() ? 126 : offertoryAnonymousGivingSchema.trim() ? 125 : offertoryGivingBudgetSchema.trim() ? 124 : offertoryParishContentSchema.trim() ? 123 : offertoryCampaignSchema.trim() ? 122 : offertoryRecurringSchema.trim() ? 121 : mtoDelayAckSchema.trim() ? 120 : mtoDelaySchema.trim() ? 119 : engravingConstraintSchema.trim() ? 118 : apparelOptionSchema.trim() ? 117 : catalogProductKindVariantSchema.trim() ? 116 : quoteProofCheckoutBindSchema.trim() ? 115 : storefrontCheckoutContextSchema.trim() ? 114 : storefrontModuleBoundarySchema.trim() ? 113 : storefrontOrderSupportSchema.trim() ? 112 : storefrontStockMtoSchema.trim() ? 111 : storefrontQuoteProofSchema.trim() ? 110 : catalogProductKindSchema.trim() ? 109 : artisanEnablingControlSchema.trim() ? 108 : artisanSupportSurfaceSchema.trim() ? 107 : artisanSkillsProgramSchema.trim() ? 106 : artisanVideoProgressSchema.trim() ? 105 : catholicLanguagePreservationSchema.trim() ? 104 : historicalManuscriptSchema.trim() ? 103 : churchFacilitiesSchema.trim() ? 102 : eucharisticAdorationSchema.trim() ? 101 : catholicVocationResourcesSchema.trim() ? 100 : catholicEvangelizationSchema.trim() ? 99 : spiritualFormationJournalSchema.trim() ? 98 : sacredMusicSchema.trim() ? 97 : liturgicalRubricsSchema.trim() ? 96 : homilyResearchSchema.trim() ? 95 : canonLawSchema.trim() ? 94 : synodalConsultationSchema.trim() ? 93 : appointmentDossierSchema.trim() ? 92 : archiveRightsSchema.trim() ? 91 : curialDraftingSchema.trim() ? 90 : catholicHeritageSchema.trim() ? 89 : ecclesiasticalArchiveVerificationSchema.trim() ? 88 : seminaryFormationSchema.trim() ? 87 : clergyAdminSchema.trim() ? 86 : churchCrisisSchema.trim() ? 85 : religiousInstituteKnowledgeSchema.trim() ? 84 : catholicAiLiteracySchema.trim() ? 83 : ecumenicalResearchSchema.trim() ? 82 : financialIntegritySchema.trim() ? 81 : disabilityAccommodationSchema.trim() ? 80 : assistanceTriageSchema.trim() ? 79 : seekerOciaSchema.trim() ? 78 : healthcareEthicsSchema.trim() ? 77 : translationSchema.trim() ? 76 : tribunalTrackerSchema.trim() ? 75 : sacramentalSchedulingSchema.trim() ? 74 : ethicsResearchSchema.trim() ? 73 : factCheckerSchema.trim() ? 72 : volunteerComplianceSchema.trim() ? 71 : supportToolkitSchema.trim() ? 70 : cyberCoachSchema.trim() ? 69 : charityNavigatorSchema.trim() ? 68 : sacramentalRecordsSchema.trim() ? 67 : safeguardingSchema.trim() ? 66 : familyGovernanceSchema.trim() ? 65 : parishAccessibilitySchema.trim() ? 64 : familyExpenseSchema.trim() ? 63 : myworksLearnSchema.trim() ? 62 : familyReunionSchema.trim() ? 61 : familyArchiveSchema.trim() ? 60 : verifiedCommsSchema.trim() ? 59 : parishStatusSchema.trim() ? 58 : parishNotificationSchema.trim() ? 57 : parishAppointmentSchema.trim() ? 56 : parishAssignmentSchema.trim() ? 55 : vaultArchiveSchema.trim() ? 54 : vaultApprovalSchema.trim() ? 53 : vaultIpSchema.trim() ? 52 : vaultSearchSchema.trim() ? 51 : vaultDocumentSchema.trim() ? 50 : vaultFolderSchema.trim() ? 49 : vaultProjectSchema.trim() ? 48 : parishAssistanceRequestSchema.trim() ? 47 : parishAssistanceCategorySchema.trim() ? 46 : rosaryCoordinatedSchema.trim() ? 45 : rosaryGroupSchema.trim() ? 44 : familyForumSchema.trim() ? 43 : myworksMercySchema.trim() ? 42 : familyCalendarSchema.trim() ? 41 : myworksPrayerIntentionSchema.trim() ? 40 : familyPeopleSchema.trim() ? 39 : familyInvitationSchema.trim() ? 38 : myworksChurchSchema.trim() ? 37 : myworksPastoralRequestSchema.trim() ? 36 : rosaryReminderSchema.trim() ? 35 : myworksProfileSchema.trim() ? 34 : rosaryPrayerSchema.trim() ? 33 : rosaryDeviceSchema.trim() ? 32 : artisanInstructionSchema.trim() ? 31 : rosaryAccountSchema.trim() ? 30 : artisanAssignmentAbilitySchema.trim() ? 29 : offertoryDonationIntentSchema.trim() ? 28 : artisanSkillAssessmentSchema.trim() ? 27 : artisanCatalogBridgeSchema.trim() ? 26 : artisanScheduleSchema.trim() ? 25 : offertoryHomeParishSchema.trim() ? 24 : offertoryParishSchema.trim() ? 23 : artisanCoachingSchema.trim() ? 22 : artisanSubmissionSchema.trim() ? 21 : artisanEarningsSchema.trim() ? 20 : artisanTimeSchema.trim() ? 19 : artisanAssignmentSchema.trim() ? 18 : artisanParticipantSchema.trim() ? 17 : artisanApplicationSchema.trim() ? 16 : subjectTagSchema.trim() ? 15 : cartQuoteOrderIntentSchema.trim() ? 14 : serverCartSchema.trim() ? 13 : commerceOriginSchema.trim() ? 12 : republishSchema.trim() ? 11 : seoSchema.trim() ? 10 : orderingSchema.trim() ? 9 : lifecycleSchema.trim() ? 8 : authoringSchema.trim() ? 7 : workflowSchema.trim() ? 6 : storefrontSchema.trim() ? 5 : governanceSchema.trim() ? 4 : complianceSchema.trim() ? 3 : commandSchema.trim() ? 2 : 1;
  const markerRevision = readinessRevision(requestedLevel);
  if (!readiness || readinessLevel < requestedLevel) {
    const previousReadiness = readiness;
    readinessLevel = requestedLevel;
    readiness = (async () => {
      // A later caller may request a higher migration level while an earlier
      // cold-start bootstrap is still running. Chain the upgrade instead of
      // replacing the in-flight promise and racing the same table rebuilds.
      if (previousReadiness) await previousReadiness;
      const markedReadiness = await markedSchemaReady(database, requestedLevel, markerRevision);
      if (markedReadiness.ready) return markedReadiness.proof;
      schemaProofObjects.set(database, new Map());
      try {
      await repairOversizedCartQuoteCheckoutGuard(database, cartQuoteOrderIntentSchema);
      await applyIfMissing(database, coreObjects, revisionedSchema);
      await applyIfMissing(database, commandObjects, commandSchema);
      if (complianceSchema.trim()) await applyIfMissing(database, complianceObjects, complianceSchema);
      if (governanceSchema.trim()) await applyIfMissing(database, governanceObjects, governanceSchema);
      let storefrontRepaired = false;
      if (storefrontSchema.trim()) {
        const storefrontWasReady = await schemaReady(database, storefrontObjects);
        if (!storefrontWasReady && seoSchema.trim()) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS catalog_membership_seo_schema_v1;');
        }
        if (!storefrontWasReady && republishSchema.trim()) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS catalog_membership_republish_schema_v1;');
        }
        if (!storefrontWasReady && workflowSchema.trim()) {
          // Invalidate workflow name-readiness before a level-5 repair can
          // reinstall an older trigger definition. If this small write fails,
          // the missing level-5 object remains a durable retry signal. If any
          // later write fails, the missing index forces 0008 to run next time.
          await invalidateDurableSchemaReadiness(database);
          invalidateSchemaSnapshot(database);
          try {
            await dropWorkflowRepairSentinel(database);
          } finally {
            invalidateSchemaSnapshot(database);
          }
        }
        if (!storefrontWasReady && orderingSchema.trim()) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS catalog_storefront_membership_order_schema_v1;');
        }
        storefrontRepaired = await applyIfMissing(database, storefrontObjects, storefrontSchema);
      }
      let workflowRepaired = false;
      if (workflowSchema.trim()) {
        workflowRepaired = await applyStorefrontPublicationWorkflow(database, workflowSchema, {
          storefrontRepaired,
          seoSchema,
          republishSchema,
          orderingSchema,
          schemaReady,
          applyIfMissing,
          executeSchemaSql
        });
      }
      let authoringRepaired = false;
      if (authoringSchema.trim()) {
        const authoringWasReady = await schemaReady(database, authoringObjects);
        if (!authoringWasReady && seoSchema.trim()) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS catalog_membership_seo_schema_v1;');
        }
        if (!authoringWasReady && republishSchema.trim()) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS catalog_membership_republish_schema_v1;');
        }
        if (!authoringWasReady && orderingSchema.trim()) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS catalog_storefront_membership_order_schema_v1;');
        }
        authoringRepaired = await applyIfMissing(database, authoringObjects, authoringSchema, storefrontRepaired || workflowRepaired);
      }
      let lifecycleRepaired = false;
      if (lifecycleSchema.trim()) {
        const lifecycleWasReady = await schemaReady(database, lifecycleObjects);
        if (!lifecycleWasReady && seoSchema.trim()) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS catalog_membership_seo_schema_v1;');
        }
        if (!lifecycleWasReady && republishSchema.trim()) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS catalog_membership_republish_schema_v1;');
        }
        if (!lifecycleWasReady && orderingSchema.trim()) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS catalog_storefront_membership_order_schema_v1;');
        }
        lifecycleRepaired = await applyIfMissing(
          database,
          lifecycleObjects,
          lifecycleSchema,
          storefrontRepaired || workflowRepaired || authoringRepaired
        );
      }
      let orderingRepaired = false;
      if (orderingSchema.trim()) {
        const orderingWasReady = await schemaReady(database, orderingObjects) && await orderingDataReady(database);
        if (!orderingWasReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS catalog_storefront_membership_order_schema_v1;');
          if (seoSchema.trim()) await executeSchemaSql(database, 'DROP INDEX IF EXISTS catalog_membership_seo_schema_v1;');
          if (republishSchema.trim()) await executeSchemaSql(database, 'DROP INDEX IF EXISTS catalog_membership_republish_schema_v1;');
        }
        orderingRepaired = await applyIfMissing(
          database,
          orderingObjects,
          orderingSchema,
          storefrontRepaired || workflowRepaired || authoringRepaired || lifecycleRepaired || !orderingWasReady
        );
        if (!(await orderingDataReady(database))) throw Error('Catalog storefront membership order is incomplete');
      }
      let seoRepaired = false;
      if (seoSchema.trim()) {
        const seoWasReady = await schemaReady(database, seoObjects);
        if (!seoWasReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS catalog_membership_seo_schema_v1;');
          if (republishSchema.trim()) await executeSchemaSql(database, 'DROP INDEX IF EXISTS catalog_membership_republish_schema_v1;');
        }
        seoRepaired = await applyIfMissing(
          database,
          seoObjects,
          seoSchema,
          storefrontRepaired || workflowRepaired || authoringRepaired || lifecycleRepaired || orderingRepaired || !seoWasReady
        );
      }
      let republishRepaired = false;
      if (republishSchema.trim()) {
        const republishWasReady = await schemaReady(database, republishObjects);
        if (!republishWasReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS catalog_membership_republish_schema_v1;');
        }
        republishRepaired = await applyIfMissing(
          database,
          republishObjects,
          republishSchema,
          storefrontRepaired || workflowRepaired || authoringRepaired || lifecycleRepaired
            || orderingRepaired || seoRepaired || !republishWasReady
        );
      }
      let commerceOriginRepaired = false;
      if (commerceOriginSchema.trim()) {
        const commerceOriginWasReady = await schemaReady(database, commerceOriginObjects);
        const dependencyRepaired = storefrontRepaired || workflowRepaired || authoringRepaired || lifecycleRepaired
          || orderingRepaired || seoRepaired || republishRepaired;
        if (!commerceOriginWasReady || dependencyRepaired) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS commerce_origin_schema_v1;');
        }
        commerceOriginRepaired = await applyIfMissing(
          database,
          commerceOriginObjects,
          commerceOriginSchema,
          dependencyRepaired || !commerceOriginWasReady
        );
      }
      if (serverCartSchema.trim()) {
        const serverCartWasReady = await schemaReady(database, serverCartObjects);
        const dependencyRepaired = storefrontRepaired || workflowRepaired || authoringRepaired || lifecycleRepaired
          || orderingRepaired || seoRepaired || republishRepaired || commerceOriginRepaired;
        if (!serverCartWasReady || dependencyRepaired) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS commerce_server_cart_schema_v1;');
        }
        const serverCartRepaired = await applyIfMissing(
          database,
          serverCartObjects,
          serverCartSchema,
          dependencyRepaired || !serverCartWasReady
        );
        if (cartQuoteOrderIntentSchema.trim()) {
          const intentWasReady = await schemaReady(database,cartQuoteOrderIntentObjects);
          if (!intentWasReady || dependencyRepaired || serverCartRepaired) {
            if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
            await executeSchemaSql(database, 'DROP INDEX IF EXISTS commerce_cart_quote_order_intent_schema_v1;');
          }
          await applyIfMissing(
            database,
            cartQuoteOrderIntentObjects,
            cartQuoteOrderIntentSchema,
            dependencyRepaired || serverCartRepaired || !intentWasReady
          );
        }
      }
      if (subjectTagSchema.trim()) {
        const subjectTagsWereReady = await schemaReady(database, subjectTagObjects);
        if (!subjectTagsWereReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS catalog_subject_tag_schema_v1;');
        }
        await applyIfMissing(database, subjectTagObjects, subjectTagSchema, !subjectTagsWereReady);
      }
      if (artisanApplicationSchema.trim()) {
        const artisanReady = await schemaReady(database, artisanApplicationObjects);
        if (!artisanReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS artisan_application_schema_v1;');
        }
        await applyIfMissing(database, artisanApplicationObjects, artisanApplicationSchema, !artisanReady);
      }
      if (artisanParticipantSchema.trim()) {
        const participantReady = await schemaReady(database, artisanParticipantObjects);
        if (!participantReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS artisan_participant_schema_v1;');
        }
        await applyIfMissing(database, artisanParticipantObjects, artisanParticipantSchema, !participantReady);
      }
      if (artisanAssignmentSchema.trim()) {
        const assignmentReady = await schemaReady(database, artisanAssignmentObjects);
        if (!assignmentReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS artisan_assignment_schema_v1;');
        }
        await applyIfMissing(database, artisanAssignmentObjects, artisanAssignmentSchema, !assignmentReady);
      }
      if (artisanTimeSchema.trim()) {
        const timeReady = await schemaReady(database, artisanTimeObjects);
        if (!timeReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS artisan_time_schema_v1;');
        }
        await applyIfMissing(database, artisanTimeObjects, artisanTimeSchema, !timeReady);
      }
      if (artisanEarningsSchema.trim()) {
        const earningsReady = await schemaReady(database, artisanEarningsObjects);
        if (!earningsReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS artisan_earnings_schema_v1;');
        }
        await applyIfMissing(database, artisanEarningsObjects, artisanEarningsSchema, !earningsReady);
      }
      if (artisanSubmissionSchema.trim()) {
        const submissionReady = await schemaReady(database, artisanSubmissionObjects);
        if (!submissionReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS artisan_submission_schema_v1;');
        }
        await applyIfMissing(database, artisanSubmissionObjects, artisanSubmissionSchema, !submissionReady);
      }
      if (artisanCoachingSchema.trim()) {
        const coachingReady = await schemaReady(database, artisanCoachingObjects);
        if (!coachingReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS artisan_help_schema_v1;');
        }
        await applyIfMissing(database, artisanCoachingObjects, artisanCoachingSchema, !coachingReady);
      }
      if (offertoryParishSchema.trim()) {
        const offertoryReady = await schemaReady(database, offertoryParishObjects);
        if (!offertoryReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS offertory_parish_schema_v1;');
        }
        await applyIfMissing(database, offertoryParishObjects, offertoryParishSchema, !offertoryReady);
      }
      if (offertoryHomeParishSchema.trim()) {
        const homeReady = await schemaReady(database, offertoryHomeParishObjects);
        if (!homeReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS offertory_home_parish_schema_v1;');
        }
        await applyIfMissing(database, offertoryHomeParishObjects, offertoryHomeParishSchema, !homeReady);
      }
      if (artisanScheduleSchema.trim()) {
        const scheduleReady = await schemaReady(database, artisanScheduleObjects);
        if (!scheduleReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS artisan_schedule_schema_v1;');
        }
        await applyIfMissing(database, artisanScheduleObjects, artisanScheduleSchema, !scheduleReady);
      }
      if (artisanCatalogBridgeSchema.trim()) {
        const bridgeReady = await schemaReady(database, artisanCatalogBridgeObjects);
        if (!bridgeReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS artisan_catalog_bridge_schema_v1;');
        }
        await applyIfMissing(database, artisanCatalogBridgeObjects, artisanCatalogBridgeSchema, !bridgeReady);
      }
      if (artisanSkillAssessmentSchema.trim()) {
        const skillReady = await schemaReady(database, artisanSkillAssessmentObjects);
        if (!skillReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS artisan_skill_assessment_schema_v1;');
        }
        await applyIfMissing(database, artisanSkillAssessmentObjects, artisanSkillAssessmentSchema, !skillReady);
      }
      if (offertoryDonationIntentSchema.trim()) {
        const donationReady = await schemaReady(database, offertoryDonationIntentObjects);
        if (!donationReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS offertory_donation_intent_schema_v1;');
        }
        await applyIfMissing(database, offertoryDonationIntentObjects, offertoryDonationIntentSchema, !donationReady);
      }
      if (artisanAssignmentAbilitySchema.trim()) {
        const abilityReady = await schemaReady(database, artisanAssignmentAbilityObjects);
        if (!abilityReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS artisan_assignment_ability_schema_v1;');
        }
        await applyIfMissing(database, artisanAssignmentAbilityObjects, artisanAssignmentAbilitySchema, !abilityReady);
      }
      if (rosaryAccountSchema.trim()) {
        const rosaryReady = await schemaReady(database, rosaryAccountObjects);
        if (!rosaryReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS rosary_account_schema_v1;');
        }
        await applyIfMissing(database, rosaryAccountObjects, rosaryAccountSchema, !rosaryReady);
      }
      if (artisanInstructionSchema.trim()) {
        const instructionReady = await schemaReady(database, artisanInstructionObjects);
        if (!instructionReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS artisan_assignment_instruction_schema_v1;');
        }
        await applyIfMissing(database, artisanInstructionObjects, artisanInstructionSchema, !instructionReady);
      }
      if (rosaryDeviceSchema.trim()) {
        const deviceReady = await schemaReady(database, rosaryDeviceObjects);
        if (!deviceReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS rosary_device_schema_v1;');
        }
        await applyIfMissing(database, rosaryDeviceObjects, rosaryDeviceSchema, !deviceReady);
      }
      if (rosaryPrayerSchema.trim()) {
        const prayerReady = await schemaReady(database, rosaryPrayerObjects);
        if (!prayerReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS rosary_prayer_session_schema_v1;');
        }
        await applyIfMissing(database, rosaryPrayerObjects, rosaryPrayerSchema, !prayerReady);
      }
      if (myworksProfileSchema.trim()) {
        const myworksReady = await schemaReady(database, myworksProfileObjects);
        if (!myworksReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS myworks_profile_schema_v1;');
        }
        await applyIfMissing(database, myworksProfileObjects, myworksProfileSchema, !myworksReady);
      }
      if (rosaryReminderSchema.trim()) {
        const reminderReady = await schemaReady(database, rosaryReminderObjects);
        if (!reminderReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS rosary_reminder_preference_schema_v1;');
        }
        await applyIfMissing(database, rosaryReminderObjects, rosaryReminderSchema, !reminderReady);
      }
      if (myworksPastoralRequestSchema.trim()) {
        const pastoralReady = await schemaReady(database, myworksPastoralRequestObjects);
        if (!pastoralReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS myworks_pastoral_request_schema_v1;');
        }
        await applyIfMissing(database, myworksPastoralRequestObjects, myworksPastoralRequestSchema, !pastoralReady);
      }
      if (myworksChurchSchema.trim()) {
        const churchReady = await schemaReady(database, myworksChurchObjects);
        if (!churchReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS myworks_participating_church_schema_v1;');
        }
        await applyIfMissing(database, myworksChurchObjects, myworksChurchSchema, !churchReady);
      }
      if (familyInvitationSchema.trim()) {
        const familyReady = await schemaReady(database, familyInvitationObjects);
        if (!familyReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS family_invitation_schema_v1;');
        }
        await applyIfMissing(database, familyInvitationObjects, familyInvitationSchema, !familyReady);
      }
      if (familyPeopleSchema.trim()) {
        const peopleReady = await schemaReady(database, familyPeopleObjects);
        if (!peopleReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS family_people_schema_v1;');
        }
        await applyIfMissing(database, familyPeopleObjects, familyPeopleSchema, !peopleReady);
      }
      if (myworksPrayerIntentionSchema.trim()) {
        const intentionReady = await schemaReady(database, myworksPrayerIntentionObjects);
        if (!intentionReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS myworks_prayer_intention_schema_v1;');
        }
        await applyIfMissing(database, myworksPrayerIntentionObjects, myworksPrayerIntentionSchema, !intentionReady);
      }
      if (familyCalendarSchema.trim()) {
        const calendarReady = await schemaReady(database, familyCalendarObjects);
        if (!calendarReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS family_calendar_schema_v1;');
        }
        await applyIfMissing(database, familyCalendarObjects, familyCalendarSchema, !calendarReady);
      }
      if (myworksMercySchema.trim()) {
        const mercyReady = await schemaReady(database, myworksMercyObjects);
        if (!mercyReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS myworks_mercy_schema_v1;');
        }
        await applyIfMissing(database, myworksMercyObjects, myworksMercySchema, !mercyReady);
      }
      if (familyForumSchema.trim()) {
        const forumReady = await schemaReady(database, familyForumObjects);
        if (!forumReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS family_forum_schema_v1;');
        }
        await applyIfMissing(database, familyForumObjects, familyForumSchema, !forumReady);
      }
      if (rosaryGroupSchema.trim()) {
        const groupReady = await schemaReady(database, rosaryGroupObjects);
        if (!groupReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS rosary_group_schema_v1;');
        }
        await applyIfMissing(database, rosaryGroupObjects, rosaryGroupSchema, !groupReady);
      }
      if (rosaryCoordinatedSchema.trim()) {
        const coordinatedReady = await schemaReady(database, rosaryCoordinatedObjects);
        if (!coordinatedReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS rosary_coordinated_schema_v1;');
        }
        await applyIfMissing(database, rosaryCoordinatedObjects, rosaryCoordinatedSchema, !coordinatedReady);
      }
      if (parishAssistanceCategorySchema.trim()) {
        const parishCatReady = await schemaReady(database, parishAssistanceCategoryObjects);
        if (!parishCatReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS parish_service_category_schema_v1;');
        }
        await applyIfMissing(database, parishAssistanceCategoryObjects, parishAssistanceCategorySchema, !parishCatReady);
      }
      if (parishAssistanceRequestSchema.trim()) {
        const parishReqReady = await schemaReady(database, parishAssistanceRequestObjects);
        if (!parishReqReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS parish_assistance_request_schema_v1;');
        }
        await applyIfMissing(database, parishAssistanceRequestObjects, parishAssistanceRequestSchema, !parishReqReady);
      }
      if (vaultProjectSchema.trim()) {
        const vaultReady = await schemaReady(database, vaultProjectObjects);
        if (!vaultReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS vault_project_schema_v1;');
        }
        await applyIfMissing(database, vaultProjectObjects, vaultProjectSchema, !vaultReady);
      }
      if (vaultFolderSchema.trim()) {
        const folderReady = await schemaReady(database, vaultFolderObjects);
        if (!folderReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS vault_folder_schema_v1;');
        }
        await applyIfMissing(database, vaultFolderObjects, vaultFolderSchema, !folderReady);
      }
      if (vaultDocumentSchema.trim()) {
        const documentReady = await schemaReady(database, vaultDocumentObjects);
        if (!documentReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS vault_document_schema_v1;');
        }
        await applyIfMissing(database, vaultDocumentObjects, vaultDocumentSchema, !documentReady);
      }
      if (vaultSearchSchema.trim()) {
        const searchReady = await schemaReady(database, vaultSearchObjects);
        if (!searchReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS vault_search_schema_v1;');
        }
        await applyIfMissing(database, vaultSearchObjects, vaultSearchSchema, !searchReady);
      }
      if (vaultIpSchema.trim()) {
        const ipReady = await schemaReady(database, vaultIpObjects);
        if (!ipReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS vault_ip_schema_v1;');
        }
        await applyIfMissing(database, vaultIpObjects, vaultIpSchema, !ipReady);
      }
      if (vaultApprovalSchema.trim()) {
        const approvalReady = await schemaReady(database, vaultApprovalObjects);
        if (!approvalReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS vault_approval_schema_v1;');
        }
        await applyIfMissing(database, vaultApprovalObjects, vaultApprovalSchema, !approvalReady);
      }
      if (vaultArchiveSchema.trim()) {
        const archiveReady = await schemaReady(database, vaultArchiveObjects);
        if (!archiveReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS vault_archive_schema_v1;');
        }
        await applyIfMissing(database, vaultArchiveObjects, vaultArchiveSchema, !archiveReady);
      }
      if (parishAssignmentSchema.trim()) {
        const assignmentReady = await schemaReady(database, parishAssignmentObjects);
        if (!assignmentReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS parish_assignment_schema_v1;');
        }
        await applyIfMissing(database, parishAssignmentObjects, parishAssignmentSchema, !assignmentReady);
      }
      if (parishAppointmentSchema.trim()) {
        const appointmentReady = await schemaReady(database, parishAppointmentObjects);
        if (!appointmentReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS parish_appointment_schema_v1;');
        }
        await applyIfMissing(database, parishAppointmentObjects, parishAppointmentSchema, !appointmentReady);
      }
      if (parishNotificationSchema.trim()) {
        const notificationReady = await schemaReady(database, parishNotificationObjects);
        if (!notificationReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS parish_notification_schema_v1;');
        }
        await applyIfMissing(database, parishNotificationObjects, parishNotificationSchema, !notificationReady);
      }
      if (parishStatusSchema.trim()) {
        const statusReady = await schemaReady(database, parishStatusObjects);
        if (!statusReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS parish_status_schema_v1;');
        }
        await applyIfMissing(database, parishStatusObjects, parishStatusSchema, !statusReady);
      }
      if (verifiedCommsSchema.trim()) {
        const verifiedReady = await schemaReady(database, verifiedCommsObjects);
        if (!verifiedReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS verified_comms_schema_v1;');
        }
        await applyIfMissing(database, verifiedCommsObjects, verifiedCommsSchema, !verifiedReady);
      }
      if (familyArchiveSchema.trim()) {
        const familyArchiveReady = await schemaReady(database, familyArchiveObjects);
        if (!familyArchiveReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS family_archive_schema_v1;');
        }
        await applyIfMissing(database, familyArchiveObjects, familyArchiveSchema, !familyArchiveReady);
      }
      if (familyReunionSchema.trim()) {
        const familyReunionReady = await schemaReady(database, familyReunionObjects);
        if (!familyReunionReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS family_reunion_schema_v1;');
        }
        await applyIfMissing(database, familyReunionObjects, familyReunionSchema, !familyReunionReady);
      }
      if (myworksLearnSchema.trim()) {
        const myworksLearnReady = await schemaReady(database, myworksLearnObjects);
        if (!myworksLearnReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS myworks_learn_schema_v1;');
        }
        await applyIfMissing(database, myworksLearnObjects, myworksLearnSchema, !myworksLearnReady);
      }
      if (familyExpenseSchema.trim()) {
        const familyExpenseReady = await schemaReady(database, familyExpenseObjects);
        if (!familyExpenseReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS family_reunion_expense_schema_v1;');
        }
        await applyIfMissing(database, familyExpenseObjects, familyExpenseSchema, !familyExpenseReady);
      }
      if (parishAccessibilitySchema.trim()) {
        const parishAccessibilityReady = await schemaReady(database, parishAccessibilityObjects);
        if (!parishAccessibilityReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS parish_accessibility_schema_v1;');
        }
        await applyIfMissing(database, parishAccessibilityObjects, parishAccessibilitySchema, !parishAccessibilityReady);
      }
      if (familyGovernanceSchema.trim()) {
        const familyGovernanceReady = await schemaReady(database, familyGovernanceObjects);
        if (!familyGovernanceReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS family_governance_schema_v1;');
        }
        await applyIfMissing(database, familyGovernanceObjects, familyGovernanceSchema, !familyGovernanceReady);
      }
      if (safeguardingSchema.trim()) {
        const safeguardingReady = await schemaReady(database, safeguardingObjects);
        if (!safeguardingReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS safeguarding_schema_v1;');
        }
        await applyIfMissing(database, safeguardingObjects, safeguardingSchema, !safeguardingReady);
      }
      if (sacramentalRecordsSchema.trim()) {
        const sacramentalRecordsReady = await schemaReady(database, sacramentalRecordsObjects);
        if (!sacramentalRecordsReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS sacramental_records_schema_v1;');
        }
        await applyIfMissing(database, sacramentalRecordsObjects, sacramentalRecordsSchema, !sacramentalRecordsReady);
      }
      if (charityNavigatorSchema.trim()) {
        const charityNavigatorReady = await schemaReady(database, charityNavigatorObjects);
        if (!charityNavigatorReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS charity_navigator_schema_v1;');
        }
        await applyIfMissing(database, charityNavigatorObjects, charityNavigatorSchema, !charityNavigatorReady);
      }
      if (cyberCoachSchema.trim()) {
        const cyberCoachReady = await schemaReady(database, cyberCoachObjects);
        if (!cyberCoachReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS cyber_coach_schema_v1;');
        }
        await applyIfMissing(database, cyberCoachObjects, cyberCoachSchema, !cyberCoachReady);
      }
      if (supportToolkitSchema.trim()) {
        const supportToolkitReady = await schemaReady(database, supportToolkitObjects);
        if (!supportToolkitReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS support_toolkit_schema_v1;');
        }
        await applyIfMissing(database, supportToolkitObjects, supportToolkitSchema, !supportToolkitReady);
      }
      if (volunteerComplianceSchema.trim()) {
        const volunteerComplianceReady = await schemaReady(database, volunteerComplianceObjects);
        if (!volunteerComplianceReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS volunteer_compliance_schema_v1;');
        }
        await applyIfMissing(database, volunteerComplianceObjects, volunteerComplianceSchema, !volunteerComplianceReady);
      }
      if (factCheckerSchema.trim()) {
        const factCheckerReady = await schemaReady(database, factCheckerObjects);
        if (!factCheckerReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS fact_checker_schema_v1;');
        }
        await applyIfMissing(database, factCheckerObjects, factCheckerSchema, !factCheckerReady);
      }
      if (ethicsResearchSchema.trim()) {
        const ethicsResearchReady = await schemaReady(database, ethicsResearchObjects);
        if (!ethicsResearchReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS ethics_research_schema_v1;');
        }
        await applyIfMissing(database, ethicsResearchObjects, ethicsResearchSchema, !ethicsResearchReady);
      }
      if (sacramentalSchedulingSchema.trim()) {
        const sacramentalSchedulingReady = await schemaReady(database, sacramentalSchedulingObjects);
        if (!sacramentalSchedulingReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS sacramental_scheduling_schema_v1;');
        }
        await applyIfMissing(database, sacramentalSchedulingObjects, sacramentalSchedulingSchema, !sacramentalSchedulingReady);
      }
      if (tribunalTrackerSchema.trim()) {
        const tribunalTrackerReady = await schemaReady(database, tribunalTrackerObjects);
        if (!tribunalTrackerReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS tribunal_tracker_schema_v1;');
        }
        await applyIfMissing(database, tribunalTrackerObjects, tribunalTrackerSchema, !tribunalTrackerReady);
      }
      if (translationSchema.trim()) {
        const translationReady = await schemaReady(database, translationObjects);
        if (!translationReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS translation_schema_v1;');
        }
        await applyIfMissing(database, translationObjects, translationSchema, !translationReady);
      }
      if (healthcareEthicsSchema.trim()) {
        const healthcareEthicsReady = await schemaReady(database, healthcareEthicsObjects);
        if (!healthcareEthicsReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS health_ethics_schema_v1;');
        }
        await applyIfMissing(database, healthcareEthicsObjects, healthcareEthicsSchema, !healthcareEthicsReady);
      }
      if (seekerOciaSchema.trim()) {
        const seekerOciaReady = await schemaReady(database, seekerOciaObjects);
        if (!seekerOciaReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS seeker_ocia_schema_v1;');
        }
        await applyIfMissing(database, seekerOciaObjects, seekerOciaSchema, !seekerOciaReady);
      }
      if (assistanceTriageSchema.trim()) {
        const assistanceTriageReady = await schemaReady(database, assistanceTriageObjects);
        if (!assistanceTriageReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS assistance_triage_schema_v1;');
        }
        await applyIfMissing(database, assistanceTriageObjects, assistanceTriageSchema, !assistanceTriageReady);
      }
      if (disabilityAccommodationSchema.trim()) {
        const disabilityAccommodationReady = await schemaReady(database, disabilityAccommodationObjects);
        if (!disabilityAccommodationReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS disability_accommodation_schema_v1;');
        }
        await applyIfMissing(database, disabilityAccommodationObjects, disabilityAccommodationSchema, !disabilityAccommodationReady);
      }
      if (financialIntegritySchema.trim()) {
        const financialIntegrityReady = await schemaReady(database, financialIntegrityObjects);
        if (!financialIntegrityReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS financial_integrity_schema_v1;');
        }
        await applyIfMissing(database, financialIntegrityObjects, financialIntegritySchema, !financialIntegrityReady);
      }
      if (ecumenicalResearchSchema.trim()) {
        const ecumenicalResearchReady = await schemaReady(database, ecumenicalResearchObjects);
        if (!ecumenicalResearchReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS ecumenical_research_schema_v1;');
        }
        await applyIfMissing(database, ecumenicalResearchObjects, ecumenicalResearchSchema, !ecumenicalResearchReady);
      }
      if (catholicAiLiteracySchema.trim()) {
        const catholicAiLiteracyReady = await schemaReady(database, catholicAiLiteracyObjects);
        if (!catholicAiLiteracyReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS ai_literacy_schema_v1;');
        }
        await applyIfMissing(database, catholicAiLiteracyObjects, catholicAiLiteracySchema, !catholicAiLiteracyReady);
      }
      if (religiousInstituteKnowledgeSchema.trim()) {
        const religiousInstituteKnowledgeReady = await schemaReady(database, religiousInstituteKnowledgeObjects);
        if (!religiousInstituteKnowledgeReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS religious_institute_knowledge_schema_v1;');
        }
        await applyIfMissing(database, religiousInstituteKnowledgeObjects, religiousInstituteKnowledgeSchema, !religiousInstituteKnowledgeReady);
      }
      if (churchCrisisSchema.trim()) {
        const churchCrisisReady = await schemaReady(database, churchCrisisObjects);
        if (!churchCrisisReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS church_crisis_schema_v1;');
        }
        await applyIfMissing(database, churchCrisisObjects, churchCrisisSchema, !churchCrisisReady);
      }
      if (clergyAdminSchema.trim()) {
        const clergyAdminReady = await schemaReady(database, clergyAdminObjects);
        if (!clergyAdminReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS clergy_admin_schema_v1;');
        }
        await applyIfMissing(database, clergyAdminObjects, clergyAdminSchema, !clergyAdminReady);
      }
      if (seminaryFormationSchema.trim()) {
        const seminaryFormationReady = await schemaReady(database, seminaryFormationObjects);
        if (!seminaryFormationReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS seminary_formation_schema_v1;');
        }
        await applyIfMissing(database, seminaryFormationObjects, seminaryFormationSchema, !seminaryFormationReady);
      }
      if (ecclesiasticalArchiveVerificationSchema.trim()) {
        const ecclesiasticalArchiveVerificationReady = await schemaReady(database, ecclesiasticalArchiveVerificationObjects);
        if (!ecclesiasticalArchiveVerificationReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS ecclesiastical_archive_verification_schema_v1;');
        }
        await applyIfMissing(database, ecclesiasticalArchiveVerificationObjects, ecclesiasticalArchiveVerificationSchema, !ecclesiasticalArchiveVerificationReady);
      }
      if (catholicHeritageSchema.trim()) {
        const catholicHeritageReady = await schemaReady(database, catholicHeritageObjects);
        if (!catholicHeritageReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS catholic_heritage_schema_v1;');
        }
        await applyIfMissing(database, catholicHeritageObjects, catholicHeritageSchema, !catholicHeritageReady);
      }
      if (curialDraftingSchema.trim()) {
        const curialDraftingReady = await schemaReady(database, curialDraftingObjects);
        if (!curialDraftingReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS curial_drafting_schema_v1;');
        }
        await applyIfMissing(database, curialDraftingObjects, curialDraftingSchema, !curialDraftingReady);
      }
      if (archiveRightsSchema.trim()) {
        const archiveRightsReady = await schemaReady(database, archiveRightsObjects);
        if (!archiveRightsReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS archive_rights_schema_v1;');
        }
        await applyIfMissing(database, archiveRightsObjects, archiveRightsSchema, !archiveRightsReady);
      }
      if (appointmentDossierSchema.trim()) {
        const appointmentDossierReady = await schemaReady(database, appointmentDossierObjects);
        if (!appointmentDossierReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS appt_dossier_schema_v1;');
        }
        await applyIfMissing(database, appointmentDossierObjects, appointmentDossierSchema, !appointmentDossierReady);
      }
      if (synodalConsultationSchema.trim()) {
        const synodalConsultationReady = await schemaReady(database, synodalConsultationObjects);
        if (!synodalConsultationReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS synod_consultation_schema_v1;');
        }
        await applyIfMissing(database, synodalConsultationObjects, synodalConsultationSchema, !synodalConsultationReady);
      }
      if (canonLawSchema.trim()) {
        const canonLawReady = await schemaReady(database, canonLawObjects);
        if (!canonLawReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS canon_law_schema_v1;');
        }
        await applyIfMissing(database, canonLawObjects, canonLawSchema, !canonLawReady);
      }
      if (homilyResearchSchema.trim()) {
        const homilyResearchReady = await schemaReady(database, homilyResearchObjects);
        if (!homilyResearchReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS homily_research_schema_v1;');
        }
        await applyIfMissing(database, homilyResearchObjects, homilyResearchSchema, !homilyResearchReady);
      }
      if (liturgicalRubricsSchema.trim()) {
        const liturgicalRubricsReady = await schemaReady(database, liturgicalRubricsObjects);
        if (!liturgicalRubricsReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS liturgy_rubrics_schema_v1;');
        }
        await applyIfMissing(database, liturgicalRubricsObjects, liturgicalRubricsSchema, !liturgicalRubricsReady);
      }
      if (sacredMusicSchema.trim()) {
        const sacredMusicReady = await schemaReady(database, sacredMusicObjects);
        if (!sacredMusicReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS sacred_music_schema_v1;');
        }
        await applyIfMissing(database, sacredMusicObjects, sacredMusicSchema, !sacredMusicReady);
      }
      if (spiritualFormationJournalSchema.trim()) {
        const spiritualFormationJournalReady = await schemaReady(database, spiritualFormationJournalObjects);
        if (!spiritualFormationJournalReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS formation_journal_schema_v1;');
        }
        await applyIfMissing(database, spiritualFormationJournalObjects, spiritualFormationJournalSchema, !spiritualFormationJournalReady);
      }
      if (catholicEvangelizationSchema.trim()) {
        const catholicEvangelizationReady = await schemaReady(database, catholicEvangelizationObjects);
        if (!catholicEvangelizationReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS evangel_schema_v1;');
        }
        await applyIfMissing(database, catholicEvangelizationObjects, catholicEvangelizationSchema, !catholicEvangelizationReady);
      }
      if (catholicVocationResourcesSchema.trim()) {
        const catholicVocationResourcesReady = await schemaReady(database, catholicVocationResourcesObjects);
        if (!catholicVocationResourcesReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS vocation_schema_v1;');
        }
        await applyIfMissing(database, catholicVocationResourcesObjects, catholicVocationResourcesSchema, !catholicVocationResourcesReady);
      }
      if (eucharisticAdorationSchema.trim()) {
        const eucharisticAdorationReady = await schemaReady(database, eucharisticAdorationObjects);
        if (!eucharisticAdorationReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS adoration_schema_v1;');
        }
        await applyIfMissing(database, eucharisticAdorationObjects, eucharisticAdorationSchema, !eucharisticAdorationReady);
      }
      if (churchFacilitiesSchema.trim()) {
        const churchFacilitiesReady = await schemaReady(database, churchFacilitiesObjects);
        if (!churchFacilitiesReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS facilities_schema_v1;');
        }
        await applyIfMissing(database, churchFacilitiesObjects, churchFacilitiesSchema, !churchFacilitiesReady);
      }
      if (historicalManuscriptSchema.trim()) {
        const historicalManuscriptReady = await schemaReady(database, historicalManuscriptObjects);
        if (!historicalManuscriptReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS manuscript_schema_v1;');
        }
        await applyIfMissing(database, historicalManuscriptObjects, historicalManuscriptSchema, !historicalManuscriptReady);
      }
      if (catholicLanguagePreservationSchema.trim()) {
        const catholicLanguagePreservationReady = await schemaReady(database, catholicLanguagePreservationObjects);
        if (!catholicLanguagePreservationReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS language_preservation_schema_v1;');
        }
        await applyIfMissing(database, catholicLanguagePreservationObjects, catholicLanguagePreservationSchema, !catholicLanguagePreservationReady);
      }
      if (artisanVideoProgressSchema.trim()) {
        const artisanVideoProgressReady = await schemaReady(database, artisanVideoProgressObjects);
        if (!artisanVideoProgressReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS artisan_video_progress_schema_v1;');
        }
        await applyIfMissing(database, artisanVideoProgressObjects, artisanVideoProgressSchema, !artisanVideoProgressReady);
      }
      if (artisanSkillsProgramSchema.trim()) {
        const artisanSkillsProgramReady = await schemaReady(database, artisanSkillsProgramObjects);
        if (!artisanSkillsProgramReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS artisan_skills_program_schema_v1;');
        }
        await applyIfMissing(database, artisanSkillsProgramObjects, artisanSkillsProgramSchema, !artisanSkillsProgramReady);
      }
      if (artisanSupportSurfaceSchema.trim()) {
        const artisanSupportSurfaceReady = await schemaReady(database, artisanSupportSurfaceObjects);
        if (!artisanSupportSurfaceReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS artisan_support_surface_schema_v1;');
        }
        await applyIfMissing(database, artisanSupportSurfaceObjects, artisanSupportSurfaceSchema, !artisanSupportSurfaceReady);
      }
      if (artisanEnablingControlSchema.trim()) {
        const artisanEnablingControlReady = await schemaReady(database, artisanEnablingControlObjects);
        if (!artisanEnablingControlReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS artisan_enabling_control_schema_v1;');
        }
        await applyIfMissing(database, artisanEnablingControlObjects, artisanEnablingControlSchema, !artisanEnablingControlReady);
      }
      if (catalogProductKindSchema.trim()) {
        const catalogProductKindReady = await schemaReady(database, catalogProductKindObjects);
        if (!catalogProductKindReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS catalog_product_kind_schema_v1;');
        }
        await applyIfMissing(database, catalogProductKindObjects, catalogProductKindSchema, !catalogProductKindReady);
      }
      if (storefrontQuoteProofSchema.trim()) {
        const storefrontQuoteProofReady = await schemaReady(database, storefrontQuoteProofObjects);
        if (!storefrontQuoteProofReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS commerce_quote_proof_schema_v1;');
        }
        await applyIfMissing(database, storefrontQuoteProofObjects, storefrontQuoteProofSchema, !storefrontQuoteProofReady);
      }
      if (storefrontStockMtoSchema.trim()) {
        const storefrontStockMtoReady = await schemaReady(database, storefrontStockMtoObjects);
        if (!storefrontStockMtoReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS commerce_mto_schema_v1;');
        }
        await applyIfMissing(database, storefrontStockMtoObjects, storefrontStockMtoSchema, !storefrontStockMtoReady);
      }
      if (storefrontOrderSupportSchema.trim()) {
        const storefrontOrderSupportReady = await schemaReady(database, storefrontOrderSupportObjects);
        if (!storefrontOrderSupportReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS commerce_order_support_schema_v1;');
        }
        await applyIfMissing(database, storefrontOrderSupportObjects, storefrontOrderSupportSchema, !storefrontOrderSupportReady);
      }
      if (storefrontModuleBoundarySchema.trim()) {
        const storefrontModuleBoundaryReady = await schemaReady(database, storefrontModuleBoundaryObjects);
        if (!storefrontModuleBoundaryReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS commerce_module_boundary_schema_v1;');
        }
        await applyIfMissing(database, storefrontModuleBoundaryObjects, storefrontModuleBoundarySchema, !storefrontModuleBoundaryReady);
      }
      if (storefrontCheckoutContextSchema.trim()) {
        const storefrontCheckoutContextReady = await schemaReady(database, storefrontCheckoutContextObjects);
        if (!storefrontCheckoutContextReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS commerce_checkout_context_schema_v1;');
        }
        await applyIfMissing(database, storefrontCheckoutContextObjects, storefrontCheckoutContextSchema, !storefrontCheckoutContextReady);
      }
      if (quoteProofCheckoutBindSchema.trim()) {
        const quoteProofCheckoutBindReady = await schemaReady(database, quoteProofCheckoutBindObjects);
        if (!quoteProofCheckoutBindReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS commerce_quote_proof_checkout_schema_v1;');
        }
        await applyIfMissing(database, quoteProofCheckoutBindObjects, quoteProofCheckoutBindSchema, !quoteProofCheckoutBindReady);
      }
      if (catalogProductKindVariantSchema.trim()) {
        const catalogProductKindVariantReady = await schemaReady(database, catalogProductKindVariantObjects);
        if (!catalogProductKindVariantReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS catalog_product_kind_variant_schema_v1;');
        }
        await applyIfMissing(database, catalogProductKindVariantObjects, catalogProductKindVariantSchema, !catalogProductKindVariantReady);
      }
      if (apparelOptionSchema.trim()) {
        const apparelOptionReady = await schemaReady(database, apparelOptionObjects);
        if (!apparelOptionReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS commerce_apparel_option_schema_v1;');
        }
        await applyIfMissing(database, apparelOptionObjects, apparelOptionSchema, !apparelOptionReady);
      }
      if (engravingConstraintSchema.trim()) {
        const engravingConstraintReady = await schemaReady(database, engravingConstraintObjects);
        if (!engravingConstraintReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS commerce_engraving_constraint_schema_v1;');
        }
        await applyIfMissing(database, engravingConstraintObjects, engravingConstraintSchema, !engravingConstraintReady);
      }
      if (mtoDelaySchema.trim()) {
        const mtoDelayReady = await schemaReady(database, mtoDelayObjects);
        if (!mtoDelayReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS commerce_mto_delay_notice_schema_v1;');
        }
        await applyIfMissing(database, mtoDelayObjects, mtoDelaySchema, !mtoDelayReady);
      }
      if (mtoDelayAckSchema.trim()) {
        const mtoDelayAckReady = await schemaReady(database, mtoDelayAckObjects);
        if (!mtoDelayAckReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS commerce_mto_delay_ack_schema_v1;');
        }
        await applyIfMissing(database, mtoDelayAckObjects, mtoDelayAckSchema, !mtoDelayAckReady);
      }
      if (offertoryRecurringSchema.trim()) {
        const offertoryRecurringReady = await schemaReady(database, offertoryRecurringObjects);
        if (!offertoryRecurringReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS offertory_recurring_plan_schema_v1;');
        }
        await applyIfMissing(database, offertoryRecurringObjects, offertoryRecurringSchema, !offertoryRecurringReady);
      }
      if (offertoryCampaignSchema.trim()) {
        const offertoryCampaignReady = await schemaReady(database, offertoryCampaignObjects);
        if (!offertoryCampaignReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS offertory_campaign_schema_v1;');
        }
        await applyIfMissing(database, offertoryCampaignObjects, offertoryCampaignSchema, !offertoryCampaignReady);
      }
      if (offertoryParishContentSchema.trim()) {
        const offertoryParishContentReady = await schemaReady(database, offertoryParishContentObjects);
        if (!offertoryParishContentReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS offertory_parish_content_schema_v1;');
        }
        await applyIfMissing(database, offertoryParishContentObjects, offertoryParishContentSchema, !offertoryParishContentReady);
      }
      if (offertoryGivingBudgetSchema.trim()) {
        const offertoryGivingBudgetReady = await schemaReady(database, offertoryGivingBudgetObjects);
        if (!offertoryGivingBudgetReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS offertory_giving_budget_schema_v1;');
        }
        await applyIfMissing(database, offertoryGivingBudgetObjects, offertoryGivingBudgetSchema, !offertoryGivingBudgetReady);
      }
      if (offertoryAnonymousGivingSchema.trim()) {
        const offertoryAnonymousGivingReady = await schemaReady(database, offertoryAnonymousGivingObjects);
        if (!offertoryAnonymousGivingReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS offertory_anonymous_giving_schema_v1;');
        }
        await applyIfMissing(database, offertoryAnonymousGivingObjects, offertoryAnonymousGivingSchema, !offertoryAnonymousGivingReady);
      }
      if (memberIdentitySchema.trim()) {
        const memberIdentityReady = await schemaReady(database, memberIdentityObjects);
        if (!memberIdentityReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS member_identity_schema_v1;');
        }
        await applyIfMissing(database, memberIdentityObjects, memberIdentitySchema, !memberIdentityReady);
      }
      if (websiteJourneySchema.trim()) {
        const websiteJourneyReady = await schemaReady(database, websiteJourneyObjects);
        if (!websiteJourneyReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS website_persona_journey_schema_v1;');
        }
        await applyIfMissing(database, websiteJourneyObjects, websiteJourneySchema, !websiteJourneyReady);
      }
      if (offertoryTravelSchema.trim()) {
        const offertoryTravelReady = await schemaReady(database, offertoryTravelObjects);
        if (!offertoryTravelReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS offertory_travel_visit_schema_v1;');
        }
        await applyIfMissing(database, offertoryTravelObjects, offertoryTravelSchema, !offertoryTravelReady);
      }
      if (offertoryPastoralSchema.trim()) {
        const offertoryPastoralReady = await schemaReady(database, offertoryPastoralObjects);
        if (!offertoryPastoralReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS offertory_pastoral_resource_schema_v1;');
        }
        await applyIfMissing(database, offertoryPastoralObjects, offertoryPastoralSchema, !offertoryPastoralReady);
      }
      if (storefrontPublicSupportSchema.trim()) {
        const storefrontPublicSupportReady = await schemaReady(database, storefrontPublicSupportObjects);
        if (!storefrontPublicSupportReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS commerce_order_support_public_case_schema_v1;');
        }
        await applyIfMissing(database, storefrontPublicSupportObjects, storefrontPublicSupportSchema, !storefrontPublicSupportReady);
      }
      if (artisanCatalogPublishSchema.trim()) {
        const artisanCatalogPublishReady = await schemaReady(database, artisanCatalogPublishObjects);
        if (!artisanCatalogPublishReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS artisan_catalog_publish_schema_v1;');
        }
        await applyIfMissing(database, artisanCatalogPublishObjects, artisanCatalogPublishSchema, !artisanCatalogPublishReady);
      }
      if (offertoryPrivacyPreferenceSchema.trim()) {
        const offertoryPrivacyPreferenceReady = await schemaReady(database, offertoryPrivacyPreferenceObjects);
        if (!offertoryPrivacyPreferenceReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS offertory_privacy_preference_schema_v1;');
        }
        await applyIfMissing(
          database,
          offertoryPrivacyPreferenceObjects,
          offertoryPrivacyPreferenceSchema,
          !offertoryPrivacyPreferenceReady
        );
      }
      if (offertoryDonorSupportSchema.trim()) {
        const offertoryDonorSupportReady = await schemaReady(database, offertoryDonorSupportObjects);
        if (!offertoryDonorSupportReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS offertory_donor_support_schema_v1;');
        }
        await applyIfMissing(
          database,
          offertoryDonorSupportObjects,
          offertoryDonorSupportSchema,
          !offertoryDonorSupportReady
        );
      }
      if (artisanBenefitsSchema.trim()) {
        const artisanBenefitsReady = await schemaReady(database, artisanBenefitsObjects);
        if (!artisanBenefitsReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS artisan_benefits_referral_schema_v1;');
        }
        await applyIfMissing(database, artisanBenefitsObjects, artisanBenefitsSchema, !artisanBenefitsReady);
      }
      if (offertoryParishBeneficiarySchema.trim()) {
        const offertoryParishBeneficiaryReady = await schemaReady(database, offertoryParishBeneficiaryObjects);
        if (!offertoryParishBeneficiaryReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS offertory_parish_beneficiary_schema_v1;');
        }
        await applyIfMissing(
          database,
          offertoryParishBeneficiaryObjects,
          offertoryParishBeneficiarySchema,
          !offertoryParishBeneficiaryReady
        );
      }
      if (offertoryParishFinanceAdminSchema.trim()) {
        const offertoryParishFinanceAdminReady = await schemaReady(database, offertoryParishFinanceAdminObjects);
        if (!offertoryParishFinanceAdminReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS offertory_parish_finance_admin_schema_v1;');
        }
        await applyIfMissing(
          database,
          offertoryParishFinanceAdminObjects,
          offertoryParishFinanceAdminSchema,
          !offertoryParishFinanceAdminReady
        );
      }
      if (offertoryTransactionIntegritySchema.trim()) {
        const offertoryTransactionIntegrityReady = await schemaReady(database, offertoryTransactionIntegrityObjects);
        if (!offertoryTransactionIntegrityReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS offertory_transaction_integrity_schema_v1;');
        }
        await applyIfMissing(
          database,
          offertoryTransactionIntegrityObjects,
          offertoryTransactionIntegritySchema,
          !offertoryTransactionIntegrityReady
        );
      }
      if (offertoryPastoralWorkflowSchema.trim()) {
        const offertoryPastoralWorkflowReady = await schemaReady(database, offertoryPastoralWorkflowObjects);
        if (!offertoryPastoralWorkflowReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS offertory_pastoral_workflow_schema_v1;');
        }
        await applyIfMissing(
          database,
          offertoryPastoralWorkflowObjects,
          offertoryPastoralWorkflowSchema,
          !offertoryPastoralWorkflowReady
        );
      }
      if (offertoryParishContentModerationSchema.trim()) {
        const offertoryParishContentModerationReady = await schemaReady(database, offertoryParishContentModerationObjects);
        if (!offertoryParishContentModerationReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS offertory_parish_content_moderation_schema_v1;');
        }
        await applyIfMissing(
          database,
          offertoryParishContentModerationObjects,
          offertoryParishContentModerationSchema,
          !offertoryParishContentModerationReady
        );
      }
      if (offertoryPolicyOversightSchema.trim()) {
        const offertoryPolicyOversightReady = await schemaReady(database, offertoryPolicyOversightObjects);
        if (!offertoryPolicyOversightReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS offertory_policy_oversight_schema_v1;');
        }
        await applyIfMissing(
          database,
          offertoryPolicyOversightObjects,
          offertoryPolicyOversightSchema,
          !offertoryPolicyOversightReady
        );
      }
      if (storefrontCartRetentionSchema.trim()) {
        const storefrontCartRetentionReady = await schemaReady(database, storefrontCartRetentionObjects);
        if (!storefrontCartRetentionReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS commerce_cart_retention_schema_v1;');
        }
        await applyIfMissing(
          database,
          storefrontCartRetentionObjects,
          storefrontCartRetentionSchema,
          !storefrontCartRetentionReady
        );
      }
      if (rosaryReminderDeliverySchema.trim()) {
        const rosaryReminderDeliveryReady = await schemaReady(database, rosaryReminderDeliveryObjects);
        if (!rosaryReminderDeliveryReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS rosary_reminder_delivery_schema_v1;');
        }
        await applyIfMissing(
          database,
          rosaryReminderDeliveryObjects,
          rosaryReminderDeliverySchema,
          !rosaryReminderDeliveryReady
        );
      }
      if (familytiesTvPairingSchema.trim()) {
        const familytiesTvPairingReady = await schemaReady(database, familytiesTvPairingObjects);
        if (!familytiesTvPairingReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS family_tv_pairing_schema_v1;');
        }
        await applyIfMissing(
          database,
          familytiesTvPairingObjects,
          familytiesTvPairingSchema,
          !familytiesTvPairingReady
        );
      }
      if (parishAssistanceTaxonomySchema.trim()) {
        const parishAssistanceTaxonomyReady = await schemaReady(database, parishAssistanceTaxonomyObjects);
        if (!parishAssistanceTaxonomyReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS parish_assistance_taxonomy_schema_v1;');
        }
        await applyIfMissing(
          database,
          parishAssistanceTaxonomyObjects,
          parishAssistanceTaxonomySchema,
          !parishAssistanceTaxonomyReady
        );
      }
      if (familytiesTvRoomSchema.trim()) {
        const familytiesTvRoomReady = await schemaReady(database, familytiesTvRoomObjects);
        if (!familytiesTvRoomReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS family_tv_rooms_schema_v1;');
        }
        await applyIfMissing(
          database,
          familytiesTvRoomObjects,
          familytiesTvRoomSchema,
          !familytiesTvRoomReady
        );
      }
      if (parishTaxonomyIntakeSchema.trim()) {
        const parishTaxonomyIntakeReady = await schemaReady(database, parishTaxonomyIntakeObjects);
        if (!parishTaxonomyIntakeReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS parish_taxonomy_intake_schema_v1;');
        }
        await applyIfMissing(
          database,
          parishTaxonomyIntakeObjects,
          parishTaxonomyIntakeSchema,
          !parishTaxonomyIntakeReady
        );
      }
      if (myworksVolunteerReviewSchema.trim()) {
        const myworksVolunteerReviewReady = await schemaReady(database, myworksVolunteerReviewObjects);
        if (!myworksVolunteerReviewReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS myworks_volunteer_review_schema_v1;');
        }
        await applyIfMissing(
          database,
          myworksVolunteerReviewObjects,
          myworksVolunteerReviewSchema,
          !myworksVolunteerReviewReady
        );
      }
      if (rosaryMemorialDonationSchema.trim()) {
        const rosaryMemorialDonationReady = await schemaReady(database, rosaryMemorialDonationObjects);
        if (!rosaryMemorialDonationReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS rosary_memorial_schema_v1;');
        }
        await applyIfMissing(
          database,
          rosaryMemorialDonationObjects,
          rosaryMemorialDonationSchema,
          !rosaryMemorialDonationReady
        );
      }
      if (familytiesTvMediaSchema.trim()) {
        const familytiesTvMediaReady = await schemaReady(database, familytiesTvMediaObjects);
        if (!familytiesTvMediaReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS family_tv_media_schema_v1;');
        }
        await applyIfMissing(
          database,
          familytiesTvMediaObjects,
          familytiesTvMediaSchema,
          !familytiesTvMediaReady
        );
      }
      if (parishResponderSchema.trim()) {
        const parishResponderReady = await schemaReady(database, parishResponderObjects);
        if (!parishResponderReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS parish_responder_schema_v1;');
        }
        await applyIfMissing(
          database,
          parishResponderObjects,
          parishResponderSchema,
          !parishResponderReady
        );
      }
      if (parishRoutingSchema.trim()) {
        const parishRoutingReady = await schemaReady(database, parishRoutingObjects);
        if (!parishRoutingReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS parish_routing_schema_v1;');
        }
        await applyIfMissing(
          database,
          parishRoutingObjects,
          parishRoutingSchema,
          !parishRoutingReady
        );
      }
      if (parishSchedulingSchema.trim()) {
        const parishSchedulingReady = await schemaReady(database, parishSchedulingObjects);
        if (!parishSchedulingReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS parish_taxonomy_schedule_schema_v1;');
        }
        await applyIfMissing(
          database,
          parishSchedulingObjects,
          parishSchedulingSchema,
          !parishSchedulingReady
        );
      }
      if (rosaryOrganizationRoleSchema.trim()) {
        const rosaryOrganizationReady = await schemaReady(database, rosaryOrganizationObjects);
        if (!rosaryOrganizationReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS rosary_organization_schema_v1;');
        }
        await applyIfMissing(
          database,
          rosaryOrganizationObjects,
          rosaryOrganizationRoleSchema,
          !rosaryOrganizationReady
        );
      }
      if (familytiesTvPrivacySchema.trim()) {
        const familytiesTvPrivacyReady = await schemaReady(database, familytiesTvPrivacyObjects);
        if (!familytiesTvPrivacyReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS family_tv_privacy_schema_v1;');
        }
        await applyIfMissing(
          database,
          familytiesTvPrivacyObjects,
          familytiesTvPrivacySchema,
          !familytiesTvPrivacyReady
        );
      }
      if (storefrontListShellSchema.trim()) {
        const storefrontListShellReady = await schemaReady(database, storefrontListShellObjects);
        if (!storefrontListShellReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS storefront_list_shell_schema_v1;');
        }
        await applyIfMissing(
          database,
          storefrontListShellObjects,
          storefrontListShellSchema,
          !storefrontListShellReady
        );
      }
      if (myworksOpportunityPublicSchema.trim()) {
        const myworksOpportunityPublicReady = await schemaReady(database, myworksOpportunityPublicObjects);
        if (!myworksOpportunityPublicReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS myworks_opportunity_public_schema_v1;');
        }
        await applyIfMissing(
          database,
          myworksOpportunityPublicObjects,
          myworksOpportunityPublicSchema,
          !myworksOpportunityPublicReady
        );
      }
      if (reconciliationReadinessSchema.trim()) {
        await applyIfMissing(
          database,
          reconciliationReadinessObjects,
          reconciliationReadinessSchema
        );
      }
      if (sensitiveDataReadinessSchema.trim()) {
        await applyIfMissing(
          database,
          sensitiveDataReadinessObjects,
          sensitiveDataReadinessSchema
        );
      }
      if (customerReturnReviewSchema.trim()) {
        const customerReturnReviewReady = await schemaReady(database, customerReturnReviewObjects);
        if (!customerReturnReviewReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS commerce_customer_order_schema_v1;');
        }
        await applyIfMissing(
          database,
          customerReturnReviewObjects,
          customerReturnReviewSchema,
          !customerReturnReviewReady
        );
      }
      if (customerSupportThreadSchema.trim()) {
        const customerSupportThreadReady = await schemaReady(database, customerSupportThreadObjects);
        if (!customerSupportThreadReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS commerce_order_support_member_case_schema_v1; DROP INDEX IF EXISTS commerce_order_support_public_case_schema_v1;');
        }
        await applyIfMissing(
          database,
          customerSupportThreadObjects,
          customerSupportThreadSchema,
          !customerSupportThreadReady
        );
      }
      if (technologyOfferingSchema.trim()) {
        const technologyOfferingReady = await schemaReady(database, technologyOfferingObjects);
        if (!technologyOfferingReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS commerce_technology_offering_schema_v1;');
        }
        await applyIfMissing(
          database,
          technologyOfferingObjects,
          technologyOfferingSchema,
          !technologyOfferingReady
        );
      }
      if (staffOrderAdminSchema.trim()) {
        const staffOrderAdminReady = await schemaReady(database, staffOrderAdminObjects);
        if (!staffOrderAdminReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS commerce_staff_order_admin_schema_v1;');
        }
        await applyIfMissing(
          database,
          staffOrderAdminObjects,
          staffOrderAdminSchema,
          !staffOrderAdminReady
        );
      }
      if (snapshotConfirmationSchema.trim()) {
        const snapshotConfirmationReady = await schemaReady(database, snapshotConfirmationObjects);
        if (!snapshotConfirmationReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS commerce_snapshot_confirmation_schema_v1;');
        }
        await applyIfMissing(
          database,
          snapshotConfirmationObjects,
          snapshotConfirmationSchema,
          !snapshotConfirmationReady
        );
      }
      if (snapshotShipmentSchema.trim()) {
        const snapshotShipmentReady = await schemaReady(database, snapshotShipmentObjects);
        if (!snapshotShipmentReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS commerce_snapshot_shipment_schema_v1;');
        }
        await applyIfMissing(
          database,
          snapshotShipmentObjects,
          snapshotShipmentSchema,
          !snapshotShipmentReady
        );
      }
      if (familyMediaSchema.trim()) {
        const familyMediaReady = await schemaReady(database, familyMediaObjects);
        if (!familyMediaReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS family_media_schema_v1;');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS family_occasion_notice_schema_v1;');
        }
        await applyIfMissing(
          database,
          familyMediaObjects,
          familyMediaSchema,
          !familyMediaReady
        );
      }
      if (artisanIndependentSellingSchema.trim()) {
        const artisanIndependentReady = await schemaReady(database, artisanIndependentSellingObjects);
        if (!artisanIndependentReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS artisan_independent_arrangement_schema_v1;');
        }
        await applyIfMissing(
          database,
          artisanIndependentSellingObjects,
          artisanIndependentSellingSchema,
          !artisanIndependentReady
        );
      }
      if (commerceCartControlSchema.trim()) {
        const commerceCartControlReady = await schemaReady(database, commerceCartControlObjects);
        if (!commerceCartControlReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS commerce_cart_control_schema_v1;');
        }
        await applyIfMissing(
          database,
          commerceCartControlObjects,
          commerceCartControlSchema,
          !commerceCartControlReady
        );
      }
      if (commercePrivacyHealthSchema.trim()) {
        const commercePrivacyHealthReady = await schemaReady(database, commercePrivacyHealthObjects);
        if (!commercePrivacyHealthReady) {
          if (typeof database.exec !== 'function') throw Error('Catalog migration is required');
          await executeSchemaSql(database, 'DROP INDEX IF EXISTS commerce_privacy_health_schema_v1;');
        }
        await applyIfMissing(
          database,
          commercePrivacyHealthObjects,
          commercePrivacyHealthSchema,
          !commercePrivacyHealthReady
        );
      }
      await sealSchemaReadiness(database, requestedLevel, markerRevision);
      } finally {
        schemaProofObjects.delete(database);
      }
    })().catch((error) => {
      readiness = undefined;
      readinessLevel = 0;
      throw error;
    });
  }
  return readiness;
}

export function resetSchemaReadinessForTest() {
  readiness = undefined;
  readinessLevel = 0;
  schemaSnapshots = new WeakMap();
  schemaProofObjects = new WeakMap();
  schemaReadinessProofs = new WeakMap();
}

