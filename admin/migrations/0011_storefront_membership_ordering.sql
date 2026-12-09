CREATE TABLE IF NOT EXISTS catalog_storefront_membership_order_state(
 storefront_id TEXT PRIMARY KEY REFERENCES commerce_storefronts(id) ON DELETE RESTRICT,
 version INTEGER NOT NULL DEFAULT 0 CHECK(typeof(version)='integer' AND version>=0),
 updated_at INTEGER NOT NULL DEFAULT(unixepoch())
);

INSERT OR IGNORE INTO catalog_storefront_membership_order_state(storefront_id)
SELECT id FROM commerce_storefronts WHERE storefront_key IN ('CATHOLIC_CHRISTIAN','HEBREW_JEWISH');

CREATE TABLE IF NOT EXISTS catalog_storefront_membership_order(
 membership_id TEXT PRIMARY KEY REFERENCES catalog_memberships(id) ON DELETE RESTRICT,
 storefront_id TEXT NOT NULL REFERENCES commerce_storefronts(id) ON DELETE RESTRICT,
 position INTEGER NOT NULL CHECK(typeof(position)='integer' AND position>=0),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 updated_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(storefront_id,position)
);

CREATE TABLE IF NOT EXISTS catalog_storefront_membership_order_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64),
 storefront_id TEXT NOT NULL REFERENCES commerce_storefronts(id) ON DELETE RESTRICT,
 expected_version INTEGER NOT NULL CHECK(typeof(expected_version)='integer' AND expected_version>=0),
 ordered_membership_ids_json TEXT NOT NULL CHECK(json_valid(ordered_membership_ids_json) AND json_type(ordered_membership_ids_json)='array'),
 actor_subject TEXT NOT NULL CHECK(length(actor_subject) BETWEEN 8 AND 160),
 note TEXT NOT NULL CHECK(length(trim(note)) BETWEEN 8 AND 2000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS catalog_storefront_membership_order_events(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 180),
 event_kind TEXT NOT NULL CHECK(event_kind IN ('BACKFILL','MEMBERSHIP_APPENDED','REORDERED')),
 command_id TEXT REFERENCES catalog_storefront_membership_order_commands(id) ON DELETE RESTRICT,
 request_hash TEXT CHECK(request_hash IS NULL OR length(request_hash)=64),
 storefront_id TEXT NOT NULL REFERENCES commerce_storefronts(id) ON DELETE RESTRICT,
 membership_id TEXT REFERENCES catalog_memberships(id) ON DELETE RESTRICT,
 position INTEGER CHECK(position IS NULL OR (typeof(position)='integer' AND position>=0)),
 from_version INTEGER NOT NULL CHECK(typeof(from_version)='integer' AND from_version>=0),
 to_version INTEGER NOT NULL CHECK(typeof(to_version)='integer' AND to_version>=0),
 ordered_membership_ids_json TEXT CHECK(ordered_membership_ids_json IS NULL OR (json_valid(ordered_membership_ids_json) AND json_type(ordered_membership_ids_json)='array')),
 actor_subject TEXT NOT NULL CHECK(length(actor_subject) BETWEEN 8 AND 160),
 note TEXT NOT NULL CHECK(length(trim(note)) BETWEEN 8 AND 2000),
 created_at INTEGER NOT NULL,
 CHECK(
  (event_kind='BACKFILL' AND command_id IS NULL AND request_hash IS NULL AND membership_id IS NULL AND position IS NULL AND from_version=0 AND ordered_membership_ids_json IS NOT NULL) OR
  (event_kind='MEMBERSHIP_APPENDED' AND command_id IS NULL AND request_hash IS NULL AND membership_id IS NOT NULL AND position IS NOT NULL AND to_version=from_version+1 AND ordered_membership_ids_json IS NULL) OR
  (event_kind='REORDERED' AND command_id IS NOT NULL AND request_hash IS NOT NULL AND membership_id IS NULL AND position IS NULL AND to_version=from_version+1 AND ordered_membership_ids_json IS NOT NULL)
 )
);

DROP INDEX IF EXISTS catalog_storefront_membership_order_schema_v1;

CREATE INDEX IF NOT EXISTS catalog_storefront_membership_order_position
ON catalog_storefront_membership_order(storefront_id,position,membership_id);
CREATE INDEX IF NOT EXISTS catalog_storefront_membership_order_request
ON catalog_storefront_membership_order_commands(request_hash);
CREATE UNIQUE INDEX IF NOT EXISTS catalog_storefront_membership_order_event_command
ON catalog_storefront_membership_order_events(command_id) WHERE command_id IS NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS catalog_storefront_membership_order_event_version
ON catalog_storefront_membership_order_events(storefront_id,to_version);
CREATE INDEX IF NOT EXISTS catalog_storefront_membership_order_event_store
ON catalog_storefront_membership_order_events(storefront_id,to_version,created_at,id);

CREATE TABLE IF NOT EXISTS catalog_storefront_membership_order_migration_seed(
 storefront_id TEXT PRIMARY KEY
);
DELETE FROM catalog_storefront_membership_order_migration_seed;
INSERT INTO catalog_storefront_membership_order_migration_seed(storefront_id)
SELECT state.storefront_id
FROM catalog_storefront_membership_order_state state
WHERE state.version=0
 AND NOT EXISTS (
  SELECT 1 FROM catalog_storefront_membership_order ranked WHERE ranked.storefront_id=state.storefront_id
 )
 AND NOT EXISTS (
  SELECT 1 FROM catalog_storefront_membership_order_events event WHERE event.storefront_id=state.storefront_id
 );

CREATE TABLE IF NOT EXISTS catalog_storefront_membership_order_migration_guard(
 error INTEGER NOT NULL CHECK(error=0)
);
DELETE FROM catalog_storefront_membership_order_migration_guard;
INSERT INTO catalog_storefront_membership_order_migration_guard(error)
SELECT 1
FROM catalog_storefront_membership_order_state state
WHERE NOT EXISTS (
 SELECT 1 FROM catalog_storefront_membership_order_migration_seed seed
 WHERE seed.storefront_id=state.storefront_id
)
AND (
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
 )
)
LIMIT 1;

DROP TRIGGER IF EXISTS catalog_storefront_membership_order_insert_guard;
DROP TRIGGER IF EXISTS catalog_storefront_membership_order_identity_immutable;
DROP TRIGGER IF EXISTS catalog_storefront_membership_order_delete_immutable;
DROP TRIGGER IF EXISTS catalog_storefront_membership_order_position_guard;
DROP TRIGGER IF EXISTS catalog_storefront_membership_order_state_identity_immutable;
DROP TRIGGER IF EXISTS catalog_storefront_membership_order_state_delete_immutable;
DROP TRIGGER IF EXISTS catalog_storefront_membership_order_state_version_guard;
DROP TRIGGER IF EXISTS catalog_storefront_membership_order_request_conflict;
DROP TRIGGER IF EXISTS catalog_storefront_membership_order_context;
DROP TRIGGER IF EXISTS catalog_storefront_membership_order_command_immutable_update;
DROP TRIGGER IF EXISTS catalog_storefront_membership_order_command_immutable_delete;
DROP TRIGGER IF EXISTS catalog_storefront_membership_order_event_guard;
DROP TRIGGER IF EXISTS catalog_storefront_membership_order_event_immutable_update;
DROP TRIGGER IF EXISTS catalog_storefront_membership_order_event_immutable_delete;
DROP TRIGGER IF EXISTS catalog_storefront_membership_order_apply;
DROP TRIGGER IF EXISTS catalog_storefront_membership_order_append;

WITH ranked AS (
 SELECT m.id AS membership_id,m.storefront_id,
  row_number() OVER (PARTITION BY m.storefront_id ORDER BY
   CASE WHEN s.storefront_key='CATHOLIC_CHRISTIAN' AND legacy.position IS NULL THEN 1 ELSE 0 END,
   CASE WHEN s.storefront_key='CATHOLIC_CHRISTIAN' THEN legacy.position END,
   CASE WHEN s.storefront_key='HEBREW_JEWISH' THEN m.created_at END,
   a.stable_id,m.storefront_slug,m.id)-1 AS position
 FROM catalog_memberships m
 JOIN commerce_storefronts s ON s.id=m.storefront_id
 JOIN catalog_storefront_membership_order_migration_seed seed ON seed.storefront_id=m.storefront_id
 JOIN catalog_artworks a ON a.id=m.artwork_id
 LEFT JOIN catalog_store_order legacy ON legacy.artwork_id=m.artwork_id
)
INSERT INTO catalog_storefront_membership_order(membership_id,storefront_id,position)
SELECT ranked.membership_id,ranked.storefront_id,ranked.position FROM ranked
WHERE NOT EXISTS (SELECT 1 FROM catalog_storefront_membership_order current WHERE current.membership_id=ranked.membership_id)
ORDER BY ranked.storefront_id,ranked.position;

UPDATE catalog_storefront_membership_order_state
SET version=(SELECT count(*) FROM catalog_storefront_membership_order ranked WHERE ranked.storefront_id=catalog_storefront_membership_order_state.storefront_id),
 updated_at=unixepoch()
WHERE storefront_id IN (SELECT storefront_id FROM catalog_storefront_membership_order_migration_seed);

INSERT OR IGNORE INTO catalog_storefront_membership_order_events(
 id,event_kind,command_id,request_hash,storefront_id,membership_id,position,
 from_version,to_version,ordered_membership_ids_json,actor_subject,note,created_at
)
SELECT 'backfill:'||state.storefront_id||':v'||state.version,'BACKFILL',NULL,NULL,state.storefront_id,NULL,NULL,
 0,state.version,coalesce((SELECT json_group_array(ordered.membership_id) FROM (
  SELECT membership_id FROM catalog_storefront_membership_order rows_for_store
  WHERE rows_for_store.storefront_id=state.storefront_id ORDER BY rows_for_store.position,rows_for_store.membership_id
 ) ordered),json('[]')),
 'system:membership-ordering-backfill','Deterministic storefront membership ordering baseline.',unixepoch()
FROM catalog_storefront_membership_order_state state
WHERE state.storefront_id IN (SELECT storefront_id FROM catalog_storefront_membership_order_migration_seed);

DROP TABLE catalog_storefront_membership_order_migration_guard;
DROP TABLE catalog_storefront_membership_order_migration_seed;

CREATE TRIGGER catalog_storefront_membership_order_insert_guard
BEFORE INSERT ON catalog_storefront_membership_order
WHEN NOT EXISTS (
 SELECT 1 FROM catalog_memberships membership
 WHERE membership.id=NEW.membership_id AND membership.storefront_id=NEW.storefront_id
)
OR NEW.position<>(SELECT count(*) FROM catalog_storefront_membership_order current WHERE current.storefront_id=NEW.storefront_id)
BEGIN
SELECT RAISE(ABORT,'STOREFRONT_MEMBERSHIP_ORDER_INSERT_INVALID');
END;

CREATE TRIGGER catalog_storefront_membership_order_identity_immutable
BEFORE UPDATE OF membership_id,storefront_id ON catalog_storefront_membership_order
BEGIN
SELECT RAISE(ABORT,'STOREFRONT_MEMBERSHIP_ORDER_IDENTITY_IMMUTABLE');
END;

CREATE TRIGGER catalog_storefront_membership_order_delete_immutable
BEFORE DELETE ON catalog_storefront_membership_order
BEGIN
SELECT RAISE(ABORT,'STOREFRONT_MEMBERSHIP_ORDER_RETAINED');
END;

CREATE TRIGGER catalog_storefront_membership_order_state_identity_immutable
BEFORE UPDATE OF storefront_id ON catalog_storefront_membership_order_state
BEGIN
SELECT RAISE(ABORT,'STOREFRONT_MEMBERSHIP_ORDER_STATE_IMMUTABLE');
END;

CREATE TRIGGER catalog_storefront_membership_order_state_delete_immutable
BEFORE DELETE ON catalog_storefront_membership_order_state
BEGIN
SELECT RAISE(ABORT,'STOREFRONT_MEMBERSHIP_ORDER_STATE_RETAINED');
END;

CREATE TRIGGER catalog_storefront_membership_order_position_guard
BEFORE UPDATE OF position ON catalog_storefront_membership_order
WHEN OLD.position<>NEW.position AND NOT EXISTS (
 SELECT 1
 FROM catalog_storefront_membership_order_commands command
 JOIN catalog_storefront_membership_order_state state
  ON state.storefront_id=command.storefront_id AND state.version=command.expected_version
 WHERE command.storefront_id=OLD.storefront_id
  AND NOT EXISTS (SELECT 1 FROM catalog_storefront_membership_order_events event WHERE event.command_id=command.id)
  AND (
   NEW.position=OLD.position+(SELECT count(*) FROM catalog_storefront_membership_order rows_for_store WHERE rows_for_store.storefront_id=OLD.storefront_id)
   OR NEW.position=(SELECT CAST(item.key AS INTEGER) FROM json_each(command.ordered_membership_ids_json) item WHERE item.value=OLD.membership_id)
  )
)
BEGIN
SELECT RAISE(ABORT,'STOREFRONT_MEMBERSHIP_ORDER_COMMAND_REQUIRED');
END;

CREATE TRIGGER catalog_storefront_membership_order_state_version_guard
BEFORE UPDATE OF version ON catalog_storefront_membership_order_state
WHEN OLD.version<>NEW.version AND NOT (
 NEW.version=OLD.version+1 AND (
  EXISTS (
   SELECT 1 FROM catalog_storefront_membership_order_commands command
   WHERE command.storefront_id=OLD.storefront_id AND command.expected_version=OLD.version
    AND NOT EXISTS (SELECT 1 FROM catalog_storefront_membership_order_events event WHERE event.command_id=command.id)
  )
  OR EXISTS (
   SELECT 1 FROM catalog_storefront_membership_order tail
   WHERE tail.storefront_id=OLD.storefront_id
    AND tail.position=(SELECT count(*)-1 FROM catalog_storefront_membership_order rows_for_store WHERE rows_for_store.storefront_id=OLD.storefront_id)
    AND NOT EXISTS (
     SELECT 1 FROM catalog_storefront_membership_order_events event
     WHERE event.storefront_id=OLD.storefront_id AND (
      (event.event_kind='MEMBERSHIP_APPENDED' AND event.membership_id=tail.membership_id)
      OR (event.ordered_membership_ids_json IS NOT NULL AND EXISTS (
       SELECT 1 FROM json_each(event.ordered_membership_ids_json) item WHERE item.value=tail.membership_id
      ))
     )
    )
  )
 )
)
BEGIN
SELECT RAISE(ABORT,'STOREFRONT_MEMBERSHIP_ORDER_VERSION_REQUIRED');
END;

CREATE TRIGGER catalog_storefront_membership_order_request_conflict
BEFORE INSERT ON catalog_storefront_membership_order_commands
WHEN EXISTS (
 SELECT 1 FROM catalog_storefront_membership_order_commands prior
 WHERE prior.id=NEW.id AND (
  prior.request_hash<>NEW.request_hash OR prior.storefront_id<>NEW.storefront_id OR
  prior.expected_version<>NEW.expected_version OR prior.ordered_membership_ids_json<>NEW.ordered_membership_ids_json OR
  prior.actor_subject<>NEW.actor_subject OR prior.note<>NEW.note OR prior.created_at<>NEW.created_at
 )
)
BEGIN
SELECT RAISE(ABORT,'STOREFRONT_MEMBERSHIP_ORDER_REQUEST_CONFLICT');
END;

CREATE TRIGGER catalog_storefront_membership_order_context
BEFORE INSERT ON catalog_storefront_membership_order_commands
WHEN NOT EXISTS (SELECT 1 FROM catalog_storefront_membership_order_commands prior WHERE prior.id=NEW.id)
BEGIN
 SELECT CASE WHEN NOT EXISTS (
  SELECT 1 FROM catalog_storefront_membership_order_state state
  WHERE state.storefront_id=NEW.storefront_id AND state.version=NEW.expected_version
 ) THEN RAISE(ABORT,'STOREFRONT_MEMBERSHIP_ORDER_CONFLICT') END;
 SELECT CASE WHEN json_array_length(NEW.ordered_membership_ids_json)<>(
  SELECT count(*) FROM catalog_memberships membership WHERE membership.storefront_id=NEW.storefront_id
 ) THEN RAISE(ABORT,'STOREFRONT_MEMBERSHIP_ORDER_SET_MISMATCH') END;
 SELECT CASE WHEN EXISTS (
  SELECT 1 FROM json_each(NEW.ordered_membership_ids_json) item WHERE item.type<>'text'
 ) THEN RAISE(ABORT,'STOREFRONT_MEMBERSHIP_ORDER_SET_MISMATCH') END;
 SELECT CASE WHEN (SELECT count(DISTINCT item.value) FROM json_each(NEW.ordered_membership_ids_json) item)
  <>json_array_length(NEW.ordered_membership_ids_json)
  THEN RAISE(ABORT,'STOREFRONT_MEMBERSHIP_ORDER_DUPLICATE') END;
 SELECT CASE WHEN EXISTS (
  SELECT 1 FROM json_each(NEW.ordered_membership_ids_json) item
  LEFT JOIN catalog_storefront_membership_order ranked
   ON ranked.membership_id=item.value AND ranked.storefront_id=NEW.storefront_id
  WHERE ranked.membership_id IS NULL
 ) THEN RAISE(ABORT,'STOREFRONT_MEMBERSHIP_ORDER_SET_MISMATCH') END;
 SELECT CASE WHEN (
  SELECT count(*) FROM catalog_storefront_membership_order ranked WHERE ranked.storefront_id=NEW.storefront_id
 )<>(
  SELECT count(*) FROM catalog_memberships membership WHERE membership.storefront_id=NEW.storefront_id
 ) THEN RAISE(ABORT,'STOREFRONT_MEMBERSHIP_ORDER_INTEGRITY') END;
 SELECT CASE WHEN EXISTS (
  SELECT 1 FROM catalog_storefront_membership_order ranked
  LEFT JOIN catalog_memberships membership ON membership.id=ranked.membership_id AND membership.storefront_id=ranked.storefront_id
  WHERE ranked.storefront_id=NEW.storefront_id AND membership.id IS NULL
 ) THEN RAISE(ABORT,'STOREFRONT_MEMBERSHIP_ORDER_INTEGRITY') END;
 SELECT CASE WHEN (
  SELECT count(DISTINCT ranked.position) FROM catalog_storefront_membership_order ranked WHERE ranked.storefront_id=NEW.storefront_id
 )<>(
  SELECT count(*) FROM catalog_storefront_membership_order ranked WHERE ranked.storefront_id=NEW.storefront_id
 ) THEN RAISE(ABORT,'STOREFRONT_MEMBERSHIP_ORDER_INTEGRITY') END;
 SELECT CASE WHEN EXISTS (
  SELECT 1 FROM (
   SELECT min(ranked.position) AS minimum_position,max(ranked.position) AS maximum_position,count(*) AS row_count
   FROM catalog_storefront_membership_order ranked WHERE ranked.storefront_id=NEW.storefront_id
  ) summary
  WHERE summary.row_count>0 AND (summary.minimum_position<>0 OR summary.maximum_position<>summary.row_count-1)
 ) THEN RAISE(ABORT,'STOREFRONT_MEMBERSHIP_ORDER_INTEGRITY') END;
END;

CREATE TRIGGER catalog_storefront_membership_order_command_immutable_update
BEFORE UPDATE ON catalog_storefront_membership_order_commands
BEGIN
SELECT RAISE(ABORT,'STOREFRONT_MEMBERSHIP_ORDER_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER catalog_storefront_membership_order_command_immutable_delete
BEFORE DELETE ON catalog_storefront_membership_order_commands
BEGIN
SELECT RAISE(ABORT,'STOREFRONT_MEMBERSHIP_ORDER_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER catalog_storefront_membership_order_event_guard
BEFORE INSERT ON catalog_storefront_membership_order_events
WHEN NOT EXISTS (
 SELECT 1 FROM catalog_storefront_membership_order_events prior
 WHERE prior.id=NEW.id OR (NEW.command_id IS NOT NULL AND prior.command_id=NEW.command_id)
)
AND NOT (
 (NEW.event_kind='REORDERED' AND NEW.id='reorder:'||NEW.command_id AND EXISTS (
  SELECT 1 FROM catalog_storefront_membership_order_commands command
  JOIN catalog_storefront_membership_order_state state
   ON state.storefront_id=command.storefront_id AND state.version=NEW.to_version
  WHERE command.id=NEW.command_id AND command.request_hash=NEW.request_hash
   AND command.storefront_id=NEW.storefront_id AND command.expected_version=NEW.from_version
   AND NEW.to_version=command.expected_version+1
   AND command.ordered_membership_ids_json=NEW.ordered_membership_ids_json
   AND command.actor_subject=NEW.actor_subject AND command.note=NEW.note AND command.created_at=NEW.created_at
   AND NOT EXISTS (
    SELECT 1 FROM json_each(command.ordered_membership_ids_json) item
    LEFT JOIN catalog_storefront_membership_order ranked
     ON ranked.storefront_id=command.storefront_id AND ranked.membership_id=item.value AND ranked.position=CAST(item.key AS INTEGER)
    WHERE ranked.membership_id IS NULL
   )
 ))
 OR (NEW.event_kind='MEMBERSHIP_APPENDED' AND NEW.id='append:'||NEW.membership_id
  AND NEW.actor_subject='system:membership-order-append'
  AND NEW.note='Membership appended to its storefront order.' AND EXISTS (
   SELECT 1 FROM catalog_storefront_membership_order ranked
   JOIN catalog_memberships membership ON membership.id=ranked.membership_id AND membership.storefront_id=ranked.storefront_id
   JOIN catalog_storefront_membership_order_state state
    ON state.storefront_id=ranked.storefront_id AND state.version=NEW.to_version
   WHERE ranked.membership_id=NEW.membership_id AND ranked.storefront_id=NEW.storefront_id
    AND ranked.position=NEW.position
    AND ranked.position=(SELECT count(*)-1 FROM catalog_storefront_membership_order tail_count WHERE tail_count.storefront_id=NEW.storefront_id)
    AND ranked.created_at=NEW.created_at AND ranked.updated_at=NEW.created_at
    AND membership.created_at=NEW.created_at
    AND state.updated_at=NEW.created_at
    AND NEW.to_version=NEW.from_version+1
    AND (SELECT count(*) FROM catalog_storefront_membership_order order_count WHERE order_count.storefront_id=NEW.storefront_id)
      =(SELECT count(*) FROM catalog_memberships membership_count WHERE membership_count.storefront_id=NEW.storefront_id)
    AND NOT EXISTS (
     SELECT 1 FROM catalog_storefront_membership_order_events prior
     WHERE prior.storefront_id=NEW.storefront_id AND (
      prior.to_version=NEW.to_version OR prior.membership_id=NEW.membership_id OR
      (prior.ordered_membership_ids_json IS NOT NULL AND EXISTS (
       SELECT 1 FROM json_each(prior.ordered_membership_ids_json) item WHERE item.value=NEW.membership_id
      ))
     )
    )
  ))
 OR (NEW.event_kind='BACKFILL' AND NEW.id='backfill:'||NEW.storefront_id||':v'||NEW.to_version
  AND NEW.actor_subject='system:membership-ordering-backfill'
  AND NEW.note='Deterministic storefront membership ordering baseline.'
  AND NOT EXISTS (
   SELECT 1 FROM catalog_storefront_membership_order_events prior WHERE prior.storefront_id=NEW.storefront_id
  )
  AND EXISTS (SELECT 1 FROM catalog_storefront_membership_order_state state
   WHERE state.storefront_id=NEW.storefront_id AND state.version=NEW.to_version
    AND state.updated_at=NEW.created_at)
  AND NEW.to_version=(
   SELECT count(*) FROM catalog_storefront_membership_order ranked WHERE ranked.storefront_id=NEW.storefront_id
  )
  AND NEW.to_version=(
   SELECT count(*) FROM catalog_memberships membership WHERE membership.storefront_id=NEW.storefront_id
  )
  AND json_array_length(NEW.ordered_membership_ids_json)=(
   SELECT count(*) FROM catalog_storefront_membership_order ranked WHERE ranked.storefront_id=NEW.storefront_id
  )
  AND NOT EXISTS (
   SELECT 1 FROM json_each(NEW.ordered_membership_ids_json) item
   LEFT JOIN catalog_storefront_membership_order ranked
    ON ranked.storefront_id=NEW.storefront_id AND ranked.membership_id=item.value AND ranked.position=CAST(item.key AS INTEGER)
   WHERE ranked.membership_id IS NULL
  ))
)
BEGIN
SELECT RAISE(ROLLBACK,'STOREFRONT_MEMBERSHIP_ORDER_EVENT_INVALID');
END;

CREATE TRIGGER catalog_storefront_membership_order_event_immutable_update
BEFORE UPDATE ON catalog_storefront_membership_order_events
BEGIN
SELECT RAISE(ABORT,'STOREFRONT_MEMBERSHIP_ORDER_EVENT_IMMUTABLE');
END;

CREATE TRIGGER catalog_storefront_membership_order_event_immutable_delete
BEFORE DELETE ON catalog_storefront_membership_order_events
BEGIN
SELECT RAISE(ABORT,'STOREFRONT_MEMBERSHIP_ORDER_EVENT_IMMUTABLE');
END;

CREATE TRIGGER catalog_storefront_membership_order_apply
AFTER INSERT ON catalog_storefront_membership_order_commands
BEGIN
 UPDATE catalog_storefront_membership_order
 SET position=position+(SELECT count(*) FROM catalog_storefront_membership_order count_rows WHERE count_rows.storefront_id=NEW.storefront_id),
  updated_at=NEW.created_at
 WHERE storefront_id=NEW.storefront_id;
 UPDATE catalog_storefront_membership_order
 SET position=(SELECT CAST(item.key AS INTEGER) FROM json_each(NEW.ordered_membership_ids_json) item
   WHERE item.value=catalog_storefront_membership_order.membership_id),
  updated_at=NEW.created_at
 WHERE storefront_id=NEW.storefront_id;
 UPDATE catalog_storefront_membership_order_state
 SET version=version+1,updated_at=NEW.created_at
 WHERE storefront_id=NEW.storefront_id AND version=NEW.expected_version;
 INSERT INTO catalog_storefront_membership_order_events(
  id,event_kind,command_id,request_hash,storefront_id,membership_id,position,
  from_version,to_version,ordered_membership_ids_json,actor_subject,note,created_at
 ) VALUES(
  'reorder:'||NEW.id,'REORDERED',NEW.id,NEW.request_hash,NEW.storefront_id,NULL,NULL,
  NEW.expected_version,NEW.expected_version+1,NEW.ordered_membership_ids_json,NEW.actor_subject,NEW.note,NEW.created_at
 );
END;

CREATE TRIGGER catalog_storefront_membership_order_append
AFTER INSERT ON catalog_memberships
BEGIN
 SELECT CASE WHEN NOT EXISTS (
  SELECT 1 FROM catalog_storefront_membership_order_state state WHERE state.storefront_id=NEW.storefront_id
 ) THEN RAISE(ROLLBACK,'STOREFRONT_MEMBERSHIP_ORDER_STATE_MISSING') END;
 SELECT CASE WHEN (
  SELECT count(*) FROM catalog_storefront_membership_order ranked WHERE ranked.storefront_id=NEW.storefront_id
 )<>(
  SELECT count(*)-1 FROM catalog_memberships membership WHERE membership.storefront_id=NEW.storefront_id
 ) THEN RAISE(ROLLBACK,'STOREFRONT_MEMBERSHIP_ORDER_INTEGRITY') END;
 SELECT CASE WHEN EXISTS (
  SELECT 1 FROM (
   SELECT min(ranked.position) AS minimum_position,max(ranked.position) AS maximum_position,count(*) AS row_count
   FROM catalog_storefront_membership_order ranked WHERE ranked.storefront_id=NEW.storefront_id
  ) summary
  WHERE summary.row_count>0 AND (summary.minimum_position<>0 OR summary.maximum_position<>summary.row_count-1)
 ) THEN RAISE(ROLLBACK,'STOREFRONT_MEMBERSHIP_ORDER_INTEGRITY') END;
 INSERT INTO catalog_storefront_membership_order(membership_id,storefront_id,position,created_at,updated_at)
 VALUES(NEW.id,NEW.storefront_id,
  (SELECT count(*) FROM catalog_storefront_membership_order ranked WHERE ranked.storefront_id=NEW.storefront_id),
  NEW.created_at,NEW.created_at);
 UPDATE catalog_storefront_membership_order_state
 SET version=version+1,updated_at=NEW.created_at WHERE storefront_id=NEW.storefront_id;
 INSERT INTO catalog_storefront_membership_order_events(
  id,event_kind,command_id,request_hash,storefront_id,membership_id,position,
  from_version,to_version,ordered_membership_ids_json,actor_subject,note,created_at
 )
 SELECT 'append:'||NEW.id,'MEMBERSHIP_APPENDED',NULL,NULL,NEW.storefront_id,NEW.id,ranked.position,
  state.version-1,state.version,NULL,'system:membership-order-append',
  'Membership appended to its storefront order.',NEW.created_at
 FROM catalog_storefront_membership_order ranked
 JOIN catalog_storefront_membership_order_state state ON state.storefront_id=ranked.storefront_id
 WHERE ranked.membership_id=NEW.id;
END;

CREATE INDEX IF NOT EXISTS catalog_storefront_membership_order_schema_v1
ON catalog_storefront_membership_order_events(storefront_id,event_kind,to_version);
