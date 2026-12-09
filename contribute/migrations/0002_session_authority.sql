-- Local schema correction for session expiry, purpose, and role binding.
-- Apply after 0001. Do not apply twice. Production remains out of scope.
PRAGMA foreign_keys = OFF;

ALTER TABLE admin_profiles ADD COLUMN bootstrap_closed INTEGER NOT NULL DEFAULT 0 CHECK (bootstrap_closed IN (0, 1));

CREATE TABLE local_auth_sessions_v2 (
  id TEXT PRIMARY KEY,
  token_hash TEXT NOT NULL UNIQUE,
  actor_type TEXT NOT NULL CHECK (actor_type IN ('applicant', 'admin', 'team', 'reference')),
  subject TEXT NOT NULL,
  profile_id TEXT REFERENCES admin_profiles(id),
  applicant_id TEXT REFERENCES applicants(id),
  team_id TEXT REFERENCES teams(id),
  role TEXT NOT NULL CHECK (role IN (
    'public_visitor', 'applicant', 'reference_verifier', 'approved_contributor',
    'team_contributor', 'team_lead', 'skills_reviewer', 'identity_compliance_reviewer',
    'legal_template_administrator', 'privacy_officer', 'project_manager', 'superadmin',
    'security_auditor', 'read_only_auditor', 'legacy_catalog_administrator'
  )),
  assurance TEXT NOT NULL CHECK (assurance IN ('email_session', 'aal1_password', 'aal2_totp', 'sandbox')),
  auth_time TEXT NOT NULL,
  purpose TEXT NOT NULL CHECK (purpose IN (
    'applicant_access', 'bootstrap_password', 'bootstrap_mfa', 'bootstrap_recovery',
    'bootstrap_notice', 'admin_access', 'team_access', 'reference_access'
  )),
  expires_at TEXT NOT NULL,
  idle_expires_at TEXT NOT NULL,
  last_seen_at TEXT NOT NULL,
  single_use INTEGER NOT NULL CHECK (single_use IN (0, 1)),
  use_count INTEGER NOT NULL DEFAULT 0 CHECK (use_count >= 0),
  revoked INTEGER NOT NULL DEFAULT 0 CHECK (revoked IN (0, 1)),
  synthetic INTEGER NOT NULL CHECK (synthetic = 1),
  created_at TEXT NOT NULL
);

INSERT INTO local_auth_sessions_v2(
  id, token_hash, actor_type, subject, profile_id, applicant_id, team_id, role, assurance, auth_time,
  purpose, expires_at, idle_expires_at, last_seen_at, single_use, use_count, revoked, synthetic, created_at
)
SELECT
  id, token_hash, actor_type, subject, profile_id, applicant_id, team_id, role, assurance, auth_time,
  CASE actor_type
    WHEN 'admin' THEN 'admin_access'
    WHEN 'team' THEN 'team_access'
    WHEN 'reference' THEN 'reference_access'
    ELSE 'applicant_access'
  END,
  auth_time,
  auth_time,
  created_at,
  0,
  0,
  revoked,
  synthetic,
  created_at
FROM local_auth_sessions;

DROP TABLE local_auth_sessions;
ALTER TABLE local_auth_sessions_v2 RENAME TO local_auth_sessions;
CREATE INDEX sessions_subject ON local_auth_sessions(subject, revoked);

CREATE TRIGGER session_admin_binding BEFORE INSERT ON local_auth_sessions
WHEN NEW.actor_type = 'admin' AND (
  NEW.profile_id IS NULL
  OR (SELECT provider_subject FROM admin_profiles WHERE id = NEW.profile_id) IS NOT NEW.subject
)
BEGIN SELECT RAISE(ABORT, 'subject_profile_mismatch'); END;

CREATE TRIGGER session_applicant_binding BEFORE INSERT ON local_auth_sessions
WHEN NEW.actor_type = 'applicant' AND (
  NEW.applicant_id IS NULL
  OR NEW.role != 'applicant'
  OR (SELECT provider_subject FROM applicants WHERE id = NEW.applicant_id) IS NOT NEW.subject
)
BEGIN SELECT RAISE(ABORT, 'subject_profile_mismatch'); END;

CREATE TRIGGER session_team_binding BEFORE INSERT ON local_auth_sessions
WHEN NEW.actor_type = 'team' AND NOT EXISTS (
  SELECT 1 FROM team_memberships
  WHERE team_id = NEW.team_id AND provider_subject = NEW.subject AND role = NEW.role AND status = 'sandbox_nonproductive'
)
BEGIN SELECT RAISE(ABORT, 'subject_profile_mismatch'); END;

CREATE TRIGGER role_binding_known BEFORE INSERT ON admin_role_bindings
WHEN NEW.role NOT IN (
  'public_visitor', 'applicant', 'reference_verifier', 'approved_contributor',
  'team_contributor', 'team_lead', 'skills_reviewer', 'identity_compliance_reviewer',
  'legal_template_administrator', 'privacy_officer', 'project_manager', 'superadmin',
  'security_auditor', 'read_only_auditor', 'legacy_catalog_administrator'
)
BEGIN SELECT RAISE(ABORT, 'unknown_role'); END;

CREATE TRIGGER role_binding_known_update BEFORE UPDATE OF role ON admin_role_bindings
WHEN NEW.role NOT IN (
  'public_visitor', 'applicant', 'reference_verifier', 'approved_contributor',
  'team_contributor', 'team_lead', 'skills_reviewer', 'identity_compliance_reviewer',
  'legal_template_administrator', 'privacy_officer', 'project_manager', 'superadmin',
  'security_auditor', 'read_only_auditor', 'legacy_catalog_administrator'
)
BEGIN SELECT RAISE(ABORT, 'unknown_role'); END;

PRAGMA foreign_keys = ON;
