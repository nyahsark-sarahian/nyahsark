CREATE TABLE IF NOT EXISTS commerce_quote_proof_checkout_binds(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 proof_id TEXT NOT NULL REFERENCES commerce_quote_proofs(id) ON DELETE RESTRICT,
 checkout_context_id TEXT NOT NULL REFERENCES commerce_checkout_contexts(id) ON DELETE RESTRICT,
 storefront_id TEXT NOT NULL REFERENCES commerce_storefronts(id) ON DELETE RESTRICT,
 status TEXT NOT NULL CHECK(status IN ('BOUND','DENIED_EXPIRED','DENIED_NOT_APPROVED')),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 CHECK(storefront_id='00000000-0000-5100-8000-000000000001'),
 UNIQUE(proof_id),
 UNIQUE(checkout_context_id)
);

CREATE TABLE IF NOT EXISTS commerce_quote_proof_checkout_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN ('BIND_PROOF_CHECKOUT')),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=8000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id)
);

CREATE TRIGGER IF NOT EXISTS commerce_quote_proof_checkout_command_immutable_update
BEFORE UPDATE ON commerce_quote_proof_checkout_commands
BEGIN
  SELECT RAISE(ABORT,'QUOTE_PROOF_CHECKOUT_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS commerce_quote_proof_checkout_command_immutable_delete
BEFORE DELETE ON commerce_quote_proof_checkout_commands
BEGIN
  SELECT RAISE(ABORT,'QUOTE_PROOF_CHECKOUT_COMMAND_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS commerce_quote_proof_checkout_bind_proof
ON commerce_quote_proof_checkout_binds(proof_id,status);

CREATE INDEX IF NOT EXISTS commerce_quote_proof_checkout_schema_v1
ON commerce_quote_proof_checkout_binds(checkout_context_id);
