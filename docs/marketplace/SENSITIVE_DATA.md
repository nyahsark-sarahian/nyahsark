# Sensitive-data inventory

This run stores synthetic fixture data only. It does not collect SSNs, EINs, government-id images, bank details, or reusable payout credentials.

| Data | Where | Retention in this run |
| --- | --- | --- |
| Display labels such as "Synthetic Buyer" | `users` | Process memory only |
| Session token | Cookie; hash in `sessions` | Until expiry, idle timeout, or revocation |
| MFA flag | `mfa_status.totp_enrolled` | No TOTP secret is stored |
| Shipping address | AES-256-GCM envelope in `shipping_addresses` | Until authorized envelope erasure/anonymization; non-plaintext lifecycle evidence remains |
| Stripe account reference | `fixture_*` text | Fixture reference, not a live account |
| Webhook body | SHA-256 of the redacted event and a short summary | Raw body is not stored |
| Tax monitoring facts | `tax_facts` | Not a filing record |
| Audit details | `audit_events` | Redacted JSON, updates rejected |

`anonymizeAddress` replaces the encrypted envelope with `{}`, marks the row `anonymized`, records `deleted_at`, appends an immutable address-lifecycle event, and writes a redacted audit event. A repeated request is idempotent. It does not physically erase the non-plaintext ownership/lifecycle row, so audit and retention behavior remain reviewable. There is no scheduled production retention job because there is no production store.

Future seller identity data, if counsel and the Stripe administrator approve it, should stay in Stripe-hosted or Stripe-embedded onboarding. This database should keep only the account reference and verified capability facts.

The public contact address `nyahsark@gmail.com` is existing published site copy, not a collected marketplace record.
