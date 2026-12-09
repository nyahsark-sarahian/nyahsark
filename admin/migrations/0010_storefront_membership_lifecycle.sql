CREATE TABLE IF NOT EXISTS catalog_membership_lifecycle_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64),
 membership_id TEXT NOT NULL REFERENCES catalog_memberships(id) ON DELETE RESTRICT,
 storefront_id TEXT NOT NULL REFERENCES commerce_storefronts(id) ON DELETE RESTRICT,
 expected_content_version INTEGER NOT NULL CHECK(typeof(expected_content_version)='integer' AND expected_content_version>=1),
 expected_content_hash TEXT NOT NULL CHECK(length(expected_content_hash)=64),
 expected_state TEXT NOT NULL CHECK(expected_state IN ('DRAFT','CONTENT_REVIEW','APPROVED','CHANGES_REQUIRED','REJECTED','CATALOG_APPROVED','PUBLISHED','UNPUBLISHED','ARCHIVED')),
 target_state TEXT NOT NULL CHECK(target_state IN ('ARCHIVED','DRAFT','UNPUBLISHED')),
 action TEXT NOT NULL CHECK(action IN ('ARCHIVE','RESTORE')),
 actor_subject TEXT NOT NULL CHECK(length(actor_subject) BETWEEN 8 AND 160),
 note TEXT NOT NULL CHECK(length(trim(note)) BETWEEN 8 AND 2000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 CHECK(
  (action='ARCHIVE' AND expected_state<>'ARCHIVED' AND target_state='ARCHIVED') OR
  (action='RESTORE' AND expected_state='ARCHIVED' AND target_state IN ('DRAFT','UNPUBLISHED'))
 )
);

CREATE TABLE IF NOT EXISTS catalog_membership_lifecycle_events(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 command_id TEXT NOT NULL UNIQUE REFERENCES catalog_membership_lifecycle_commands(id) ON DELETE RESTRICT,
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64),
 membership_id TEXT NOT NULL REFERENCES catalog_memberships(id) ON DELETE RESTRICT,
 storefront_id TEXT NOT NULL REFERENCES commerce_storefronts(id) ON DELETE RESTRICT,
 expected_content_version INTEGER NOT NULL CHECK(typeof(expected_content_version)='integer' AND expected_content_version>=1),
 expected_content_hash TEXT NOT NULL CHECK(length(expected_content_hash)=64),
 from_state TEXT NOT NULL CHECK(from_state IN ('DRAFT','CONTENT_REVIEW','APPROVED','CHANGES_REQUIRED','REJECTED','CATALOG_APPROVED','PUBLISHED','UNPUBLISHED','ARCHIVED')),
 to_state TEXT NOT NULL CHECK(to_state IN ('ARCHIVED','DRAFT','UNPUBLISHED')),
 action TEXT NOT NULL CHECK(action IN ('ARCHIVE','RESTORE')),
 actor_subject TEXT NOT NULL CHECK(length(actor_subject) BETWEEN 8 AND 160),
 note TEXT NOT NULL CHECK(length(trim(note)) BETWEEN 8 AND 2000),
 created_at INTEGER NOT NULL,
 CHECK(
  (action='ARCHIVE' AND from_state<>'ARCHIVED' AND to_state='ARCHIVED') OR
  (action='RESTORE' AND from_state='ARCHIVED' AND to_state IN ('DRAFT','UNPUBLISHED'))
 )
);

CREATE INDEX IF NOT EXISTS catalog_membership_lifecycle_member
ON catalog_membership_lifecycle_commands(membership_id,created_at,id);

CREATE INDEX IF NOT EXISTS catalog_membership_lifecycle_request
ON catalog_membership_lifecycle_commands(request_hash);

CREATE INDEX IF NOT EXISTS catalog_membership_lifecycle_event_member
ON catalog_membership_lifecycle_events(membership_id,created_at,id);

CREATE TRIGGER IF NOT EXISTS catalog_membership_lifecycle_request_conflict
BEFORE INSERT ON catalog_membership_lifecycle_commands
WHEN EXISTS (
 SELECT 1 FROM catalog_membership_lifecycle_commands prior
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
   prior.actor_subject<>NEW.actor_subject OR
   prior.note<>NEW.note OR
   prior.created_at<>NEW.created_at
  )
)
BEGIN
SELECT RAISE(ABORT,'MEMBERSHIP_LIFECYCLE_REQUEST_CONFLICT');
END;

CREATE TRIGGER IF NOT EXISTS catalog_membership_lifecycle_context
BEFORE INSERT ON catalog_membership_lifecycle_commands
WHEN NOT EXISTS (
 SELECT 1 FROM catalog_membership_lifecycle_commands prior WHERE prior.id=NEW.id
)
AND NOT EXISTS (
 SELECT 1
 FROM catalog_memberships m
 WHERE m.id=NEW.membership_id
  AND m.storefront_id=NEW.storefront_id
  AND m.content_version=NEW.expected_content_version
  AND m.content_hash=NEW.expected_content_hash
  AND m.publication_state=NEW.expected_state
  AND (
   (
    NEW.action='ARCHIVE'
    AND NEW.expected_state<>'ARCHIVED'
    AND NEW.target_state='ARCHIVED'
   )
   OR
   (
    NEW.action='RESTORE'
    AND NEW.expected_state='ARCHIVED'
    AND (
     (
      NEW.target_state='DRAFT'
      AND NOT EXISTS (
       SELECT 1 FROM catalog_membership_revision_bindings b WHERE b.membership_id=m.id
      )
     )
     OR
     (
      NEW.target_state='UNPUBLISHED'
      AND EXISTS (
       SELECT 1 FROM catalog_membership_revision_bindings b WHERE b.membership_id=m.id
      )
     )
    )
   )
  )
)
BEGIN
SELECT RAISE(ABORT,'MEMBERSHIP_LIFECYCLE_CONTEXT');
END;

CREATE TRIGGER IF NOT EXISTS catalog_membership_lifecycle_command_immutable_update
BEFORE UPDATE ON catalog_membership_lifecycle_commands
BEGIN
SELECT RAISE(ABORT,'MEMBERSHIP_LIFECYCLE_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS catalog_membership_lifecycle_command_immutable_delete
BEFORE DELETE ON catalog_membership_lifecycle_commands
BEGIN
SELECT RAISE(ABORT,'MEMBERSHIP_LIFECYCLE_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS catalog_membership_lifecycle_event_insert_conflict
BEFORE INSERT ON catalog_membership_lifecycle_events
WHEN EXISTS (
 SELECT 1 FROM catalog_membership_lifecycle_events prior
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
   prior.actor_subject<>NEW.actor_subject OR
   prior.note<>NEW.note OR
   prior.created_at<>NEW.created_at
  )
)
BEGIN
SELECT RAISE(ABORT,'MEMBERSHIP_LIFECYCLE_EVENT_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS catalog_membership_lifecycle_completion_guard
BEFORE INSERT ON catalog_membership_lifecycle_events
WHEN NOT EXISTS (
 SELECT 1 FROM catalog_membership_lifecycle_events prior
 WHERE prior.id=NEW.id OR prior.command_id=NEW.command_id
)
AND NOT EXISTS (
 SELECT 1
 FROM catalog_membership_lifecycle_commands c
 JOIN catalog_memberships m
  ON m.id=c.membership_id
  AND m.storefront_id=c.storefront_id
  AND m.content_version=c.expected_content_version
  AND m.content_hash=c.expected_content_hash
  AND m.publication_state=c.target_state
 WHERE c.id=NEW.command_id
  AND c.request_hash=NEW.request_hash
  AND c.membership_id=NEW.membership_id
  AND c.storefront_id=NEW.storefront_id
  AND c.expected_content_version=NEW.expected_content_version
  AND c.expected_content_hash=NEW.expected_content_hash
  AND c.expected_state=NEW.from_state
  AND c.target_state=NEW.to_state
  AND c.action=NEW.action
  AND c.actor_subject=NEW.actor_subject
  AND c.note=NEW.note
  AND c.created_at=NEW.created_at
  AND (
   (c.action='ARCHIVE' AND c.expected_state<>'ARCHIVED' AND c.target_state='ARCHIVED')
   OR
   (
    c.action='RESTORE'
    AND c.expected_state='ARCHIVED'
    AND (
     (
      c.target_state='DRAFT'
      AND NOT EXISTS (
       SELECT 1 FROM catalog_membership_revision_bindings b WHERE b.membership_id=c.membership_id
      )
     )
     OR
     (
      c.target_state='UNPUBLISHED'
      AND EXISTS (
       SELECT 1 FROM catalog_membership_revision_bindings b WHERE b.membership_id=c.membership_id
      )
     )
    )
   )
  )
)
BEGIN
SELECT RAISE(ROLLBACK,'MEMBERSHIP_LIFECYCLE_COMPLETION_INVALID');
END;

CREATE TRIGGER IF NOT EXISTS catalog_membership_lifecycle_event_immutable_update
BEFORE UPDATE ON catalog_membership_lifecycle_events
BEGIN
SELECT RAISE(ABORT,'MEMBERSHIP_LIFECYCLE_EVENT_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS catalog_membership_lifecycle_event_immutable_delete
BEFORE DELETE ON catalog_membership_lifecycle_events
BEGIN
SELECT RAISE(ABORT,'MEMBERSHIP_LIFECYCLE_EVENT_IMMUTABLE');
END;

DROP TRIGGER IF EXISTS catalog_membership_state_transition_guard;

CREATE TRIGGER catalog_membership_state_transition_guard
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
 AND NOT EXISTS (
  SELECT 1 FROM catalog_membership_lifecycle_commands c
  WHERE c.membership_id=OLD.id
   AND c.storefront_id=OLD.storefront_id
   AND c.expected_content_version=OLD.content_version
   AND c.expected_content_hash=OLD.content_hash
   AND c.expected_state=OLD.publication_state
   AND c.target_state=NEW.publication_state
   AND NOT EXISTS (SELECT 1 FROM catalog_membership_lifecycle_events e WHERE e.command_id=c.id)
 )
BEGIN
SELECT RAISE(ABORT,'MEMBERSHIP_STATE_TRANSITION_REQUIRED');
END;

CREATE TRIGGER IF NOT EXISTS catalog_membership_lifecycle_apply
AFTER INSERT ON catalog_membership_lifecycle_commands
BEGIN
 UPDATE catalog_memberships
 SET publication_state=NEW.target_state,
  updated_at=NEW.created_at
 WHERE id=NEW.membership_id
  AND storefront_id=NEW.storefront_id
  AND content_version=NEW.expected_content_version
  AND content_hash=NEW.expected_content_hash
  AND publication_state=NEW.expected_state;
 INSERT INTO catalog_membership_lifecycle_events(
  id,command_id,request_hash,membership_id,storefront_id,expected_content_version,
  expected_content_hash,from_state,to_state,action,actor_subject,note,created_at
 ) VALUES(
  NEW.id,NEW.id,NEW.request_hash,NEW.membership_id,NEW.storefront_id,NEW.expected_content_version,
  NEW.expected_content_hash,NEW.expected_state,NEW.target_state,NEW.action,NEW.actor_subject,NEW.note,NEW.created_at
 );
END;

CREATE INDEX IF NOT EXISTS catalog_membership_lifecycle_schema_v1
ON catalog_membership_lifecycle_events(command_id,created_at);
