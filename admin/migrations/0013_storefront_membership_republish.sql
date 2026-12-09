CREATE TABLE IF NOT EXISTS catalog_membership_republish_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64),
 membership_id TEXT NOT NULL REFERENCES catalog_memberships(id) ON DELETE RESTRICT,
 storefront_id TEXT NOT NULL REFERENCES commerce_storefronts(id) ON DELETE RESTRICT,
 expected_content_version INTEGER NOT NULL CHECK(typeof(expected_content_version)='integer' AND expected_content_version>=1),
 expected_content_hash TEXT NOT NULL CHECK(length(expected_content_hash)=64),
 expected_state TEXT NOT NULL CHECK(expected_state='UNPUBLISHED'),
 target_state TEXT NOT NULL CHECK(target_state='PUBLISHED'),
 action TEXT NOT NULL CHECK(action='REPUBLISH'),
 artwork_revision_id TEXT NOT NULL REFERENCES catalog_artwork_revisions(id) ON DELETE RESTRICT,
 artwork_revision_hash TEXT NOT NULL CHECK(length(artwork_revision_hash) BETWEEN 16 AND 128),
 expected_seo_version INTEGER NOT NULL CHECK(typeof(expected_seo_version)='integer' AND expected_seo_version>=1),
 expected_seo_hash TEXT NOT NULL CHECK(length(expected_seo_hash)=64),
 actor_subject TEXT NOT NULL CHECK(length(actor_subject) BETWEEN 8 AND 160),
 note TEXT CHECK(note IS NULL OR length(trim(note)) BETWEEN 8 AND 2000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 CHECK(expected_state='UNPUBLISHED' AND target_state='PUBLISHED' AND action='REPUBLISH')
);

CREATE TABLE IF NOT EXISTS catalog_membership_republish_events(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 command_id TEXT NOT NULL UNIQUE REFERENCES catalog_membership_republish_commands(id) ON DELETE RESTRICT,
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64),
 membership_id TEXT NOT NULL REFERENCES catalog_memberships(id) ON DELETE RESTRICT,
 storefront_id TEXT NOT NULL REFERENCES commerce_storefronts(id) ON DELETE RESTRICT,
 expected_content_version INTEGER NOT NULL CHECK(typeof(expected_content_version)='integer' AND expected_content_version>=1),
 expected_content_hash TEXT NOT NULL CHECK(length(expected_content_hash)=64),
 from_state TEXT NOT NULL CHECK(from_state='UNPUBLISHED'),
 to_state TEXT NOT NULL CHECK(to_state='PUBLISHED'),
 action TEXT NOT NULL CHECK(action='REPUBLISH'),
 artwork_revision_id TEXT NOT NULL REFERENCES catalog_artwork_revisions(id) ON DELETE RESTRICT,
 artwork_revision_hash TEXT NOT NULL CHECK(length(artwork_revision_hash) BETWEEN 16 AND 128),
 expected_seo_version INTEGER NOT NULL CHECK(typeof(expected_seo_version)='integer' AND expected_seo_version>=1),
 expected_seo_hash TEXT NOT NULL CHECK(length(expected_seo_hash)=64),
 actor_subject TEXT NOT NULL CHECK(length(actor_subject) BETWEEN 8 AND 160),
 note TEXT,
 created_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS catalog_membership_republish_command_member
ON catalog_membership_republish_commands(membership_id,created_at,id);
CREATE INDEX IF NOT EXISTS catalog_membership_republish_event_member
ON catalog_membership_republish_events(membership_id,created_at,id);

DROP INDEX IF EXISTS catalog_membership_republish_schema_v1;
DROP TRIGGER IF EXISTS catalog_membership_republish_request_conflict;
DROP TRIGGER IF EXISTS catalog_membership_republish_request_scope;
DROP TRIGGER IF EXISTS catalog_membership_transition_republish_request_scope;
DROP TRIGGER IF EXISTS catalog_membership_republish_context;
DROP TRIGGER IF EXISTS catalog_membership_republish_readiness;
DROP TRIGGER IF EXISTS catalog_membership_republish_command_immutable_update;
DROP TRIGGER IF EXISTS catalog_membership_republish_command_immutable_delete;
DROP TRIGGER IF EXISTS catalog_membership_republish_event_conflict;
DROP TRIGGER IF EXISTS catalog_membership_republish_event_completion;
DROP TRIGGER IF EXISTS catalog_membership_republish_event_immutable_update;
DROP TRIGGER IF EXISTS catalog_membership_republish_event_immutable_delete;
DROP TRIGGER IF EXISTS catalog_membership_republish_apply;
DROP TRIGGER IF EXISTS catalog_membership_state_transition_guard;

CREATE TRIGGER catalog_membership_republish_request_conflict
BEFORE INSERT ON catalog_membership_republish_commands
WHEN EXISTS (
 SELECT 1 FROM catalog_membership_republish_commands prior
 WHERE prior.id=NEW.id AND (
  prior.request_hash<>NEW.request_hash OR prior.membership_id<>NEW.membership_id OR
  prior.storefront_id<>NEW.storefront_id OR prior.expected_content_version<>NEW.expected_content_version OR
  prior.expected_content_hash<>NEW.expected_content_hash OR prior.expected_state<>NEW.expected_state OR
  prior.target_state<>NEW.target_state OR prior.action<>NEW.action OR
  prior.artwork_revision_id<>NEW.artwork_revision_id OR prior.artwork_revision_hash<>NEW.artwork_revision_hash OR
  prior.expected_seo_version<>NEW.expected_seo_version OR prior.expected_seo_hash<>NEW.expected_seo_hash OR
  prior.actor_subject<>NEW.actor_subject OR coalesce(prior.note,'')<>coalesce(NEW.note,'') OR
  prior.created_at<>NEW.created_at
 ))
BEGIN
SELECT RAISE(ABORT,'MEMBERSHIP_REPUBLISH_REQUEST_CONFLICT');
END;

CREATE TRIGGER catalog_membership_republish_request_scope
BEFORE INSERT ON catalog_membership_republish_commands
WHEN EXISTS (SELECT 1 FROM catalog_membership_transition_commands c WHERE c.id=NEW.id)
BEGIN
SELECT RAISE(ABORT,'MEMBERSHIP_REPUBLISH_REQUEST_CONFLICT');
END;

CREATE TRIGGER catalog_membership_transition_republish_request_scope
BEFORE INSERT ON catalog_membership_transition_commands
WHEN EXISTS (SELECT 1 FROM catalog_membership_republish_commands c WHERE c.id=NEW.id)
BEGIN
SELECT RAISE(ABORT,'MEMBERSHIP_TRANSITION_REQUEST_CONFLICT');
END;

CREATE TRIGGER catalog_membership_republish_context
BEFORE INSERT ON catalog_membership_republish_commands
WHEN NOT EXISTS (SELECT 1 FROM catalog_membership_republish_commands prior WHERE prior.id=NEW.id)
AND NOT EXISTS (
 SELECT 1
 FROM catalog_memberships m
 JOIN catalog_artwork_revisions r
  ON r.id=NEW.artwork_revision_id AND r.artwork_id=m.artwork_id
  AND r.content_hash=NEW.artwork_revision_hash
 JOIN catalog_artwork_heads ah
  ON ah.artwork_id=m.artwork_id AND ah.archived_at IS NULL
  AND ah.published_revision_id=NEW.artwork_revision_id
 JOIN catalog_membership_revision_bindings rb
  ON rb.membership_id=m.id AND rb.storefront_id=m.storefront_id
  AND rb.membership_content_version=m.content_version AND rb.membership_content_hash=m.content_hash
  AND rb.artwork_revision_id=NEW.artwork_revision_id AND rb.artwork_revision_hash=NEW.artwork_revision_hash
 JOIN catalog_membership_seo_heads sh
  ON sh.membership_id=m.id AND sh.storefront_id=m.storefront_id
  AND sh.membership_content_version=m.content_version AND sh.membership_content_hash=m.content_hash
  AND sh.seo_version=NEW.expected_seo_version AND sh.seo_hash=NEW.expected_seo_hash
 JOIN catalog_membership_seo_versions sv
  ON sv.membership_id=sh.membership_id AND sv.storefront_id=sh.storefront_id
  AND sv.membership_content_version=sh.membership_content_version
  AND sv.membership_content_hash=sh.membership_content_hash
  AND sv.seo_version=sh.seo_version AND sv.seo_hash=sh.seo_hash
 JOIN catalog_membership_seo_bindings sb
  ON sb.membership_id=m.id AND sb.storefront_id=m.storefront_id
  AND sb.membership_content_version=m.content_version AND sb.membership_content_hash=m.content_hash
  AND sb.seo_version=sh.seo_version AND sb.seo_hash=sh.seo_hash
 WHERE m.id=NEW.membership_id AND m.storefront_id=NEW.storefront_id
  AND m.content_version=NEW.expected_content_version AND m.content_hash=NEW.expected_content_hash
  AND m.publication_state='UNPUBLISHED'
  AND ((sv.source_kind='OWNER_AUTHORED' AND sb.binding_kind='REVIEWED'
        AND sb.approval_command_id IS NOT NULL AND sb.provenance IS NULL)
    OR (sv.source_kind='LEGACY_BASELINE' AND sb.binding_kind='LEGACY_BASELINE'
        AND sb.approval_command_id IS NULL AND sb.provenance='legacy-seo-baseline-v1'))
)
BEGIN
SELECT RAISE(ABORT,'MEMBERSHIP_REPUBLISH_CONTEXT');
END;

CREATE TRIGGER catalog_membership_republish_readiness
BEFORE INSERT ON catalog_membership_republish_commands
WHEN NOT EXISTS (SELECT 1 FROM catalog_membership_republish_commands prior WHERE prior.id=NEW.id)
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
  AND m.publication_state='UNPUBLISHED'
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
     mm.content_version<>m.content_version
     OR mm.approval_ref IS NOT m.approval_ref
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
SELECT RAISE(ABORT,'MEMBERSHIP_REPUBLISH_NOT_READY');
END;

CREATE TRIGGER catalog_membership_republish_command_immutable_update
BEFORE UPDATE ON catalog_membership_republish_commands
BEGIN
SELECT RAISE(ABORT,'MEMBERSHIP_REPUBLISH_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER catalog_membership_republish_command_immutable_delete
BEFORE DELETE ON catalog_membership_republish_commands
BEGIN
SELECT RAISE(ABORT,'MEMBERSHIP_REPUBLISH_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER catalog_membership_republish_event_conflict
BEFORE INSERT ON catalog_membership_republish_events
WHEN EXISTS (
 SELECT 1 FROM catalog_membership_republish_events prior
 WHERE (prior.id=NEW.id OR prior.command_id=NEW.command_id) AND (
  prior.id<>NEW.id OR prior.command_id<>NEW.command_id OR prior.request_hash<>NEW.request_hash OR
  prior.membership_id<>NEW.membership_id OR prior.storefront_id<>NEW.storefront_id OR
  prior.expected_content_version<>NEW.expected_content_version OR prior.expected_content_hash<>NEW.expected_content_hash OR
  prior.from_state<>NEW.from_state OR prior.to_state<>NEW.to_state OR prior.action<>NEW.action OR
  prior.artwork_revision_id<>NEW.artwork_revision_id OR prior.artwork_revision_hash<>NEW.artwork_revision_hash OR
  prior.expected_seo_version<>NEW.expected_seo_version OR prior.expected_seo_hash<>NEW.expected_seo_hash OR
  prior.actor_subject<>NEW.actor_subject OR coalesce(prior.note,'')<>coalesce(NEW.note,'') OR
  prior.created_at<>NEW.created_at
 ))
BEGIN
SELECT RAISE(ABORT,'MEMBERSHIP_REPUBLISH_EVENT_CONFLICT');
END;

CREATE TRIGGER catalog_membership_republish_event_completion
BEFORE INSERT ON catalog_membership_republish_events
WHEN NOT EXISTS (
 SELECT 1
 FROM catalog_membership_republish_commands c
 JOIN catalog_memberships m
  ON m.id=c.membership_id AND m.storefront_id=c.storefront_id
  AND m.content_version=c.expected_content_version AND m.content_hash=c.expected_content_hash
  AND m.publication_state='PUBLISHED'
 JOIN catalog_artwork_heads ah
  ON ah.artwork_id=m.artwork_id AND ah.archived_at IS NULL
  AND ah.published_revision_id=c.artwork_revision_id
 JOIN catalog_artwork_revisions r
  ON r.id=c.artwork_revision_id AND r.artwork_id=m.artwork_id
  AND r.content_hash=c.artwork_revision_hash
 JOIN catalog_membership_revision_bindings rb
  ON rb.membership_id=m.id AND rb.storefront_id=m.storefront_id
  AND rb.membership_content_version=m.content_version AND rb.membership_content_hash=m.content_hash
  AND rb.artwork_revision_id=r.id AND rb.artwork_revision_hash=r.content_hash
 JOIN catalog_membership_seo_heads sh
  ON sh.membership_id=m.id AND sh.storefront_id=m.storefront_id
  AND sh.membership_content_version=m.content_version AND sh.membership_content_hash=m.content_hash
  AND sh.seo_version=c.expected_seo_version AND sh.seo_hash=c.expected_seo_hash
 JOIN catalog_membership_seo_bindings sb
  ON sb.membership_id=m.id AND sb.storefront_id=m.storefront_id
  AND sb.membership_content_version=m.content_version AND sb.membership_content_hash=m.content_hash
  AND sb.seo_version=sh.seo_version AND sb.seo_hash=sh.seo_hash
 WHERE c.id=NEW.command_id AND c.request_hash=NEW.request_hash
  AND c.membership_id=NEW.membership_id AND c.storefront_id=NEW.storefront_id
  AND c.expected_content_version=NEW.expected_content_version
  AND c.expected_content_hash=NEW.expected_content_hash
  AND c.expected_state=NEW.from_state AND c.target_state=NEW.to_state AND c.action=NEW.action
  AND c.artwork_revision_id=NEW.artwork_revision_id AND c.artwork_revision_hash=NEW.artwork_revision_hash
  AND c.expected_seo_version=NEW.expected_seo_version AND c.expected_seo_hash=NEW.expected_seo_hash
  AND c.actor_subject=NEW.actor_subject AND coalesce(c.note,'')=coalesce(NEW.note,'')
  AND c.created_at=NEW.created_at
)
BEGIN
SELECT RAISE(ROLLBACK,'MEMBERSHIP_REPUBLISH_COMPLETION_INVALID');
END;

CREATE TRIGGER catalog_membership_republish_event_immutable_update
BEFORE UPDATE ON catalog_membership_republish_events
BEGIN
SELECT RAISE(ABORT,'MEMBERSHIP_REPUBLISH_EVENT_IMMUTABLE');
END;

CREATE TRIGGER catalog_membership_republish_event_immutable_delete
BEFORE DELETE ON catalog_membership_republish_events
BEGIN
SELECT RAISE(ABORT,'MEMBERSHIP_REPUBLISH_EVENT_IMMUTABLE');
END;

CREATE TRIGGER catalog_membership_state_transition_guard
BEFORE UPDATE OF publication_state ON catalog_memberships
WHEN OLD.publication_state<>NEW.publication_state
 AND NOT EXISTS (
  SELECT 1 FROM catalog_membership_transition_commands c
  WHERE c.membership_id=OLD.id AND c.storefront_id=OLD.storefront_id
   AND c.expected_content_version=OLD.content_version AND c.expected_content_hash=OLD.content_hash
   AND c.expected_state=OLD.publication_state AND c.target_state=NEW.publication_state
   AND NOT EXISTS (SELECT 1 FROM catalog_membership_transition_events e WHERE e.command_id=c.id)
 )
 AND NOT EXISTS (
  SELECT 1 FROM catalog_membership_lifecycle_commands c
  WHERE c.membership_id=OLD.id AND c.storefront_id=OLD.storefront_id
   AND c.expected_content_version=OLD.content_version AND c.expected_content_hash=OLD.content_hash
   AND c.expected_state=OLD.publication_state AND c.target_state=NEW.publication_state
   AND NOT EXISTS (SELECT 1 FROM catalog_membership_lifecycle_events e WHERE e.command_id=c.id)
 )
 AND NOT EXISTS (
  SELECT 1 FROM catalog_membership_republish_commands c
  WHERE c.membership_id=OLD.id AND c.storefront_id=OLD.storefront_id
   AND c.expected_content_version=OLD.content_version AND c.expected_content_hash=OLD.content_hash
   AND c.expected_state=OLD.publication_state AND c.target_state=NEW.publication_state
   AND NOT EXISTS (SELECT 1 FROM catalog_membership_republish_events e WHERE e.command_id=c.id)
 )
BEGIN
SELECT RAISE(ABORT,'MEMBERSHIP_STATE_TRANSITION_REQUIRED');
END;

CREATE TRIGGER catalog_membership_republish_apply
AFTER INSERT ON catalog_membership_republish_commands
BEGIN
 UPDATE catalog_memberships
 SET publication_state='PUBLISHED',published_at=coalesce(published_at,NEW.created_at),updated_at=NEW.created_at
 WHERE id=NEW.membership_id AND storefront_id=NEW.storefront_id
  AND content_version=NEW.expected_content_version AND content_hash=NEW.expected_content_hash
  AND publication_state='UNPUBLISHED';
 INSERT INTO catalog_membership_republish_events(
  id,command_id,request_hash,membership_id,storefront_id,expected_content_version,expected_content_hash,
  from_state,to_state,action,artwork_revision_id,artwork_revision_hash,
  expected_seo_version,expected_seo_hash,actor_subject,note,created_at
 ) VALUES(
  NEW.id,NEW.id,NEW.request_hash,NEW.membership_id,NEW.storefront_id,
  NEW.expected_content_version,NEW.expected_content_hash,NEW.expected_state,NEW.target_state,NEW.action,
  NEW.artwork_revision_id,NEW.artwork_revision_hash,NEW.expected_seo_version,NEW.expected_seo_hash,
  NEW.actor_subject,NEW.note,NEW.created_at
 );
END;

CREATE UNIQUE INDEX catalog_membership_republish_schema_v1
ON catalog_membership_republish_commands(id,request_hash);
