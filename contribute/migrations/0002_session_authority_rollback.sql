-- Local rollback of 0002 only. Restore the 0001 session shape. Do not use on production.
PRAGMA foreign_keys = OFF;
DROP TRIGGER IF EXISTS role_binding_known_update;
DROP TRIGGER IF EXISTS role_binding_known;
DROP TRIGGER IF EXISTS session_team_binding;
DROP TRIGGER IF EXISTS session_applicant_binding;
DROP TRIGGER IF EXISTS session_admin_binding;

CREATE TABLE local_auth_sessions_v1 (
  id TEXT PRIMARY KEY,
  token_hash TEXT NOT NULL UNIQUE,
  actor_type TEXT NOT NULL CHECK (actor_type IN ('applicant', 'admin', 'team', 'reference')),
  subject TEXT NOT NULL,
  profile_id TEXT,
  applicant_id TEXT,
  team_id TEXT,
  role TEXT NOT NULL,
  assurance TEXT NOT NULL,
  auth_time TEXT NOT NULL,
  revoked INTEGER NOT NULL DEFAULT 0 CHECK (revoked IN (0, 1)),
  synthetic INTEGER NOT NULL CHECK (synthetic = 1),
  created_at TEXT NOT NULL
);

INSERT INTO local_auth_sessions_v1(
  id, token_hash, actor_type, subject, profile_id, applicant_id, team_id, role, assurance, auth_time, revoked, synthetic, created_at
)
SELECT
  id, token_hash, actor_type, subject, profile_id, applicant_id, team_id, role, assurance, auth_time, revoked, synthetic, created_at
FROM local_auth_sessions;

DROP TABLE local_auth_sessions;
ALTER TABLE local_auth_sessions_v1 RENAME TO local_auth_sessions;
CREATE INDEX sessions_subject ON local_auth_sessions(subject, revoked);
ALTER TABLE admin_profiles DROP COLUMN bootstrap_closed;
PRAGMA foreign_keys = ON;
