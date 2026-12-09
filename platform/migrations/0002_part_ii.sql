CREATE TABLE part_library (
  id TEXT PRIMARY KEY,
  part INTEGER NOT NULL CHECK (part BETWEEN 10 AND 50),
  title TEXT NOT NULL,
  body TEXT NOT NULL
);

CREATE TABLE part_entries (
  id TEXT PRIMARY KEY,
  part INTEGER NOT NULL CHECK (part BETWEEN 10 AND 50),
  user_id TEXT NOT NULL REFERENCES users(id),
  title TEXT NOT NULL,
  detail TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('stored_not_sent', 'queued_for_human', 'local_only')),
  sent INTEGER NOT NULL CHECK (sent = 0),
  created_at INTEGER NOT NULL
);
