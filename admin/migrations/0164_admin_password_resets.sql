CREATE TABLE IF NOT EXISTS admin_password_resets (
 subject TEXT PRIMARY KEY CHECK(length(subject)=36),
 required INTEGER NOT NULL DEFAULT 1 CHECK(required IN (0,1)),
 required_at TEXT NOT NULL DEFAULT(datetime('now')) CHECK(length(required_at)>=19),
 observed_updated_at TEXT CHECK(observed_updated_at IS NULL OR length(observed_updated_at)>=19),
 completed_at TEXT CHECK(completed_at IS NULL OR length(completed_at)>=19),
 CHECK(required=1 OR completed_at IS NOT NULL)
) WITHOUT ROWID;

CREATE INDEX IF NOT EXISTS admin_password_reset_required
 ON admin_password_resets(required,required_at);

CREATE INDEX IF NOT EXISTS admin_password_reset_schema_v1
 ON admin_password_resets(subject);
