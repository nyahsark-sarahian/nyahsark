# Threat model

## Assets

Fixture orders, encrypted address envelopes, commission settings, ledger rows, and the existing catalog. The catalog is protected by keeping this module from writing it.

## Assumptions

The preview binds to loopback. Fixtures contain no real person, bank account, government id, or live Stripe account. Keys and the webhook secret are process memory, not source.

## Abuse cases and controls

| Case | Control |
| --- | --- |
| Forged role or IDOR | Server-side grants and owner checks |
| CSRF | Exact Origin check. JSON also requires the intent header. A missing Origin is accepted only for non-JSON form posts to 127.0.0.1. A foreign Origin is rejected. |
| Session replay after role change | Revocation and absolute/idle expiry |
| Webhook spoof or replay | Raw-body HMAC, 300-second tolerance, unique event id |
| Early or duplicate transfer | Confirmation and terminal guards, idempotency keys |
| Destination charge for a multi-maker cart | Contract builder rejects `transfer_data` and `on_behalf_of` |
| Live Stripe key | Rejected before a contract is returned; no key is stored on the contract |
| Checkout activation | Status check allows only `blocked_checkout_gate` |
| Inventory publication | API rejects `published`; `catalog_exported` cannot be 1 |
| Account-link leakage | No column, log, or page for account-link URLs |
| Return URL treated as KYC | `completeOnboardingFromReturnUrl` always fails |
| Formula injection in tax CSV | Cells starting with `= + - @` or whitespace are prefixed |
| Upload of active content | JPEG/WEBP magic check, then `stored: false` |
| Secret in a response or audit | Redaction of secret-shaped values and sensitive keys |
| Rate abuse | Per-minute local counter, tested at a limit of 1 |
| Production mount | Non-local environment returns 503 |

## Residual risk

The in-memory rate limit is per process and is not a production edge limiter. Loopback CSRF still depends on the browser sending `Origin`. A future hosted deployment needs a reviewed session store, key management, and a pentest. None of that is claimed here.
