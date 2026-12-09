CREATE TABLE IF NOT EXISTS family_reunion_expenses(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 reunion_id TEXT NOT NULL REFERENCES family_reunions(id) ON DELETE RESTRICT,
 family_id TEXT NOT NULL REFERENCES family_spaces(id) ON DELETE RESTRICT,
 recorded_by_subject TEXT NOT NULL CHECK(length(recorded_by_subject) BETWEEN 8 AND 120),
 label TEXT NOT NULL CHECK(length(label) BETWEEN 1 AND 160),
 amount_cents INTEGER NOT NULL CHECK(typeof(amount_cents)='integer' AND amount_cents>=1 AND amount_cents<=100000000),
 currency_code TEXT NOT NULL CHECK(currency_code GLOB '[A-Z][A-Z][A-Z]'),
 status TEXT NOT NULL CHECK(status IN ('RECORDED','DISTRIBUTED','CANCELLED')),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS family_reunion_expense_shares(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 expense_id TEXT NOT NULL REFERENCES family_reunion_expenses(id) ON DELETE RESTRICT,
 reunion_id TEXT NOT NULL REFERENCES family_reunions(id) ON DELETE RESTRICT,
 account_subject TEXT NOT NULL CHECK(length(account_subject) BETWEEN 8 AND 120),
 share_cents INTEGER NOT NULL CHECK(typeof(share_cents)='integer' AND share_cents>=0 AND share_cents<=100000000),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(expense_id,account_subject)
);

CREATE TABLE IF NOT EXISTS family_reunion_expense_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 family_id TEXT NOT NULL REFERENCES family_spaces(id) ON DELETE RESTRICT,
 reunion_id TEXT NOT NULL REFERENCES family_reunions(id) ON DELETE RESTRICT,
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN ('RECORD_EXPENSE','DISTRIBUTE_EXPENSE')),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=8000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id)
);

CREATE TRIGGER IF NOT EXISTS family_reunion_expense_command_immutable_update
BEFORE UPDATE ON family_reunion_expense_commands
BEGIN
  SELECT RAISE(ABORT,'FAMILY_REUNION_EXPENSE_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS family_reunion_expense_command_immutable_delete
BEFORE DELETE ON family_reunion_expense_commands
BEGIN
  SELECT RAISE(ABORT,'FAMILY_REUNION_EXPENSE_COMMAND_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS family_reunion_expense_reunion_status
ON family_reunion_expenses(reunion_id,status);

CREATE INDEX IF NOT EXISTS family_reunion_expense_schema_v1
ON family_reunion_expenses(id);
