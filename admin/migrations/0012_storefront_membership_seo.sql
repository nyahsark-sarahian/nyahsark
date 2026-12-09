CREATE TABLE IF NOT EXISTS catalog_membership_seo_migration_state(
 id TEXT PRIMARY KEY CHECK(id='storefront-membership-seo-v1'),
 candidates_captured INTEGER NOT NULL DEFAULT 0 CHECK(candidates_captured IN (0,1)),
 captured_at INTEGER
);

INSERT OR IGNORE INTO catalog_membership_seo_migration_state(id,candidates_captured,captured_at)
VALUES('storefront-membership-seo-v1',0,NULL);

CREATE TABLE IF NOT EXISTS catalog_membership_seo_backfill_candidates(
 membership_id TEXT PRIMARY KEY REFERENCES catalog_memberships(id) ON DELETE RESTRICT,
 storefront_id TEXT NOT NULL REFERENCES commerce_storefronts(id) ON DELETE RESTRICT,
 membership_content_version INTEGER NOT NULL CHECK(typeof(membership_content_version)='integer' AND membership_content_version>=1),
 membership_content_hash TEXT NOT NULL CHECK(length(membership_content_hash)=64),
 captured_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS catalog_membership_seo_versions(
 membership_id TEXT NOT NULL REFERENCES catalog_memberships(id) ON DELETE RESTRICT,
 storefront_id TEXT NOT NULL REFERENCES commerce_storefronts(id) ON DELETE RESTRICT,
 membership_content_version INTEGER NOT NULL CHECK(typeof(membership_content_version)='integer' AND membership_content_version>=1),
 membership_content_hash TEXT NOT NULL CHECK(length(membership_content_hash)=64),
 seo_version INTEGER NOT NULL CHECK(typeof(seo_version)='integer' AND seo_version>=1),
 seo_hash TEXT NOT NULL CHECK(length(seo_hash)=64),
 seo_title TEXT NOT NULL CHECK(length(seo_title) BETWEEN 1 AND 160 AND length(CAST(seo_title AS BLOB))<=512),
 meta_description TEXT NOT NULL DEFAULT '' CHECK(length(meta_description)<=320 AND length(CAST(meta_description AS BLOB))<=2048),
 locale TEXT NOT NULL CHECK(length(locale) BETWEEN 2 AND 16),
 direction TEXT NOT NULL CHECK(direction IN ('ltr','rtl')),
 normalization_form TEXT NOT NULL CHECK(normalization_form='NFKC'),
 source_kind TEXT NOT NULL CHECK(source_kind IN ('OWNER_AUTHORED','LEGACY_BASELINE')),
 actor_subject TEXT NOT NULL CHECK(length(actor_subject) BETWEEN 8 AND 160),
 created_at INTEGER NOT NULL,
 PRIMARY KEY(membership_id,seo_version),
 UNIQUE(membership_id,seo_version,seo_hash)
);

CREATE TABLE IF NOT EXISTS catalog_membership_seo_heads(
 membership_id TEXT PRIMARY KEY REFERENCES catalog_memberships(id) ON DELETE RESTRICT,
 storefront_id TEXT NOT NULL REFERENCES commerce_storefronts(id) ON DELETE RESTRICT,
 membership_content_version INTEGER NOT NULL CHECK(typeof(membership_content_version)='integer' AND membership_content_version>=1),
 membership_content_hash TEXT NOT NULL CHECK(length(membership_content_hash)=64),
 seo_version INTEGER NOT NULL CHECK(typeof(seo_version)='integer' AND seo_version>=1),
 seo_hash TEXT NOT NULL CHECK(length(seo_hash)=64),
 updated_at INTEGER NOT NULL,
 FOREIGN KEY(membership_id,seo_version,seo_hash)
  REFERENCES catalog_membership_seo_versions(membership_id,seo_version,seo_hash) ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS catalog_membership_seo_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64),
 membership_id TEXT NOT NULL REFERENCES catalog_memberships(id) ON DELETE RESTRICT,
 storefront_id TEXT NOT NULL REFERENCES commerce_storefronts(id) ON DELETE RESTRICT,
 action TEXT NOT NULL CHECK(action IN ('CREATE','UPDATE')),
 expected_membership_content_version INTEGER NOT NULL CHECK(typeof(expected_membership_content_version)='integer' AND expected_membership_content_version>=1),
 expected_membership_content_hash TEXT NOT NULL CHECK(length(expected_membership_content_hash)=64),
 expected_seo_version INTEGER CHECK(expected_seo_version IS NULL OR (typeof(expected_seo_version)='integer' AND expected_seo_version>=1)),
 expected_seo_hash TEXT CHECK(expected_seo_hash IS NULL OR length(expected_seo_hash)=64),
 prior_head_membership_content_version INTEGER CHECK(prior_head_membership_content_version IS NULL OR (typeof(prior_head_membership_content_version)='integer' AND prior_head_membership_content_version>=1)),
 prior_head_membership_content_hash TEXT CHECK(prior_head_membership_content_hash IS NULL OR length(prior_head_membership_content_hash)=64),
 prior_head_seo_version INTEGER CHECK(prior_head_seo_version IS NULL OR (typeof(prior_head_seo_version)='integer' AND prior_head_seo_version>=1)),
 prior_head_seo_hash TEXT CHECK(prior_head_seo_hash IS NULL OR length(prior_head_seo_hash)=64),
 target_seo_version INTEGER NOT NULL CHECK(typeof(target_seo_version)='integer' AND target_seo_version>=1),
 target_seo_hash TEXT NOT NULL CHECK(length(target_seo_hash)=64),
 seo_title TEXT NOT NULL CHECK(length(seo_title) BETWEEN 1 AND 160 AND length(CAST(seo_title AS BLOB))<=512),
 meta_description TEXT NOT NULL DEFAULT '' CHECK(length(meta_description)<=320 AND length(CAST(meta_description AS BLOB))<=2048),
 locale TEXT NOT NULL CHECK(length(locale) BETWEEN 2 AND 16),
 direction TEXT NOT NULL CHECK(direction IN ('ltr','rtl')),
 actor_subject TEXT NOT NULL CHECK(length(actor_subject) BETWEEN 8 AND 160),
 note TEXT CHECK(note IS NULL OR (length(note)<=2000 AND length(CAST(note AS BLOB))<=8192)),
 created_at INTEGER NOT NULL,
 CHECK((prior_head_membership_content_version IS NULL)=(prior_head_membership_content_hash IS NULL)
  AND (prior_head_membership_content_version IS NULL)=(prior_head_seo_version IS NULL)
  AND (prior_head_membership_content_version IS NULL)=(prior_head_seo_hash IS NULL)),
 CHECK((action='CREATE' AND expected_seo_version IS NULL AND expected_seo_hash IS NULL
   AND ((prior_head_seo_version IS NULL AND target_seo_version=1)
    OR (prior_head_seo_version IS NOT NULL AND target_seo_version=prior_head_seo_version+1)))
  OR (action='UPDATE' AND expected_seo_version IS NOT NULL AND expected_seo_hash IS NOT NULL
   AND prior_head_seo_version=expected_seo_version AND prior_head_seo_hash=expected_seo_hash
   AND prior_head_membership_content_version=expected_membership_content_version
   AND prior_head_membership_content_hash=expected_membership_content_hash
   AND target_seo_version=expected_seo_version+1))
);

CREATE TABLE IF NOT EXISTS catalog_membership_seo_events(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 command_id TEXT NOT NULL UNIQUE REFERENCES catalog_membership_seo_commands(id) ON DELETE RESTRICT,
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64),
 membership_id TEXT NOT NULL REFERENCES catalog_memberships(id) ON DELETE RESTRICT,
 storefront_id TEXT NOT NULL REFERENCES commerce_storefronts(id) ON DELETE RESTRICT,
 action TEXT NOT NULL CHECK(action IN ('CREATE','UPDATE')),
 membership_content_version INTEGER NOT NULL CHECK(typeof(membership_content_version)='integer' AND membership_content_version>=1),
 membership_content_hash TEXT NOT NULL CHECK(length(membership_content_hash)=64),
 from_membership_content_version INTEGER,
 from_membership_content_hash TEXT,
 from_seo_version INTEGER,
 from_seo_hash TEXT,
 to_seo_version INTEGER NOT NULL CHECK(typeof(to_seo_version)='integer' AND to_seo_version>=1),
 to_seo_hash TEXT NOT NULL CHECK(length(to_seo_hash)=64),
 actor_subject TEXT NOT NULL CHECK(length(actor_subject) BETWEEN 8 AND 160),
 created_at INTEGER NOT NULL,
 CHECK((from_membership_content_version IS NULL)=(from_membership_content_hash IS NULL)
  AND (from_membership_content_version IS NULL)=(from_seo_version IS NULL)
  AND (from_membership_content_version IS NULL)=(from_seo_hash IS NULL)),
 CHECK(from_seo_version IS NULL OR (typeof(from_seo_version)='integer' AND from_seo_version>=1 AND length(from_seo_hash)=64))
);

CREATE TABLE IF NOT EXISTS catalog_membership_seo_bindings(
 membership_id TEXT NOT NULL REFERENCES catalog_memberships(id) ON DELETE RESTRICT,
 storefront_id TEXT NOT NULL REFERENCES commerce_storefronts(id) ON DELETE RESTRICT,
 membership_content_version INTEGER NOT NULL CHECK(typeof(membership_content_version)='integer' AND membership_content_version>=1),
 membership_content_hash TEXT NOT NULL CHECK(length(membership_content_hash)=64),
 seo_version INTEGER NOT NULL CHECK(typeof(seo_version)='integer' AND seo_version>=1),
 seo_hash TEXT NOT NULL CHECK(length(seo_hash)=64),
 binding_kind TEXT NOT NULL CHECK(binding_kind IN ('REVIEWED','LEGACY_BASELINE')),
 approval_command_id TEXT,
 approved_at INTEGER NOT NULL,
 provenance TEXT,
 PRIMARY KEY(membership_id,membership_content_version),
 FOREIGN KEY(membership_id,seo_version,seo_hash)
  REFERENCES catalog_membership_seo_versions(membership_id,seo_version,seo_hash) ON DELETE RESTRICT,
 CHECK((binding_kind='LEGACY_BASELINE' AND approval_command_id IS NULL AND provenance='legacy-seo-baseline-v1')
  OR (binding_kind='REVIEWED' AND approval_command_id IS NOT NULL AND length(approval_command_id) BETWEEN 8 AND 80 AND provenance IS NULL))
);

CREATE TABLE IF NOT EXISTS catalog_membership_transition_seo_contexts(
 command_id TEXT PRIMARY KEY CHECK(length(command_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64),
 membership_id TEXT NOT NULL REFERENCES catalog_memberships(id) ON DELETE RESTRICT,
 storefront_id TEXT NOT NULL REFERENCES commerce_storefronts(id) ON DELETE RESTRICT,
 action TEXT NOT NULL CHECK(action IN ('SUBMIT_REVIEW','APPROVE','CATALOG_APPROVE','PUBLISH')),
 membership_content_version INTEGER NOT NULL CHECK(typeof(membership_content_version)='integer' AND membership_content_version>=1),
 membership_content_hash TEXT NOT NULL CHECK(length(membership_content_hash)=64),
 seo_version INTEGER NOT NULL CHECK(typeof(seo_version)='integer' AND seo_version>=1),
 seo_hash TEXT NOT NULL CHECK(length(seo_hash)=64),
 created_at INTEGER NOT NULL,
 FOREIGN KEY(membership_id,seo_version,seo_hash)
  REFERENCES catalog_membership_seo_versions(membership_id,seo_version,seo_hash) ON DELETE RESTRICT
);

CREATE INDEX IF NOT EXISTS catalog_membership_seo_version_context
ON catalog_membership_seo_versions(storefront_id,membership_id,membership_content_version,membership_content_hash);
CREATE INDEX IF NOT EXISTS catalog_membership_seo_command_member
ON catalog_membership_seo_commands(membership_id,created_at,id);
CREATE INDEX IF NOT EXISTS catalog_membership_seo_event_member
ON catalog_membership_seo_events(membership_id,created_at,id);
CREATE INDEX IF NOT EXISTS catalog_membership_seo_binding_store
ON catalog_membership_seo_bindings(storefront_id,membership_id,membership_content_version);

DROP INDEX IF EXISTS catalog_membership_seo_schema_v1;
DROP TRIGGER IF EXISTS catalog_membership_seo_migration_state_immutable_update;
DROP TRIGGER IF EXISTS catalog_membership_seo_migration_state_immutable_delete;
DROP TRIGGER IF EXISTS catalog_membership_seo_candidate_capture_guard;
DROP TRIGGER IF EXISTS catalog_membership_seo_candidate_immutable_update;
DROP TRIGGER IF EXISTS catalog_membership_seo_candidate_immutable_delete;
DROP TRIGGER IF EXISTS catalog_membership_seo_version_text_guard;
DROP TRIGGER IF EXISTS catalog_membership_seo_version_context;
DROP TRIGGER IF EXISTS catalog_membership_seo_version_immutable_update;
DROP TRIGGER IF EXISTS catalog_membership_seo_version_immutable_delete;
DROP TRIGGER IF EXISTS catalog_membership_seo_command_text_guard;
DROP TRIGGER IF EXISTS catalog_membership_seo_command_context;
DROP TRIGGER IF EXISTS catalog_membership_seo_command_request_conflict;
DROP TRIGGER IF EXISTS catalog_membership_seo_command_immutable_update;
DROP TRIGGER IF EXISTS catalog_membership_seo_command_immutable_delete;
DROP TRIGGER IF EXISTS catalog_membership_seo_head_insert_context;
DROP TRIGGER IF EXISTS catalog_membership_seo_head_update_context;
DROP TRIGGER IF EXISTS catalog_membership_seo_head_immutable_delete;
DROP TRIGGER IF EXISTS catalog_membership_seo_event_completion;
DROP TRIGGER IF EXISTS catalog_membership_seo_event_insert_conflict;
DROP TRIGGER IF EXISTS catalog_membership_seo_event_immutable_update;
DROP TRIGGER IF EXISTS catalog_membership_seo_event_immutable_delete;
DROP TRIGGER IF EXISTS catalog_membership_seo_binding_context;
DROP TRIGGER IF EXISTS catalog_membership_seo_binding_immutable_update;
DROP TRIGGER IF EXISTS catalog_membership_seo_binding_immutable_delete;
DROP TRIGGER IF EXISTS catalog_membership_transition_seo_context_insert;
DROP TRIGGER IF EXISTS catalog_membership_transition_seo_context_immutable_update;
DROP TRIGGER IF EXISTS catalog_membership_transition_seo_context_immutable_delete;
DROP TRIGGER IF EXISTS catalog_membership_transition_seo_required;
DROP TRIGGER IF EXISTS catalog_membership_transition_event_requires_seo_context;
DROP TRIGGER IF EXISTS catalog_membership_transition_apply;

CREATE TRIGGER IF NOT EXISTS catalog_membership_seo_migration_state_immutable_update
BEFORE UPDATE ON catalog_membership_seo_migration_state
WHEN NOT (
 OLD.id='storefront-membership-seo-v1' AND OLD.candidates_captured=0
 AND NEW.id=OLD.id AND NEW.candidates_captured=1 AND NEW.captured_at IS NOT NULL
 AND NOT EXISTS (
  SELECT 1 FROM catalog_memberships m
  LEFT JOIN catalog_membership_seo_backfill_candidates x ON x.membership_id=m.id
  WHERE x.membership_id IS NULL OR x.storefront_id<>m.storefront_id
   OR x.membership_content_version<>m.content_version OR x.membership_content_hash<>m.content_hash)
 AND NOT EXISTS (
  SELECT 1 FROM catalog_membership_seo_backfill_candidates x
  LEFT JOIN catalog_memberships m ON m.id=x.membership_id
  WHERE m.id IS NULL OR m.storefront_id<>x.storefront_id
   OR m.content_version<>x.membership_content_version OR m.content_hash<>x.membership_content_hash)
)
BEGIN SELECT RAISE(ABORT,'MEMBERSHIP_SEO_MIGRATION_STATE_IMMUTABLE'); END;
CREATE TRIGGER IF NOT EXISTS catalog_membership_seo_migration_state_immutable_delete
BEFORE DELETE ON catalog_membership_seo_migration_state
BEGIN SELECT RAISE(ABORT,'MEMBERSHIP_SEO_MIGRATION_STATE_IMMUTABLE'); END;
CREATE TRIGGER IF NOT EXISTS catalog_membership_seo_candidate_capture_guard
BEFORE INSERT ON catalog_membership_seo_backfill_candidates
WHEN NOT EXISTS (
 SELECT 1 FROM catalog_membership_seo_migration_state
 WHERE id='storefront-membership-seo-v1' AND candidates_captured=0)
BEGIN SELECT RAISE(ABORT,'MEMBERSHIP_SEO_CANDIDATE_SET_FROZEN'); END;
CREATE TRIGGER IF NOT EXISTS catalog_membership_seo_candidate_immutable_update
BEFORE UPDATE ON catalog_membership_seo_backfill_candidates
BEGIN SELECT RAISE(ABORT,'MEMBERSHIP_SEO_CANDIDATE_IMMUTABLE'); END;
CREATE TRIGGER IF NOT EXISTS catalog_membership_seo_candidate_immutable_delete
BEFORE DELETE ON catalog_membership_seo_backfill_candidates
BEGIN SELECT RAISE(ABORT,'MEMBERSHIP_SEO_CANDIDATE_IMMUTABLE'); END;

CREATE TRIGGER IF NOT EXISTS catalog_membership_seo_version_text_guard
BEFORE INSERT ON catalog_membership_seo_versions
WHEN NEW.seo_title<>trim(NEW.seo_title) OR NEW.meta_description<>trim(NEW.meta_description)
 OR EXISTS (
  WITH RECURSIVE seo_codepoints(field,value,position,codepoint) AS (
   SELECT 'title',NEW.seo_title,1,unicode(substr(NEW.seo_title,1,1))
   UNION ALL
   SELECT 'description',NEW.meta_description,1,unicode(substr(NEW.meta_description,1,1))
   UNION ALL
   SELECT 'actor',NEW.actor_subject,1,unicode(substr(NEW.actor_subject,1,1))
   UNION ALL
   SELECT field,value,position+1,unicode(substr(value,position+1,1))
   FROM seo_codepoints WHERE position<length(value)
  )
  SELECT 1 FROM seo_codepoints WHERE codepoint BETWEEN 0 AND 31
     OR codepoint BETWEEN 127 AND 159
     OR codepoint IN (173,847)
     OR codepoint BETWEEN 1536 AND 1541
     OR codepoint IN (1564,1757,1807,2192,2193,2274,6158)
     OR codepoint BETWEEN 8203 AND 8207
     OR codepoint BETWEEN 8234 AND 8238
     OR codepoint BETWEEN 8288 AND 8292
     OR codepoint BETWEEN 8294 AND 8303
     OR codepoint BETWEEN 55296 AND 57343
     OR codepoint BETWEEN 65024 AND 65039
     OR codepoint IN (65279,65533)
     OR codepoint BETWEEN 65529 AND 65531
     OR codepoint IN (69821,69837)
     OR codepoint BETWEEN 78896 AND 78911
     OR codepoint BETWEEN 113824 AND 113827
     OR codepoint BETWEEN 119155 AND 119162
     OR codepoint=917505
     OR codepoint BETWEEN 917536 AND 917631
     OR codepoint BETWEEN 917760 AND 917999
 )
BEGIN SELECT RAISE(ABORT,'MEMBERSHIP_SEO_UNSAFE_TEXT'); END;

CREATE TRIGGER IF NOT EXISTS catalog_membership_seo_version_context
BEFORE INSERT ON catalog_membership_seo_versions
WHEN NOT (
 EXISTS (
  SELECT 1 FROM catalog_membership_seo_commands c
  JOIN catalog_memberships m ON m.id=c.membership_id
  WHERE c.membership_id=NEW.membership_id AND c.storefront_id=NEW.storefront_id
   AND c.expected_membership_content_version=NEW.membership_content_version
   AND c.expected_membership_content_hash=NEW.membership_content_hash
   AND c.target_seo_version=NEW.seo_version AND c.target_seo_hash=NEW.seo_hash
   AND c.seo_title=NEW.seo_title AND c.meta_description=NEW.meta_description
   AND c.locale=NEW.locale AND c.direction=NEW.direction AND c.actor_subject=NEW.actor_subject
   AND NEW.normalization_form='NFKC' AND NEW.source_kind='OWNER_AUTHORED'
   AND m.storefront_id=NEW.storefront_id AND m.content_version=NEW.membership_content_version
   AND m.content_hash=NEW.membership_content_hash AND m.publication_state IN ('DRAFT','CHANGES_REQUIRED')
   AND NOT EXISTS (SELECT 1 FROM catalog_membership_seo_events e WHERE e.command_id=c.id)
   AND NOT EXISTS (SELECT 1 FROM catalog_membership_revision_bindings b WHERE b.membership_id=m.id)
 )
 OR EXISTS (
  SELECT 1 FROM catalog_membership_seo_backfill_candidates x
  JOIN catalog_memberships m ON m.id=x.membership_id
  WHERE x.membership_id=NEW.membership_id AND x.storefront_id=NEW.storefront_id
   AND x.membership_content_version=NEW.membership_content_version
   AND x.membership_content_hash=NEW.membership_content_hash
   AND m.storefront_id=x.storefront_id AND m.content_version=x.membership_content_version
   AND m.content_hash=x.membership_content_hash AND NEW.seo_version=1
   AND NEW.source_kind='LEGACY_BASELINE' AND NEW.normalization_form='NFKC'
   AND NEW.actor_subject='system:storefront-seo-baseline'
 )
)
BEGIN SELECT RAISE(ABORT,'MEMBERSHIP_SEO_VERSION_CONTEXT'); END;

CREATE TRIGGER IF NOT EXISTS catalog_membership_seo_version_immutable_update
BEFORE UPDATE ON catalog_membership_seo_versions
BEGIN SELECT RAISE(ABORT,'MEMBERSHIP_SEO_VERSION_IMMUTABLE'); END;
CREATE TRIGGER IF NOT EXISTS catalog_membership_seo_version_immutable_delete
BEFORE DELETE ON catalog_membership_seo_versions
BEGIN SELECT RAISE(ABORT,'MEMBERSHIP_SEO_VERSION_IMMUTABLE'); END;

CREATE TRIGGER IF NOT EXISTS catalog_membership_seo_command_text_guard
BEFORE INSERT ON catalog_membership_seo_commands
WHEN NEW.seo_title<>trim(NEW.seo_title) OR NEW.meta_description<>trim(NEW.meta_description)
 OR EXISTS (
  WITH RECURSIVE seo_codepoints(field,value,position,codepoint) AS (
   SELECT 'title',NEW.seo_title,1,unicode(substr(NEW.seo_title,1,1))
   UNION ALL
   SELECT 'description',NEW.meta_description,1,unicode(substr(NEW.meta_description,1,1))
   UNION ALL
   SELECT 'actor',NEW.actor_subject,1,unicode(substr(NEW.actor_subject,1,1))
   UNION ALL
   SELECT 'note',coalesce(NEW.note,''),1,unicode(substr(coalesce(NEW.note,''),1,1))
   UNION ALL
   SELECT field,value,position+1,unicode(substr(value,position+1,1))
   FROM seo_codepoints WHERE position<length(value)
  )
  SELECT 1 FROM seo_codepoints WHERE codepoint BETWEEN 0 AND 31
     OR codepoint BETWEEN 127 AND 159
     OR codepoint IN (173,847)
     OR codepoint BETWEEN 1536 AND 1541
     OR codepoint IN (1564,1757,1807,2192,2193,2274,6158)
     OR codepoint BETWEEN 8203 AND 8207
     OR codepoint BETWEEN 8234 AND 8238
     OR codepoint BETWEEN 8288 AND 8292
     OR codepoint BETWEEN 8294 AND 8303
     OR codepoint BETWEEN 55296 AND 57343
     OR codepoint BETWEEN 65024 AND 65039
     OR codepoint IN (65279,65533)
     OR codepoint BETWEEN 65529 AND 65531
     OR codepoint IN (69821,69837)
     OR codepoint BETWEEN 78896 AND 78911
     OR codepoint BETWEEN 113824 AND 113827
     OR codepoint BETWEEN 119155 AND 119162
     OR codepoint=917505
     OR codepoint BETWEEN 917536 AND 917631
     OR codepoint BETWEEN 917760 AND 917999
 )
BEGIN SELECT RAISE(ABORT,'MEMBERSHIP_SEO_UNSAFE_TEXT'); END;

CREATE TRIGGER IF NOT EXISTS catalog_membership_seo_command_context
BEFORE INSERT ON catalog_membership_seo_commands
WHEN NOT EXISTS (SELECT 1 FROM catalog_membership_seo_commands prior WHERE prior.id=NEW.id)
AND NOT EXISTS (
 SELECT 1 FROM catalog_memberships m
 WHERE m.id=NEW.membership_id AND m.storefront_id=NEW.storefront_id
  AND m.content_version=NEW.expected_membership_content_version
  AND m.content_hash=NEW.expected_membership_content_hash
  AND m.locale=NEW.locale AND m.direction=NEW.direction
  AND m.publication_state IN ('DRAFT','CHANGES_REQUIRED')
  AND NOT EXISTS (SELECT 1 FROM catalog_membership_revision_bindings b WHERE b.membership_id=m.id)
  AND ((NEW.action='CREATE' AND NEW.expected_seo_version IS NULL AND NEW.expected_seo_hash IS NULL
    AND ((NEW.prior_head_seo_version IS NULL
      AND NOT EXISTS (SELECT 1 FROM catalog_membership_seo_heads h WHERE h.membership_id=m.id))
     OR (NEW.prior_head_seo_version IS NOT NULL AND EXISTS (
      SELECT 1 FROM catalog_membership_seo_heads h WHERE h.membership_id=m.id
       AND h.storefront_id=m.storefront_id
       AND h.membership_content_version=NEW.prior_head_membership_content_version
       AND h.membership_content_hash=NEW.prior_head_membership_content_hash
       AND h.seo_version=NEW.prior_head_seo_version AND h.seo_hash=NEW.prior_head_seo_hash
       AND (h.membership_content_version<>m.content_version OR h.membership_content_hash<>m.content_hash)))))
   OR (NEW.action='UPDATE' AND EXISTS (
    SELECT 1 FROM catalog_membership_seo_heads h WHERE h.membership_id=m.id
     AND h.storefront_id=m.storefront_id AND h.membership_content_version=m.content_version
     AND h.membership_content_hash=m.content_hash AND h.seo_version=NEW.expected_seo_version
     AND h.seo_hash=NEW.expected_seo_hash
     AND NEW.prior_head_membership_content_version=h.membership_content_version
     AND NEW.prior_head_membership_content_hash=h.membership_content_hash
     AND NEW.prior_head_seo_version=h.seo_version AND NEW.prior_head_seo_hash=h.seo_hash)))
)
BEGIN SELECT RAISE(ABORT,'MEMBERSHIP_SEO_COMMAND_CONTEXT'); END;

CREATE TRIGGER IF NOT EXISTS catalog_membership_seo_command_request_conflict
BEFORE INSERT ON catalog_membership_seo_commands
WHEN EXISTS (
 SELECT 1 FROM catalog_membership_seo_commands prior WHERE prior.id=NEW.id AND (
  prior.request_hash<>NEW.request_hash OR prior.membership_id<>NEW.membership_id OR
  prior.storefront_id<>NEW.storefront_id OR prior.action<>NEW.action OR
  prior.expected_membership_content_version<>NEW.expected_membership_content_version OR
  prior.expected_membership_content_hash<>NEW.expected_membership_content_hash OR
  prior.expected_seo_version IS NOT NEW.expected_seo_version OR prior.expected_seo_hash IS NOT NEW.expected_seo_hash OR
  prior.prior_head_membership_content_version IS NOT NEW.prior_head_membership_content_version OR
  prior.prior_head_membership_content_hash IS NOT NEW.prior_head_membership_content_hash OR
  prior.prior_head_seo_version IS NOT NEW.prior_head_seo_version OR
  prior.prior_head_seo_hash IS NOT NEW.prior_head_seo_hash OR
  prior.target_seo_version<>NEW.target_seo_version OR prior.target_seo_hash<>NEW.target_seo_hash OR
  prior.seo_title<>NEW.seo_title OR prior.meta_description<>NEW.meta_description OR
  prior.locale<>NEW.locale OR prior.direction<>NEW.direction OR prior.actor_subject<>NEW.actor_subject OR
  prior.note IS NOT NEW.note OR prior.created_at<>NEW.created_at))
BEGIN SELECT RAISE(ABORT,'MEMBERSHIP_SEO_REQUEST_CONFLICT'); END;

CREATE TRIGGER IF NOT EXISTS catalog_membership_seo_command_immutable_update
BEFORE UPDATE ON catalog_membership_seo_commands
BEGIN SELECT RAISE(ABORT,'MEMBERSHIP_SEO_COMMAND_IMMUTABLE'); END;
CREATE TRIGGER IF NOT EXISTS catalog_membership_seo_command_immutable_delete
BEFORE DELETE ON catalog_membership_seo_commands
BEGIN SELECT RAISE(ABORT,'MEMBERSHIP_SEO_COMMAND_IMMUTABLE'); END;

CREATE TRIGGER IF NOT EXISTS catalog_membership_seo_head_insert_context
BEFORE INSERT ON catalog_membership_seo_heads
WHEN NOT (
 EXISTS (
  SELECT 1 FROM catalog_membership_seo_commands c
  WHERE c.membership_id=NEW.membership_id AND c.storefront_id=NEW.storefront_id AND c.action='CREATE'
   AND c.prior_head_membership_content_version IS NULL AND c.prior_head_seo_version IS NULL
   AND c.expected_membership_content_version=NEW.membership_content_version
   AND c.expected_membership_content_hash=NEW.membership_content_hash
   AND c.target_seo_version=NEW.seo_version AND c.target_seo_hash=NEW.seo_hash
   AND NOT EXISTS (SELECT 1 FROM catalog_membership_seo_events e WHERE e.command_id=c.id))
 OR EXISTS (
  SELECT 1 FROM catalog_membership_seo_versions v
  JOIN catalog_membership_seo_backfill_candidates x ON x.membership_id=v.membership_id
  WHERE v.membership_id=NEW.membership_id AND v.storefront_id=NEW.storefront_id
   AND v.membership_content_version=NEW.membership_content_version
   AND v.membership_content_hash=NEW.membership_content_hash
   AND v.seo_version=NEW.seo_version AND v.seo_hash=NEW.seo_hash AND v.source_kind='LEGACY_BASELINE')
)
BEGIN SELECT RAISE(ABORT,'MEMBERSHIP_SEO_HEAD_CONTEXT'); END;

CREATE TRIGGER IF NOT EXISTS catalog_membership_seo_head_update_context
BEFORE UPDATE ON catalog_membership_seo_heads
WHEN NOT EXISTS (
 SELECT 1 FROM catalog_membership_seo_commands c
 WHERE c.membership_id=OLD.membership_id AND c.storefront_id=OLD.storefront_id
  AND c.prior_head_membership_content_version=OLD.membership_content_version
  AND c.prior_head_membership_content_hash=OLD.membership_content_hash
  AND c.prior_head_seo_version=OLD.seo_version AND c.prior_head_seo_hash=OLD.seo_hash
  AND c.target_seo_version=NEW.seo_version AND c.target_seo_hash=NEW.seo_hash
  AND NEW.membership_id=OLD.membership_id AND NEW.storefront_id=OLD.storefront_id
  AND NEW.membership_content_version=c.expected_membership_content_version
  AND NEW.membership_content_hash=c.expected_membership_content_hash
  AND ((c.action='UPDATE'
    AND c.expected_membership_content_version=OLD.membership_content_version
    AND c.expected_membership_content_hash=OLD.membership_content_hash
    AND c.expected_seo_version=OLD.seo_version AND c.expected_seo_hash=OLD.seo_hash)
   OR (c.action='CREATE' AND c.expected_seo_version IS NULL AND c.expected_seo_hash IS NULL
    AND (OLD.membership_content_version<>c.expected_membership_content_version
     OR OLD.membership_content_hash<>c.expected_membership_content_hash)))
  AND NOT EXISTS (SELECT 1 FROM catalog_membership_seo_events e WHERE e.command_id=c.id))
BEGIN SELECT RAISE(ABORT,'MEMBERSHIP_SEO_HEAD_CONTEXT'); END;

CREATE TRIGGER IF NOT EXISTS catalog_membership_seo_head_immutable_delete
BEFORE DELETE ON catalog_membership_seo_heads
BEGIN SELECT RAISE(ABORT,'MEMBERSHIP_SEO_HEAD_RETAINED'); END;

CREATE TRIGGER IF NOT EXISTS catalog_membership_seo_event_completion
BEFORE INSERT ON catalog_membership_seo_events
WHEN NOT EXISTS (
 SELECT 1 FROM catalog_membership_seo_commands c
 JOIN catalog_memberships m ON m.id=c.membership_id
 JOIN catalog_membership_seo_versions v
  ON v.membership_id=c.membership_id AND v.seo_version=c.target_seo_version AND v.seo_hash=c.target_seo_hash
 JOIN catalog_membership_seo_heads h
  ON h.membership_id=c.membership_id AND h.seo_version=c.target_seo_version AND h.seo_hash=c.target_seo_hash
 WHERE c.id=NEW.command_id AND c.request_hash=NEW.request_hash
  AND c.membership_id=NEW.membership_id AND c.storefront_id=NEW.storefront_id AND c.action=NEW.action
  AND c.expected_membership_content_version=NEW.membership_content_version
  AND c.expected_membership_content_hash=NEW.membership_content_hash
  AND c.prior_head_membership_content_version IS NEW.from_membership_content_version
  AND c.prior_head_membership_content_hash IS NEW.from_membership_content_hash
  AND c.prior_head_seo_version IS NEW.from_seo_version AND c.prior_head_seo_hash IS NEW.from_seo_hash
  AND c.target_seo_version=NEW.to_seo_version AND c.target_seo_hash=NEW.to_seo_hash
  AND c.actor_subject=NEW.actor_subject AND c.created_at=NEW.created_at
  AND m.storefront_id=c.storefront_id AND m.content_version=c.expected_membership_content_version
  AND m.content_hash=c.expected_membership_content_hash AND m.publication_state IN ('DRAFT','CHANGES_REQUIRED')
  AND NOT EXISTS (SELECT 1 FROM catalog_membership_revision_bindings b WHERE b.membership_id=m.id)
  AND v.storefront_id=c.storefront_id AND v.membership_content_version=m.content_version
  AND v.membership_content_hash=m.content_hash AND v.seo_title=c.seo_title
  AND v.meta_description=c.meta_description AND v.locale=c.locale AND v.direction=c.direction
  AND v.source_kind='OWNER_AUTHORED' AND v.actor_subject=c.actor_subject
  AND h.storefront_id=c.storefront_id AND h.membership_content_version=m.content_version
  AND h.membership_content_hash=m.content_hash)
BEGIN SELECT RAISE(ABORT,'MEMBERSHIP_SEO_COMPLETION_INVALID'); END;

CREATE TRIGGER IF NOT EXISTS catalog_membership_seo_event_insert_conflict
BEFORE INSERT ON catalog_membership_seo_events
WHEN EXISTS (
 SELECT 1 FROM catalog_membership_seo_events prior
 WHERE (prior.id=NEW.id OR prior.command_id=NEW.command_id) AND (
  prior.id<>NEW.id OR prior.command_id<>NEW.command_id OR prior.request_hash<>NEW.request_hash OR
  prior.membership_id<>NEW.membership_id OR prior.storefront_id<>NEW.storefront_id OR
  prior.action<>NEW.action OR prior.membership_content_version<>NEW.membership_content_version OR
  prior.membership_content_hash<>NEW.membership_content_hash OR
  prior.from_membership_content_version IS NOT NEW.from_membership_content_version OR
  prior.from_membership_content_hash IS NOT NEW.from_membership_content_hash OR
  prior.from_seo_version IS NOT NEW.from_seo_version OR prior.from_seo_hash IS NOT NEW.from_seo_hash OR
  prior.to_seo_version<>NEW.to_seo_version OR prior.to_seo_hash<>NEW.to_seo_hash OR
  prior.actor_subject<>NEW.actor_subject OR prior.created_at<>NEW.created_at))
BEGIN SELECT RAISE(ABORT,'MEMBERSHIP_SEO_EVENT_CONFLICT'); END;

CREATE TRIGGER IF NOT EXISTS catalog_membership_seo_event_immutable_update
BEFORE UPDATE ON catalog_membership_seo_events
BEGIN SELECT RAISE(ABORT,'MEMBERSHIP_SEO_EVENT_IMMUTABLE'); END;
CREATE TRIGGER IF NOT EXISTS catalog_membership_seo_event_immutable_delete
BEFORE DELETE ON catalog_membership_seo_events
BEGIN SELECT RAISE(ABORT,'MEMBERSHIP_SEO_EVENT_IMMUTABLE'); END;

CREATE TRIGGER IF NOT EXISTS catalog_membership_seo_binding_context
BEFORE INSERT ON catalog_membership_seo_bindings
WHEN NOT EXISTS (
 SELECT 1 FROM catalog_memberships m
 JOIN catalog_membership_seo_versions v
  ON v.membership_id=m.id AND v.seo_version=NEW.seo_version AND v.seo_hash=NEW.seo_hash
 WHERE m.id=NEW.membership_id AND m.storefront_id=NEW.storefront_id
  AND m.content_version=NEW.membership_content_version AND m.content_hash=NEW.membership_content_hash
  AND v.storefront_id=m.storefront_id AND v.membership_content_version=m.content_version
  AND v.membership_content_hash=m.content_hash)
OR (NEW.binding_kind='LEGACY_BASELINE' AND NOT EXISTS (
 SELECT 1 FROM catalog_membership_seo_versions v
 JOIN catalog_membership_seo_backfill_candidates x ON x.membership_id=v.membership_id
 JOIN catalog_memberships m ON m.id=x.membership_id AND m.storefront_id=x.storefront_id
 JOIN catalog_membership_revision_bindings b ON b.membership_id=x.membership_id
  AND b.membership_content_version=x.membership_content_version
  AND b.membership_content_hash=x.membership_content_hash
 WHERE v.membership_id=NEW.membership_id AND v.seo_version=NEW.seo_version
  AND v.seo_hash=NEW.seo_hash AND v.source_kind='LEGACY_BASELINE'
  AND x.storefront_id=NEW.storefront_id
  AND x.membership_content_version=NEW.membership_content_version
  AND x.membership_content_hash=NEW.membership_content_hash
  AND m.publication_state IN ('CATALOG_APPROVED','PUBLISHED')))
OR (NEW.binding_kind='REVIEWED' AND NOT EXISTS (
 SELECT 1 FROM catalog_membership_seo_versions v
 JOIN catalog_membership_transition_commands c ON c.id=NEW.approval_command_id
 JOIN catalog_membership_transition_seo_contexts sc ON sc.command_id=c.id
 JOIN catalog_membership_transition_events prior
  ON prior.membership_id=c.membership_id AND prior.action='APPROVE' AND prior.to_state='APPROVED'
 JOIN catalog_membership_transition_seo_contexts previous_seo ON previous_seo.command_id=prior.command_id
 WHERE v.membership_id=NEW.membership_id AND v.seo_version=NEW.seo_version
  AND v.seo_hash=NEW.seo_hash AND v.source_kind='OWNER_AUTHORED'
  AND c.membership_id=NEW.membership_id AND c.storefront_id=NEW.storefront_id
  AND c.action='CATALOG_APPROVE' AND c.expected_content_version=NEW.membership_content_version
  AND c.expected_content_hash=NEW.membership_content_hash
  AND sc.seo_version=NEW.seo_version AND sc.seo_hash=NEW.seo_hash
  AND prior.storefront_id=NEW.storefront_id
  AND prior.expected_content_version=NEW.membership_content_version
  AND prior.expected_content_hash=NEW.membership_content_hash
  AND prior.rowid=(SELECT max(latest.rowid) FROM catalog_membership_transition_events latest
    WHERE latest.membership_id=NEW.membership_id)
  AND previous_seo.seo_version=NEW.seo_version AND previous_seo.seo_hash=NEW.seo_hash))
BEGIN SELECT RAISE(ABORT,'MEMBERSHIP_SEO_BINDING_CONTEXT'); END;

CREATE TRIGGER IF NOT EXISTS catalog_membership_seo_binding_immutable_update
BEFORE UPDATE ON catalog_membership_seo_bindings
BEGIN SELECT RAISE(ABORT,'MEMBERSHIP_SEO_BINDING_IMMUTABLE'); END;
CREATE TRIGGER IF NOT EXISTS catalog_membership_seo_binding_immutable_delete
BEFORE DELETE ON catalog_membership_seo_bindings
BEGIN SELECT RAISE(ABORT,'MEMBERSHIP_SEO_BINDING_IMMUTABLE'); END;

CREATE TRIGGER IF NOT EXISTS catalog_membership_transition_seo_context_insert
BEFORE INSERT ON catalog_membership_transition_seo_contexts
WHEN NOT EXISTS (
 SELECT 1 FROM catalog_memberships m
 JOIN catalog_membership_seo_heads h ON h.membership_id=m.id
 JOIN catalog_membership_seo_versions v
  ON v.membership_id=h.membership_id AND v.seo_version=h.seo_version AND v.seo_hash=h.seo_hash
 WHERE m.id=NEW.membership_id AND m.storefront_id=NEW.storefront_id
  AND m.content_version=NEW.membership_content_version AND m.content_hash=NEW.membership_content_hash
  AND h.storefront_id=m.storefront_id AND h.membership_content_version=m.content_version
  AND h.membership_content_hash=m.content_hash AND h.seo_version=NEW.seo_version AND h.seo_hash=NEW.seo_hash
  AND v.storefront_id=m.storefront_id AND v.membership_content_version=m.content_version
  AND v.membership_content_hash=m.content_hash
  AND (v.source_kind='OWNER_AUTHORED' OR (
   NEW.action='PUBLISH' AND v.source_kind='LEGACY_BASELINE' AND EXISTS (
    SELECT 1 FROM catalog_membership_seo_bindings b
    JOIN catalog_membership_seo_backfill_candidates x
      ON x.membership_id=b.membership_id AND x.storefront_id=b.storefront_id
     AND x.membership_content_version=b.membership_content_version
     AND x.membership_content_hash=b.membership_content_hash
    WHERE b.membership_id=m.id AND b.storefront_id=m.storefront_id
     AND b.membership_content_version=m.content_version AND b.membership_content_hash=m.content_hash
     AND b.seo_version=NEW.seo_version AND b.seo_hash=NEW.seo_hash
     AND b.binding_kind='LEGACY_BASELINE' AND b.provenance='legacy-seo-baseline-v1'
   )))
  AND (NEW.action<>'PUBLISH' OR EXISTS (
   SELECT 1 FROM catalog_membership_seo_bindings b WHERE b.membership_id=m.id
    AND b.storefront_id=m.storefront_id AND b.membership_content_version=m.content_version
    AND b.membership_content_hash=m.content_hash AND b.seo_version=NEW.seo_version AND b.seo_hash=NEW.seo_hash)))
BEGIN SELECT RAISE(ABORT,'MEMBERSHIP_TRANSITION_SEO_CONTEXT_INVALID'); END;

CREATE TRIGGER IF NOT EXISTS catalog_membership_transition_seo_context_immutable_update
BEFORE UPDATE ON catalog_membership_transition_seo_contexts
BEGIN SELECT RAISE(ABORT,'MEMBERSHIP_TRANSITION_SEO_CONTEXT_IMMUTABLE'); END;
CREATE TRIGGER IF NOT EXISTS catalog_membership_transition_seo_context_immutable_delete
BEFORE DELETE ON catalog_membership_transition_seo_contexts
BEGIN SELECT RAISE(ABORT,'MEMBERSHIP_TRANSITION_SEO_CONTEXT_IMMUTABLE'); END;

CREATE TRIGGER IF NOT EXISTS catalog_membership_transition_seo_required
BEFORE INSERT ON catalog_membership_transition_commands
WHEN NEW.action IN ('SUBMIT_REVIEW','APPROVE','CATALOG_APPROVE','PUBLISH')
AND NOT EXISTS (
 SELECT 1 FROM catalog_membership_transition_seo_contexts sc
 WHERE sc.command_id=NEW.id AND sc.request_hash=NEW.request_hash
  AND sc.membership_id=NEW.membership_id AND sc.storefront_id=NEW.storefront_id
  AND sc.action=NEW.action AND sc.membership_content_version=NEW.expected_content_version
  AND sc.membership_content_hash=NEW.expected_content_hash AND sc.created_at=NEW.created_at
  AND (NEW.action='SUBMIT_REVIEW' OR EXISTS (
    SELECT 1 FROM catalog_membership_transition_events prior
    JOIN catalog_membership_transition_seo_contexts previous_seo ON previous_seo.command_id=prior.command_id
    WHERE prior.membership_id=NEW.membership_id AND prior.storefront_id=NEW.storefront_id
     AND prior.expected_content_version=NEW.expected_content_version
     AND prior.expected_content_hash=NEW.expected_content_hash
     AND prior.to_state=NEW.expected_state
     AND prior.action=CASE NEW.action
       WHEN 'APPROVE' THEN 'SUBMIT_REVIEW'
       WHEN 'CATALOG_APPROVE' THEN 'APPROVE'
       WHEN 'PUBLISH' THEN 'CATALOG_APPROVE' END
     AND prior.rowid=(SELECT max(latest.rowid) FROM catalog_membership_transition_events latest
       WHERE latest.membership_id=NEW.membership_id)
     AND previous_seo.seo_version=sc.seo_version AND previous_seo.seo_hash=sc.seo_hash)
   OR (NEW.action='PUBLISH' AND NEW.expected_state='CATALOG_APPROVED' AND EXISTS (
    SELECT 1 FROM catalog_membership_seo_bindings b
    JOIN catalog_membership_seo_versions v
      ON v.membership_id=b.membership_id AND v.storefront_id=b.storefront_id
     AND v.membership_content_version=b.membership_content_version
     AND v.membership_content_hash=b.membership_content_hash
     AND v.seo_version=b.seo_version AND v.seo_hash=b.seo_hash
    JOIN catalog_membership_seo_backfill_candidates x
      ON x.membership_id=b.membership_id AND x.storefront_id=b.storefront_id
     AND x.membership_content_version=b.membership_content_version
     AND x.membership_content_hash=b.membership_content_hash
    WHERE b.membership_id=sc.membership_id AND b.storefront_id=sc.storefront_id
     AND b.membership_content_version=sc.membership_content_version
     AND b.membership_content_hash=sc.membership_content_hash
     AND b.seo_version=sc.seo_version AND b.seo_hash=sc.seo_hash
     AND b.binding_kind='LEGACY_BASELINE' AND b.provenance='legacy-seo-baseline-v1'
     AND v.source_kind='LEGACY_BASELINE'))))
BEGIN SELECT RAISE(ABORT,'MEMBERSHIP_TRANSITION_SEO_CONTEXT_REQUIRED'); END;

CREATE TRIGGER IF NOT EXISTS catalog_membership_transition_event_requires_seo_context
BEFORE INSERT ON catalog_membership_transition_events
WHEN NEW.action IN ('SUBMIT_REVIEW','APPROVE','CATALOG_APPROVE','PUBLISH')
AND NOT EXISTS (
 SELECT 1 FROM catalog_membership_transition_seo_contexts sc
 JOIN catalog_membership_seo_heads h ON h.membership_id=sc.membership_id
 JOIN catalog_membership_seo_versions v
  ON v.membership_id=sc.membership_id AND v.seo_version=sc.seo_version AND v.seo_hash=sc.seo_hash
 WHERE sc.command_id=NEW.command_id AND sc.request_hash=NEW.request_hash
  AND sc.membership_id=NEW.membership_id AND sc.storefront_id=NEW.storefront_id AND sc.action=NEW.action
  AND sc.membership_content_version=NEW.expected_content_version
  AND sc.membership_content_hash=NEW.expected_content_hash
  AND h.storefront_id=sc.storefront_id AND h.membership_content_version=sc.membership_content_version
  AND h.membership_content_hash=sc.membership_content_hash
  AND h.seo_version=sc.seo_version AND h.seo_hash=sc.seo_hash
  AND v.storefront_id=sc.storefront_id AND v.membership_content_version=sc.membership_content_version
  AND v.membership_content_hash=sc.membership_content_hash
  AND (v.source_kind='OWNER_AUTHORED' OR (
   NEW.action='PUBLISH' AND v.source_kind='LEGACY_BASELINE' AND EXISTS (
    SELECT 1 FROM catalog_membership_seo_bindings legacy
    JOIN catalog_membership_seo_backfill_candidates x
      ON x.membership_id=legacy.membership_id AND x.storefront_id=legacy.storefront_id
     AND x.membership_content_version=legacy.membership_content_version
     AND x.membership_content_hash=legacy.membership_content_hash
    WHERE legacy.membership_id=sc.membership_id AND legacy.storefront_id=sc.storefront_id
     AND legacy.membership_content_version=sc.membership_content_version
     AND legacy.membership_content_hash=sc.membership_content_hash
     AND legacy.seo_version=sc.seo_version AND legacy.seo_hash=sc.seo_hash
     AND legacy.binding_kind='LEGACY_BASELINE' AND legacy.provenance='legacy-seo-baseline-v1'
   )))
  AND (NEW.action<>'PUBLISH' OR EXISTS (
   SELECT 1 FROM catalog_membership_seo_bindings b
   WHERE b.membership_id=sc.membership_id AND b.storefront_id=sc.storefront_id
    AND b.membership_content_version=sc.membership_content_version
    AND b.membership_content_hash=sc.membership_content_hash
    AND b.seo_version=sc.seo_version AND b.seo_hash=sc.seo_hash)))
BEGIN SELECT RAISE(ABORT,'MEMBERSHIP_TRANSITION_SEO_CONTEXT_STALE'); END;

DROP TRIGGER IF EXISTS catalog_membership_transition_apply;

CREATE TRIGGER catalog_membership_transition_apply
AFTER INSERT ON catalog_membership_transition_commands
BEGIN
 UPDATE catalog_membership_media
 SET approval_ref=NEW.approval_ref
 WHERE NEW.action='APPROVE'
  AND membership_id=NEW.membership_id
  AND content_version=NEW.expected_content_version;
 SELECT CASE
  WHEN NEW.action='APPROVE' AND (
   (SELECT count(*) FROM catalog_membership_media mm WHERE mm.membership_id=NEW.membership_id) NOT BETWEEN 1 AND 4
   OR EXISTS (
    SELECT 1 FROM catalog_membership_media mm
    WHERE mm.membership_id=NEW.membership_id
     AND (mm.content_version<>NEW.expected_content_version OR mm.approval_ref IS NOT NEW.approval_ref)
   )
  ) THEN RAISE(ABORT,'MEMBERSHIP_MEDIA_APPROVAL_FAILED')
 END;
 UPDATE catalog_memberships
 SET publication_state=NEW.target_state,
  approval_ref=CASE
   WHEN NEW.action='APPROVE' THEN NEW.approval_ref
   WHEN NEW.action IN ('SUBMIT_REVIEW','CHANGES_REQUIRED','REJECT') THEN NULL
   ELSE approval_ref
  END,
  published_at=CASE WHEN NEW.action='PUBLISH' THEN coalesce(published_at,NEW.created_at) ELSE published_at END,
  updated_at=NEW.created_at
 WHERE id=NEW.membership_id AND storefront_id=NEW.storefront_id
  AND content_version=NEW.expected_content_version AND content_hash=NEW.expected_content_hash
  AND publication_state=NEW.expected_state;
 INSERT OR IGNORE INTO catalog_membership_revision_bindings(
  membership_id,storefront_id,artwork_revision_id,artwork_revision_hash,
  membership_content_version,membership_content_hash,approval_command_id,approved_at
 )
 SELECT NEW.membership_id,NEW.storefront_id,NEW.artwork_revision_id,NEW.artwork_revision_hash,
  NEW.expected_content_version,NEW.expected_content_hash,NEW.id,NEW.created_at
 WHERE NEW.action='APPROVE';
 INSERT INTO catalog_membership_seo_bindings(
  membership_id,storefront_id,membership_content_version,membership_content_hash,
  seo_version,seo_hash,binding_kind,approval_command_id,approved_at,provenance
 )
 SELECT NEW.membership_id,NEW.storefront_id,NEW.expected_content_version,NEW.expected_content_hash,
  sc.seo_version,sc.seo_hash,'REVIEWED',NEW.id,NEW.created_at,NULL
 FROM catalog_membership_transition_seo_contexts sc
 WHERE NEW.action='CATALOG_APPROVE' AND sc.command_id=NEW.id
  AND sc.request_hash=NEW.request_hash AND sc.membership_id=NEW.membership_id
  AND sc.storefront_id=NEW.storefront_id AND sc.action=NEW.action
  AND sc.membership_content_version=NEW.expected_content_version
  AND sc.membership_content_hash=NEW.expected_content_hash;
 INSERT INTO catalog_membership_transition_events(
  id,command_id,request_hash,membership_id,storefront_id,expected_content_version,expected_content_hash,
  from_state,to_state,action,artwork_revision_id,artwork_revision_hash,actor_subject,note,approval_ref,created_at
 ) VALUES(
  NEW.id,NEW.id,NEW.request_hash,NEW.membership_id,NEW.storefront_id,NEW.expected_content_version,NEW.expected_content_hash,
  NEW.expected_state,NEW.target_state,NEW.action,NEW.artwork_revision_id,NEW.artwork_revision_hash,
  NEW.actor_subject,NEW.note,NEW.approval_ref,NEW.created_at
 );
END;

CREATE UNIQUE INDEX IF NOT EXISTS catalog_membership_seo_schema_v1
ON catalog_membership_seo_migration_state(id);
