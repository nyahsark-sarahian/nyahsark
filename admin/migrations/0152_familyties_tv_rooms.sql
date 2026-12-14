-- BE-FTTV-05: TV room creation, invitation and admission (v5).
-- Max 16 households. Synthetic media only; live SFU stays unbound.

CREATE TABLE IF NOT EXISTS family_tv_rooms(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 host_family_space_id TEXT NOT NULL REFERENCES family_spaces(id) ON DELETE RESTRICT,
 host_subject TEXT NOT NULL CHECK(length(host_subject) BETWEEN 8 AND 120),
 title TEXT NOT NULL CHECK(length(title) BETWEEN 1 AND 160),
 status TEXT NOT NULL CHECK(status IN ('DRAFT','SCHEDULED','OPEN','LOCKED','CLOSED')),
 max_households INTEGER NOT NULL DEFAULT 16 CHECK(max_households=16),
 admitted_count INTEGER NOT NULL DEFAULT 0 CHECK(admitted_count>=0 AND admitted_count<=16),
 synthetic_media INTEGER NOT NULL DEFAULT 1 CHECK(synthetic_media=1),
 live_sfu_bound INTEGER NOT NULL DEFAULT 0 CHECK(live_sfu_bound=0),
 scheduled_for INTEGER CHECK(scheduled_for IS NULL OR (typeof(scheduled_for)='integer' AND scheduled_for>=0)),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 updated_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS family_tv_room_memberships(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 room_id TEXT NOT NULL REFERENCES family_tv_rooms(id) ON DELETE RESTRICT,
 household_family_id TEXT NOT NULL REFERENCES family_spaces(id) ON DELETE RESTRICT,
 status TEXT NOT NULL CHECK(status IN ('INVITED','WAITING','ADMITTED','LEFT','REMOVED','DECLINED')),
 seat_number INTEGER CHECK(seat_number IS NULL OR (seat_number BETWEEN 1 AND 16)),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 updated_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(room_id,household_family_id)
);

CREATE TABLE IF NOT EXISTS family_tv_room_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN (
  'CREATE_ROOM','INVITE_HOUSEHOLD','REQUEST_JOIN','ADMIT_HOUSEHOLD',
  'REMOVE_HOUSEHOLD','LOCK_ROOM','CLOSE_ROOM'
 )),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=4000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id)
);

CREATE TRIGGER IF NOT EXISTS family_tv_room_command_immutable_update
BEFORE UPDATE ON family_tv_room_commands
BEGIN
  SELECT RAISE(ABORT,'FAMILY_TV_ROOM_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS family_tv_room_command_immutable_delete
BEFORE DELETE ON family_tv_room_commands
BEGIN
  SELECT RAISE(ABORT,'FAMILY_TV_ROOM_COMMAND_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS family_tv_room_host_status
ON family_tv_rooms(host_family_space_id,status);

CREATE INDEX IF NOT EXISTS family_tv_room_membership_room
ON family_tv_room_memberships(room_id,status);

CREATE INDEX IF NOT EXISTS family_tv_rooms_schema_v1
ON family_tv_rooms(id);
