# PRD 07 | Nyah’s Ark — Catholic Marketplace Facilitator
Version 1.0, specification status `NOT_STARTED`, December 2, 2026

## 1. Product definition, scope, goals and outcomes

**Decision:** prepare the complete primary specification now under the owner’s latest authorization to prepare all 50 PRDs. This authorizes documentation only. It does not authorize implementation, migration, provider setup, deployment, production data access or a status change.

**Source authority:** `work/source_50_concepts.json`, derived from `C:\Users\Mark Anthony Grishaj\OneDrive\Desktop\Nyahs_Ark_Complete_Logo_Package\Website and App\NyahsArk Website and App Idea.docx` with SHA-256 `584693c3198d60cab9eacfe4afaff9805e8c66f4e2b23f3b86982fb276ceb739`. Exact source title: “Nyah’s Ark — Catholic Marketplace Facilitator.” Part: “Part I — Principal Applications.” Section: “Buyer and seller-facing features.” Source locator: title paragraph[188], section paragraph[190], feature paragraphs[191–209], all zero-based. This PRD assigns one stable atomic requirement to each of the 19 exact source statements; no source statement is optional or merged.

**Purpose:** Extend the verified Catholic/Christian storefront into a marketplace facilitator for independently operated Catholic merchants, artists, religious communities and institutional buyers while reusing PRD 05 commerce.

**Audience:** independent Catholic merchants and artists, religious communities, retail buyers, parish and institutional procurement staff, wholesale buyers, marketplace operations, support and finance reviewers.

**Goals and measurable outcomes:** every source feature is usable end to end by its authorized persona; authorization and tenant-isolation tests have zero known bypasses; keyboard and representative screen-reader journeys meet WCAG 2.2 AA; direct/deep links resolve without a selector loop; state changes are auditable and idempotent; notifications and external-provider failures degrade safely; migration/restore/rollback exercises succeed; operational targets are approved before release rather than invented here.

**Included:** seller registration and verification, individual vendor storefronts, photos/listings/pricing/customization/availability, orders/fulfillment/shipping, sales/earnings, multi-vendor browse and artist search, centralized checkout, actual-seller disclosure, buyer protection/customer service, wholesale quotes, parish/institutional/B2B purchasing and religious-community merchandise.

**Excluded:** a Jewish marketplace or cross-posting; inferred seller faith; W-2 artisan employment; direct card handling; unverified payout/KYC claims; automatic listing approval; commingled seller funds/ledgers; or replacement of PRD 05 catalog, cart, checkout, tax, shipping and order truth.

**Dependencies and phase:** Part I web after PRD 04 is LIVE_VERIFIED and PRD 05 shared commerce remains LIVE_VERIFIED; responsive web first, native iOS/Android after Part I web, desktop later. Implementation is dependency-gated on PRD 04 FamilyTies App being `LIVE_VERIFIED`, PRD 05 shared commerce/dual-entry obligations remaining verified, and every earlier module in the approved 05 -> 06 -> 01 -> 02 -> 03 -> 04 -> 07 -> 08 -> 09 -> 10… sequence meeting its gate. Drafting this PRD does not bypass those gates.

**Faith/storefront boundary:** Catholic/Christian marketplace only. Seller/catalog admission is an explicit attested and human-reviewed Catholic marketplace decision, never derived from name, locale or shopping history. Products cannot enter the Hebrew/Jewish catalog without a separate future PRD and approval. The root `/` remains the neutral dual-faith selector; the complete left lockup is not mirrored, only the separately approved right emblem may mirror, and text is never mirrored. Hebrew/Yiddish content requires native review, preserves combining marks and direction, and works without JavaScript and with reduced motion.

**Current clarification:** This is the independent-seller path and remains legally, financially and permission-wise separate from PRD 06 employment/supported-work workflows.

## 2. Atomic source-feature traceability and acceptance

Source IDs `SRC-07-F001` through `SRC-07-F019` are the exact governing atomic IDs. Module aliases `MKT-07-SF01` through `MKT-07-SF19` remain secondary implementation/test references. All are source-required P0 for this module’s eventual release. Each row binds the exact source wording and locator to behavior, acceptance, screen, versioned API, entity, permission, package and test.

| Source feature ID | Exact source feature | Exact source locator | Priority | Behavior and acceptance | Screens, API, data, permission, package and test |
|---|---|---|---|---|---|
| SRC-07-F001 | Register as an independent Catholic merchant or artist. | DOCX p191 (paragraph 191, zero-based); Part I — Principal Applications; No. 7; Buyer and seller-facing features; source_50_concepts.json concepts[number=7].user_facing_functions[0] | P0 source-required | Authorized Independent marketplace seller can register as an independent Catholic merchant or artist via `/merchant`. Success persists or derives `marketplace_sellers` and returns an auditable, accessible result; invalid, unauthorized, stale or duplicate attempts return a typed error with no partial state. | API `/api/v1/marketplace/sellers`; permission `marketplace:seller:apply`; MKT-07-WP02; test `MKT-07-T01` (happy path, validation, denial, retry/idempotency and accessibility). |
| SRC-07-F002 | Create an individual storefront. | DOCX p192 (paragraph 192, zero-based); Part I — Principal Applications; No. 7; Buyer and seller-facing features; source_50_concepts.json concepts[number=7].user_facing_functions[1] | P0 source-required | Authorized Independent marketplace seller can create an individual storefront via `/merchant/storefront`. Success persists or derives `seller_storefronts` and returns an auditable, accessible result; invalid, unauthorized, stale or duplicate attempts return a typed error with no partial state. | API `/api/v1/marketplace/sellers/me`; permission `marketplace:storefront:own`; MKT-07-WP03; test `MKT-07-T02` (happy path, validation, denial, retry/idempotency and accessibility). |
| SRC-07-F003 | Upload product photographs. | DOCX p193 (paragraph 193, zero-based); Part I — Principal Applications; No. 7; Buyer and seller-facing features; source_50_concepts.json concepts[number=7].user_facing_functions[2] | P0 source-required | Authorized Independent marketplace seller can upload product photographs via `/merchant/products`. Success persists or derives `marketplace_listings` and returns an auditable, accessible result; invalid, unauthorized, stale or duplicate attempts return a typed error with no partial state. | API `/api/v1/marketplace/listings`; permission `marketplace:listing:own`; MKT-07-WP03; test `MKT-07-T03` (happy path, validation, denial, retry/idempotency and accessibility). |
| SRC-07-F004 | List and describe products. | DOCX p194 (paragraph 194, zero-based); Part I — Principal Applications; No. 7; Buyer and seller-facing features; source_50_concepts.json concepts[number=7].user_facing_functions[3] | P0 source-required | Authorized Independent marketplace seller can list and describe products via `/merchant/products`. Success persists or derives `marketplace_listings` and returns an auditable, accessible result; invalid, unauthorized, stale or duplicate attempts return a typed error with no partial state. | API `/api/v1/marketplace/listings`; permission `marketplace:listing:own`; MKT-07-WP03; test `MKT-07-T04` (happy path, validation, denial, retry/idempotency and accessibility). |
| SRC-07-F005 | Set product prices. | DOCX p195 (paragraph 195, zero-based); Part I — Principal Applications; No. 7; Buyer and seller-facing features; source_50_concepts.json concepts[number=7].user_facing_functions[4] | P0 source-required | Authorized Independent marketplace seller can set product prices via `/merchant/products`. Success persists or derives `marketplace_listings` and returns an auditable, accessible result; invalid, unauthorized, stale or duplicate attempts return a typed error with no partial state. | API `/api/v1/marketplace/listings`; permission `marketplace:listing:own`; MKT-07-WP03; test `MKT-07-T05` (happy path, validation, denial, retry/idempotency and accessibility). |
| SRC-07-F006 | Offer customized products. | DOCX p196 (paragraph 196, zero-based); Part I — Principal Applications; No. 7; Buyer and seller-facing features; source_50_concepts.json concepts[number=7].user_facing_functions[5] | P0 source-required | Authorized Independent marketplace seller can offer customized products via `/merchant/products`. Success persists or derives `marketplace_listings` and returns an auditable, accessible result; invalid, unauthorized, stale or duplicate attempts return a typed error with no partial state. | API `/api/v1/marketplace/listings`; permission `marketplace:listing:own`; MKT-07-WP03; test `MKT-07-T06` (happy path, validation, denial, retry/idempotency and accessibility). |
| SRC-07-F007 | Manage product availability. | DOCX p197 (paragraph 197, zero-based); Part I — Principal Applications; No. 7; Buyer and seller-facing features; source_50_concepts.json concepts[number=7].user_facing_functions[6] | P0 source-required | Authorized Independent marketplace seller can manage product availability via `/merchant/products`. Success persists or derives `marketplace_listings` and returns an auditable, accessible result; invalid, unauthorized, stale or duplicate attempts return a typed error with no partial state. | API `/api/v1/marketplace/listings`; permission `marketplace:listing:own`; MKT-07-WP03; test `MKT-07-T07` (happy path, validation, denial, retry/idempotency and accessibility). |
| SRC-07-F008 | Receive customer orders. | DOCX p198 (paragraph 198, zero-based); Part I — Principal Applications; No. 7; Buyer and seller-facing features; source_50_concepts.json concepts[number=7].user_facing_functions[7] | P0 source-required | Authorized Independent marketplace seller can receive customer orders via `/merchant/orders`. Success persists or derives `marketplace_order_allocations` and returns an auditable, accessible result; invalid, unauthorized, stale or duplicate attempts return a typed error with no partial state. | API `/api/v1/marketplace/orders`; permission `marketplace:order:seller`; MKT-07-WP04; test `MKT-07-T08` (happy path, validation, denial, retry/idempotency and accessibility). |
| SRC-07-F009 | Manage fulfillment and shipping. | DOCX p199 (paragraph 199, zero-based); Part I — Principal Applications; No. 7; Buyer and seller-facing features; source_50_concepts.json concepts[number=7].user_facing_functions[8] | P0 source-required | Authorized Independent marketplace seller can manage fulfillment and shipping via `/merchant/orders`. Success persists or derives `marketplace_order_allocations` and returns an auditable, accessible result; invalid, unauthorized, stale or duplicate attempts return a typed error with no partial state. | API `/api/v1/marketplace/orders`; permission `marketplace:order:seller`; MKT-07-WP04; test `MKT-07-T09` (happy path, validation, denial, retry/idempotency and accessibility). |
| SRC-07-F010 | Track sales and earnings. | DOCX p200 (paragraph 200, zero-based); Part I — Principal Applications; No. 7; Buyer and seller-facing features; source_50_concepts.json concepts[number=7].user_facing_functions[9] | P0 source-required | Authorized Independent marketplace seller can track sales and earnings via `/merchant/earnings`. Success persists or derives `seller_ledger_entries` and returns an auditable, accessible result; invalid, unauthorized, stale or duplicate attempts return a typed error with no partial state. | API `/api/v1/marketplace/earnings`; permission `marketplace:finance:own`; MKT-07-WP04; test `MKT-07-T10` (happy path, validation, denial, retry/idempotency and accessibility). |
| SRC-07-F011 | Browse products from multiple Catholic vendors. | DOCX p201 (paragraph 201, zero-based); Part I — Principal Applications; No. 7; Buyer and seller-facing features; source_50_concepts.json concepts[number=7].user_facing_functions[10] | P0 source-required | Authorized Independent marketplace seller can browse products from multiple Catholic vendors via `/catholic/marketplace`. Success persists or derives `marketplace_listings` and returns an auditable, accessible result; invalid, unauthorized, stale or duplicate attempts return a typed error with no partial state. | API `/api/v1/catholic/marketplace/listings`; permission `marketplace:public`; MKT-07-WP03; test `MKT-07-T11` (happy path, validation, denial, retry/idempotency and accessibility). |
| SRC-07-F012 | Search for independent religious artists. | DOCX p202 (paragraph 202, zero-based); Part I — Principal Applications; No. 7; Buyer and seller-facing features; source_50_concepts.json concepts[number=7].user_facing_functions[11] | P0 source-required | Authorized Independent marketplace seller can search for independent religious artists via `/catholic/marketplace`. Success persists or derives `marketplace_listings` and returns an auditable, accessible result; invalid, unauthorized, stale or duplicate attempts return a typed error with no partial state. | API `/api/v1/catholic/marketplace/listings`; permission `marketplace:public`; MKT-07-WP03; test `MKT-07-T12` (happy path, validation, denial, retry/idempotency and accessibility). |
| SRC-07-F013 | Purchase religious products through centralized checkout. | DOCX p203 (paragraph 203, zero-based); Part I — Principal Applications; No. 7; Buyer and seller-facing features; source_50_concepts.json concepts[number=7].user_facing_functions[12] | P0 source-required | Authorized Independent marketplace seller can purchase religious products through centralized checkout via `/catholic/marketplace`. Success persists or derives `marketplace_listings` and returns an auditable, accessible result; invalid, unauthorized, stale or duplicate attempts return a typed error with no partial state. | API `/api/v1/catholic/marketplace/listings`; permission `marketplace:public`; MKT-07-WP03; test `MKT-07-T13` (happy path, validation, denial, retry/idempotency and accessibility). |
| SRC-07-F014 | Identify the actual seller of each product. | DOCX p204 (paragraph 204, zero-based); Part I — Principal Applications; No. 7; Buyer and seller-facing features; source_50_concepts.json concepts[number=7].user_facing_functions[13] | P0 source-required | Authorized Independent marketplace seller can identify the actual seller of each product via `/catholic/marketplace`. Success persists or derives `marketplace_listings` and returns an auditable, accessible result; invalid, unauthorized, stale or duplicate attempts return a typed error with no partial state. | API `/api/v1/catholic/marketplace/listings`; permission `marketplace:public`; MKT-07-WP03; test `MKT-07-T14` (happy path, validation, denial, retry/idempotency and accessibility). |
| SRC-07-F015 | Access buyer protections and customer service. | DOCX p205 (paragraph 205, zero-based); Part I — Principal Applications; No. 7; Buyer and seller-facing features; source_50_concepts.json concepts[number=7].user_facing_functions[14] | P0 source-required | Authorized Independent marketplace seller can access buyer protections and customer service via `/catholic/marketplace`. Success persists or derives `marketplace_listings` and returns an auditable, accessible result; invalid, unauthorized, stale or duplicate attempts return a typed error with no partial state. | API `/api/v1/catholic/marketplace/listings`; permission `marketplace:public`; MKT-07-WP03; test `MKT-07-T15` (happy path, validation, denial, retry/idempotency and accessibility). |
| SRC-07-F016 | Request wholesale pricing. | DOCX p206 (paragraph 206, zero-based); Part I — Principal Applications; No. 7; Buyer and seller-facing features; source_50_concepts.json concepts[number=7].user_facing_functions[15] | P0 source-required | Authorized Independent marketplace seller can request wholesale pricing via `/merchant/wholesale`. Success persists or derives `wholesale_requests` and returns an auditable, accessible result; invalid, unauthorized, stale or duplicate attempts return a typed error with no partial state. | API `/api/v1/marketplace/wholesale-requests`; permission `marketplace:b2b:scoped`; MKT-07-WP04; test `MKT-07-T16` (happy path, validation, denial, retry/idempotency and accessibility). |
| SRC-07-F017 | Enable parish and institutional purchasing. | DOCX p207 (paragraph 207, zero-based); Part I — Principal Applications; No. 7; Buyer and seller-facing features; source_50_concepts.json concepts[number=7].user_facing_functions[16] | P0 source-required | Authorized Independent marketplace seller can enable parish and institutional purchasing via `/merchant/wholesale`. Success persists or derives `wholesale_requests` and returns an auditable, accessible result; invalid, unauthorized, stale or duplicate attempts return a typed error with no partial state. | API `/api/v1/marketplace/wholesale-requests`; permission `marketplace:b2b:scoped`; MKT-07-WP04; test `MKT-07-T17` (happy path, validation, denial, retry/idempotency and accessibility). |
| SRC-07-F018 | Access business-to-business purchasing opportunities. | DOCX p208 (paragraph 208, zero-based); Part I — Principal Applications; No. 7; Buyer and seller-facing features; source_50_concepts.json concepts[number=7].user_facing_functions[17] | P0 source-required | Authorized Independent marketplace seller can access business-to-business purchasing opportunities via `/merchant/wholesale`. Success persists or derives `wholesale_requests` and returns an auditable, accessible result; invalid, unauthorized, stale or duplicate attempts return a typed error with no partial state. | API `/api/v1/marketplace/wholesale-requests`; permission `marketplace:b2b:scoped`; MKT-07-WP04; test `MKT-07-T18` (happy path, validation, denial, retry/idempotency and accessibility). |
| SRC-07-F019 | Support merchandise produced by religious communities. | DOCX p209 (paragraph 209, zero-based); Part I — Principal Applications; No. 7; Buyer and seller-facing features; source_50_concepts.json concepts[number=7].user_facing_functions[18] | P0 source-required | Authorized Independent marketplace seller can support merchandise produced by religious communities via `/catholic/marketplace/vendors/:vendorId`. Success persists or derives `marketplace_sellers` and returns an auditable, accessible result; invalid, unauthorized, stale or duplicate attempts return a typed error with no partial state. | API `/api/v1/catholic/marketplace/vendors`; permission `marketplace:public`; MKT-07-WP03; test `MKT-07-T19` (happy path, validation, denial, retry/idempotency and accessibility). |

Traceability rule: changing source wording, dropping a row, reusing an ID for a different behavior, or marking a test complete without evidence requires an explicit owner-approved revision. Enabling controls may be added with `EN-*` IDs but may not substitute for these source features.

## 3. Personas, organizations, tenancy, roles, permissions and consent

Use the shared account/organization identity contract, but issue separate module grants. One account may hold different roles in different organizations and modules; a store selection, surname, locale, prayer, donation, family, disability, support request or content choice never grants a role or establishes religion. Public, authenticated-self, delegated, organization-scoped and privileged-admin access are distinct.

| Role | Allowed | Explicitly denied |
|---|---|---|
| Buyer | browse Catholic marketplace, buy through common checkout, request support/quotes and see actual seller | view private seller finance/KYC or use a Jewish cart/context |
| Seller applicant | submit business/identity/marketplace evidence and track review | publish or receive orders before approval |
| Approved seller staff | manage only delegated storefront/listings/orders/fulfillment/earnings views | access another seller, change common payment truth or publish without review |
| Institutional buyer | use verified organization profile, quote/purchase-order workflow and scoped buyer members | obtain wholesale terms or tax status without review |
| Marketplace reviewer/support | review sellers/listings, disputes and buyer protection cases within scope | control unrelated catalog or seller funds |
| Finance/settlement reviewer | view provider settlement references and reconcile seller ledger | change orders or mark payout paid without verified provider evidence |
| Catholic catalog administrator | approve Catholic catalog publication | approve Hebrew/Jewish publication or infer seller identity |

Every private row carries the applicable tenant/resource context and is authorized server-side by action, resource, organization, relationship, scope, expiry and status. Invitations and delegation are `INVITED -> ACTIVE -> REVOKED/EXPIRED`; revocation immediately blocks new reads/writes and invalidates outstanding links/tokens. Consent records include purpose, subject, controller, version, scope, granted/withdrawn time and evidence. Assisted actions record both subject and actor. Public projections are allowlists, never joins over private tables.

Preserve the existing owner-admin boundary. The current tracked admin login is not a general member identity service. DEC-015 establishes that the live admin is an email-only flow deployed from an uncommitted worktree, while tracked `main` can reintroduce an obsolete alias/hard-coded recovery behavior. Before any admin-affecting deploy, faithfully reconcile the live flow, preserve approved subjects/recovery, test owner access, and do not reset credentials or silently deploy the unmerged TOTP proposal.

## 4. Complete frontend: routes, screens, fields, states and workflows

| Route or screen | Required interface and behavior |
|---|---|
| /catholic/marketplace | Catholic-context vendor/product browse, filters, seller disclosure and centralized cart handoff |
| /catholic/marketplace/vendors/:vendorId | approved vendor storefront, policies, products and religious-community attribution |
| /catholic/marketplace/products/:listingId | seller, customization, availability, fulfillment promise, protection terms and Catholic catalog context |
| /merchant | seller application or approved seller dashboard |
| /merchant/storefront | store profile, policies, staff grants and preview |
| /merchant/products | listing drafts, photos, variants/customization, price, availability and review |
| /merchant/orders | seller-scoped order lines, fulfillment, shipment and customer-service workflow |
| /merchant/earnings | gross sales, fees, refunds, reserves and verified settlement status |
| /merchant/wholesale | wholesale/institutional quote requests and offers |
| /admin/modules/marketplace | seller/listing review, disputes, buyer protection, institutional verification, finance reconciliation and audit |

**Fields and validation:** seller legal/display identity, religious-community status if attested and verified, tax/payout provider onboarding reference, storefront name/policies, listing title/description/photos/rights/category/price/currency/availability, customization schema and lead time, fulfillment/shipping facts, actual seller disclosure, wholesale minimum/terms, institutional buyer verification, fee schedule version and customer-service case. Required fields are marked in text; validation is inline plus a summary; drafts survive recoverable failures where safe; destructive actions require clear scope and confirmation; dates show time zone; money uses currency/minor units; no control relies on color, hover, drag, animation or sound alone.

Every screen implements `loading`, `empty`, `validation_error`, `saving/queued`, `success`, `permission_denied`, `session_expired`, `stale_version/conflict`, `provider_unavailable`, `offline where supported` and `retry` states. A denial does not reveal whether an unauthorized resource exists. State-machine labels in Section 5 appear in plain language with the next valid action.

Navigation keeps the canonical module URL and query/fragment on sign-in return; direct and legacy links bypass `/`; back/refresh never silently repeats a mutation; cross-store links carry an explicit immutable storefront context only when a commerce operation requires it. A missing store context fails closed instead of using locale, referrer, account or prior store. Store switch never merges carts, drafts or module permissions.

Apply `DESIGN.md`: pink-led tokens (`#fff7fb`, `#fff0f6`, wine/rose/plum accents), Georgia/Times public typography, Arial/system utility typography, preserved `public/logo.png`, visible `#8a1d54` focus, 44px minimum targets, forced-colors support, reduced motion and no text mirroring. Public informational essentials have a no-JavaScript path; authenticated mutations show an accessible fallback/contact. Localization externalizes strings; RTL is structural, not a mirrored screenshot. Responsive web supports narrow mobile through desktop without hiding essential actions.

## 5. Backend services, state machines, business rules, jobs and failure handling

| Service | Responsibility |
|---|---|
| Seller and storefront service | onboarding, attestations, verification, staff grants, policies and suspension |
| Marketplace listing service | seller-owned drafts, media, customization, Catholic catalog review and publication through PRD 05 |
| Marketplace order allocation service | immutable storefront/order/seller attribution, seller line views and centralized checkout bridge |
| Fulfillment and support service | shipment events, service cases, buyer protection and dispute evidence |
| Wholesale/institutional service | organization verification, quote negotiation and approved B2B terms |
| Seller ledger/settlement service | fees, refunds, reserves and verified provider settlement references without holding raw payment credentials |

| Domain object | Allowed state model |
|---|---|
| Seller | APPLIED -> EVIDENCE_REVIEW -> APPROVED -> ACTIVE; NEEDS_INFO, SUSPENDED, REVOKED |
| Listing | DRAFT -> SUBMITTED -> CONTENT_REVIEW -> CATALOG_APPROVED -> PUBLISHED; CHANGES_REQUIRED, REJECTED, PAUSED, ARCHIVED |
| Order line | PLACED -> ACCEPTED -> IN_FULFILLMENT -> SHIPPED -> DELIVERED; CANCELLED, RETURN_REQUESTED, RETURNED, DISPUTED |
| Custom order | REQUESTED -> SELLER_QUOTED -> BUYER_ACCEPTED -> CAPACITY_RESERVED -> IN_PRODUCTION -> fulfilled order states |
| Wholesale quote | REQUESTED -> QUALIFIED -> OFFERED -> ACCEPTED/DECLINED/EXPIRED |
| Seller settlement | PENDING -> ELIGIBLE -> PROVIDER_PROCESSING -> VERIFIED_PAID; HELD, FAILED, REVERSED |

**Domain rules:** All public reads and writes carry the immutable Catholic storefront ID and seller/listing scope. Central checkout remains PRD 05’s server-authoritative cart/quote/order/payment flow; marketplace services allocate seller lines after verified order events and never recompute totals from the client. Inventory/custom capacity uses optimistic concurrency and reservation. Every product visibly identifies the actual seller. Seller fees and settlement states are versioned; only verified provider events mark paid. PRD 06 participants cannot be silently converted into sellers or have wages routed through this ledger.

**Concurrency and idempotency:** every mutation accepts `Idempotency-Key` and/or `expected_version`; keys are scoped to actor, operation and resource and retain the canonical response. Database constraints guard illegal transitions. At-least-once events use a transactional outbox and consumer deduplication. Compare-and-swap prevents lost updates. External callbacks are signature-, timestamp- and replay-verified. Partial provider success moves to a review/reconciliation state; it never fabricates success.

**Jobs and queues:** seller re-verification; listing/content re-review; inventory/capacity expiration; order acceptance/fulfillment reminders; shipping polling; return/dispute deadlines; settlement reconciliation; stale quote expiry; Catholic search/index/cache invalidation. Jobs use bounded exponential retry, dead-letter queues, observable attempt IDs and human runbooks. No job expands authorization or crosses storefront/tenant boundaries. Scale by tenant/resource indexes, cursor pagination, bounded uploads, cache keys including tenant/storefront/version, aggregate rather than individual public data, and backpressure; do not add a second platform stack.

## 6. Database, storage, migration, retention and recovery

The following is a proposed additive schema to be mapped onto verified shared accounts, organizations, grants, audit, outbox and idempotency primitives. Names may change only through a recorded mapping decision; semantics and constraints may not be weakened.

| Entity | Required fields, keys and constraints |
|---|---|
| marketplace_sellers | id, owner_account, legal/display identity, seller_type, Catholic attestation/review, KYC/provider refs, status, policy versions |
| seller_staff_grants | seller_id, account_id, role/scope, expiry, status; unique active scope |
| seller_storefronts | seller_id, slug, display profile, policies, support contacts, state, version; Catholic context fixed |
| marketplace_listings / listing_versions | seller, canonical product ref, draft snapshot, rights, customization schema, lead time, state and Catholic review |
| listing_media / listing_variants | private assets/approved derivatives; SKU/options, price minor, availability/capacity version |
| marketplace_order_allocations | PRD 05 order/line, seller, listing revision, storefront, quantity, amounts, fee schedule and immutable origin |
| seller_fulfillments / shipments | allocation, status, carrier/service/tracking, package, timestamps and exception |
| marketplace_service_cases | order/allocation, buyer/seller, type, evidence objects, assignee, decision and appeal |
| seller_ledger_entries / seller_settlements | allocation/refund/fee/reserve, signed minor amount, currency, provider reference, status; unique source/type/version |
| wholesale_requests / wholesale_offers | buyer organization, seller/items, quantities, terms, expiry, approval and accepted order ref |
| institutional_buyers / buyer_memberships | organization verification, tax/procurement refs, account roles and expiry |

| Shared entity | Module use |
|---|---|
| accounts / organizations / memberships | shared identity and tenant membership only; module roles remain separate |
| module_grants | module, tenant, resource/action scope, grantor, status, expiry and version; no cross-module implied grant |
| consents / notification_preferences | purpose/version/scope/withdrawal and channel/quiet-hours; notification content minimized |
| audit_events | append-only actor/action/resource/result/purpose/request ID; sensitive payload excluded |
| outbox_events / consumed_events | versioned minimal event envelope, event ID, aggregate ID/version, attempts and consumer deduplication |
| idempotency_keys | actor/operation/resource/key, request hash, canonical response and expiry |

All foreign keys include or validate tenant ownership. Use UUID/opaque IDs, UTC timestamps plus source time zone, integer minor units for money, explicit locale/direction, check constraints for enums/ranges, and composite unique keys for idempotency and version. Apply server authorization/RLS where supported; service roles never reach the browser. Private objects use non-public buckets, MIME/signature/size validation, malware quarantine, metadata stripping where appropriate, short-lived signed URLs and derivative allowlists.

**Migration:** inventory actual tables/routes/data first; add nullable or safely defaulted structures; dual-read only behind a disabled flag; backfill only deterministic mappings; write an audit row for each decision; quarantine unknowns; never infer faith, family, disability, role or storefront; compare counts/hashes; make reruns idempotent; preserve old columns until verified rollback/roll-forward. Migration numbering is assigned from the then-current repository, not frozen by this PRD.

**Retention and recovery:** Keep seller/order/settlement/tax records per approved legal policy; remove expired KYC artifacts from Nyah’s Ark when provider references suffice; preserve disputes and accounting history; unpublish listings without erasing fulfilled-order attribution. Document deletion, export, hold and incident rules before real data. Backups are encrypted, access-controlled and separately retained; restore drills verify relational rows, object hashes, grants, outbox position and search/cache invalidation. Synthetic fixtures use obviously fictitious people/organizations and never simulate production approval.

## 7. Versioned APIs, integrations, events and errors

All new contracts are under `/api/v1`; breaking changes require `/api/v2` or a compatible versioned media/event type. JSON uses stable IDs, ISO-8601 UTC timestamps, explicit locale/time zone and cursor pagination (`items`, `next_cursor`, `has_more`). Mutations require authenticated role where shown, CSRF/origin protection for browser sessions, request-size limits and idempotency/version control.

| Method and path | Authorized role | Request, response and enforcement |
|---|---|---|
| POST /api/v1/marketplace/sellers | applicant | attestations and provider onboarding refs -> APPLIED; idempotent and rate-limited |
| GET/PATCH /api/v1/marketplace/sellers/me; POST /api/v1/marketplace/sellers/me/staff | seller owner | own profile/storefront/grants with expected_version |
| POST /api/v1/marketplace/listings; POST /api/v1/marketplace/listings/:id/submit | seller staff | draft/version/media/customization -> review; no direct publish |
| GET /api/v1/catholic/marketplace/listings; GET /api/v1/catholic/marketplace/vendors/:id | public | Catholic-scoped paginated published data and actual seller |
| POST /api/v1/catholic/cart/marketplace-lines | buyer | PRD 05 cart mutation with storefront, listing revision, seller and customization validation |
| GET /api/v1/marketplace/orders; POST /api/v1/marketplace/order-lines/:id/fulfillment-events | seller staff | seller-scoped allocation and monotonic fulfillment event |
| GET /api/v1/marketplace/earnings | seller finance | paginated ledger, fee/refund/reserve and verified settlements |
| POST /api/v1/marketplace/service-cases | buyer/seller/support | scoped case/evidence; malware-safe uploads and appeal |
| POST /api/v1/marketplace/wholesale-requests; POST /api/v1/marketplace/wholesale-offers/:id/accept | institutional buyer/seller | versioned quote/offer and common order conversion |
| POST /api/v1/admin/marketplace/sellers/:id/reviews; POST /api/v1/admin/marketplace/listings/:id/reviews | scoped reviewer | reasoned append-only decision; wrong catalog scope denied |
| POST /api/v1/internal/marketplace/commerce-events | PRD 05 service | signed at-least-once order/payment/refund event with event ID and immutable storefront |

**Example envelope:** request `{"expected_version":3,"idempotency_key":"uuid","data":{...}}` returns `{"data":{"id":"uuid","state":"...","version":4},"request_id":"uuid"}`. Errors return `{"error":{"code":"FORBIDDEN|VALIDATION_FAILED|NOT_FOUND|CONFLICT|RATE_LIMITED|PROVIDER_UNAVAILABLE","message":"safe text","field_errors":[],"retryable":false},"request_id":"uuid"}` with appropriate 4xx/5xx status. Unauthorized and nonexistent private resources use non-enumerating semantics.

**Events:** `marketplace.seller_approved.v1`, `marketplace.listing_published.v1`, `marketplace.order_allocated.v1`, `marketplace.fulfillment_changed.v1`, `marketplace.service_case_changed.v1`, `marketplace.settlement_verified.v1`. Envelope: `event_id`, `type`, `occurred_at`, `aggregate_id`, `aggregate_version`, `tenant_id`, optional explicit `storefront_id`, minimal `data`, and `trace_id`. Consumers are idempotent; PII, secrets, free-text case content and inferred faith never enter shared events.

**Integrations:** PRD 05 catalog/cart/checkout/order/tax/shipping/payment; provider-hosted seller onboarding/payouts when approved; carrier adapter; notification; Catholic content review; shared identity with separate seller grants. Provider names, data regions, retention, subprocessors, accessibility, sandbox behavior, outage modes, costs and webhook verification must be documented before selection. Public endpoints have route-specific IP/account/device abuse controls that do not block legitimate high-risk access; privileged/admin endpoints have stronger rate limits and reauthentication. Webhooks acknowledge only after durable deduplication.

## 8. Security, privacy, safeguarding, accessibility and compliance

**Module threat model:** Threats include fake sellers, account takeover, cross-seller IDOR, catalog leakage, counterfeit/prohibited items, price/inventory races, payout diversion, fraudulent tracking, buyer/seller harassment and dispute-evidence abuse. Use provider-hosted identity/payout flows, MFA/reauth for finance changes, delayed verified bank-change activation, immutable allocation/storefront IDs, content review, signed webhooks, malware scanning and audited support access.

Common controls: OIDC/session security with rotation and revocation; password-established/recent authentication for privileged changes; MFA only through an owner-approved, access-safe enrollment/recovery migration; least privilege and tenant/resource checks; CSRF/origin protection; CSP and security headers; encryption in transit/at rest; managed secrets/KMS; input/output encoding; upload quarantine; dependency/SAST/secret scans; tamper-evident audit; alerting; incident containment, notification and postmortem; tested backup/restore. Never log tokens, passwords, recovery data, payment instruments or sensitive free text.

**AI and human review:** Listing assistance, if later enabled, inherits the existing bounded Listing Copilot policy: editable suggestions only, no authentication/provenance/religious/legal determination, deterministic policy gates and human review. It is not required for launch.

No system may infer religion, denomination, disability, diagnosis, family relationship, capacity, protected status, eligibility or permission from name, language, locale, device, content, art, behavior, purchase, donation, prayer or storefront. Explicit voluntary information is purpose-bound, revocable and never reused as authorization or public metadata.

Accessibility release target is WCAG 2.2 AA: semantic headings/landmarks, labels/instructions/errors, keyboard and switch access, logical focus, focus restoration, 44px targets, zoom/reflow to 400%, contrast, text alternatives, captions/transcripts, no color-only meaning, pause/stop for motion, reduced-motion and forced-colors support, accessible authentication, plain language and screen-reader announcements. Test with automated tools plus manual keyboard, VoiceOver and NVDA (or approved equivalents), and representative users where risk warrants.

Legal, canonical, safeguarding, employment, tax, records, privacy, export/sanctions, accessibility and consumer obligations are jurisdiction-specific and require qualified approval; this PRD does not make a legal determination. High-impact denials, routing, identity, safety, faith-content and financial actions retain a named human owner, explanation, correction and appeal.

## 9. Repository mapping, commands, configuration and compatibility

Observed repository baseline is Git `653f187` on `main` with uncommitted release work; this PRD does not claim those changes are committed, deployed or live. Existing paths below were verified. Proposed paths are unique to this module and must be reconciled with concurrent work before implementation.

| Concern | Verified current path | Proposed module path or rule |
|---|---|---|
| Public shell/design | public/index.html, public/site.css, public/store.css, public/logo.png | public/modules/07-catholic-marketplace/index.html, module.js and module.css; reuse DESIGN.md tokens/assets |
| Public routing/API proxy | public-worker/gallery-worker.js, public-worker/dual-entry-contract.mjs | extend verified allowlist in gallery-worker.js; add public-worker/modules/07-catholic-marketplace.mjs only if needed; preserve selector/deep links |
| Backend/domain | admin/src/entrypoint.js plus existing admin/src services | admin/src/modules/07-catholic-marketplace/ with service, policy, repository and event adapter; register explicitly |
| Admin UI | admin/ui/admin.html, admin/ui/admin.js, admin/ui/styles.css | admin/ui/modules/07-catholic-marketplace/; do not create a second admin/auth stack |
| Authentication | admin/src/auth.js and admin/ui/auth/*; live divergence in DEC-015 | preserve owner flow; general module identity/grants are a separate shared service after approved design |
| Schema/migrations | admin/src/schema.js, admin/migrations/0001…0007 | admin/migrations/<next-sequential>_07_catholic_marketplace.sql; additive and reversible/roll-forward safe |
| Tests | public-worker/test/, admin/test/, admin/ui/*.test.mjs | public-worker/test/07-catholic-marketplace.test.mjs; admin/test/modules/07-catholic-marketplace.test.mjs; admin/ui/modules/07-catholic-marketplace.test.mjs |
| Evidence/docs | docs/nyahs-ark-release/RELEASE_EVIDENCE/ and ledger | RELEASE_EVIDENCE/MKT-07-*.md; update ledger only with actual evidence |

Package manager is npm with committed lockfiles. Baseline commands: `npm ci`, `npm test`, `npm run test:storefront`, `npm run test:admin`, `npm run deploy:dry`. Do not introduce another framework, database, auth provider, package manager or build system without an approved architecture decision. Keep checkout/provider code capability-gated.

Proposed configuration names: CATHOLIC_MARKETPLACE_MODULE_ENABLED, MARKETPLACE_SELLER_PROVIDER, MARKETPLACE_PAYOUT_WEBHOOK_SECRET, MARKETPLACE_FEE_SCHEDULE_VERSION, MARKETPLACE_SUPPORT_QUEUE. Flags default false in every environment. Secrets are Wrangler/managed-secret bindings, never repository values or public config. Add config validation with safe startup failure. Compatibility: preserve `/`, `/catholic`, `/jewish`, current Catholic legacy catalog/product/cart links, privacy/terms, public API allowlist, separate carts/catalog/search/cache/publication and exact admin owner access.

## 10. Test strategy, source coverage and evidence

All 19 atomic tests `MKT-07-T01`–`MKT-07-T19` are `NOT_STARTED` (not executed). Section 2 is the machine-checkable coverage index: every test must cite its source ID, fixture, route/API/entity/permission, commit, command, result and evidence artifact.

| Suite ID | Required coverage | Release condition |
|---|---|---|
| MKT-07-UNIT | state transitions, validators, policies, calculations, redaction and error mapping | all deterministic branches and illegal transitions pass |
| MKT-07-AUTH | anonymous/self/delegate/tenant/admin matrices; revoked/expired grants; cross-tenant IDOR; DEC-015 owner-login regression | zero unauthorized read/write or owner lockout |
| MKT-07-API | schemas, examples, pagination, idempotency, stale versions, replay, rate limit and provider outage | versioned contract tests pass |
| MKT-07-UI | all routes/states, validation, draft recovery, direct/deep links, back/refresh and no-JS public essentials | supported responsive browsers pass |
| MKT-07-A11Y | axe or equivalent plus keyboard, focus, reflow/zoom, contrast, forced colors, reduced motion, screen readers, captions/transcripts | WCAG 2.2 AA issues resolved or formally blocked |
| MKT-07-SEC | threat cases, CSRF/CSP, upload/malware, secrets/logs, tenant/store isolation, abuse and incident runbook | security review approves |
| MKT-07-MIG | empty/known/unknown/corrupt data, interrupted/idempotent rerun, counts/hashes, rollback/reapply and restore | no loss, inference or cross-scope leakage |
| MKT-07-REG | root selector, left/right brand rules, both storefronts, separate catalogs/search/cache/carts, store switch, legacy/deep links, PRD 05/06/01 regressions | full prior release suite stays green |
| MKT-07-E2E | representative authorized source-feature journeys plus notification/provider failure and human operations | staging evidence and owner acceptance |

Use synthetic data and provider sandboxes. Hardware, identity, payment, legal, safeguarding or partner claims require real approved evidence before production. Performance/load tests set targets from measured traffic and operational needs, then prove p95 latency, queue lag, backpressure and recovery; this PRD does not invent numbers. A passing test is not deployment evidence.

## 11. Deployment, observability, rollback and release evidence

Environments are local -> test -> isolated staging -> production. The feature flag `CATHOLIC_MARKETPLACE_MODULE_ENABLED` stays false by default. CI runs lockfile install, lint/type/schema checks available in the repo, unit/contract/integration/UI/accessibility/security suites, migration dry run and `npm run deploy:dry`. Staging uses synthetic/provider-sandbox data and separate keys/queues/buckets/indexes.

Before cutover: dependencies are LIVE_VERIFIED; owner-admin login/recovery is reconciled to DEC-015; migrations/backups/restore and rollback are rehearsed; routes/deep links/store isolation pass; policies, translations, content, providers, operators, support and incident owners are approved; dashboards/alerts/runbooks exist; evidence records exact commit, config names (not values), migration IDs, commands/results, URLs and reviewers.

Cutover is a controlled flag enable for approved cohorts/tenants, then production smoke tests and observation. Abort for owner-access failure, authorization leak, data loss/corruption, wrong-store exposure, unsafe guidance/content, migration mismatch, provider signature/reconciliation failure, severe accessibility regression or unowned alert. Rollback disables the flag/routes/jobs, restores the prior worker build, stops new writes safely, drains/quarantines events, invalidates exact caches/indexes and restores only from a verified backup when roll-forward cannot repair; immutable audit/financial/evidence history is preserved.

Observability: request/trace IDs, safe structured logs, auth denials, state-transition failures, queue depth/age/dead letters, provider failures, notification delivery, cache/index version, migration/restore status and module-specific safety indicators. No sensitive content or inferred faith in logs/metrics. Release evidence belongs under `docs/nyahs-ark-release/RELEASE_EVIDENCE/MKT-07-*.md`; the ledger changes only after evidence exists.

This PRD authorizes no DNS, provider purchase, secret creation, migration execution, production deploy, real-user onboarding, credential change or live message/payment. Such operations need separate explicit authority and the shared release gate.

## 12. Native mobile, desktop and future integrations

**Web phase:** implement the complete responsive web workflow only in the approved sequence. An installable PWA/offline behavior is included only where a source feature or safety design explicitly requires it; offline data is minimized, encrypted where supported, revocable and conflict-tested.

**Native mobile phase:** after every Part I web module is released and verified, create shared iOS/Android clients that consume the same versioned APIs, events and permission rules. Native work may add verified push, camera/file/device capabilities and secure local storage, but cannot fork data truth, relax grants, infer store/religion or omit source features. App-store privacy disclosures, deep/universal links, accessibility, background limits, offline conflict and notification safety need separate evidence.

**Desktop phase:** macOS/Windows follows mobile and reuses the same contracts. Desktop may add managed-device/file workflows only after threat modeling; no local admin bypass or embedded secret. Future integration boundaries are those in Section 7 and remain provider-adapter interfaces behind flags. No native/desktop implementation is claimed by this document.

## 13. Dependency-ordered implementation work packages

Every package is independently testable and remains blocked until its dependencies and authorization are satisfied. Paths are proposed from the verified current repository and must be re-inventoried at package start. Prohibitions for every package: do not edit `docs/nyahs-ark-release/source/`; do not change credentials, DNS or production data; do not deploy; do not fabricate approvals/content/inventory/provider success; do not weaken selector, catalog, cart, auth or deep-link guarantees.

| Package | Objective | Exact instructions, paths, commands, expected result, compatibility and evidence |
|---|---|---|
| MKT-07-WP01 | Dependency gate and contract inventory | Verify PRD 04 FamilyTies App LIVE_VERIFIED; reconcile Git/worktree/live routes, DEC-015 auth, shared identity/grants, data/providers/policies; freeze source trace and threat model. Paths: docs/nyahs-ark-release, package.json, wrangler.jsonc. Commands: npm ci; npm test. Expected: reproducible green baseline or explicit BLOCKED report. No schema/code mutation. Evidence: MKT-07-WP01.md. |
| MKT-07-WP02 | Data, authorization and core service | Add mapped shared grants plus module entities/services under public/modules/07-catholic-marketplace/, admin/src/modules/07-catholic-marketplace/, admin/ui/modules/07-catholic-marketplace/ and one next-sequential additive migration; implement state/integrity/idempotency/outbox and Section 7 core APIs. Command: npm run test:admin. Expected: unit/auth/API/migration tests pass. Rollback: flag off plus tested down/roll-forward plan; preserve old data. Evidence: MKT-07-WP02.md. |
| MKT-07-WP03 | Complete responsive frontend and direct links | Implement every Section 4 route/state/field using DESIGN.md; direct/deep links bypass selector, sign-in return is stable, accessibility/localization/no-JS essentials pass. Paths: public/modules/07-catholic-marketplace/ and admin/ui/modules/07-catholic-marketplace/. Commands: npm run test:storefront; npm run test:admin. Expected: source-feature UI tests and manual a11y evidence. Evidence: MKT-07-WP03.md. |
| MKT-07-WP04 | Integrations, events, jobs and operations | Implement approved adapters only, signed webhooks/events, queues/dead letters, notifications, human review and failure/reconciliation states. Paths: admin/src/modules/07-catholic-marketplace/ and provider adapters after inventory. Command: npm test. Expected: sandbox success/failure/replay/outage tests; no live provider action. Evidence: MKT-07-WP04.md. |
| MKT-07-WP05 | Migration, security, accessibility and regression gate | Run all MKT-07-T source tests plus AUTH/API/UI/A11Y/SEC/MIG/REG; exercise known/unknown/interrupted migration, restore, rollback/reapply, selector/both stores/separate carts/catalogs and every module deep link. Commands: npm test; npm run deploy:dry. Expected: zero unexplained failures and reviewed evidence; otherwise BLOCKED. Evidence: MKT-07-WP05.md. |
| MKT-07-WP06 | Authorized staging, cutover and live verification | Only after explicit owner/release approval: deploy exact reviewed commit to isolated staging, complete operator/policy/provider/content approval, production backup and abort rehearsal; then controlled production enable and smoke/monitoring. Expected: actual URL/commit/config/migration/reviewer evidence and status progression TESTED -> STAGING_VERIFIED -> RELEASE_APPROVED -> LIVE_VERIFIED. Roll back on Section 11 abort. Evidence: MKT-07-WP06.md. |

Package order is strict: MKT-07-WP01 -> WP02 -> WP03 -> WP04 -> WP05 -> WP06. A package can move only with its own evidence and ledger update. PRD 08 Catholic Parish Assistance and Routing App remains dependency-gated until this module is `LIVE_VERIFIED`.

## 14. Release decision, ledger handoff, blockers and next action

| Field | Decision |
|---|---|
| Specification status | NOT_STARTED — primary PRD prepared; no implementation or test execution claimed |
| Current release ledger status | NOT_STARTED |
| Implementation release decision | NOT_STARTED / NO-GO until dependency and package gates are satisfied |
| Drafting authority | Latest owner request authorizes preparation of all 50 separate PRDs; it does not authorize implementation |
| Primary dependency | PRD 04 FamilyTies App must be LIVE_VERIFIED; PRD 05 dual-entry/common-commerce obligations and prior regressions must remain verified |
| Known blockers | Current ledger still has PRD 05 work active and PRDs 06/01 and later modules not live; live/admin auth must be reconciled per DEC-015; operational owners, policies, provider/hardware/content/translation approvals and staging evidence are not established |
| Evidence available | This PRD and exact source inventory only; no module code, migration, test, staging, production or live-user evidence |
| Approvals still required | Owner package authorization; security/privacy/accessibility; domain/faith/content; legal/safeguarding where applicable; provider/operations; staging and production release |
| Next action | MKT-07-WP01 only after dependencies are met and explicitly authorized; otherwise keep NOT_STARTED |
| Next numbered concept | PRD 08 Catholic Parish Assistance and Routing App remains specification-only and dependency-gated |

Assumptions: the verified current repository remains the implementation base; shared primitives will be extended rather than replaced; source_50_concepts.json remains the content authority; exact operational targets, providers and jurisdictions will be decided with evidence. Any contradiction with newer owner instruction, live-state verification or qualified review becomes a recorded decision/blocker, not a silent assumption.

Owner handoff: this file is a complete primary specification for concept 07 and preserves every exact user-facing source statement. It deliberately does not mark any feature implemented, tested, staged, approved or live. The release ledger should remain `NOT_STARTED` until authorized work produces package evidence.

