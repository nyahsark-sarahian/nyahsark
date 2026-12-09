# Independent marketplace security and financial-integrity audit

Date: 2026-11-26

Decision: **HOLD**

This audit was performed read-only after Cursor's first local marketplace pass. No file other than this audit report was changed by the auditor. No vendor was contacted, and no deployment, push, merge, live-provider action, real-person data, charge, transfer, refund, publication, or production account was used.

## Independent verification

- `npm run test:marketplace`: 16 passed, 0 failed, exit 0 after Cursor's first-pass fixes.
- `npm test`: 191 passed, 0 failed, exit 0.
- `git diff --check`: exit 0 for the tracked `package.json` change. The marketplace suite separately checks the untracked source tree for conflict markers, NULs, and trailing whitespace.
- Secret scan: only the intentional negative-test fixture `sk_live_not_a_real_value` resembled a live key. No private key, GitHub token, AWS key, real Stripe key, or real webhook secret was found.
- CycloneDX SBOM: specification 1.5, 76 components, root `nyahsark-marketplace-20261126@0.0.0-local`.
- Provenance: branch `feature/multi-vendor-marketplace-20261126`, HEAD `653f187e9017c6dc0d46d4ead25cbfb55d23555e`, upstream none.

Passing tests do not override the reproduced defects below. The first-pass module is a contained synthetic prototype, not a production-ready marketplace.

## High-severity blockers

### 1. Cumulative refunds can exceed the immutable suborder

`marketplace/src/engine.js` validates each call to `planRefund` only against the original suborder totals. It neither aggregates prior refund rows nor requires an idempotency key and canonical request fingerprint. `refund_ledger` has no refund-idempotency or provider-refund identifier.

Reproduction against fixture `ord_multi` / Olive suborder:

- Original: merchandise 12,000 cents; shipping 800; tax 1,024; maker transfer 11,000.
- First identical full plan: accepted as `planned`, reversal 11,000.
- Second identical full plan: also accepted as `planned`, reversal 11,000.
- Ledger after both: merchandise refunds 24,000; shipping 1,600; tax 2,048.

The second plan consumed maker balance belonging to another order. Aggregate all non-cancelled refund/reversal allocations per suborder, enforce immutable remaining amounts, and require a buyer/admin-scoped idempotency key bound to a canonical request hash.

### 2. Incomplete or stale Connect capability events can make a maker sale-ready

The `account.updated` reducer treats requirements as blocked only when `requirements.disabled_reason` exists. It ignores `currently_due`, `past_due`, `pending_verification`, policy-relevant `eventually_due`, deadlines, and other capability/account-state evidence.

A reproduced event with `charges_enabled=true`, `payouts_enabled=true`, and `currently_due=['external_account']` stored `requirements_block=0` and made Olive sale-eligible.

The reducer also ignores `event.created` and object-version ordering. A newer blocking event followed by an older enabling event changed eligibility from false back to true. The current latest-row query orders by local processing seconds and a random ID, so same-second order is nondeterministic.

Persist provider event/object ordering metadata, reject stale events monotonically, define the reviewed requirement collections that must be empty, and test same-second and out-of-order delivery.

### 3. Refund, transfer, and webhook reconciliation is not bound to provider objects

`charge.refunded` does not validate a charge or PaymentIntent against the order, validate refunded amount/currency/cumulative totals, allocate affected suborders or lines, persist a provider refund ID, or create an idempotent reversal plan. `transfer.created` and `transfer.reversed` do not bind transfer ID, destination, amount, currency, source charge, transfer group, reversal amount, or suborder.

Implement an explicit provider-object reconciliation state machine with durable identifiers, amount/currency/metadata checks, cumulative reconciliation, duplicate/out-of-order handling, and manual review for ambiguous events.

### 4. Commission policy is contradictory and incompletely snapshotted

The fee bearer is labeled `unassigned_pending_approval`, yet the arithmetic deducts a 15% commission from maker proceeds. The default 1,500 basis points is outside the user's illustrative 6.5%-10% range. Commission is calculated on merchandise only even though the requested example described item plus shipping. The highest policy version becomes effective even while its status remains pending. The immutable order snapshot stores the generic `FEE_POLICY`, not the selected basis points, flat fee, cap, maker override, calculation base, fee bearer, or rounding inputs.

Separate draft, approved, and effective policy states. Do not use a pending version for quotes. Require an explicit fee bearer and calculation base, and snapshot every selected policy input and result per suborder.

### 5. Append-only financial and audit records can be deleted

Several triggers block only `UPDATE`, not `DELETE`; other financial tables lack both guards. The auditor successfully deleted all 14 seeded double-entry ledger rows, all six webhook receipts, and all four capability snapshots in an in-memory fixture.

Protect at least capability snapshots, quotes, payment/transfer/refund/dispute ledgers, fee estimates, webhook receipts, double-entry lines, role-change events, commission policies, and immutable state/audit records from both update and delete. Document narrowly controlled legal-retention exceptions separately.

### 6. The approved future platform-tax-liability contract cannot be modeled

The Stripe checkout builder enables automatic tax but permanently rejects and omits `automatic_tax[liability][type]=self`. Keeping the liability gate off is correct; making the reviewed future request shape impossible is not. Model the correct contract only when a separately injected, immutable, counsel/tax-approved gate is enabled. Default and all current local environments must continue to fail closed.

### 7. The browser cart is not actually multi-maker

The rendered cart can contain repeated `listing` and `quantity` fields, but the HTML checkout handler reads only `form.get('listing')` and `form.get('quantity')`, preserving only the first line. Collection navigation also lacks durable multi-line cart persistence.

Implement and test a synthetic browser-level multi-maker cart that preserves every canonical line and still records only a blocked checkout attempt.

## Medium-severity blockers

### 8. Listing availability can be reactivated with stale AAL2

Maker sale activation checks the session's assurance string but not recent authentication. The auditor refreshed an idle-valid AAL2 maker session and, after the 15-minute recent-auth window elapsed, changed a published listing back to `available_to_buy` with HTTP 200. The transition also does not consult the inventory-publication feature gate.

Require recent AAL2 through the central permission system and enforce the relevant gate in both service and database layers.

### 9. Idempotency is not bound to buyer identity or request fingerprint

Blocked checkout replay looks up only the caller-supplied key. Buyer B can reuse Buyer A's key with a different cart and receive Buyer A's attempt ID/status. Reservation replay similarly accepts another buyer or a different quantity as a replay when the derived key matches.

Bind every idempotency record to the authenticated buyer and a canonical hash of lines, quantities, jurisdiction, fee/tax inputs, and address/quote reference. Reject ownership or fingerprint mismatches. Normalize or reject duplicate listing IDs before inventory operations.

### 10. US-state validation and address-to-tax binding are incomplete

Maker state is constrained only to two characters, so `ZZ` is accepted. Quote state is caller-supplied independently of the encrypted address. `quoteLines(..., {state:'ZZ'})` returns zero tax with `fixture_rate_missing`, and a maker row can be updated to `ZZ`.

Use a reviewed US state/territory enum, validate a structured US address, derive jurisdiction from that address, and bind the same normalized jurisdiction and encrypted-address reference into the immutable quote snapshot.

### 11. Address IDs collide and blocked-attempt addresses are orphaned

The checkout route uses `addr_${now()}`, so two attempts in one second collide. Encrypted blocked-attempt addresses have `order_id=NULL`, while the checkout attempt has no address reference.

Use cryptographically random IDs, explicit buyer/attempt/quote ownership, a purpose field, and tested retention/deletion transitions.

### 12. Body limits occur after full buffering

When `Content-Length` is absent or untrusted, the server and webhook verifier call `request.arrayBuffer()` before checking the actual size. The local preview accumulates all chunks without a pre-read cap. Replace production-bound paths with bounded streaming reads and abort as soon as the limit is exceeded.

### 13. Tax export is not the requested nexus ledger

The CSV emits raw tax facts instead of grouping by state with gross sales, transaction count, taxable sales, shipping, collected tax, rule version/effective date, registration state, threshold-monitoring result, and disclaimer. Formula-injection protection is correct; the business report remains incomplete.

### 14. Several requested workflows remain stubs

The synthetic prototype lacks complete browser workflows for a safe mock Connect onboarding contract, maker inventory creation/editing/status changes, maker tracking entry, an actionable admin approval queue with record IDs, complete cart editing, grouped nexus reporting, and durable provider-object reconciliation. These omissions are safe under HOLD but must not be described as a completed production marketplace.

## Positive controls verified

- Every non-local execution environment and injected vendor call is rejected.
- Deployment, publication, checkout, live Stripe, real PII, messaging, vendor calls, tax-liability-self, and production accounts are hard-disabled.
- No SSN, EIN, bank account, password hash, reusable payout credential, or `onboarding_complete` boolean exists in the marketplace schema.
- Password authority remains external; SHA-256 is used only for high-entropy tokens and body/event hashes.
- AES-256-GCM uses strict 32-byte environment keys, a fresh 96-bit IV, 128-bit tag, AAD, and versioned key rotation.
- Sessions have absolute and idle expiry, reject future auth times, reload current roles, and revoke on role changes.
- High-impact admin actions require current server-side roles plus recent AAL2.
- Buyer/maker object ownership checks, secure cookies, origin/intent controls, CSP, frame denial, no-store, upload restrictions, rate limiting, and redaction are present.
- Webhooks verify the exact raw body with a timestamped HMAC and process unique event IDs transactionally.
- Separate Charges and Transfers is modeled; destination charges are rejected; tax is excluded from seller transfers; source charge and transfer group are present.
- All provider execution, catalog writes, real media publication, live account links, outbound delivery, transfers, and refunds remain structurally disabled.
- CSV cells are protected from spreadsheet-formula injection.
- Fixtures are conspicuously synthetic; no approval, consent, registration, vendor result, or production state is fabricated.

## Required regression additions

Add focused tests for all of the following before the audit can be closed:

1. Repeated full and partial refunds, cumulative commission/tax allocation, idempotency, and canonical fingerprints.
2. `currently_due`, `past_due`, `pending_verification`, same-second, stale, and out-of-order `account.updated` events.
3. Provider refund/transfer identifiers, amount/currency/destination/source binding, duplicates, and out-of-order reconciliation.
4. Draft versus approved/effective commission versions and complete per-suborder policy snapshots.
5. Update and delete attempts against every append-only table.
6. Tax-liability-self request generation only behind an injected approved gate.
7. Recent-AAL2 and inventory-publication gate enforcement for sale activation.
8. Cross-buyer/mismatched idempotency replay and duplicate listing lines.
9. Complete state validation and address/jurisdiction mismatch.
10. Address-ID collision, ownership, retention, and deletion.
11. Multi-maker HTML cart submission preserving every line.
12. Grouped state nexus/tax export.
13. Streaming body-limit enforcement.

The refund overrun and stale/incomplete Connect eligibility defects are decisive local release blockers even before the outstanding legal, tax, accounting, privacy, authentication, production-provider, and operational approvals.
