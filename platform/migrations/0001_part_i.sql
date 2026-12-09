PRAGMA foreign_keys = ON;

CREATE TABLE feature_gates (
  name TEXT PRIMARY KEY,
  enabled INTEGER NOT NULL CHECK (enabled = 0)
);
INSERT INTO feature_gates(name, enabled) VALUES
  ('charges', 0),
  ('outbound', 0),
  ('hardware', 0),
  ('priest_contact', 0),
  ('payroll', 0),
  ('checkout', 0);

CREATE TRIGGER feature_gates_no_update BEFORE UPDATE ON feature_gates
BEGIN SELECT RAISE(ABORT, 'gates_immutable'); END;
CREATE TRIGGER feature_gates_no_delete BEFORE DELETE ON feature_gates
BEGIN SELECT RAISE(ABORT, 'gates_immutable'); END;

CREATE TABLE users (
  id TEXT PRIMARY KEY,
  label TEXT NOT NULL CHECK (length(label) BETWEEN 1 AND 80 AND instr(label, '@') = 0),
  station TEXT NOT NULL CHECK (station IN ('congregant', 'priest', 'sister', 'artisan', 'maker', 'family', 'seeker', 'orthodox', 'protestant', 'jewish', 'agnostic', 'other')),
  created_at INTEGER NOT NULL
);

CREATE TABLE sessions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id),
  token_hash TEXT NOT NULL UNIQUE,
  created_at INTEGER NOT NULL
);

CREATE TABLE parishes (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  city TEXT NOT NULL,
  region TEXT NOT NULL,
  country TEXT NOT NULL CHECK (length(country) = 2),
  mass_schedule TEXT NOT NULL,
  confession_schedule TEXT NOT NULL
);

CREATE TABLE memberships (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id),
  parish_id TEXT NOT NULL REFERENCES parishes(id),
  home INTEGER NOT NULL CHECK (home IN (0, 1)),
  created_at INTEGER NOT NULL,
  UNIQUE (user_id, parish_id)
);

CREATE TABLE funds (
  id TEXT PRIMARY KEY,
  parish_id TEXT NOT NULL REFERENCES parishes(id),
  name TEXT NOT NULL,
  goal_cents INTEGER NOT NULL CHECK (goal_cents >= 0),
  received_cents INTEGER NOT NULL CHECK (received_cents >= 0)
);

CREATE TABLE campaigns (
  id TEXT PRIMARY KEY,
  parish_id TEXT NOT NULL REFERENCES parishes(id),
  name TEXT NOT NULL,
  goal_cents INTEGER NOT NULL CHECK (goal_cents >= 0),
  pledged_cents INTEGER NOT NULL CHECK (pledged_cents >= 0),
  received_cents INTEGER NOT NULL CHECK (received_cents >= 0)
);

CREATE TABLE donations (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id),
  parish_id TEXT NOT NULL REFERENCES parishes(id),
  fund_id TEXT REFERENCES funds(id),
  campaign_id TEXT REFERENCES campaigns(id),
  amount_cents INTEGER NOT NULL CHECK (amount_cents > 0 AND amount_cents <= 100000000),
  cadence TEXT NOT NULL CHECK (cadence IN ('once', 'daily', 'weekly', 'monthly')),
  anonymous INTEGER NOT NULL CHECK (anonymous IN (0, 1)),
  donor_ref TEXT NOT NULL UNIQUE,
  status TEXT NOT NULL CHECK (status = 'pledged_not_charged'),
  executed INTEGER NOT NULL CHECK (executed = 0),
  created_at INTEGER NOT NULL
);

CREATE TABLE gift_schedules (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id),
  parish_id TEXT NOT NULL REFERENCES parishes(id),
  cadence TEXT NOT NULL CHECK (cadence IN ('daily', 'weekly', 'monthly')),
  amount_cents INTEGER NOT NULL CHECK (amount_cents > 0),
  active INTEGER NOT NULL CHECK (active IN (0, 1)),
  executed INTEGER NOT NULL CHECK (executed = 0),
  created_at INTEGER NOT NULL
);

CREATE TABLE giving_budgets (
  user_id TEXT NOT NULL REFERENCES users(id),
  year INTEGER NOT NULL,
  cap_cents INTEGER NOT NULL CHECK (cap_cents >= 0),
  PRIMARY KEY (user_id, year)
);

CREATE TABLE announcements (
  id TEXT PRIMARY KEY,
  parish_id TEXT NOT NULL REFERENCES parishes(id),
  title TEXT NOT NULL,
  body TEXT NOT NULL
);

CREATE TABLE preferences (
  user_id TEXT PRIMARY KEY REFERENCES users(id),
  announcements INTEGER NOT NULL CHECK (announcements IN (0, 1)),
  public_name INTEGER NOT NULL CHECK (public_name IN (0, 1))
);

CREATE TABLE memorials (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id),
  parish_id TEXT NOT NULL REFERENCES parishes(id),
  honoree TEXT NOT NULL,
  amount_cents INTEGER NOT NULL CHECK (amount_cents > 0),
  status TEXT NOT NULL CHECK (status = 'pledged_not_charged'),
  executed INTEGER NOT NULL CHECK (executed = 0),
  created_at INTEGER NOT NULL
);

CREATE TABLE legacy_inquiries (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id),
  kind TEXT NOT NULL CHECK (kind IN ('bequest', 'estate', 'cemetery')),
  note TEXT NOT NULL,
  created_at INTEGER NOT NULL
);

CREATE TABLE cemetery_resources (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  city TEXT NOT NULL,
  country TEXT NOT NULL
);

CREATE TABLE rosary_devices (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id),
  serial TEXT NOT NULL,
  lighting_intent TEXT NOT NULL CHECK (lighting_intent IN ('off', 'pray', 'group')),
  connected INTEGER NOT NULL CHECK (connected = 0),
  lighting_sent INTEGER NOT NULL CHECK (lighting_sent = 0),
  created_at INTEGER NOT NULL
);

CREATE TABLE prayer_groups (
  id TEXT PRIMARY KEY,
  owner_id TEXT NOT NULL REFERENCES users(id),
  name TEXT NOT NULL,
  kind TEXT NOT NULL CHECK (kind IN ('private', 'parish'))
);

CREATE TABLE prayer_sessions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id),
  group_id TEXT REFERENCES prayer_groups(id),
  mystery TEXT NOT NULL CHECK (mystery IN ('joyful', 'sorrowful', 'glorious', 'luminous')),
  created_at INTEGER NOT NULL
);

CREATE TABLE prayer_reminders (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id),
  when_label TEXT NOT NULL,
  delivered INTEGER NOT NULL CHECK (delivered = 0),
  created_at INTEGER NOT NULL
);

CREATE TABLE prayer_participation (
  id TEXT PRIMARY KEY,
  region TEXT NOT NULL,
  fixture_count INTEGER NOT NULL CHECK (fixture_count >= 0),
  live INTEGER NOT NULL CHECK (live = 0)
);

CREATE TABLE mercy_requests (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id),
  kind TEXT NOT NULL,
  for_other INTEGER NOT NULL CHECK (for_other IN (0, 1)),
  urgent INTEGER NOT NULL CHECK (urgent IN (0, 1)),
  detail TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('submitted', 'scheduled_local', 'completed_local')),
  contacted INTEGER NOT NULL CHECK (contacted = 0),
  created_at INTEGER NOT NULL
);

CREATE TABLE prayer_intentions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id),
  body TEXT NOT NULL,
  created_at INTEGER NOT NULL
);

CREATE TABLE mercy_works (
  id TEXT PRIMARY KEY,
  set_name TEXT NOT NULL CHECK (set_name IN ('corporal', 'spiritual')),
  title TEXT NOT NULL
);

CREATE TABLE volunteer_signups (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id),
  work_id TEXT NOT NULL REFERENCES mercy_works(id),
  created_at INTEGER NOT NULL
);

CREATE TABLE testimonies (
  id TEXT PRIMARY KEY,
  role TEXT NOT NULL,
  subject TEXT NOT NULL,
  title TEXT NOT NULL,
  body TEXT NOT NULL
);

CREATE TABLE theology_questions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id),
  body TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status = 'queued_for_human'),
  created_at INTEGER NOT NULL
);

CREATE TABLE families (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  invite_code TEXT NOT NULL UNIQUE,
  owner_id TEXT NOT NULL REFERENCES users(id)
);

CREATE TABLE family_members (
  id TEXT PRIMARY KEY,
  family_id TEXT NOT NULL REFERENCES families(id),
  user_id TEXT REFERENCES users(id),
  display TEXT NOT NULL,
  relation TEXT NOT NULL,
  parent_member_id TEXT REFERENCES family_members(id),
  memorial INTEGER NOT NULL CHECK (memorial IN (0, 1))
);

CREATE TABLE family_media (
  id TEXT PRIMARY KEY,
  family_id TEXT NOT NULL REFERENCES families(id),
  kind TEXT NOT NULL CHECK (kind IN ('photo', 'video', 'record', 'youtube_unlisted')),
  title TEXT NOT NULL,
  pointer TEXT NOT NULL
);

CREATE TABLE family_events (
  id TEXT PRIMARY KEY,
  family_id TEXT NOT NULL REFERENCES families(id),
  title TEXT NOT NULL,
  event_date TEXT NOT NULL
);

CREATE TABLE family_rsvps (
  id TEXT PRIMARY KEY,
  event_id TEXT NOT NULL REFERENCES family_events(id),
  user_id TEXT NOT NULL REFERENCES users(id),
  answer TEXT NOT NULL CHECK (answer IN ('yes', 'no', 'maybe')),
  UNIQUE (event_id, user_id)
);

CREATE TABLE family_expenses (
  id TEXT PRIMARY KEY,
  event_id TEXT NOT NULL REFERENCES family_events(id),
  title TEXT NOT NULL,
  amount_cents INTEGER NOT NULL CHECK (amount_cents > 0),
  share_cents INTEGER NOT NULL,
  remainder_cents INTEGER NOT NULL,
  executed INTEGER NOT NULL CHECK (executed = 0)
);

CREATE TABLE family_posts (
  id TEXT PRIMARY KEY,
  family_id TEXT NOT NULL REFERENCES families(id),
  user_id TEXT NOT NULL REFERENCES users(id),
  body TEXT NOT NULL,
  created_at INTEGER NOT NULL
);

CREATE TABLE family_comments (
  id TEXT PRIMARY KEY,
  post_id TEXT NOT NULL REFERENCES family_posts(id),
  user_id TEXT NOT NULL REFERENCES users(id),
  body TEXT NOT NULL
);

CREATE TABLE family_ballots (
  id TEXT PRIMARY KEY,
  family_id TEXT NOT NULL REFERENCES families(id),
  question TEXT NOT NULL,
  period TEXT NOT NULL
);

CREATE TABLE family_votes (
  id TEXT PRIMARY KEY,
  ballot_id TEXT NOT NULL REFERENCES family_ballots(id),
  user_id TEXT NOT NULL REFERENCES users(id),
  choice TEXT NOT NULL,
  UNIQUE (ballot_id, user_id)
);

CREATE TABLE products (
  id TEXT PRIMARY KEY,
  seller_kind TEXT NOT NULL CHECK (seller_kind IN ('owned', 'maker', 'artisan')),
  seller_label TEXT NOT NULL,
  category TEXT NOT NULL,
  saint TEXT NOT NULL,
  title TEXT NOT NULL,
  price_cents INTEGER NOT NULL CHECK (price_cents >= 0),
  lead_time TEXT NOT NULL,
  customizable INTEGER NOT NULL CHECK (customizable IN (0, 1)),
  purchasable INTEGER NOT NULL CHECK (purchasable = 0)
);

CREATE TABLE cart_lines (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id),
  product_id TEXT NOT NULL REFERENCES products(id),
  quantity INTEGER NOT NULL CHECK (quantity BETWEEN 1 AND 20),
  UNIQUE (user_id, product_id)
);

CREATE TABLE orders (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id),
  total_cents INTEGER NOT NULL CHECK (total_cents >= 0),
  status TEXT NOT NULL CHECK (status = 'intent_not_charged'),
  checkout_activated INTEGER NOT NULL CHECK (checkout_activated = 0),
  created_at INTEGER NOT NULL
);

CREATE TABLE order_lines (
  id TEXT PRIMARY KEY,
  order_id TEXT NOT NULL REFERENCES orders(id),
  product_id TEXT NOT NULL REFERENCES products(id),
  seller_label TEXT NOT NULL,
  quantity INTEGER NOT NULL,
  amount_cents INTEGER NOT NULL
);

CREATE TABLE shipments (
  id TEXT PRIMARY KEY,
  order_id TEXT NOT NULL REFERENCES orders(id),
  status TEXT NOT NULL CHECK (status = 'not_shipped')
);

CREATE TABLE support_tickets (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id),
  topic TEXT NOT NULL,
  body TEXT NOT NULL,
  sent INTEGER NOT NULL CHECK (sent = 0),
  created_at INTEGER NOT NULL
);

CREATE TABLE artisan_profiles (
  user_id TEXT PRIMARY KEY REFERENCES users(id),
  abilities TEXT NOT NULL,
  coach_label TEXT NOT NULL
);

CREATE TABLE skill_assessments (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id),
  summary TEXT NOT NULL,
  created_at INTEGER NOT NULL
);

CREATE TABLE artisan_assignments (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id),
  title TEXT NOT NULL,
  steps TEXT NOT NULL,
  progress INTEGER NOT NULL CHECK (progress BETWEEN 0 AND 100)
);

CREATE TABLE work_hours (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id),
  minutes INTEGER NOT NULL CHECK (minutes > 0 AND minutes <= 1440),
  work_date TEXT NOT NULL
);

CREATE TABLE earnings (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id),
  amount_cents INTEGER NOT NULL CHECK (amount_cents >= 0),
  status TEXT NOT NULL CHECK (status = 'recorded_not_paid'),
  created_at INTEGER NOT NULL
);

CREATE TABLE maker_shops (
  user_id TEXT PRIMARY KEY REFERENCES users(id),
  shop_name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE
);

CREATE TABLE wholesale_requests (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id),
  shop_slug TEXT NOT NULL,
  note TEXT NOT NULL,
  created_at INTEGER NOT NULL
);

CREATE TABLE service_categories (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  subcategory TEXT NOT NULL
);

CREATE TABLE assistance_requests (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id),
  category_id TEXT NOT NULL REFERENCES service_categories(id),
  for_other INTEGER NOT NULL CHECK (for_other IN (0, 1)),
  detail TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('submitted', 'scheduled_local', 'completed_local')),
  assignee_label TEXT NOT NULL,
  contacted INTEGER NOT NULL CHECK (contacted = 0),
  created_at INTEGER NOT NULL
);

CREATE TABLE appointments (
  id TEXT PRIMARY KEY,
  request_id TEXT NOT NULL REFERENCES assistance_requests(id),
  when_label TEXT NOT NULL
);

CREATE TABLE vault_projects (
  id TEXT PRIMARY KEY,
  owner_id TEXT NOT NULL REFERENCES users(id),
  name TEXT NOT NULL
);

CREATE TABLE vault_members (
  project_id TEXT NOT NULL REFERENCES vault_projects(id),
  user_id TEXT NOT NULL REFERENCES users(id),
  PRIMARY KEY (project_id, user_id)
);

CREATE TABLE vault_folders (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL REFERENCES vault_projects(id),
  name TEXT NOT NULL
);

CREATE TABLE vault_documents (
  id TEXT PRIMARY KEY,
  folder_id TEXT NOT NULL REFERENCES vault_folders(id),
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  version INTEGER NOT NULL CHECK (version >= 1),
  approval TEXT NOT NULL CHECK (approval IN ('pending', 'approved_local', 'rejected_local')),
  archived INTEGER NOT NULL CHECK (archived IN (0, 1)),
  updated_at INTEGER NOT NULL
);
