# Independent security audit resolution

Date: 2026-11-26

Decision: **HOLD**

This document resolves the local code defects reported in
`INDEPENDENT_SECURITY_AUDIT.md`. It does not approve a release. The marketplace
remains a synthetic, local-only prototype with deployment, catalog publication,
checkout execution, provider execution, messaging, and all production switches
off.

## Finding disposition

| Finding | Local disposition | Regression evidence |
| --- | --- | --- |
| H1. Cumulative refunds | Refund plans now require an actor-bound idempotency key and canonical request hash. All non-cancelled prior allocations are aggregated before merchandise, shipping, tax, commission, and maker-reversal amounts are accepted. Exact replays are idempotent; changed replays and overruns fail closed. Provider refund identifiers and events are durable. | Repeated full and partial plans, exact replay, changed replay, cumulative commission/tax allocation, and overrun rejection. |
| H2. Connect capability reduction | Capability snapshots retain provider account, event identifier/time, requirements collections, deadlines, disabled reason, required capabilities, and charges/payouts state. Missing or incomplete evidence blocks eligibility. Older events cannot restore eligibility; an equal-time reduction wins over an enabling event; only strictly newer complete evidence can recover. | `currently_due`, `past_due`, `pending_verification`, `eventually_due`, missing requirements, stale, out-of-order, and equal-time events. |
| H3. Provider-object reconciliation | Immutable provider bindings now cover Checkout Session, PaymentIntent, charge, amount, currency, and transfer group. Append-only reconciliation records validate transfer/refund identifiers, destination, source charge, amounts, currency, group, cumulative reversals/refunds, duplicates, and out-of-order delivery. Payment-failure and dispute events require durable bindings; payout failures are never associated to an order from metadata alone. Ambiguity and mismatches enter durable manual review and never execute a provider action. | Checkout, transfer, reversal, refund, failure, dispute, and payout binding; duplicates; cumulative partials; mismatch and out-of-order paths. |
| H4. Commission policy | Draft policies cannot become effective by version order. The local fixture policy is explicitly maker-borne, 800 basis points, calculated on merchandise plus shipping with half-up rounding, and is marked `fixture_effective_not_approved`. Every suborder snapshots the selected policy/version/override, bearer, basis points, flat/cap inputs, calculation base, rounding, base cents, result, and approval status. No legal or accounting approval is fabricated. | Draft/effective selection and complete immutable per-suborder snapshots, including override and arithmetic inputs. |
| H5. Append-only deletion | Update and delete guards now protect feature gates, agreements, capability snapshots, quotes, checkout/reservation/address/listing audit records, role changes, commission records, provider bindings/reconciliations, and payment, transfer, refund, dispute, fee, webhook, double-entry, and tax evidence. Mutable lifecycle rows remain narrowly mutable. | Update and delete attempts across every declared append-only table. |
| H6. Tax-liability-self contract | The default contract omits tax liability and remains disabled. The exact future `automatic_tax[liability][type]=self` shape can be constructed only with a separately created, frozen, branded policy carrying a non-placeholder review identifier. Untrusted request fields and structural forgeries cannot enable it. | Default/false omission, unauthorized request, placeholder review, untrusted embedded policy, forged policy, and approved construction. |
| H7. Multi-maker browser cart | The server owns an opaque SameSite cart containing canonical listing references and quantities. Ordinary HTML add, update, remove, clear, and checkout forms preserve multiple makers. Checkout reloads the server cart; its form carries only an idempotency key. With the gate off it records one blocked attempt without reserving inventory or creating provider work. | End-to-end no-script Olive and Willow cart, quantity update, removal/re-addition, canonical blocked attempt, two maker groups, and unchanged execution-sensitive tables. |
| M8. Recent AAL2 publication control | Sale activation uses the central recent-AAL2 permission and requires the inventory-publication gate. Database triggers independently reject direct activation unless the immutable gate or a one-use synthetic seed authorization permits it. The gate remains false. | Stale AAL2, fresh AAL2 with disabled gate, and direct database activation. |
| M9. Buyer-bound idempotency | Checkout and reservation requests bind the authenticated buyer to a canonical hash of normalized lines, quantities, jurisdiction, address reference/fingerprint, and fee/tax inputs. Duplicate listing IDs are rejected. Ownership or fingerprint changes return an idempotency conflict. | Cross-buyer replay, changed cart/quantity/address/jurisdiction replay, exact replay, and duplicate lines. |
| M10. State/address binding | Reviewed US states and territories replace the two-character check. Checkout accepts only structured synthetic US addresses, derives the normalized jurisdiction from the address, and snapshots the address reference and jurisdiction into the quote/attempt/tax evidence. `ZZ` and mismatches fail closed. | State/territory enum, invalid state, structured-address validation, and immutable jurisdiction binding. |
| M11. Address ownership/lifecycle | Address identifiers are cryptographically random. Records bind buyer, purpose, quote, attempt, jurisdiction, and an encrypted normalized synthetic address. Owner/admin anonymization clears the envelope and records a lifecycle event; replay is idempotent. | Collision resistance shape, ownership, no replay orphan, retention/anonymization, and unauthorized deletion paths. |
| M12. Bounded reads | Server and webhook bodies are read chunk-by-chunk with an exact byte cap. The reader is cancelled before an over-limit chunk is retained. The local preview forwards a web stream instead of accumulating an unbounded body. Webhook HMAC verification still uses the exact received bytes. | Exact-limit multi-chunk body, limit-plus-one rejection/cancellation, no later pull, and split-chunk signed webhook. |
| M13. Grouped nexus export | The CSV groups by normalized state and reports gross sales, distinct transaction count, taxable sales, shipping, collected tax, rule/version dates, registration state, thresholds, result, and monitoring disclaimer. Unresolved facts remain visibly unresolved; formula cells remain inert. | Exact two-state aggregation and formula-injection protection. |
| M14. Missing workflows | Local-only pages now provide safe maker create/edit/status/tracking forms, stable record IDs, an actionable admin approval queue, redacted reconciliation rows, one-use hashed mock-Connect tokens, grouped nexus export, and complete cart editing. Mock onboarding return cannot create a capability snapshot or mark onboarding complete. | Maker/admin/reconciliation/mock-Connect end-to-end HTML workflow tests. |

## Regression matrix

| Check | Result |
| --- | --- |
| Focused financial-integrity regressions | 6 passed, 0 failed |
| Provider and bounded-streaming regressions | 17 passed, 0 failed |
| Browser/workflow request-level regressions | 3 passed, 0 failed |
| Complete marketplace suite | 42 passed, 0 failed, exit 0 |
| Complete repository suite | 217 passed, 0 failed, exit 0 |
| Migration sequence | Forward, second idempotent forward, rollback, and forward all passed |
| Secret scan | No production/private credential found; only deliberate negative-test placeholders matched |
| Plaintext/PII scan | No real PII or plaintext synthetic address found; one deliberate test sentinel matched |
| SBOM validation | CycloneDX 1.5, 76 components, local root purl, `wrangler@4.165.0` present |
| Untracked-source checks | No conflict marker, trailing whitespace, or NUL found |
| `git diff --check` | Exit 0 |
| Browser QA | Local Edge headless captures inspected for home, filtered collection, artwork, and fixture-session routes |
| Wrangler | `wrangler deploy --dry-run` completed locally and exited before upload/deploy |

The retained pre-remediation suite is in `evidence/test-run.txt`. Current final
results and limitations are in `evidence/final-independent-verification.md`;
the safe Wrangler record is in `evidence/wrangler-dry-run.txt`; browser history
and captures are under `evidence/`.

## Gates that remain open

The local high- and medium-severity implementation defects identified in the
first review are remediated and regression-covered. A second review also found
that reused provider reversal/refund identifiers were not compared to their
original immutable fields, and that missing Connect capabilities could be
treated as active. Both gaps now fail closed; the added regression exercises
altered identifier reuse and missing/partial capability evidence.

The same review found metadata-only mutation paths for payment failures,
disputes, and payout failures. Payment failures now resolve a durable binding by
Checkout Session/PaymentIntent ID; disputes resolve it by charge ID. An unbound
event is recorded with `order_id=NULL` and mutates no order. Conflicting metadata
can move only the true provider-bound order into review, never the claimed
order. A payout failure is explicitly unbound manual-review evidence. Exact
duplicate/rebound behavior is preserved in append-only reconciliation rows.

Local orders now persist an immutable fixture provider expectation before
payment. A signed failure that matches its fixture Checkout Session or
PaymentIntent ID, amount, currency, transfer group, and order ID moves that
pending order to `failed` and posts no payment or transfer. A later paid event
is ignored. Unmatched failures still store `order_id=NULL` and mutate no order.
HTTP checkout remains blocked, so these identifiers are local fixtures. A
production adapter must persist provider-issued IDs when a real Checkout
Session is created under a separate authorization.

The tax-liability-self policy factory is deliberately only a code-local future
contract shape. It is not connected to persisted counsel/tax approval evidence,
an immutable approval ledger, or an operational production gate. Production use
therefore remains prohibited even if a syntactically valid review label is
supplied in code.

Release authorization is not established. Counsel, tax, accounting, privacy,
production security/pentest, identity/AAL2 operations, and production-provider
reviews remain open. The commission fixture is not an approved commercial
policy. No production account, provider endpoint, key, registration, seller
agreement, or deployment configuration was created.

No deploy, upload, push, merge, publication, checkout activation, live Stripe
action, vendor call, message, real-person data, charge, transfer, or refund was
performed.
