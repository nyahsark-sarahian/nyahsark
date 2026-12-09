CREATE TABLE IF NOT EXISTS commerce_quote_proofs(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 storefront_id TEXT NOT NULL REFERENCES commerce_storefronts(id) ON DELETE RESTRICT,
 membership_id TEXT NOT NULL REFERENCES catalog_memberships(id) ON DELETE RESTRICT,
 proof_kind TEXT NOT NULL CHECK(proof_kind IN (
  'CUSTOM_ARTWORK','PERSONALIZED_GIFT','APPAREL','ENGRAVING','MEMORIAL_MARKER'
 )),
 status TEXT NOT NULL CHECK(status IN ('DRAFT','SUBMITTED','PRICED','APPROVED','REJECTED','EXPIRED')),
 configuration_json TEXT NOT NULL CHECK(json_valid(configuration_json) AND length(configuration_json) BETWEEN 2 AND 8000),
 personalization_text TEXT CHECK(personalization_text IS NULL OR length(personalization_text) BETWEEN 1 AND 240),
 attachment_object_key TEXT CHECK(attachment_object_key IS NULL OR length(attachment_object_key) BETWEEN 8 AND 240),
 priced_cents INTEGER CHECK(priced_cents IS NULL OR (typeof(priced_cents)='integer' AND priced_cents BETWEEN 0 AND 100000000)),
 lead_time_days INTEGER CHECK(lead_time_days IS NULL OR (typeof(lead_time_days)='integer' AND lead_time_days BETWEEN 0 AND 365)),
 cemetery_restriction_ack INTEGER NOT NULL DEFAULT 0 CHECK(cemetery_restriction_ack IN (0,1)),
 expires_at INTEGER CHECK(expires_at IS NULL OR (typeof(expires_at)='integer' AND expires_at>=0)),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 CHECK(storefront_id='00000000-0000-5100-8000-000000000001'),
 CHECK(proof_kind<>'MEMORIAL_MARKER' OR cemetery_restriction_ack=1),
 CHECK(status NOT IN ('PRICED','APPROVED') OR (priced_cents IS NOT NULL AND lead_time_days IS NOT NULL AND expires_at IS NOT NULL))
);

CREATE TABLE IF NOT EXISTS commerce_quote_proof_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN ('SUBMIT_PROOF','PRICE_PROOF','APPROVE_PROOF','REJECT_PROOF')),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=8000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id)
);

CREATE TRIGGER IF NOT EXISTS commerce_quote_proof_command_immutable_update
BEFORE UPDATE ON commerce_quote_proof_commands
BEGIN
  SELECT RAISE(ABORT,'QUOTE_PROOF_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS commerce_quote_proof_command_immutable_delete
BEFORE DELETE ON commerce_quote_proof_commands
BEGIN
  SELECT RAISE(ABORT,'QUOTE_PROOF_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS commerce_quote_proof_catholic_only
BEFORE INSERT ON commerce_quote_proofs
BEGIN
  SELECT CASE
    WHEN NEW.storefront_id <> '00000000-0000-5100-8000-000000000001'
      THEN RAISE(ABORT,'QUOTE_PROOF_CATHOLIC_ONLY')
  END;
END;

CREATE INDEX IF NOT EXISTS commerce_quote_proof_membership
ON commerce_quote_proofs(membership_id,status);

CREATE INDEX IF NOT EXISTS commerce_quote_proof_kind
ON commerce_quote_proofs(proof_kind,status);

CREATE INDEX IF NOT EXISTS commerce_quote_proof_schema_v1
ON commerce_quote_proofs(id);
