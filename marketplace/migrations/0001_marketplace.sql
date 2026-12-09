CREATE TABLE feature_gates (
  gate_key TEXT PRIMARY KEY,
  enabled INTEGER NOT NULL CHECK (enabled = 0)
);

CREATE TABLE users (
  id TEXT PRIMARY KEY,
  subject TEXT NOT NULL UNIQUE CHECK (instr(subject, '@') = 0),
  display_label TEXT NOT NULL CHECK (instr(display_label, '@') = 0),
  status TEXT NOT NULL CHECK (status IN ('synthetic', 'disabled')),
  created_at INTEGER NOT NULL
);

CREATE TABLE role_grants (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id),
  role TEXT NOT NULL CHECK (role IN ('BUYER', 'MAKER', 'ADMIN', 'SUPERADMIN')),
  created_at INTEGER NOT NULL,
  UNIQUE (user_id, role)
);

CREATE TABLE role_change_events (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id),
  actor_user_id TEXT NOT NULL REFERENCES users(id),
  role TEXT NOT NULL CHECK (role IN ('BUYER', 'MAKER', 'ADMIN', 'SUPERADMIN')),
  action TEXT NOT NULL CHECK (action IN ('grant', 'revoke')),
  created_at INTEGER NOT NULL
);

CREATE TABLE mfa_status (
  user_id TEXT PRIMARY KEY REFERENCES users(id),
  totp_enrolled INTEGER NOT NULL CHECK (totp_enrolled IN (0, 1)),
  updated_at INTEGER NOT NULL
);

CREATE TABLE sessions (
  id TEXT PRIMARY KEY,
  token_hash TEXT NOT NULL UNIQUE,
  user_id TEXT NOT NULL REFERENCES users(id),
  assurance TEXT NOT NULL CHECK (assurance IN ('aal1', 'aal2')),
  auth_time INTEGER NOT NULL,
  expires_at INTEGER NOT NULL,
  last_seen_at INTEGER NOT NULL,
  revoked INTEGER NOT NULL CHECK (revoked IN (0, 1)),
  synthetic INTEGER NOT NULL CHECK (synthetic = 1),
  created_at INTEGER NOT NULL
);

CREATE TABLE maker_profiles (
  id TEXT PRIMARY KEY,
  owner_user_id TEXT NOT NULL UNIQUE REFERENCES users(id),
  shop_name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  bio TEXT NOT NULL,
  us_state TEXT NOT NULL CHECK (us_state IN (
    'AL','AK','AZ','AR','CA','CO','CT','DE','DC','FL','GA','HI','ID','IL','IN','IA','KS','KY','LA','ME',
    'MD','MA','MI','MN','MS','MO','MT','NE','NV','NH','NJ','NM','NY','NC','ND','OH','OK','OR','PA','RI',
    'SC','SD','TN','TX','UT','VT','VA','WA','WV','WI','WY','AS','GU','MP','PR','VI'
  )),
  country TEXT NOT NULL CHECK (country = 'US'),
  approval_state TEXT NOT NULL CHECK (approval_state IN ('pending', 'approved', 'suspended')),
  return_policy TEXT NOT NULL,
  connect_account_ref TEXT CHECK (connect_account_ref IS NULL OR connect_account_ref GLOB 'fixture_*'),
  catalog_exported INTEGER NOT NULL DEFAULT 0 CHECK (catalog_exported = 0),
  created_at INTEGER NOT NULL
);

CREATE TABLE maker_capability_snapshots (
  id TEXT PRIMARY KEY,
  maker_id TEXT NOT NULL REFERENCES maker_profiles(id),
  provider_account_ref TEXT CHECK (provider_account_ref IS NULL OR provider_account_ref GLOB 'fixture_*'),
  provider_event_id TEXT UNIQUE,
  provider_event_created INTEGER CHECK (provider_event_created IS NULL OR provider_event_created >= 0),
  charges_enabled INTEGER NOT NULL CHECK (charges_enabled IN (0, 1)),
  payouts_enabled INTEGER NOT NULL CHECK (payouts_enabled IN (0, 1)),
  requirements_block INTEGER NOT NULL CHECK (requirements_block IN (0, 1)),
  requirements_json TEXT NOT NULL DEFAULT '{}',
  application_status TEXT NOT NULL DEFAULT 'applied' CHECK (application_status IN ('applied', 'stale_ignored', 'equal_time_blocked')),
  source TEXT NOT NULL CHECK (source = 'verified_event'),
  created_at INTEGER NOT NULL
);

CREATE TABLE connect_onboarding_tokens (
  id TEXT PRIMARY KEY,
  maker_id TEXT NOT NULL REFERENCES maker_profiles(id),
  owner_user_id TEXT NOT NULL REFERENCES users(id),
  token_hash TEXT NOT NULL UNIQUE CHECK (length(token_hash) = 64),
  purpose TEXT NOT NULL CHECK (purpose = 'connect_onboarding'),
  lifecycle_state TEXT NOT NULL CHECK (lifecycle_state IN ('issued', 'consumed', 'expired', 'revoked')),
  return_path TEXT NOT NULL CHECK (return_path LIKE '/%'),
  expires_at INTEGER NOT NULL,
  consumed_at INTEGER,
  created_at INTEGER NOT NULL,
  CHECK (expires_at > created_at),
  CHECK (consumed_at IS NULL OR consumed_at >= created_at)
);

CREATE TABLE agreement_acceptances (
  id TEXT PRIMARY KEY,
  maker_id TEXT NOT NULL REFERENCES maker_profiles(id),
  version TEXT NOT NULL,
  acceptance_status TEXT NOT NULL CHECK (acceptance_status = 'synthetic_not_counsel_approved'),
  accepted_at INTEGER NOT NULL,
  UNIQUE (maker_id, version)
);

CREATE TABLE maker_balances (
  maker_id TEXT PRIMARY KEY REFERENCES maker_profiles(id),
  available_cents INTEGER NOT NULL CHECK (available_cents >= 0)
);

CREATE TABLE commission_policies (
  id TEXT PRIMARY KEY,
  version INTEGER NOT NULL UNIQUE,
  basis_points INTEGER NOT NULL CHECK (basis_points BETWEEN 0 AND 10000),
  flat_fee_cents INTEGER NOT NULL CHECK (flat_fee_cents >= 0),
  cap_cents INTEGER CHECK (cap_cents IS NULL OR cap_cents >= 0),
  fee_bearer TEXT NOT NULL CHECK (fee_bearer IN ('maker', 'buyer', 'platform')),
  calculation_base TEXT NOT NULL CHECK (calculation_base IN ('merchandise_only', 'merchandise_plus_shipping')),
  rounding TEXT NOT NULL CHECK (rounding = 'half_up'),
  status TEXT NOT NULL CHECK (status IN ('draft', 'approved', 'effective', 'retired', 'fixture_effective_not_approved')),
  effective_at INTEGER,
  created_at INTEGER NOT NULL
);

CREATE TABLE commission_overrides (
  id TEXT PRIMARY KEY,
  maker_id TEXT NOT NULL REFERENCES maker_profiles(id),
  policy_version INTEGER NOT NULL,
  basis_points INTEGER NOT NULL CHECK (basis_points BETWEEN 0 AND 10000),
  flat_fee_cents INTEGER NOT NULL CHECK (flat_fee_cents >= 0),
  cap_cents INTEGER CHECK (cap_cents IS NULL OR cap_cents >= 0),
  fee_bearer TEXT NOT NULL DEFAULT 'maker' CHECK (fee_bearer IN ('maker', 'buyer', 'platform')),
  calculation_base TEXT NOT NULL DEFAULT 'merchandise_plus_shipping' CHECK (calculation_base IN ('merchandise_only', 'merchandise_plus_shipping')),
  rounding TEXT NOT NULL DEFAULT 'half_up' CHECK (rounding = 'half_up'),
  status TEXT NOT NULL CHECK (status IN ('draft', 'approved', 'effective', 'retired', 'fixture_effective_not_approved')),
  effective_at INTEGER,
  created_at INTEGER NOT NULL
);

CREATE TABLE listings (
  id TEXT PRIMARY KEY,
  maker_id TEXT NOT NULL REFERENCES maker_profiles(id),
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT NOT NULL,
  devotional_notes TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('icon', 'statue', 'print', 'rosary', 'painting', 'liturgical')),
  publication_state TEXT NOT NULL CHECK (publication_state IN ('draft', 'published', 'withheld')),
  sale_state TEXT NOT NULL CHECK (sale_state IN ('available_to_buy', 'display_only', 'sold_out')),
  price_cents INTEGER NOT NULL CHECK (price_cents BETWEEN 1 AND 100000000),
  shipping_cents INTEGER NOT NULL CHECK (shipping_cents BETWEEN 0 AND 100000000),
  weight_grams INTEGER NOT NULL CHECK (weight_grams BETWEEN 1 AND 1000000),
  length_mm INTEGER NOT NULL CHECK (length_mm BETWEEN 1 AND 100000),
  width_mm INTEGER NOT NULL CHECK (width_mm BETWEEN 1 AND 100000),
  height_mm INTEGER NOT NULL CHECK (height_mm BETWEEN 1 AND 100000),
  quantity_available INTEGER NOT NULL CHECK (quantity_available BETWEEN 0 AND 100000),
  curation_rank INTEGER NOT NULL CHECK (curation_rank BETWEEN 1 AND 100000),
  condition_label TEXT NOT NULL,
  shipping_strategy TEXT NOT NULL CHECK (shipping_strategy = 'flat_synthetic'),
  catalog_exported INTEGER NOT NULL DEFAULT 0 CHECK (catalog_exported = 0),
  created_at INTEGER NOT NULL
);

CREATE TABLE listing_media (
  id TEXT PRIMARY KEY,
  listing_id TEXT NOT NULL REFERENCES listings(id),
  path TEXT NOT NULL CHECK (path LIKE '/media/synthetic/%'),
  alt_text TEXT NOT NULL,
  sort_order INTEGER NOT NULL,
  UNIQUE (listing_id, sort_order)
);

CREATE TABLE listing_compliance (
  id TEXT PRIMARY KEY,
  listing_id TEXT NOT NULL REFERENCES listings(id),
  decision TEXT NOT NULL CHECK (decision IN ('pending', 'approved', 'rejected')),
  created_at INTEGER NOT NULL
);

CREATE TABLE listing_state_events (
  id TEXT PRIMARY KEY,
  listing_id TEXT NOT NULL REFERENCES listings(id),
  actor_user_id TEXT NOT NULL REFERENCES users(id),
  from_state TEXT NOT NULL,
  to_state TEXT NOT NULL,
  created_at INTEGER NOT NULL
);

CREATE TABLE listing_activation_authorizations (
  id TEXT PRIMARY KEY,
  listing_id TEXT NOT NULL REFERENCES listings(id),
  actor_user_id TEXT NOT NULL REFERENCES users(id),
  authorization_kind TEXT NOT NULL CHECK (authorization_kind = 'synthetic_seed'),
  permission TEXT NOT NULL CHECK (permission = 'maker.listings.activate'),
  consumed_at INTEGER,
  created_at INTEGER NOT NULL,
  UNIQUE (listing_id, authorization_kind, created_at)
);

CREATE TABLE orders (
  id TEXT PRIMARY KEY,
  buyer_user_id TEXT NOT NULL REFERENCES users(id),
  currency TEXT NOT NULL CHECK (currency = 'USD'),
  merchandise_cents INTEGER NOT NULL CHECK (merchandise_cents >= 0),
  shipping_cents INTEGER NOT NULL CHECK (shipping_cents >= 0),
  tax_cents INTEGER NOT NULL CHECK (tax_cents >= 0),
  commission_cents INTEGER NOT NULL CHECK (commission_cents >= 0),
  total_cents INTEGER NOT NULL CHECK (total_cents >= 0),
  payment_status TEXT NOT NULL CHECK (payment_status IN ('pending', 'delayed', 'confirmed', 'failed', 'refund_recorded', 'disputed', 'manual_review')),
  transfer_group TEXT NOT NULL UNIQUE,
  release_at INTEGER NOT NULL,
  checkout_activated INTEGER NOT NULL CHECK (checkout_activated = 0),
  created_at INTEGER NOT NULL
);

CREATE TABLE suborders (
  id TEXT PRIMARY KEY,
  order_id TEXT NOT NULL REFERENCES orders(id),
  maker_id TEXT NOT NULL REFERENCES maker_profiles(id),
  merchandise_cents INTEGER NOT NULL CHECK (merchandise_cents >= 0),
  shipping_cents INTEGER NOT NULL CHECK (shipping_cents >= 0),
  tax_cents INTEGER NOT NULL CHECK (tax_cents >= 0),
  commission_cents INTEGER NOT NULL CHECK (commission_cents >= 0),
  transfer_cents INTEGER NOT NULL CHECK (transfer_cents >= 0),
  currency TEXT NOT NULL CHECK (currency = 'USD'),
  transfer_status TEXT NOT NULL CHECK (transfer_status IN ('not_scheduled', 'scheduled', 'transferred', 'reversal_required', 'partially_reversed', 'reversed', 'manual_review')),
  policy_version INTEGER NOT NULL,
  created_at INTEGER NOT NULL
);

CREATE TABLE order_snapshots (
  id TEXT PRIMARY KEY,
  order_id TEXT NOT NULL REFERENCES orders(id),
  suborder_id TEXT REFERENCES suborders(id),
  kind TEXT NOT NULL CHECK (kind IN ('product', 'shipping', 'tax', 'commission', 'policy', 'payout_estimate', 'address')),
  payload_json TEXT NOT NULL,
  created_at INTEGER NOT NULL
);

CREATE TABLE shipping_addresses (
  id TEXT PRIMARY KEY,
  buyer_user_id TEXT NOT NULL REFERENCES users(id),
  order_id TEXT REFERENCES orders(id),
  quote_id TEXT REFERENCES quotes(id),
  checkout_attempt_id TEXT REFERENCES checkout_attempts(id),
  field_name TEXT NOT NULL CHECK (field_name = 'shipping_address'),
  purpose TEXT NOT NULL CHECK (purpose IN ('checkout_shipping', 'order_shipping', 'return_shipping')),
  lifecycle_state TEXT NOT NULL CHECK (lifecycle_state IN ('active', 'retained', 'anonymized', 'deleted')),
  jurisdiction TEXT CHECK (jurisdiction IS NULL OR jurisdiction IN (
    'AL','AK','AZ','AR','CA','CO','CT','DE','DC','FL','GA','HI','ID','IL','IN','IA','KS','KY','LA','ME',
    'MD','MA','MI','MN','MS','MO','MT','NE','NV','NH','NJ','NM','NY','NC','ND','OH','OK','OR','PA','RI',
    'SC','SD','TN','TX','UT','VT','VA','WA','WV','WI','WY','AS','GU','MP','PR','VI'
  )),
  envelope_json TEXT NOT NULL,
  retention_until INTEGER,
  deleted_at INTEGER,
  created_at INTEGER NOT NULL
);

CREATE TABLE address_lifecycle_events (
  id TEXT PRIMARY KEY,
  address_id TEXT NOT NULL,
  actor_user_id TEXT REFERENCES users(id),
  from_state TEXT,
  to_state TEXT NOT NULL CHECK (to_state IN ('active', 'retained', 'anonymized', 'deleted')),
  reason TEXT NOT NULL,
  details_json TEXT NOT NULL DEFAULT '{}',
  created_at INTEGER NOT NULL
);

CREATE TABLE carts (
  id TEXT PRIMARY KEY,
  buyer_user_id TEXT REFERENCES users(id),
  status TEXT NOT NULL CHECK (status IN ('active', 'checkout_blocked', 'converted', 'abandoned')),
  jurisdiction TEXT CHECK (jurisdiction IS NULL OR jurisdiction IN (
    'AL','AK','AZ','AR','CA','CO','CT','DE','DC','FL','GA','HI','ID','IL','IN','IA','KS','KY','LA','ME',
    'MD','MA','MI','MN','MS','MO','MT','NE','NV','NH','NJ','NM','NY','NC','ND','OH','OK','OR','PA','RI',
    'SC','SD','TN','TX','UT','VT','VA','WA','WV','WI','WY','AS','GU','MP','PR','VI'
  )),
  address_id TEXT REFERENCES shipping_addresses(id),
  request_hash TEXT CHECK (request_hash IS NULL OR length(request_hash) = 64),
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

CREATE TABLE cart_lines (
  id TEXT PRIMARY KEY,
  cart_id TEXT NOT NULL REFERENCES carts(id) ON DELETE CASCADE,
  listing_id TEXT NOT NULL REFERENCES listings(id),
  quantity INTEGER NOT NULL CHECK (quantity BETWEEN 1 AND 20),
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  UNIQUE (cart_id, listing_id)
);

CREATE TABLE inventory_reservation_requests (
  id TEXT PRIMARY KEY,
  idempotency_key TEXT NOT NULL UNIQUE,
  buyer_user_id TEXT NOT NULL REFERENCES users(id),
  request_hash TEXT NOT NULL CHECK (length(request_hash) = 64),
  created_at INTEGER NOT NULL
);

CREATE TABLE inventory_reservations (
  id TEXT PRIMARY KEY,
  request_id TEXT NOT NULL REFERENCES inventory_reservation_requests(id),
  listing_id TEXT NOT NULL REFERENCES listings(id),
  buyer_user_id TEXT NOT NULL REFERENCES users(id),
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  idempotency_key TEXT NOT NULL UNIQUE,
  state TEXT NOT NULL CHECK (state IN ('active', 'released')),
  created_at INTEGER NOT NULL
);

CREATE TABLE quotes (
  id TEXT PRIMARY KEY,
  buyer_user_id TEXT NOT NULL REFERENCES users(id),
  request_hash TEXT NOT NULL CHECK (length(request_hash) = 64),
  jurisdiction TEXT CHECK (jurisdiction IS NULL OR jurisdiction IN (
    'AL','AK','AZ','AR','CA','CO','CT','DE','DC','FL','GA','HI','ID','IL','IN','IA','KS','KY','LA','ME',
    'MD','MA','MI','MN','MS','MO','MT','NE','NV','NH','NJ','NM','NY','NC','ND','OH','OK','OR','PA','RI',
    'SC','SD','TN','TX','UT','VT','VA','WA','WV','WI','WY','AS','GU','MP','PR','VI'
  )),
  address_id TEXT REFERENCES shipping_addresses(id),
  payload_json TEXT NOT NULL,
  created_at INTEGER NOT NULL
);

CREATE TABLE checkout_attempts (
  id TEXT PRIMARY KEY,
  idempotency_key TEXT NOT NULL UNIQUE,
  buyer_user_id TEXT NOT NULL REFERENCES users(id),
  request_hash TEXT NOT NULL CHECK (length(request_hash) = 64),
  quote_id TEXT NOT NULL REFERENCES quotes(id),
  address_id TEXT REFERENCES shipping_addresses(id),
  jurisdiction TEXT CHECK (jurisdiction IS NULL OR jurisdiction IN (
    'AL','AK','AZ','AR','CA','CO','CT','DE','DC','FL','GA','HI','ID','IL','IN','IA','KS','KY','LA','ME',
    'MD','MA','MI','MN','MS','MO','MT','NE','NV','NH','NJ','NM','NY','NC','ND','OH','OK','OR','PA','RI',
    'SC','SD','TN','TX','UT','VT','VA','WA','WV','WI','WY','AS','GU','MP','PR','VI'
  )),
  status TEXT NOT NULL CHECK (status = 'blocked_checkout_gate'),
  contract_json TEXT NOT NULL,
  created_at INTEGER NOT NULL
);

CREATE TABLE payment_ledger (
  id TEXT PRIMARY KEY,
  order_id TEXT NOT NULL REFERENCES orders(id),
  event_id TEXT NOT NULL,
  status TEXT NOT NULL,
  amount_cents INTEGER NOT NULL CHECK (amount_cents >= 0),
  currency TEXT NOT NULL CHECK (currency = 'USD'),
  created_at INTEGER NOT NULL
);

CREATE TABLE transfer_ledger (
  id TEXT PRIMARY KEY,
  suborder_id TEXT NOT NULL REFERENCES suborders(id),
  event_id TEXT,
  provider_transfer_id TEXT UNIQUE,
  provider_reversal_id TEXT UNIQUE,
  expected_destination TEXT,
  expected_source_charge TEXT,
  expected_transfer_group TEXT,
  amount_cents INTEGER NOT NULL CHECK (amount_cents >= 0),
  currency TEXT NOT NULL CHECK (currency = 'USD'),
  idempotency_key TEXT NOT NULL UNIQUE,
  adapter TEXT NOT NULL CHECK (adapter = 'local_mock'),
  executed INTEGER NOT NULL CHECK (executed = 0),
  status TEXT NOT NULL,
  contract_json TEXT NOT NULL,
  created_at INTEGER NOT NULL
);

CREATE TABLE refund_ledger (
  id TEXT PRIMARY KEY,
  suborder_id TEXT NOT NULL REFERENCES suborders(id),
  actor_user_id TEXT REFERENCES users(id),
  idempotency_key TEXT NOT NULL UNIQUE,
  request_hash TEXT NOT NULL CHECK (length(request_hash) = 64),
  provider_refund_id TEXT UNIQUE,
  provider_event_id TEXT,
  merchandise_cents INTEGER NOT NULL CHECK (merchandise_cents >= 0),
  shipping_cents INTEGER NOT NULL CHECK (shipping_cents >= 0),
  tax_cents INTEGER NOT NULL CHECK (tax_cents >= 0),
  commission_refund_cents INTEGER NOT NULL CHECK (commission_refund_cents >= 0),
  reversal_cents INTEGER NOT NULL CHECK (reversal_cents >= 0),
  status TEXT NOT NULL CHECK (status IN ('planned', 'manual_review', 'cancelled', 'reconciled')),
  adapter TEXT NOT NULL CHECK (adapter = 'local_mock'),
  executed INTEGER NOT NULL CHECK (executed = 0),
  created_at INTEGER NOT NULL
);

CREATE TABLE provider_order_bindings (
  id TEXT PRIMARY KEY,
  order_id TEXT NOT NULL UNIQUE REFERENCES orders(id),
  checkout_session_id TEXT UNIQUE,
  payment_intent_id TEXT UNIQUE,
  charge_id TEXT UNIQUE,
  amount_cents INTEGER NOT NULL CHECK (amount_cents >= 0),
  currency TEXT NOT NULL CHECK (currency = 'USD'),
  transfer_group TEXT NOT NULL,
  provider_event_id TEXT UNIQUE,
  created_at INTEGER NOT NULL
);

CREATE TABLE provider_expectations (
  id TEXT PRIMARY KEY,
  order_id TEXT NOT NULL UNIQUE REFERENCES orders(id),
  checkout_session_id TEXT NOT NULL UNIQUE,
  payment_intent_id TEXT NOT NULL UNIQUE,
  expected_charge_id TEXT NOT NULL UNIQUE,
  amount_cents INTEGER NOT NULL CHECK (amount_cents >= 0),
  currency TEXT NOT NULL CHECK (currency = 'USD'),
  transfer_group TEXT NOT NULL,
  adapter TEXT NOT NULL CHECK (adapter = 'local_mock'),
  executed INTEGER NOT NULL CHECK (executed = 0),
  created_at INTEGER NOT NULL
);

CREATE TABLE provider_reconciliations (
  id TEXT PRIMARY KEY,
  object_type TEXT NOT NULL CHECK (object_type IN ('checkout_session', 'payment_intent', 'charge', 'refund', 'transfer', 'transfer_reversal', 'payout', 'account')),
  provider_object_id TEXT NOT NULL,
  provider_event_id TEXT NOT NULL,
  provider_event_created INTEGER NOT NULL CHECK (provider_event_created >= 0),
  order_id TEXT REFERENCES orders(id),
  suborder_id TEXT REFERENCES suborders(id),
  related_provider_id TEXT,
  amount_cents INTEGER CHECK (amount_cents IS NULL OR amount_cents >= 0),
  currency TEXT CHECK (currency IS NULL OR currency = 'USD'),
  destination TEXT,
  source_charge TEXT,
  transfer_group TEXT,
  cumulative_amount_cents INTEGER CHECK (cumulative_amount_cents IS NULL OR cumulative_amount_cents >= 0),
  state TEXT NOT NULL CHECK (state IN ('matched', 'out_of_order', 'manual_review', 'duplicate')),
  reason TEXT NOT NULL,
  details_json TEXT NOT NULL,
  created_at INTEGER NOT NULL
);

CREATE UNIQUE INDEX provider_reconciliations_one_match
ON provider_reconciliations(object_type, provider_object_id)
WHERE state = 'matched';

CREATE TABLE dispute_ledger (
  id TEXT PRIMARY KEY,
  order_id TEXT NOT NULL REFERENCES orders(id),
  amount_cents INTEGER NOT NULL CHECK (amount_cents >= 0),
  exposure_cents INTEGER NOT NULL CHECK (exposure_cents >= 0),
  status TEXT NOT NULL CHECK (status = 'manual_review'),
  created_at INTEGER NOT NULL
);

CREATE TABLE fee_estimates (
  id TEXT PRIMARY KEY,
  order_id TEXT NOT NULL REFERENCES orders(id),
  amount_cents INTEGER NOT NULL CHECK (amount_cents >= 0),
  bearer TEXT NOT NULL CHECK (bearer IN ('maker', 'buyer', 'platform')),
  created_at INTEGER NOT NULL
);

CREATE TABLE webhook_events (
  id TEXT PRIMARY KEY,
  event_type TEXT NOT NULL,
  livemode INTEGER NOT NULL CHECK (livemode = 0),
  payload_hash TEXT NOT NULL,
  processing_status TEXT NOT NULL,
  summary_json TEXT NOT NULL,
  created_at INTEGER NOT NULL
);

CREATE TABLE ledger_entries (
  id TEXT PRIMARY KEY,
  batch_id TEXT NOT NULL,
  account TEXT NOT NULL,
  direction TEXT NOT NULL CHECK (direction IN ('debit', 'credit')),
  amount_cents INTEGER NOT NULL CHECK (amount_cents >= 0),
  currency TEXT NOT NULL CHECK (currency = 'USD'),
  status TEXT NOT NULL CHECK (status IN ('posted', 'memo_pending_accounting')),
  created_at INTEGER NOT NULL
);

CREATE TABLE fulfillments (
  id TEXT PRIMARY KEY,
  suborder_id TEXT NOT NULL REFERENCES suborders(id),
  maker_id TEXT NOT NULL REFERENCES maker_profiles(id),
  carrier TEXT NOT NULL CHECK (carrier = 'synthetic_post'),
  tracking_url TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('accepted', 'in_transit', 'delivered')),
  created_at INTEGER NOT NULL
);

CREATE TABLE return_cases (
  id TEXT PRIMARY KEY,
  order_id TEXT NOT NULL REFERENCES orders(id),
  suborder_id TEXT NOT NULL REFERENCES suborders(id),
  buyer_user_id TEXT NOT NULL REFERENCES users(id),
  reason TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('open', 'escalated', 'resolved')),
  maker_deadline INTEGER NOT NULL,
  escalation TEXT NOT NULL CHECK (escalation IN ('none', 'admin')),
  resolution TEXT,
  created_at INTEGER NOT NULL
);

CREATE TABLE notification_outbox (
  id TEXT PRIMARY KEY,
  topic TEXT NOT NULL,
  payload_json TEXT NOT NULL,
  delivery_state TEXT NOT NULL CHECK (delivery_state = 'disabled'),
  created_at INTEGER NOT NULL
);

CREATE TABLE tax_rules (
  id TEXT PRIMARY KEY,
  version INTEGER NOT NULL,
  state TEXT NOT NULL CHECK (state = 'US' OR state IN (
    'AL','AK','AZ','AR','CA','CO','CT','DE','DC','FL','GA','HI','ID','IL','IN','IA','KS','KY','LA','ME',
    'MD','MA','MI','MN','MS','MO','MT','NE','NV','NH','NJ','NM','NY','NC','ND','OH','OK','OR','PA','RI',
    'SC','SD','TN','TX','UT','VT','VA','WA','WV','WI','WY','AS','GU','MP','PR','VI'
  )),
  status TEXT NOT NULL CHECK (status = 'monitoring_aid_not_legal_determination'),
  threshold_cents INTEGER,
  threshold_transactions INTEGER,
  shipping_taxable TEXT NOT NULL CHECK (shipping_taxable = 'unresolved'),
  registration_status TEXT NOT NULL CHECK (registration_status IN ('not_registered', 'registration_pending', 'registered', 'fixture_unresolved')),
  registration_reference TEXT,
  rule_source TEXT NOT NULL CHECK (rule_source = 'fixture_review_required'),
  effective_at INTEGER NOT NULL,
  expires_at INTEGER,
  created_at INTEGER NOT NULL
);

CREATE TABLE synthetic_tax_rates (
  state TEXT PRIMARY KEY CHECK (state IN (
    'AL','AK','AZ','AR','CA','CO','CT','DE','DC','FL','GA','HI','ID','IL','IN','IA','KS','KY','LA','ME',
    'MD','MA','MI','MN','MS','MO','MT','NE','NV','NH','NJ','NM','NY','NC','ND','OH','OK','OR','PA','RI',
    'SC','SD','TN','TX','UT','VT','VA','WA','WV','WI','WY','AS','GU','MP','PR','VI'
  )),
  basis_points INTEGER NOT NULL CHECK (basis_points BETWEEN 0 AND 10000),
  status TEXT NOT NULL CHECK (status = 'fixture_not_a_registration')
);

CREATE TABLE tax_facts (
  id TEXT PRIMARY KEY,
  order_id TEXT NOT NULL REFERENCES orders(id),
  state TEXT NOT NULL CHECK (state IN (
    'AL','AK','AZ','AR','CA','CO','CT','DE','DC','FL','GA','HI','ID','IL','IN','IA','KS','KY','LA','ME',
    'MD','MA','MI','MN','MS','MO','MT','NE','NV','NH','NJ','NM','NY','NC','ND','OH','OK','OR','PA','RI',
    'SC','SD','TN','TX','UT','VT','VA','WA','WV','WI','WY','AS','GU','MP','PR','VI'
  )),
  label TEXT NOT NULL,
  taxable_cents INTEGER NOT NULL CHECK (taxable_cents >= 0),
  shipping_cents INTEGER NOT NULL DEFAULT 0 CHECK (shipping_cents >= 0),
  tax_cents INTEGER NOT NULL CHECK (tax_cents >= 0),
  rule_version INTEGER NOT NULL DEFAULT 1,
  rule_effective_at INTEGER NOT NULL DEFAULT 0,
  registration_status TEXT NOT NULL DEFAULT 'fixture_unresolved' CHECK (registration_status IN ('not_registered', 'registration_pending', 'registered', 'fixture_unresolved')),
  currency TEXT NOT NULL CHECK (currency = 'USD'),
  created_at INTEGER NOT NULL
);

CREATE TABLE audit_events (
  id TEXT PRIMARY KEY,
  actor_user_id TEXT,
  action TEXT NOT NULL,
  subject TEXT NOT NULL,
  details_json TEXT NOT NULL,
  created_at INTEGER NOT NULL
);

CREATE TRIGGER gates_no_update BEFORE UPDATE ON feature_gates
BEGIN SELECT RAISE(ABORT, 'gate_immutable'); END;
CREATE TRIGGER gates_no_delete BEFORE DELETE ON feature_gates
BEGIN SELECT RAISE(ABORT, 'gate_immutable'); END;

CREATE TRIGGER agreements_no_update BEFORE UPDATE ON agreement_acceptances
BEGIN SELECT RAISE(ABORT, 'agreement_immutable'); END;
CREATE TRIGGER agreements_no_delete BEFORE DELETE ON agreement_acceptances
BEGIN SELECT RAISE(ABORT, 'agreement_immutable'); END;

CREATE TRIGGER capability_no_update BEFORE UPDATE ON maker_capability_snapshots
BEGIN SELECT RAISE(ABORT, 'capability_immutable'); END;
CREATE TRIGGER capability_no_delete BEFORE DELETE ON maker_capability_snapshots
BEGIN SELECT RAISE(ABORT, 'capability_immutable'); END;

CREATE TRIGGER snapshots_no_update BEFORE UPDATE ON order_snapshots
BEGIN SELECT RAISE(ABORT, 'snapshot_immutable'); END;
CREATE TRIGGER snapshots_no_delete BEFORE DELETE ON order_snapshots
BEGIN SELECT RAISE(ABORT, 'snapshot_immutable'); END;

CREATE TRIGGER quotes_no_update BEFORE UPDATE ON quotes
BEGIN SELECT RAISE(ABORT, 'quote_immutable'); END;
CREATE TRIGGER quotes_no_delete BEFORE DELETE ON quotes
BEGIN SELECT RAISE(ABORT, 'quote_immutable'); END;

CREATE TRIGGER checkout_attempts_no_update BEFORE UPDATE ON checkout_attempts
BEGIN SELECT RAISE(ABORT, 'checkout_attempt_immutable'); END;
CREATE TRIGGER checkout_attempts_no_delete BEFORE DELETE ON checkout_attempts
BEGIN SELECT RAISE(ABORT, 'checkout_attempt_immutable'); END;

CREATE TRIGGER reservation_requests_no_update BEFORE UPDATE ON inventory_reservation_requests
BEGIN SELECT RAISE(ABORT, 'reservation_request_immutable'); END;
CREATE TRIGGER reservation_requests_no_delete BEFORE DELETE ON inventory_reservation_requests
BEGIN SELECT RAISE(ABORT, 'reservation_request_immutable'); END;

CREATE TRIGGER address_events_no_update BEFORE UPDATE ON address_lifecycle_events
BEGIN SELECT RAISE(ABORT, 'address_event_immutable'); END;
CREATE TRIGGER address_events_no_delete BEFORE DELETE ON address_lifecycle_events
BEGIN SELECT RAISE(ABORT, 'address_event_immutable'); END;

CREATE TRIGGER listing_state_events_no_update BEFORE UPDATE ON listing_state_events
BEGIN SELECT RAISE(ABORT, 'listing_state_event_immutable'); END;
CREATE TRIGGER listing_state_events_no_delete BEFORE DELETE ON listing_state_events
BEGIN SELECT RAISE(ABORT, 'listing_state_event_immutable'); END;

CREATE TRIGGER listing_compliance_no_update BEFORE UPDATE ON listing_compliance
BEGIN SELECT RAISE(ABORT, 'listing_compliance_immutable'); END;
CREATE TRIGGER listing_compliance_no_delete BEFORE DELETE ON listing_compliance
BEGIN SELECT RAISE(ABORT, 'listing_compliance_immutable'); END;

CREATE TRIGGER audit_no_update BEFORE UPDATE ON audit_events
BEGIN SELECT RAISE(ABORT, 'audit_immutable'); END;
CREATE TRIGGER audit_no_delete BEFORE DELETE ON audit_events
BEGIN SELECT RAISE(ABORT, 'audit_immutable'); END;

CREATE TRIGGER ledger_no_update BEFORE UPDATE ON ledger_entries
BEGIN SELECT RAISE(ABORT, 'ledger_immutable'); END;
CREATE TRIGGER ledger_no_delete BEFORE DELETE ON ledger_entries
BEGIN SELECT RAISE(ABORT, 'ledger_immutable'); END;

CREATE TRIGGER webhook_no_update BEFORE UPDATE ON webhook_events
BEGIN SELECT RAISE(ABORT, 'webhook_immutable'); END;
CREATE TRIGGER webhook_no_delete BEFORE DELETE ON webhook_events
BEGIN SELECT RAISE(ABORT, 'webhook_immutable'); END;

CREATE TRIGGER role_events_no_update BEFORE UPDATE ON role_change_events
BEGIN SELECT RAISE(ABORT, 'role_event_immutable'); END;
CREATE TRIGGER role_events_no_delete BEFORE DELETE ON role_change_events
BEGIN SELECT RAISE(ABORT, 'role_event_immutable'); END;

CREATE TRIGGER commission_no_update BEFORE UPDATE ON commission_policies
BEGIN SELECT RAISE(ABORT, 'commission_immutable'); END;
CREATE TRIGGER commission_no_delete BEFORE DELETE ON commission_policies
BEGIN SELECT RAISE(ABORT, 'commission_immutable'); END;
CREATE TRIGGER commission_overrides_no_update BEFORE UPDATE ON commission_overrides
BEGIN SELECT RAISE(ABORT, 'commission_override_immutable'); END;
CREATE TRIGGER commission_overrides_no_delete BEFORE DELETE ON commission_overrides
BEGIN SELECT RAISE(ABORT, 'commission_override_immutable'); END;

CREATE TRIGGER payment_ledger_no_update BEFORE UPDATE ON payment_ledger
BEGIN SELECT RAISE(ABORT, 'payment_ledger_immutable'); END;
CREATE TRIGGER payment_ledger_no_delete BEFORE DELETE ON payment_ledger
BEGIN SELECT RAISE(ABORT, 'payment_ledger_immutable'); END;
CREATE TRIGGER transfer_ledger_no_update BEFORE UPDATE ON transfer_ledger
BEGIN SELECT RAISE(ABORT, 'transfer_ledger_immutable'); END;
CREATE TRIGGER transfer_ledger_no_delete BEFORE DELETE ON transfer_ledger
BEGIN SELECT RAISE(ABORT, 'transfer_ledger_immutable'); END;
CREATE TRIGGER refund_ledger_no_update BEFORE UPDATE ON refund_ledger
BEGIN SELECT RAISE(ABORT, 'refund_ledger_immutable'); END;
CREATE TRIGGER refund_ledger_no_delete BEFORE DELETE ON refund_ledger
BEGIN SELECT RAISE(ABORT, 'refund_ledger_immutable'); END;
CREATE TRIGGER dispute_ledger_no_update BEFORE UPDATE ON dispute_ledger
BEGIN SELECT RAISE(ABORT, 'dispute_ledger_immutable'); END;
CREATE TRIGGER dispute_ledger_no_delete BEFORE DELETE ON dispute_ledger
BEGIN SELECT RAISE(ABORT, 'dispute_ledger_immutable'); END;
CREATE TRIGGER fee_estimates_no_update BEFORE UPDATE ON fee_estimates
BEGIN SELECT RAISE(ABORT, 'fee_estimate_immutable'); END;
CREATE TRIGGER fee_estimates_no_delete BEFORE DELETE ON fee_estimates
BEGIN SELECT RAISE(ABORT, 'fee_estimate_immutable'); END;

CREATE TRIGGER provider_order_bindings_no_update BEFORE UPDATE ON provider_order_bindings
BEGIN SELECT RAISE(ABORT, 'provider_order_binding_immutable'); END;
CREATE TRIGGER provider_order_bindings_no_delete BEFORE DELETE ON provider_order_bindings
BEGIN SELECT RAISE(ABORT, 'provider_order_binding_immutable'); END;
CREATE TRIGGER provider_expectations_no_update BEFORE UPDATE ON provider_expectations
BEGIN SELECT RAISE(ABORT, 'provider_expectation_immutable'); END;
CREATE TRIGGER provider_expectations_no_delete BEFORE DELETE ON provider_expectations
BEGIN SELECT RAISE(ABORT, 'provider_expectation_immutable'); END;
CREATE TRIGGER provider_reconciliations_no_update BEFORE UPDATE ON provider_reconciliations
BEGIN SELECT RAISE(ABORT, 'provider_reconciliation_immutable'); END;
CREATE TRIGGER provider_reconciliations_no_delete BEFORE DELETE ON provider_reconciliations
BEGIN SELECT RAISE(ABORT, 'provider_reconciliation_immutable'); END;

CREATE TRIGGER tax_rules_no_update BEFORE UPDATE ON tax_rules
BEGIN SELECT RAISE(ABORT, 'tax_rule_immutable'); END;
CREATE TRIGGER tax_rules_no_delete BEFORE DELETE ON tax_rules
BEGIN SELECT RAISE(ABORT, 'tax_rule_immutable'); END;
CREATE TRIGGER synthetic_tax_rates_no_update BEFORE UPDATE ON synthetic_tax_rates
BEGIN SELECT RAISE(ABORT, 'tax_rate_immutable'); END;
CREATE TRIGGER synthetic_tax_rates_no_delete BEFORE DELETE ON synthetic_tax_rates
BEGIN SELECT RAISE(ABORT, 'tax_rate_immutable'); END;
CREATE TRIGGER tax_facts_no_update BEFORE UPDATE ON tax_facts
BEGIN SELECT RAISE(ABORT, 'tax_fact_immutable'); END;
CREATE TRIGGER tax_facts_no_delete BEFORE DELETE ON tax_facts
BEGIN SELECT RAISE(ABORT, 'tax_fact_immutable'); END;

CREATE TRIGGER listing_activation_authorizations_fields_no_update
BEFORE UPDATE OF id, listing_id, actor_user_id, authorization_kind, permission, created_at ON listing_activation_authorizations
BEGIN SELECT RAISE(ABORT, 'listing_activation_authorization_immutable'); END;
CREATE TRIGGER listing_activation_authorizations_consumed_once
BEFORE UPDATE OF consumed_at ON listing_activation_authorizations
WHEN OLD.consumed_at IS NOT NULL OR NEW.consumed_at IS NULL
BEGIN SELECT RAISE(ABORT, 'listing_activation_authorization_consumed'); END;
CREATE TRIGGER listing_activation_authorizations_no_delete BEFORE DELETE ON listing_activation_authorizations
BEGIN SELECT RAISE(ABORT, 'listing_activation_authorization_immutable'); END;

CREATE TRIGGER listing_available_insert BEFORE INSERT ON listings
WHEN NEW.sale_state = 'available_to_buy'
BEGIN SELECT RAISE(ABORT, 'listing_not_eligible'); END;

CREATE TRIGGER listing_synthetic_seed_authorization AFTER INSERT ON listings
WHEN NEW.catalog_exported = 0 AND NEW.id IN (
  'lst_icon', 'lst_statue', 'lst_print', 'lst_rosary', 'lst_painting', 'lst_liturgical'
)
BEGIN
  INSERT INTO listing_activation_authorizations(
    id, listing_id, actor_user_id, authorization_kind, permission, consumed_at, created_at
  )
  SELECT 'laa_' || NEW.id, NEW.id, m.owner_user_id, 'synthetic_seed', 'maker.listings.activate', NULL, NEW.created_at
  FROM maker_profiles m
  JOIN users u ON u.id = m.owner_user_id
  WHERE m.id = NEW.maker_id AND u.status = 'synthetic';
END;

CREATE TRIGGER listing_available_authorization BEFORE UPDATE OF sale_state ON listings
WHEN NEW.sale_state = 'available_to_buy' AND OLD.sale_state <> 'available_to_buy'
  AND NOT EXISTS (
    SELECT 1 FROM feature_gates
    WHERE gate_key = 'inventory_publication' AND enabled = 1
  )
  AND NOT EXISTS (
    SELECT 1 FROM listing_activation_authorizations a
    WHERE a.listing_id = NEW.id
      AND a.authorization_kind = 'synthetic_seed'
      AND a.permission = 'maker.listings.activate'
      AND a.consumed_at IS NULL
  )
BEGIN SELECT RAISE(ABORT, 'listing_activation_not_authorized'); END;

CREATE TRIGGER listing_available_update BEFORE UPDATE OF sale_state ON listings
WHEN NEW.sale_state = 'available_to_buy' AND (
  NOT EXISTS (
    SELECT 1 FROM maker_profiles m
    WHERE m.id = NEW.maker_id AND m.country = 'US' AND m.approval_state = 'approved'
      AND EXISTS (
        SELECT 1 FROM agreement_acceptances a
        WHERE a.maker_id = m.id AND a.version = '2026-11-26-draft-not-counsel-approved'
      )
      AND (
        SELECT c.charges_enabled = 1 AND c.payouts_enabled = 1 AND c.requirements_block = 0
        FROM maker_capability_snapshots c
        WHERE c.maker_id = m.id AND c.application_status IN ('applied', 'equal_time_blocked')
        ORDER BY COALESCE(c.provider_event_created, c.created_at) DESC,
          c.requirements_block DESC, c.charges_enabled ASC, c.payouts_enabled ASC,
          c.created_at DESC, c.provider_event_id DESC, c.id DESC
        LIMIT 1
      ) = 1
  )
  OR NOT EXISTS (SELECT 1 FROM listing_media WHERE listing_id = NEW.id)
  OR COALESCE((SELECT decision FROM listing_compliance WHERE listing_id = NEW.id ORDER BY created_at DESC, id DESC LIMIT 1), '') <> 'approved'
  OR NEW.publication_state <> 'published'
  OR NEW.price_cents < 1 OR NEW.weight_grams < 1 OR NEW.length_mm < 1 OR NEW.width_mm < 1 OR NEW.height_mm < 1
)
BEGIN SELECT RAISE(ABORT, 'listing_not_eligible'); END;

CREATE TRIGGER listing_available_consume_authorization AFTER UPDATE OF sale_state ON listings
WHEN NEW.sale_state = 'available_to_buy' AND OLD.sale_state <> 'available_to_buy'
  AND NOT EXISTS (
    SELECT 1 FROM feature_gates
    WHERE gate_key = 'inventory_publication' AND enabled = 1
  )
BEGIN
  UPDATE listing_activation_authorizations
  SET consumed_at = NEW.created_at
  WHERE listing_id = NEW.id
    AND authorization_kind = 'synthetic_seed'
    AND permission = 'maker.listings.activate'
    AND consumed_at IS NULL;
END;

INSERT INTO feature_gates(gate_key, enabled) VALUES
  ('deployment', 0),
  ('catalog_publication', 0),
  ('inventory_publication', 0),
  ('checkout', 0),
  ('live_stripe', 0),
  ('real_pii', 0),
  ('outbound_message', 0),
  ('vendor_calls', 0),
  ('tax_liability_self', 0),
  ('production_accounts', 0);

INSERT INTO commission_policies(
  id, version, basis_points, flat_fee_cents, cap_cents, fee_bearer,
  calculation_base, rounding, status, effective_at, created_at
)
VALUES (
  'pol_default', 1, 800, 0, NULL, 'maker',
  'merchandise_plus_shipping', 'half_up', 'fixture_effective_not_approved', 0, 0
);

INSERT INTO tax_rules(
  id, version, state, status, threshold_cents, threshold_transactions, shipping_taxable,
  registration_status, registration_reference, rule_source, effective_at, expires_at, created_at
)
VALUES (
  'rule_unresolved', 1, 'US', 'monitoring_aid_not_legal_determination', NULL, NULL, 'unresolved',
  'fixture_unresolved', NULL, 'fixture_review_required', 0, NULL, 0
);

INSERT INTO synthetic_tax_rates(state, basis_points, status) VALUES ('CA', 800, 'fixture_not_a_registration');
