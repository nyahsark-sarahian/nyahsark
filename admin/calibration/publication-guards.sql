CREATE TRIGGER IF NOT EXISTS calibration_never_publish
BEFORE INSERT ON catalog_publish_commands
BEGIN
 SELECT RAISE(ABORT,'CALIBRATION_NO_PUBLISH');
END;

CREATE TRIGGER IF NOT EXISTS calibration_never_set_published_head
BEFORE UPDATE OF published_revision_id ON catalog_artwork_heads
WHEN NEW.published_revision_id IS NOT NULL
BEGIN
 SELECT RAISE(ABORT,'CALIBRATION_NO_PUBLISH');
END;

DROP TRIGGER IF EXISTS calibration_never_publish_membership;

CREATE TRIGGER calibration_never_publish_membership
BEFORE UPDATE OF publication_state ON catalog_memberships
WHEN OLD.publication_state<>NEW.publication_state AND NEW.publication_state='PUBLISHED'
BEGIN
 SELECT RAISE(ABORT,'CALIBRATION_NO_PUBLISH');
END;
