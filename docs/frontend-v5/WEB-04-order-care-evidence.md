# WEB-04 authorized order and customer-care evidence

Date: 2026-12-15  
Source branch: `codex/frontend/nyahsark_website/v5-foundation`  
Canonical integration source: descendant `codex/frontend/stripe-sandbox-foundation`
Implementation commits: `4b1ae25` (`feat(website): add authorized order care flow`), `3c61d56` (`feat(website): link authorized order care`)
Deterministic contract fixture: `website-order-care/2026-12-14.v1`

## Canonical production availability gate

The source branch supplied an order-care adapter and interactive prototype, but all three `/api/customer/*` contracts remain unimplemented and deliberately unreachable through the public Worker. `public/order-service.js` therefore remains dormant, unit-tested contract code and is not loaded by a production public page. Canonical `/order.html` now activates only the separately authorized, existing Catholic shipment-record read at `/api/orders/tracking`; it does not activate customer account/order details, returns, refunds, corrections, email verification, or any order mutation.

## Dormant frontend contract retained for future integration

- Preserved the normalized private customer-order adapter modeled on the pinned order acknowledgment, status, returns, verification, offline, conflict, and ended-access screens without activating it on `/order.html`.
- Kept private account/order-detail and return-review navigation behind the existing customer-support handoff until an authoritative customer API and identity/order-grant flow exist.
- Requires an exact bounded order reference and a server-authorized account/order grant. A reference alone never grants access, and 403/404/410 responses share one non-enumerating “Access has ended” state.
- Clears the previous private snapshot before every new lookup, on denial, on an invalid/mismatched response, and on lost authorization. No order or request data is stored in `localStorage`, `sessionStorage`, Cache Storage, or IndexedDB.
- Normalizes an exact Catholic storefront order projection and ignores raw contact/address fields even if a response supplies them. Only explicitly masked name/email plus coarse locality fields can render.
- Keeps financial and fulfillment state independent. `PENDING` renders “Payment pending — not paid,” and delivery/processing cannot promote payment to paid.
- Preserves unknown amounts as unknown and renders only bounded integer minor units with an explicit ISO currency.
- Renders carrier/tracking details only when the response marks their source verified. The external tracking destination must be a credential-free public HTTPS URL; otherwise no link is created.
- Adds a question/correction/return-review form. It requests human review only and cannot request a direct refund, replacement, shipment change, payment action, or email.
- Binds the review request to the current order version and one idempotency key. Processing/unknown results lock duplicate submission and recover only through a separate status operation using the existing identity.
- Adds truthful signed-out, correction, loading, offline, verification-required, stale/conflict, failed, processing, confirmed-received, and access-ended states.
- Reuses the exact local ark artwork and boat SVG layers; no temporary Figma URL is present at runtime.

## Read-only shipment-status increment

- `/order.html` and `/catholic/tracking/` use the same `public/order-status.js` client and exact `POST /api/orders/tracking` contract. The JSON body contains only `order_ref` and `tracking_reference`; the proof pair never appears in a query string, cookie, referrer, or browser storage.
- The public Worker caps the request at 4 KiB, strips caller cookies and authorization, forbids query parameters and redirect following, and validates the upstream media type, exact Catholic scope, exact six-field response, and request-bound order/mask before returning data.
- The admin service derives the customer-safe projection from the stored shipment row. Only `order_reference`, coarse `status`, `carrier_code`, `tracking_reference_masked`, `recorded_at`, and `carrier_api_called: false` cross the boundary. Raw tracking, shipment IDs, provider internals, and live-carrier claims are rejected.
- The browser caps successful response bodies at 4 KiB and applies one ten-second AbortController deadline across fetch, response-body read, UTF-8 decode, and JSON parse. Attempt generations prevent a late earlier result from replacing a newer attempt. Both forms expose `aria-busy`, disable submission while active, and always restore a retryable control for the current attempt.
- The existing GET endpoint remains a sanitized compatibility path, but both active browser consumers use POST. Neither path calls a carrier API or changes an order, shipment, payment, refund, return, support case, or database record.

## Atomic customer-service intake increment

- `/catholic/support/` sends one exact `POST /api/orders/support-cases` containing a random operation ID, the shipment proof pair, a bounded subject, and a bounded initial message. It sends no cookie, authorization, referrer, query proof, or browser-stored identity.
- The backend validates and hashes the complete canonical payload, adopts an exact prior command before consulting mutable shipment proof, and commits the case, initial `CUSTOMER` message, and command receipt in one batch. Exact uncertain retries return the winner even if proof is later removed; changed reuse is `409`; a generic batch failure leaves no case or command.
- The edge permits only the five-field body and returns only `status`, `case_id`, request-bound `operation_id`, `initial_message_received: true`, and `live_email_sent: false`. Hashes, faith markers, order/tracking proof, subject/message text, notices, and arbitrary upstream fields fail closed.
- Because request correction already occurs at the edge, an upstream `400`, `413`, or `415` is treated as application-contract drift and becomes a sanitized unavailable response. The new application route stamps its exact Catholic scope on route errors; only a correctly scoped shipment miss remains `404`, and only a correctly scoped changed-idempotency retry remains `409`. An unscoped `400`, `404`, `409`, `413`, or `415` is an older/missing-route version signal and becomes `503` rather than fabricated customer state.
- The client keeps one operation ID for the same uncertain retry, changes it when the canonical payload changes, applies a ten-second deadline through bounded body parsing, cancels terminal bodies it will not parse, suppresses stale completions, and restores a retryable form. It clears the proof after confirmed success.
- Public `GET /api/orders/support-cases` and `POST /api/orders/support-cases/messages` are unavailable. The page does not claim that replies, email, returns, refunds, or resolution are available and warns against entering payment, medical, pastoral, confessional, or other sensitive information.

## Figma evidence

File: `IdqPDkmLo1wYiPFlzet5DY`
Pinned version: `2432704515873010264`
Figma session: `adbe4f2d-1e31-47e0-8107-7bde89c45f4e`

Design context, screenshots, and detailed interaction context were inspected for:

- `3:228` — W-09 order acknowledgment desktop; 11 interactions.
- `3:253` — W-10 follow your order desktop; 11 interactions.
- `3:473` — W-18 orders and service desktop; 11 interactions.
- `8:9693` — W-39 returns and support desktop; 9 interactions.
- `40:661` — W-40 verify your email desktop; 10 interactions.
- `40:838` — W-43 offline desktop; 10 interactions.
- `40:1010` — W-46 record changed desktop; 10 interactions.
- `40:1067` — W-47 access ended desktop; 10 interactions.

Registered responsive counterparts are `3:1201`, `3:1226`, `3:1446`, `8:10035`, `40:1321`, `40:1471`, `40:1616`, and `40:1664`. Runtime behavior was exercised at 390×844 touch and 1280×900 desktop. The React/Tailwind design reference was translated to the repository's semantic HTML, custom-property CSS, and vanilla JavaScript stack.

W-11/W-12 account-profile editing and W-31/W-32 privacy/permission management are not claimed by this increment. The order page links to the existing account entry and exposes only a verification-required handoff; it does not send email, accept a verification code, edit a profile, or grant permission.

## Operation and contract mapping

| Operation | Frontend contract | Safety, idempotency, and state | Executable evidence |
| --- | --- | --- | --- |
| `getCustomerOrder` | Dormant adapter contract: `GET /api/customer/orders/:orderReference`, cookies included, `cache: no-store` | Exact bounded reference; a future server must bind the current identity/order grant and Catholic storefront. The public page does not invoke it. | normalization/path unit tests; production-surface negative browser assertion |
| `requestReturnReview` | Dormant adapter contract: `POST /api/customer/orders/:orderReference/return-reviews` with `expected_version`, `resolution`, bounded details, and `idempotency_key` | Only `QUESTION`, `CORRECTION`, or `RETURN_REVIEW`; the public page exposes no form or mutation. | payload/idempotency unit test; production-surface static assertion |
| `getOperationStatus` | Dormant adapter contract: `POST /api/customer/operations/status` with the original order, idempotency key, and operation reference | The public page exposes no status control and issues no request. | operation-classifier unit test; zero-call browser assertion |
| Shipment-record status | Active `POST /api/orders/tracking` with exact `order_ref` and `tracking_reference` | Read only; Catholic scope; masked six-field response; no cookie, referrer, storage, carrier call, or mutation; bounded deadline/body and stale-result guard | edge/client adversarial suites and mobile/desktop browser journey |
| Atomic customer-support intake | Active `POST /api/orders/support-cases` with one operation ID, shipment proof, subject, and initial message | Case/message/receipt commit atomically; exact five-field Catholic receipt; no email, reply read, return, refund, or resolution claim | service concurrency/rollback, edge/client adversarial, and mobile/desktop browser evidence |

The `/api/customer/*` paths remain dormant frontend contract adapters only. Cursor/Grok Build remains responsible for implementing and proxying those authoritative private routes, identity/order-grant authorization, immutable snapshots, private `no-store` responses, version conflicts, operation lookup, audit, retention, and non-enumerating error semantics. Shipment status and atomic support intake are independently bounded capabilities and are not evidence that a private customer-order, reply, return, or refund contract exists.

## Requirement mapping

| Requirement | Frontend evidence | Test alias/evidence |
| --- | --- | --- |
| `FE-WEB-04`, W-09/W-10/W-18 | Bounded read-only shipment status in `public/order.html`; dormant private normalization in `public/order-service.js` | `T-WEB-04`; shipment edge/client, production-surface, and browser assertions |
| Pending is not paid; financial/fulfillment independence | allowlisted state normalizer and separate state cards | state-label unit test and browser assertions |
| Other customer cannot enumerate order | shared 403/404/410 ended-access state and private snapshot clearing | browser wrong-reference journey |
| Masked private records | masked-field-only normalizer; raw contact/address keys discarded | normalization unit test and browser negative assertions |
| Verified tracking source | `source_verified` gate plus safe public HTTPS parsing | link unit test and browser no-unverified-link assertion |
| Return/correction review, not live refund | allowlisted review request, expected version, one operation identity | payload and browser operation tests |
| W-40/W-43/W-46/W-47 recovery states | verification handoff, offline, conflict, and ended-access panels | static and browser assertions |

## Safety and ownership boundary

- The client never treats a reference, cookie presence, URL parameter, or rendered role as authority.
- No raw address line, unmasked email/name, card data, provider event, or full tracking reference is rendered or persisted.
- A carrier URL is not trusted unless the server explicitly marks the source verified and the URL independently passes public-HTTPS validation.
- Return review receipt is not return approval, refund, replacement, cancellation, shipment change, paid state, or external communication.
- The production public page loads only the shipment-status adapter. It sends no `/api/customer/*` order, return-review, or operation-status request.
- The backend read/projection, public proxy, and browser source changed. No database schema or production record, admin permission, provider adapter, carrier/payment/refund/email integration, deployment, DNS, or credential changed.

## Source-branch verification

- Focused `T-WEB-04` unit/static suite: 10 passed, 0 failed (five order-domain tests plus five v5 website source tests).
- Browser journey: passed at 390×844 touch and 1280×900 desktop. It verifies masked authorized status, separate payment/fulfillment, verified-tracking denial, one versioned review mutation, same-key status recovery, non-enumerating access denial, private-state clearing, and no horizontal overflow.
- Full repository `npm test`: 718 passed, 0 failed.
- `npm run lint:syntax`: 419 JavaScript/module files passed syntax validation.
- `node --check public/order-service.js`: passed.
- `git diff --check`: passed before the implementation commit.

These counts describe the earlier isolated source-branch checkpoint. Canonical integration is re-verified separately after conflict resolution; it is not inferred from that branch run.

## Canonical working-tree verification

Verified 2026-12-15 without deployment or production data:

- Focused support service/application-route/edge/client/proxy/UI adversarial suite: 44 passed, 0 failed.
- `npm run lint:syntax`: 593 JavaScript/module files passed syntax validation.
- `npm run diff-check`: passed.
- The integration owner will rerun the combined storefront, admin, repository, browser, and public dry-run gates after concurrent release-monitoring and shared-boundary changes; this support slice does not claim the prior aggregate counts or bundle size.

The browser journey submits exactly one shipment proof pair by POST with no query and one atomic support intake, renders only the masked last four tracking characters and exact support receipt, verifies retry controls are restored and `aria-busy` is cleared, observes zero public support-message calls, and observes zero calls to `/api/customer/orders/*`, `/api/customer/operations/status`, or return-review operations.

## Release handoff and non-mutating live probe

After an independently authorized release, a full-path synthetic miss can be checked without fixture data or mutation:

```http
POST https://nyahsark.com/api/orders/tracking
Accept: application/json
Content-Type: application/json

{"order_ref":"PROBE-NEVER-ISSUED-20261215-0001","tracking_reference":"PROBE-NOT-A-CARRIER-20261215-0001"}
```

The expected response is `404` with the exact public body `{"error":"Shipment not found"}` and `Content-Type: application/json; charset=utf-8`, `Cache-Control: no-store`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`, `Strict-Transport-Security: max-age=31536000; includeSubDomains`, and `X-Storefront-Scope: CATHOLIC_CHRISTIAN`. It must not include `Location` or `Set-Cookie`. A `503` means the read-only backend binding is unavailable; it is not success evidence. The probe performs one lookup only and neither calls a carrier nor writes D1.

## Remaining backend, product, and release work

- Local member/admin implementation now exists for Catholic order snapshots and human return review (`0167`, `/app/orders`, `/api/app/orders/*`, `/api/admin/commerce/return-reviews*`). The public Worker still 404s unauthenticated `/api/customer/*` so live-smoke `unimplemented-customer-order-stays-closed` remains closed. `/order.html` stays shipment-only.
- Implement/proxy all three customer API contracts with exact actor/order/storefront authorization and private no-store responses.
- Supply immutable order-line, seller, policy, recipient-mask, financial, fulfillment, shipment, and return-review snapshots from authoritative data.
- Implement verified email challenge issuance/confirmation, account profile/preferences, session expiry/revocation, and permission management in the authenticated account product; no demo code or email was fabricated here.
- Add confirmed return eligibility windows, seller-specific terms, attachment scanning if later required, support-case routing, approved reversal/refund behavior, and notification outbox handling in backend work.
- Add a separately reviewed secure POST case-status/staff-reply capability, abuse controls, verified accessible contact alternative, and staff routing/resolution before claiming COM-T23 complete.
- Run authorized staging/provider, assistive-technology, privacy, and real-account cross-tenant tests. Local fixtures are not production/order/provider evidence.
- Rollback is the isolated implementation commit revert; no schema or data rollback is required.
