CREATE TABLE IF NOT EXISTS catalog_membership_authoring_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64),
 storefront_id TEXT NOT NULL REFERENCES commerce_storefronts(id) ON DELETE RESTRICT,
 membership_id TEXT NOT NULL CHECK(length(membership_id) BETWEEN 8 AND 80),
 artwork_id TEXT NOT NULL REFERENCES catalog_artworks(id) ON DELETE RESTRICT,
 action TEXT NOT NULL CHECK(action IN ('CREATE','UPDATE')),
 expected_content_version INTEGER CHECK(expected_content_version IS NULL OR (typeof(expected_content_version)='integer' AND expected_content_version>=1)),
 expected_content_hash TEXT CHECK(expected_content_hash IS NULL OR length(expected_content_hash)=64),
 target_content_version INTEGER NOT NULL CHECK(typeof(target_content_version)='integer' AND target_content_version>=1),
 target_content_hash TEXT NOT NULL CHECK(length(target_content_hash)=64),
 target_storefront_slug TEXT NOT NULL CHECK(length(target_storefront_slug) BETWEEN 1 AND 80),
 actor_subject TEXT NOT NULL CHECK(length(actor_subject) BETWEEN 8 AND 160),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 CHECK(
  (action='CREATE' AND expected_content_version IS NULL AND expected_content_hash IS NULL AND target_content_version=1)
  OR
  (action='UPDATE' AND expected_content_version IS NOT NULL AND expected_content_hash IS NOT NULL AND target_content_version=expected_content_version+1)
 )
);

CREATE TABLE IF NOT EXISTS catalog_membership_authoring_events(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 command_id TEXT NOT NULL UNIQUE REFERENCES catalog_membership_authoring_commands(id) ON DELETE RESTRICT,
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64),
 storefront_id TEXT NOT NULL REFERENCES commerce_storefronts(id) ON DELETE RESTRICT,
 membership_id TEXT NOT NULL REFERENCES catalog_memberships(id) ON DELETE RESTRICT,
 artwork_id TEXT NOT NULL REFERENCES catalog_artworks(id) ON DELETE RESTRICT,
 action TEXT NOT NULL CHECK(action IN ('CREATE','UPDATE')),
 expected_content_version INTEGER CHECK(expected_content_version IS NULL OR (typeof(expected_content_version)='integer' AND expected_content_version>=1)),
 expected_content_hash TEXT CHECK(expected_content_hash IS NULL OR length(expected_content_hash)=64),
 target_content_version INTEGER NOT NULL CHECK(typeof(target_content_version)='integer' AND target_content_version>=1),
 target_content_hash TEXT NOT NULL CHECK(length(target_content_hash)=64),
 target_storefront_slug TEXT NOT NULL CHECK(length(target_storefront_slug) BETWEEN 1 AND 80),
 actor_subject TEXT NOT NULL CHECK(length(actor_subject) BETWEEN 8 AND 160),
 created_at INTEGER NOT NULL,
 CHECK(
  (action='CREATE' AND expected_content_version IS NULL AND expected_content_hash IS NULL AND target_content_version=1)
  OR
  (action='UPDATE' AND expected_content_version IS NOT NULL AND expected_content_hash IS NOT NULL AND target_content_version=expected_content_version+1)
 )
);

CREATE INDEX IF NOT EXISTS catalog_membership_authoring_member
ON catalog_membership_authoring_commands(membership_id,created_at,id);

CREATE INDEX IF NOT EXISTS catalog_membership_authoring_request
ON catalog_membership_authoring_commands(request_hash);

CREATE INDEX IF NOT EXISTS catalog_membership_authoring_event_member
ON catalog_membership_authoring_events(membership_id,created_at,id);

CREATE TRIGGER IF NOT EXISTS catalog_membership_authoring_request_conflict
BEFORE INSERT ON catalog_membership_authoring_commands
WHEN EXISTS (
 SELECT 1 FROM catalog_membership_authoring_commands prior
 WHERE prior.id=NEW.id
  AND (
   prior.request_hash<>NEW.request_hash OR
   prior.storefront_id<>NEW.storefront_id OR
   prior.membership_id<>NEW.membership_id OR
   prior.artwork_id<>NEW.artwork_id OR
   prior.action<>NEW.action OR
   prior.expected_content_version IS NOT NEW.expected_content_version OR
   prior.expected_content_hash IS NOT NEW.expected_content_hash OR
   prior.target_content_version<>NEW.target_content_version OR
   prior.target_content_hash<>NEW.target_content_hash OR
   prior.target_storefront_slug<>NEW.target_storefront_slug OR
   prior.actor_subject<>NEW.actor_subject OR
   prior.created_at<>NEW.created_at
  )
)
BEGIN
SELECT RAISE(ABORT,'MEMBERSHIP_AUTHORING_REQUEST_CONFLICT');
END;

CREATE TRIGGER IF NOT EXISTS catalog_membership_authoring_context
BEFORE INSERT ON catalog_membership_authoring_commands
WHEN NOT EXISTS (
 SELECT 1 FROM catalog_membership_authoring_commands prior WHERE prior.id=NEW.id
)
AND NOT (
 EXISTS (SELECT 1 FROM commerce_storefronts s WHERE s.id=NEW.storefront_id)
 AND (
  (
   NEW.action='CREATE'
   AND NOT EXISTS (SELECT 1 FROM catalog_memberships m WHERE m.id=NEW.membership_id)
   AND NOT EXISTS (
    SELECT 1 FROM catalog_memberships m
    WHERE m.artwork_id=NEW.artwork_id AND m.storefront_id=NEW.storefront_id
   )
   AND NOT EXISTS (
    SELECT 1 FROM catalog_memberships m
    WHERE m.storefront_id=NEW.storefront_id AND m.storefront_slug=NEW.target_storefront_slug
   )
   AND EXISTS (
    SELECT 1
    FROM catalog_artworks a
    JOIN catalog_artwork_heads h
     ON h.artwork_id=a.id
     AND h.archived_at IS NULL
     AND h.published_revision_id IS NOT NULL
    JOIN catalog_artwork_revisions r
     ON r.id=h.published_revision_id
     AND r.artwork_id=a.id
    WHERE a.id=NEW.artwork_id
   )
  )
  OR
  (
   NEW.action='UPDATE'
   AND EXISTS (
    SELECT 1 FROM catalog_memberships m
    WHERE m.id=NEW.membership_id
     AND m.storefront_id=NEW.storefront_id
     AND m.artwork_id=NEW.artwork_id
     AND m.publication_state IN ('DRAFT','CHANGES_REQUIRED')
     AND m.content_version=NEW.expected_content_version
     AND m.content_hash=NEW.expected_content_hash
     AND NOT EXISTS (
      SELECT 1 FROM catalog_membership_revision_bindings b
      WHERE b.membership_id=m.id
     )
   )
   AND NOT EXISTS (
    SELECT 1 FROM catalog_memberships m
    WHERE m.storefront_id=NEW.storefront_id
     AND m.storefront_slug=NEW.target_storefront_slug
     AND m.id<>NEW.membership_id
   )
  )
 )
)
BEGIN
SELECT RAISE(ABORT,'MEMBERSHIP_AUTHORING_CONTEXT');
END;

CREATE TRIGGER IF NOT EXISTS catalog_membership_authoring_command_immutable_update
BEFORE UPDATE ON catalog_membership_authoring_commands
BEGIN
SELECT RAISE(ABORT,'MEMBERSHIP_AUTHORING_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS catalog_membership_authoring_command_immutable_delete
BEFORE DELETE ON catalog_membership_authoring_commands
BEGIN
SELECT RAISE(ABORT,'MEMBERSHIP_AUTHORING_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS catalog_membership_authoring_event_insert_conflict
BEFORE INSERT ON catalog_membership_authoring_events
WHEN EXISTS (
 SELECT 1 FROM catalog_membership_authoring_events prior
 WHERE (prior.id=NEW.id OR prior.command_id=NEW.command_id)
  AND (
   prior.id<>NEW.id OR
   prior.command_id<>NEW.command_id OR
   prior.request_hash<>NEW.request_hash OR
   prior.storefront_id<>NEW.storefront_id OR
   prior.membership_id<>NEW.membership_id OR
   prior.artwork_id<>NEW.artwork_id OR
   prior.action<>NEW.action OR
   prior.expected_content_version IS NOT NEW.expected_content_version OR
   prior.expected_content_hash IS NOT NEW.expected_content_hash OR
   prior.target_content_version<>NEW.target_content_version OR
   prior.target_content_hash<>NEW.target_content_hash OR
   prior.target_storefront_slug<>NEW.target_storefront_slug OR
   prior.actor_subject<>NEW.actor_subject OR
   prior.created_at<>NEW.created_at
  )
)
BEGIN
SELECT RAISE(ROLLBACK,'MEMBERSHIP_AUTHORING_EVENT_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS catalog_membership_authoring_completion_guard
BEFORE INSERT ON catalog_membership_authoring_events
WHEN NOT EXISTS (
 SELECT 1 FROM catalog_membership_authoring_events prior
 WHERE prior.id=NEW.id OR prior.command_id=NEW.command_id
)
AND NOT EXISTS (
 SELECT 1
 FROM catalog_membership_authoring_commands c
 JOIN catalog_memberships m
  ON m.id=c.membership_id
  AND m.storefront_id=c.storefront_id
  AND m.artwork_id=c.artwork_id
  AND m.content_version=c.target_content_version
  AND m.content_hash=c.target_content_hash
  AND m.storefront_slug=c.target_storefront_slug
  AND m.approval_ref IS NULL
 WHERE c.id=NEW.command_id
  AND c.request_hash=NEW.request_hash
  AND c.storefront_id=NEW.storefront_id
  AND c.membership_id=NEW.membership_id
  AND c.artwork_id=NEW.artwork_id
  AND c.action=NEW.action
  AND c.expected_content_version IS NEW.expected_content_version
  AND c.expected_content_hash IS NEW.expected_content_hash
  AND c.target_content_version=NEW.target_content_version
  AND c.target_content_hash=NEW.target_content_hash
  AND c.target_storefront_slug=NEW.target_storefront_slug
  AND c.actor_subject=NEW.actor_subject
  AND c.created_at=NEW.created_at
  AND (
   (c.action='CREATE' AND m.publication_state='DRAFT')
   OR (c.action='UPDATE' AND m.publication_state IN ('DRAFT','CHANGES_REQUIRED'))
  )
  AND NOT EXISTS (
   SELECT 1 FROM catalog_membership_revision_bindings b
   WHERE b.membership_id=m.id
  )
  AND EXISTS (
   SELECT 1
   FROM catalog_artwork_heads h
   JOIN catalog_artwork_revisions r
    ON r.id=h.published_revision_id
    AND r.artwork_id=m.artwork_id
   WHERE h.artwork_id=m.artwork_id
    AND h.archived_at IS NULL
    AND h.published_revision_id IS NOT NULL
  )
  AND (SELECT count(*) FROM catalog_membership_media mm WHERE mm.membership_id=m.id) BETWEEN 1 AND 4
  AND (SELECT count(*) FROM catalog_membership_media mm WHERE mm.membership_id=m.id AND mm.is_primary=1)=1
  AND (SELECT count(DISTINCT mm.media_asset_id) FROM catalog_membership_media mm WHERE mm.membership_id=m.id)
      =(SELECT count(*) FROM catalog_membership_media mm WHERE mm.membership_id=m.id)
  AND (SELECT count(DISTINCT mm.sort_order) FROM catalog_membership_media mm WHERE mm.membership_id=m.id)
      =(SELECT count(*) FROM catalog_membership_media mm WHERE mm.membership_id=m.id)
  AND (SELECT min(mm.sort_order) FROM catalog_membership_media mm WHERE mm.membership_id=m.id)=0
  AND (SELECT max(mm.sort_order) FROM catalog_membership_media mm WHERE mm.membership_id=m.id)
      =(SELECT count(*)-1 FROM catalog_membership_media mm WHERE mm.membership_id=m.id)
  AND NOT EXISTS (
   SELECT 1 FROM catalog_membership_media mm
   WHERE mm.membership_id=m.id
    AND (
     mm.content_version<>c.target_content_version
     OR mm.approval_ref IS NOT NULL
    )
  )
  AND NOT EXISTS (
   SELECT 1
   FROM catalog_membership_media mm
   LEFT JOIN catalog_media_assets asset ON asset.id=mm.media_asset_id
   WHERE mm.membership_id=m.id
    AND (
     asset.id IS NULL
     OR asset.state<>'ready'
     OR asset.artwork_id<>m.artwork_id
     OR NOT EXISTS (
      SELECT 1
      FROM catalog_artwork_heads h
      JOIN catalog_revision_photos rp
       ON rp.revision_id=h.published_revision_id
       AND rp.asset_id=mm.media_asset_id
      WHERE h.artwork_id=m.artwork_id
       AND h.archived_at IS NULL
       AND h.published_revision_id IS NOT NULL
     )
    )
  )
)
BEGIN
SELECT RAISE(ROLLBACK,'MEMBERSHIP_AUTHORING_COMPLETION_INVALID');
END;

CREATE TRIGGER IF NOT EXISTS catalog_membership_authoring_event_immutable_update
BEFORE UPDATE ON catalog_membership_authoring_events
BEGIN
SELECT RAISE(ABORT,'MEMBERSHIP_AUTHORING_EVENT_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS catalog_membership_authoring_event_immutable_delete
BEFORE DELETE ON catalog_membership_authoring_events
BEGIN
SELECT RAISE(ABORT,'MEMBERSHIP_AUTHORING_EVENT_IMMUTABLE');
END;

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
     AND (
      mm.content_version<>NEW.expected_content_version
      OR mm.approval_ref IS NOT NEW.approval_ref
     )
   )
  )
  THEN RAISE(ABORT,'MEMBERSHIP_MEDIA_APPROVAL_FAILED')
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

CREATE INDEX IF NOT EXISTS catalog_membership_authoring_schema_v1
ON catalog_membership_authoring_events(command_id,created_at);
