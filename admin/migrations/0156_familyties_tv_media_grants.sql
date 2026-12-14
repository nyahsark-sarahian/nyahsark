-- BE-FTTV-06: Room-scoped synthetic media grants (v5).
-- Live SFU/TURN stays unbound. Publisher/receiver scopes are separate.

CREATE TABLE IF NOT EXISTS family_tv_media_grants(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 room_id TEXT NOT NULL REFERENCES family_tv_rooms(id) ON DELETE RESTRICT,
 membership_id TEXT NOT NULL REFERENCES family_tv_room_memberships(id) ON DELETE RESTRICT,
 endpoint_role TEXT NOT NULL CHECK(endpoint_role IN ('PHONE_PUBLISHER','TV_RECEIVER')),
 status TEXT NOT NULL CHECK(status IN ('ACTIVE','REVOKED','EXPIRED')),
 expires_at INTEGER NOT NULL CHECK(typeof(expires_at)='integer' AND expires_at>=0),
 audio_route TEXT NOT NULL DEFAULT 'TV_OUTPUT' CHECK(audio_route IN ('TV_OUTPUT','PHONE_HEADSET','AUDIO_ONLY')),
 live_sfu_bound INTEGER NOT NULL DEFAULT 0 CHECK(live_sfu_bound=0),
 token_material TEXT CHECK(token_material IS NULL),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS family_tv_media_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN ('ISSUE_MEDIA_GRANT','SET_AUDIO_ROUTE','REVOKE_MEDIA_GRANT')),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=4000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id)
);

CREATE TRIGGER IF NOT EXISTS family_tv_media_command_immutable_update
BEFORE UPDATE ON family_tv_media_commands
BEGIN
  SELECT RAISE(ABORT,'FAMILY_TV_MEDIA_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS family_tv_media_command_immutable_delete
BEFORE DELETE ON family_tv_media_commands
BEGIN
  SELECT RAISE(ABORT,'FAMILY_TV_MEDIA_COMMAND_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS family_tv_media_grant_room
ON family_tv_media_grants(room_id,status,endpoint_role);

CREATE INDEX IF NOT EXISTS family_tv_media_schema_v1
ON family_tv_media_grants(id);
