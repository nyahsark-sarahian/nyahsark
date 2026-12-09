CREATE TABLE IF NOT EXISTS family_spaces(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 display_name TEXT NOT NULL CHECK(length(display_name) BETWEEN 1 AND 160),
 creator_subject TEXT NOT NULL CHECK(length(creator_subject) BETWEEN 8 AND 120),
 status TEXT NOT NULL CHECK(status IN ('ACTIVE','SUSPENDED','CLOSED')),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS family_memberships(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 family_id TEXT NOT NULL REFERENCES family_spaces(id) ON DELETE RESTRICT,
 account_subject TEXT NOT NULL CHECK(length(account_subject) BETWEEN 8 AND 120),
 role TEXT NOT NULL CHECK(role IN ('ADMIN','MEMBER')),
 status TEXT NOT NULL CHECK(status IN ('ACTIVE','REVOKED')),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(family_id,account_subject)
);

CREATE TABLE IF NOT EXISTS family_invitations(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 family_id TEXT NOT NULL REFERENCES family_spaces(id) ON DELETE RESTRICT,
 inviter_subject TEXT NOT NULL CHECK(length(inviter_subject) BETWEEN 8 AND 120),
 invitee_subject TEXT NOT NULL CHECK(length(invitee_subject) BETWEEN 8 AND 120),
 role TEXT NOT NULL CHECK(role IN ('MEMBER')),
 status TEXT NOT NULL CHECK(status IN ('PENDING','ACCEPTED','DECLINED','EXPIRED','REVOKED')),
 expires_at INTEGER NOT NULL CHECK(typeof(expires_at)='integer' AND expires_at>0),
 token_hash TEXT NOT NULL UNIQUE CHECK(length(token_hash)=64 AND token_hash NOT GLOB '*[^0-9a-f]*'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS family_invitation_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 family_id TEXT NOT NULL REFERENCES family_spaces(id) ON DELETE RESTRICT,
 invitation_id TEXT REFERENCES family_invitations(id) ON DELETE RESTRICT,
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN ('CREATE_FAMILY','CREATE_INVITATION','ACCEPT_INVITATION')),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=4000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id)
);

CREATE TRIGGER IF NOT EXISTS family_invitation_command_immutable_update
BEFORE UPDATE ON family_invitation_commands
BEGIN
  SELECT RAISE(ABORT,'FAMILY_INVITATION_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS family_invitation_command_immutable_delete
BEFORE DELETE ON family_invitation_commands
BEGIN
  SELECT RAISE(ABORT,'FAMILY_INVITATION_COMMAND_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS family_membership_subject
ON family_memberships(account_subject,status);

CREATE INDEX IF NOT EXISTS family_invitation_invitee
ON family_invitations(invitee_subject,status,expires_at);

CREATE INDEX IF NOT EXISTS family_invitation_schema_v1
ON family_invitations(id);
