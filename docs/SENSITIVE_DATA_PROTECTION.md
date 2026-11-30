# Credential and sensitive-data protection

This document defines the credential and application-layer encryption boundary for the Nyah's Ark administrator and commerce Workers. It is a release contract, not permission to deploy or change production data.

## Password authentication

Nyah's Ark does not maintain a local password database. The browser sends the administrator password directly to Supabase Auth with `signInWithPassword`, password recovery sends a replacement directly to the Supabase Auth user endpoint, and the Worker receives only a bearer token. The Worker then requires the exact configured subject, a live non-anonymous user, a password-established AAL2 session, and exactly one verified TOTP factor.

This is intentionally a single credential authority. Adding a second local password table or an unused hashing helper would not protect the actual sign-in path and would create a second recovery, rate-limiting, MFA, and session-security boundary.

As verified on 2026-11-26:

- Cloudflare Workers does not support the Node `argon2` APIs, so Argon2id is unavailable in this runtime.
- Supabase Auth stores passwords with bcrypt, automatically generates a random salt for every hash, and its current Auth implementation uses bcrypt cost 10.
- Cost 10 meets the current OWASP bcrypt fallback minimum. Password recovery also enforces a maximum of 72 UTF-8 bytes so bcrypt cannot silently truncate a replacement password.
- No Nyah's Ark code hashes passwords with SHA-256, MD5, or another fast digest. SHA-256 remains in use only for non-password checksums, content fingerprints, PKCE, HMAC-related verification, and idempotency data.

If product requirements later require Nyah's Ark to control Argon2id parameters directly, that is an identity-provider replacement or self-hosting project. The target parameters are Argon2id `m=19,456 KiB`, `t=2`, and `p=1`; it must replace, not duplicate, the current credential authority.

References: [OWASP Password Storage Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html), [Supabase password security](https://supabase.com/docs/guides/auth/password-security), [Supabase Auth password implementation](https://github.com/supabase/auth/blob/10ef10789d1ee4fb422b448047e67e3e264c0482/internal/crypto/password.go), and [Cloudflare Workers Node crypto compatibility](https://developers.cloudflare.com/workers/runtime-apis/nodejs/crypto/).

## AES-256-GCM envelope

`admin/src/sensitive-data.js` protects application fields before a D1 write and authenticates them before use. Every encryption operation uses:

- AES with a 256-bit key in GCM mode;
- a new 96-bit IV from `crypto.getRandomValues()`;
- a 128-bit authentication tag, appended by Web Crypto to the ciphertext;
- a non-extractable imported key;
- authenticated additional data containing the envelope version, algorithm, key ID, table/scope, record ID, and field name; and
- a strict versioned envelope: `{v, alg, kid, iv, ciphertext}`.

Moving an envelope to another row or field, changing its metadata, using the wrong key, or modifying its IV or ciphertext causes a generic `503 SENSITIVE_DATA_UNAVAILABLE` failure. The error never includes plaintext, ciphertext, a key ID, or key material. Plaintext legacy values are rejected rather than silently accepted.

The current protected-at-rest paths are:

| D1 location | Protected value | Authenticated context |
| --- | --- | --- |
| `catalog_store_settings.shipping_origin_json` | seller shipping-origin address | fixed settings record and field |
| `catalog_quotes.address_json` | customer delivery address | quote ID and field |
| `catalog_orders.delivery_json.address` | customer delivery address | order ID and nested field |
| `catalog_orders.delivery_json.checkout_url` | hosted checkout URL | order ID and nested field |
| `catalog_orders.tracking_reference` | shipment tracking reference | order ID and field |

The settings-command table carries the already encrypted shipping origin and allowlisted operational configuration only long enough for its transactional apply trigger, then clears the origin and replaces the command configuration with `{}` before commit. It does not retain a second copy of the envelope, IV, or configuration snapshot. Quote idempotency records hash only normalized non-sensitive cart and service fields; the application decrypts and compares the stored address before accepting a replay, so no deterministic address verifier is persisted. The sandbox shipping service reference likewise fingerprints only non-sensitive service, parcel, packing, and rate inputs—not origin or destination addresses.

The repository currently has no SSN, EIN, tax-ID, contractor banking, customer banking, or payout-token fields. Generic store configuration uses a strict three-field allowlist (`packing_strategy`, `tax_registration_reference`, and `payment_merchant_reference`) rather than trying to guess sensitive data by key name. The tax adapter's registration reference must be an opaque nonsecret provider/configuration identifier containing a letter, and obvious EIN/SSN-shaped values are rejected. Any real regulated field added later must pass through the encryption helper before persistence. A value that must support equality lookup must use randomized encrypted ciphertext plus a separately keyed blind index; never make GCM deterministic and never reuse an IV. Payment-provider session IDs remain plaintext operational identifiers because they are not payout tokens and the current reconciliation schema requires indexed equality and uniqueness.

## Secret contract

The key ring is read only from the `SENSITIVE_DATA_KEYS_JSON` Worker Secret (or the equivalent secret-manager binding). It is a JSON object that maps a nonsecret key ID to a canonical base64-encoded, exactly 32-byte random key. At most eight keys are accepted. Example shape only:

```json
{"2026-rotation-a":"<base64 encoding of exactly 32 random bytes>"}
```

`SENSITIVE_DATA_ACTIVE_KEY_ID` is a nonsecret Wrangler variable naming the key used for new writes. No key value belongs in source, Git, Wrangler `vars`, logs, test fixtures, command-line arguments, or the database. Tests generate ephemeral keys at runtime.

The tax adapter separately requires `TAX_IDEMPOTENCY_HMAC_KEY_B64`, also a canonical base64 encoding of exactly 32 random bytes and also provisioned only as a Worker Secret. It domain-separates and HMAC-SHA-256 signs the complete tax-significant request (including the destination) before producing the Stripe idempotency key. This secret must not reuse any AES key or provider credential. Tests generate it at runtime. Because rotation changes derived idempotency keys, rotate it only after the applicable request-retry window has closed.

Provision `SENSITIVE_DATA_KEYS_JSON` and `TAX_IDEMPOTENCY_HMAC_KEY_B64` through interactive secret prompts or an approved secrets manager. Do not place either in `wrangler.jsonc`. Cloudflare's secret binding guidance is the controlling operational reference: [Cloudflare Workers secrets](https://developers.cloudflare.com/workers/configuration/secrets/).

## Rotation and migration

To rotate keys safely:

1. Add a fresh 32-byte key under a new key ID while retaining every key ID still referenced by stored envelopes.
2. Update the secret binding with the expanded key ring.
3. Change `SENSITIVE_DATA_ACTIVE_KEY_ID` to the new ID so all new writes use it.
4. Run an explicitly authorized, audited backfill that decrypts each old envelope and re-encrypts it under the active key with a fresh IV and its exact row/field context.
5. Verify that no envelope references the old key ID, then remove that old key from the secret ring.

Never remove an old key before backfill verification; doing so intentionally makes those rows unreadable. Keep a key well below `2^32` GCM encryptions and rotate sooner according to the threat model.

Existing plaintext rows are not migrated automatically. Before any deployment, an authorized migration must either re-encrypt every legacy active shipping origin, quote address, order address, checkout URL, and tracking reference or prove that the target database contains no such rows. Existing store configuration must also be reduced to the strict three-field schema; unknown legacy keys fail closed on read. Historical `catalog_settings_commands.shipping_origin_json` values must be cleared and historical `catalog_settings_commands.config_json` values must be reviewed and reduced to `{}` after the active settings row is safely protected; neither payload is needed for the audit event. Expired quote idempotency records created by the old address-inclusive hashing scheme must also be cleared, and deployment must wait for any still-active legacy quote record to expire. Until then, deployment is blocked because the application deliberately fails closed on legacy plaintext and intentionally does not interpret old request fingerprints.

No production or calibration secret has been provisioned and no database backfill has been run as part of the local implementation.

