# PRD 35 | Catholic Heritage Preservation

Planning status: `NOT_STARTED` • Part II — Catholic Artificial Intelligence and Specialized Applications • Web first, native mobile second, desktop later • December 2, 2026

## 1. Product definition, scope, authority, goals and exclusions

Catholic Heritage Preservation is a Catholic-specialized registry and conservation-coordination application for authorized dioceses, parishes, religious institutes, archives, museums, conservators and custodians. It documents religious buildings and artifacts, records condition and preservation needs, and maintains time-versioned historical inventories. Its purpose is stewardship and accountable human coordination; it is not a property-title registry, an insurance valuation service, an authentication engine, an emergency-dispatch service, or an autonomous conservation adviser.

Authority is, in descending order: the exact source inventory for concept 35; `PRD_AUTHORING_CONTRACT.md`; `00_SHARED_ARCHITECTURE_AND_RELEASE_CONTRACT.md`; the master development prompt; current owner directives; `AGENTS.md`; and this proposed design. The three source functions are immutable. Proposed routes, entities and workflows below may refine implementation but may not delete, merge or renumber them.

This is a Part II concept. Development is dependency-gated until Part I web releases—including No. 5, then No. 6, then No. 1—and the Part I iOS/Android phase are validated. `/` remains the permanent neutral dual-choice page; this module is clearly Catholic and may be linked from the Catholic shell or opened directly without passing through `/`. A storefront selection, account name, locale, location, inventory subject or contribution is never evidence of a person’s religion. The Hebrew/Jewish retail storefront does not authorize a Jewish heritage-service clone. Shared identity is permitted; heritage access is a separate module grant.

Primary outcomes are: verified, provenance-rich records; timely and accountable triage; complete inventory snapshots; safe collaboration with qualified humans; and zero known cross-organization or public disclosure of restricted locations, vulnerabilities or ownership evidence. Exclusions include automated authenticity, legal ownership, canonical status, market value, structural safety, treatment, funding or disposition decisions; destructive scanning; public exact locations for theft-sensitive objects; and training general-purpose models on private heritage records. All implementation, testing and release evidence is `NOT_STARTED`.

## 2. Complete source-feature traceability

The source row is `docx_table_row` at Part II heading paragraph index 244 (zero-based), table index 0, row index 26 (zero-based), with concept number/title/functions in cells 0/1/2. Atomic locators below preserve the extraction form and add the feature ordinal within that source cell.

| Source ID | Exact source text and locator | Disposition / priority | Required behavior and acceptance | Surfaces / services / data / permission | WP / test / evidence |
|---|---|---|---|---|---|
| `SRC-35-F001` | “Document religious buildings and artifacts.” — `table 1 row 027 feature 1`; raw coordinates `p244/t0/r26/c2`, feature index 0 | `SOURCE_REQUIREMENT` / P0 | Authorized users create, verify, version, search and export building/artifact records with provenance, media, custody, location sensitivity and relationships; drafts and restricted details never leak publicly. | `/catholic/heritage/sites`, `/artifacts`; registry/media/provenance services; `heritage_sites`, `heritage_artifacts`, `heritage_record_versions`; contributor plus verifier grant. | `HER-35-02`; `35-T001`; `NOT_STARTED` |
| `SRC-35-F002` | “Track preservation needs.” — `table 1 row 027 feature 2`; raw coordinates `p244/t0/r26/c2`, feature index 1 | `SOURCE_REQUIREMENT` / P0 | A custodian reports a need; an authorized human triages, assesses, plans, approves, executes and closes it with evidence, due dates and immutable transition history. No model determines treatment or safety. | `/catholic/heritage/needs`; condition/need/workflow services; `condition_assessments`, `preservation_needs`, `need_transitions`; custodian, conservator and approver scopes. | `HER-35-03`; `35-T002`; `NOT_STARTED` |
| `SRC-35-F003` | “Maintain historical inventories.” — `table 1 row 027 feature 3`; raw coordinates `p244/t0/r26/c2`, feature index 2 | `SOURCE_REQUIREMENT` / P0 | Authorized organizations create dated inventory snapshots, reconcile additions/movements/losses, compare versions and produce signed reports without rewriting prior snapshots. | `/catholic/heritage/inventories`; inventory/reconciliation/export services; `inventory_runs`, `inventory_entries`, `custody_movements`; inventory manager scope. | `HER-35-04`; `35-T003`; `NOT_STARTED` |

Owner-control requirements are additionally tested by `35-T004` (dual-entry/deep-link/no-inference), `35-T005` (tenant/role isolation), `35-T006` (accessibility), `35-T007` (AI/human-review boundaries), `35-T008` (migration/restore/rollback), and `35-T009` (authorized release evidence). They extend controls but do not create new source functions.

## 3. Personas, organizations, tenancy, roles and consent

Tenancy is organization-first: a diocese, parish, religious institute, archive or other verified custodian owns a tenant; one record may have controlled cross-organization references without merging custody or grants. Organization verification records official identity, responsible official, jurisdiction, authoritative contact, authority over the collection/site, verification source, reviewer and expiry. `UNVERIFIED`, `VERIFIED`, `SUSPENDED` and `ARCHIVED` are distinct; suspension blocks privileged writes, not evidence preservation.

| Persona / role | Allowed scope | Explicit restrictions |
|---|---|---|
| Public visitor | approved public summaries, hours and interpretation when separately published | no exact restricted location, vulnerabilities, ownership evidence, valuation, contact vault or unpublished media |
| Custodian contributor | records for assigned site/collection; draft media, observations and inventory counts | cannot verify own disputed claim, approve treatment, disclose restricted data or cross tenants |
| Heritage registrar | identifiers, provenance, custody, inventories and reconciliation within grant | no conservation approval or legal ownership determination merely from role |
| Qualified conservator / architect | assigned assessment and treatment recommendation; evidence upload | no self-approval of expenditure or unsafe remote determination; credentials must be verified |
| Diocesan/institutional approver | scoped publication, treatment authorization and record governance | no blanket access outside delegated organizations; high-risk action requires reauthentication |
| Rights/ownership reviewer | minimum evidence needed for provenance disputes and publication | not a court or title authority; disputed status must remain visible |
| Platform support | audited infrastructure support using temporary least-privilege grant | no routine collection browsing or export |

Delegation is explicit, resource- and action-scoped, time-bounded, revocable and audited. Custody does not imply ownership; ownership does not imply publication rights. Consent for identifiable living-person media, donor information, sacred/private content and optional public attribution is versioned and withdrawable where policy permits. Public/private/restricted/sealed classifications are reviewed by a human; the safest applicable classification wins. No faith profile is stored on a person.

## 4. Frontend architecture, routes, screens and states

Proposed canonical base is `/catholic/heritage`; direct links bypass `/` and always identify the Catholic context. The Catholic shell provides both “Return to Catholic/Christian store” and “Choose another storefront”; neither changes permissions. Existing and future deep links, query strings, stable record identifiers and signed media references must survive compatible route changes.

| Route / screen | Required experience and states |
|---|---|
| `/catholic/heritage` | public/authorized landing, verified collections, stewardship explanation, sign-in and honest availability; no sensitive map pins |
| `/catholic/heritage/sites` and `/:siteId` | list/map alternative, filters, verified public or granted detail, related structures/artifacts, provenance and version history |
| `/catholic/heritage/artifacts/:artifactId` | stable identifier, catalog metadata, custody/location classification, approved media, relationships and prior versions |
| `/catholic/heritage/needs` and `/:needId` | report, triage queue, evidence, assessment, plan, approval, work updates, blocked/overdue/closed states |
| `/catholic/heritage/inventories` and `/:runId` | start/resume count, scan/manual lookup, discrepancy review, snapshot comparison, attestation and export |
| `/catholic/heritage/reports` | scoped condition, unresolved needs and inventory change reports; small cohorts and sensitive fields suppressed |
| `/admin/heritage/organizations`, `/policies`, `/access`, `/operations` | verification, classifications, grants, retention, imports, dead letters and audit for authorized operators |

Every screen has loading, empty, validation, permission-denied, conflict, offline/retry, partial-upload, success and not-found states. Long forms save explicit drafts and show field-level/server errors without losing work. Media captions and alt text are required; floor plans and diagrams need text alternatives. WCAG 2.2 AA is the target: semantic headings/tables, keyboard completion, visible focus, 44-by-44 CSS-pixel targets, 200/400% zoom and reflow, non-color status, screen-reader announcements, reduced motion, forced colors and accessible list alternatives to maps. No text is mirrored; multilingual records use correct `lang`, `dir` and bidi isolation.

## 5. Backend services, rules and state machines

Services are `HeritageRegistryService`, `ProvenanceService`, `ConditionService`, `PreservationWorkflowService`, `InventoryService`, `MediaEvidenceService`, `PublicationService`, `GrantService`, `AuditService` and an outbox worker. Each command validates tenant, grant, record version, classification and idempotency. Concurrency uses optimistic versions for metadata and transactional uniqueness/claims for inventory and workflow transitions.

A heritage record follows `DRAFT -> VERIFICATION -> ACTIVE -> RESTRICTED/PUBLIC` with `CHANGES_REQUIRED`, `DISPUTED`, `SUSPENDED`, `SUPERSEDED` and `ARCHIVED`. A preservation need follows `REPORTED -> TRIAGED -> ASSESSED -> PLAN_DRAFTED -> AUTHORIZED -> IN_PROGRESS -> QUALITY_REVIEW -> COMPLETED`, with `NEEDS_INFORMATION`, `ON_HOLD`, `REFERRED`, `CANCELLED` and `REOPENED`. Emergency observations display local emergency/safety instructions and route to a configured human; the application does not promise dispatch. Inventory follows `DRAFT -> COUNTING -> RECONCILIATION -> ATTESTATION -> SEALED`, with immutable sealed snapshots and linked corrections.

Potential duplicate records are suggestions only; a registrar merges by creating redirects/relationships while preserving identifiers and history. AI may propose metadata extraction, condition-language normalization or likely matches only in a quarantined suggestion layer with model/prompt/source/version and confidence. It cannot authenticate, appraise, diagnose structural safety, choose treatment, assert ownership, publish or close a need. Qualified humans accept, edit or reject every consequential suggestion; rejection is retained for audit and never silently retrained on restricted data. Jobs scan files, generate safe derivatives, expire grants, flag stale verification, send reminders and rebuild scoped indexes. Retries are bounded, idempotent and visible in a dead-letter queue.

## 6. Data model, storage, isolation and lifecycle

Use additive D1 migrations and existing Supabase identity; map to existing equivalents before adding tables. IDs are opaque; timestamps are UTC plus display timezone; versions are monotonic. Restricted files stay private with malware scanning and short-lived authorized URLs.

| Entity | Required fields / constraints |
|---|---|
| `heritage_organizations`, `heritage_org_verifications` | tenant, type, official identity, jurisdiction, authority evidence key, status, reviewer, verified/expiry timestamps |
| `heritage_sites`, `site_versions` | tenant, stable ID/slug, names, type, approximate/public and restricted coordinates separately, dates, canonical status source, classification, version; unique tenant+stable ID |
| `heritage_artifacts`, `artifact_versions` | tenant/site/collection, stable identifier, object type, title, maker/date/material/dimensions as qualified facts, provenance status, custody, location class, version |
| `heritage_relationships` | typed source/target/version, evidence and reviewer; tenant compatibility enforced |
| `heritage_media`, `media_derivatives` | private object key, MIME/size/hash, scan/rights/classification, caption/alt, derivative status; public derivative only after approval |
| `condition_assessments` | subject/version, assessor credentials, method/date, observations, severity vocabulary, evidence, limitations and signature; append-only after approval |
| `preservation_needs`, `need_plans`, `need_transitions` | subject, condition link, urgency, owner, due date, plan/treatment, approvals, state/version, reason and immutable transition actor/time |
| `inventory_runs`, `inventory_entries`, `inventory_discrepancies` | tenant/scope/as-of date, state, counter/attestor, artifact, observed location/condition, prior comparison, resolution; unique run+artifact |
| `custody_movements`, `provenance_assertions`, `evidence_links` | effective dates, from/to, claim type/status, source, restricted evidence and reviewer; no destructive overwrite |
| `heritage_grants`, `heritage_audit`, `heritage_outbox` | actor/org/resource/action/expiry/revocation; tamper-evident security/business events; unique event/idempotency key |

Indexes are tenant-first and cover stable IDs, approved public slug, site/type/status, need owner/state/due date, inventory run/artifact, file hash and grant expiry. Public views contain only approved fields and cannot join restricted location, contact, evidence or assessment tables. Retention distinguishes enduring cultural record from short-lived access logs and rejected uploads; legal/canonical/cultural policy and holds govern deletion. Backups are encrypted, restore-tested and authorization-tested. Fixtures are synthetic and must not use real theft-sensitive locations.

## 7. Versioned APIs, integrations, jobs and events

All endpoints are proposed under `/api/v1`, use typed validation, bounded cursor pagination, request IDs, rate limits, tenant/resource authorization and `If-Match` or body version on updates. Errors use stable codes such as `HERITAGE_FORBIDDEN`, `VERSION_CONFLICT`, `CLASSIFICATION_BLOCKED` and `INVENTORY_SEALED`.

| Method / path | Contract |
|---|---|
| `GET /heritage/sites`, `GET /heritage/sites/:id` | approved public or granted fields; cursor/filter; exact restricted coordinates never enter public response |
| `POST /heritage/sites`, `PATCH /heritage/sites/:id` | contributor create/versioned edit; verification state and idempotency |
| `POST /heritage/artifacts`, `PATCH /heritage/artifacts/:id` | versioned catalog/provenance/custody data; tenant relationship validation |
| `POST /heritage/media/uploads`, `POST /heritage/media/:id/approve` | signed upload intent, scan/rights/classification, separate publication approval |
| `POST /heritage/needs`, `POST /heritage/needs/:id/transitions` | report or legal human transition with reason/version; role/state guard |
| `POST /heritage/assessments` | assigned qualified assessor, limitations and evidence; no AI approval |
| `POST /heritage/inventories`, `PUT /heritage/inventories/:id/entries/:artifactId`, `POST /heritage/inventories/:id/seal` | resumable idempotent count, reconciliation and attestation |
| `GET /heritage/reports/:type`, `POST /heritage/exports` | scoped asynchronous report/export with expiring private result and audit |
| `POST /admin/heritage/organizations/:id/verify`, `POST /admin/heritage/grants` | high-risk verified admin actions with MFA/reauthentication and expiry |

Optional imports from collection-management/GIS systems require owner-approved provider contracts, field mapping, provenance and dry-run reports; no provider capability is assumed. Outbox events are `heritage.record_verified.v1`, `heritage.need_reported.v1`, `heritage.need_transitioned.v1`, `heritage.inventory_sealed.v1`, `heritage.publication_changed.v1` and `heritage.grant_revoked.v1`. Payloads carry opaque IDs, tenant, state/version and event ID only; consumers reauthorize private reads. Delivery is at least once and consumers deduplicate.

## 8. Security, privacy, safeguarding, compliance and human review

Threats include IDOR/cross-tenant access, theft targeting through locations/condition, forged provenance, malicious uploads, insider mass export, link leakage, reviewer conflict, prompt injection in documents, model memorization, audit tampering and destructive record merges. Controls include deny-by-default grants, tenant/resource checks on every read and write, MFA and recent reauthentication for publication/export/grant/merge, dual approval for bulk disclosure, encryption in transit/at rest, private storage, expiring URLs, anti-malware/content-type validation, export watermarks where appropriate, rate limits, anomaly alerts, immutable audit and incident runbooks.

Collect only stewardship data necessary for the stated purpose. Do not profile religion, donors, visitors or contributors; do not reuse condition/location data for commerce personalization. Cultural-patrimony, ownership, canonical, privacy, copyright, building-safety and conservation requirements are jurisdiction- and institution-specific and need qualified review before production. The system clearly distinguishes assertion, verified fact, interpretation and unknown. Disputed and sacred/restricted content remains restricted. A human reviews every verification, publication, ownership assertion, conservation plan, merge, bulk export and AI suggestion. Users can report errors and appeal decisions to a named organization owner.

## 9. Repository implementation map and compatibility decisions

The verified repository uses Cloudflare Workers, D1, Supabase auth, JavaScript and npm. Current relevant paths are `public/`, `public-worker/gallery-worker.js`, `public-worker/dual-entry-contract.mjs`, `admin/ui/`, `admin/src/entrypoint.js`, `admin/src/auth.js`, `admin/src/schema.js`, `admin/migrations/`, `public-worker/test/` and `admin/test/`. There is no verified heritage module today.

Proposed placement, subject to implementation-time reconciliation, is `public/heritage/` for accessible assets, `public-worker/heritage/` for public/read routing, `admin/src/heritage/` for domain services, `admin/ui/heritage/` for authorized UI, `admin/migrations/00xx_heritage_*.sql`, and corresponding tests. Reuse shared auth, HTTP/error, outbox, media and audit primitives; do not duplicate identity or weaken `public-worker/dual-entry-contract.mjs`. New environment names are proposed only after inspection, for example `HERITAGE_FILES_BUCKET` and `HERITAGE_EXPORT_KEY`; secrets never enter source or public bindings.

Implementation-time commands are `npm test`, `npm run test:storefront`, `npm run test:admin`, `npm --prefix admin run check` and `npm run deploy:dry`. No command has been run as implementation evidence for this PRD. Additive schema, legacy compatibility and direct-link preservation are required. Open decisions include provider/import formats, canonical controlled vocabularies, public-location policy, institution retention, qualified reviewer criteria and whether any safe public map is authorized.

## 10. Test strategy and acceptance evidence

Unit tests cover validators, classification, transitions, version conflicts, locator redaction, inventory comparison and AI-suggestion gating. Integration/contract tests cover D1 transactions, private object access, signed upload/URL expiry, outbox deduplication, import dry runs and authorization. End-to-end tests execute `35-T001`–`35-T009` on mobile and desktop viewports, including public visitor, each scoped role, revoked grant and cross-tenant attacker.

Required negative/failure cases include guessed IDs, wrong-tenant relationship, stale version, simultaneous inventory edit/seal, duplicate report, interrupted upload/import, malware, oversized file, public cache containing a restricted field, revoked reviewer, conflicting ownership, offline retry, dead-letter recovery, restore with grants revoked, prompt-injected document, AI suggestion without provenance and attempted autonomous approval. Accessibility evidence includes axe or equivalent plus manual keyboard, 400% zoom/reflow, forced colors, reduced motion, NVDA/Firefox and VoiceOver/Safari representative journeys. Performance budgets cover bounded lists, image derivatives and export jobs; load must not bypass rate limits or disclose small cohorts. Release evidence must name command, commit, environment, timestamp, result and artifact; a plan or passing mock is not live proof.

## 11. Deployment, observability, migration, rollback and operations

Local and staging use synthetic sites/artifacts and isolated bindings. CI gates syntax, unit/integration, authorization, accessibility, migration dry-run and `wrangler` dry deployment. Deploy additive schema and dormant services first, seed no real records, enable staff-only pilot behind a server-side flag, validate a qualified organization, then separately authorize public read views. Production needs named service owner, heritage governance owner, incident contact, trained reviewers, provider/retention approvals, backup/restore proof and an accessible support channel.

Observe availability, error/latency, queue age, scan failures, stale verification, inventory conflicts, unauthorized attempts, bulk exports and publication changes without logging sensitive contents or exact locations. Alerts route to humans with runbooks. Abort on migration mismatch, cross-tenant result, restricted-field cache, failed backup, missing reviewer or dual-entry/deep-link regression. Rollback disables writes/publication and returns to the last-known-good module build while retaining rows, files, audit and outbox; it never drops data or restores a Catholic-only `/`. If the module is unavailable, its direct route shows an honest accessible maintenance state while `/` and both stores remain available.

## 12. Native mobile, desktop, offline and future integrations

Phase 1 is responsive web/PWA-compatible contracts only after Part I gates. Phase 2 delivers iOS/Android parity after the broader Part I mobile release: camera capture with preview/metadata warning, barcode/QR lookup, resumable offline inventory drafts, secure local storage, background upload consent and push reminders. Offline writes are encrypted, device-bound, expiry-controlled and reconciled with explicit conflicts; shared devices default to no sensitive cache. Phase 3 may deliver macOS/Windows bulk-catalog and scanning clients after shared platform contracts stabilize. Native or desktop availability must never be claimed before store-signed/release evidence.

Future integrations may include No. 37 rights management and Nos. 49–50 digitization/language records through minimal versioned references. They cannot read a full heritage tenant by default. No. 48 facilities may link a building and work order only with separate grants and explicit fields. No general-purpose model training, commerce targeting or storefront selection consumes heritage data.

## 13. Dependency-ordered work packages

| Package | Objective, affected areas and ordered work | Tests / result / rollback / evidence |
|---|---|---|
| `HER-35-01` | After all release gates, verify actual repo/deployment; inventory routes/auth/media/schema; decide tenant/classification/reviewer/import contracts; create synthetic fixtures and threat model. Documentation and tests only; no production data. | Baseline dual-entry/deep-link suite, path map and decisions; expected result is an approved implementation contract; revert docs/fixtures only. |
| `HER-35-02` | Additive org/site/artifact/version/provenance/media schema, grants, services, public/authorized routes and accessible record UI. Preserve `/`, stores and deep links. | `35-T001`, role/tenant/media/accessibility tests; rollback flag and compatible schema retained; migration counts/hashes. |
| `HER-35-03` | Condition assessments and preservation-need workflow, human approvals, notifications, evidence and audit. Prohibit autonomous treatment/safety decisions. | `35-T002`, concurrency/transition/AI-gate/failure tests; disable writes, retain workflow history. |
| `HER-35-04` | Inventory runs, offline-safe draft contract, reconciliation, sealed snapshots, reports/exports. | `35-T003`, duplicate/interrupted/seal/export/restore tests; no snapshot deletion. |
| `HER-35-05` | Approved imports, search/read models, operational dashboards, privacy/security/accessibility hardening and staging pilot. | `35-T004`–`35-T008`, import dry-run, cache-redaction, load and restore evidence; isolate pilot on failure. |
| `HER-35-06` | Separately authorized production rollout and qualified live verification; public publishing is a distinct gate. | `35-T009`, URLs/commit/deployment ID/approvals/live smoke; rollback to last-known-good module without changing root. |

Each package must identify actual files before edits, include migration forward/compatibility/rollback notes, tests and evidence, and update the release ledger only with observed status. It may not deploy, ingest real heritage records or initiate paid providers without separate authority.

## 14. Release decision, assumptions, blockers and next action

**Decision: `NOT_STARTED`.** No heritage route, service, table, test, staging pilot, production deployment or qualified approval is claimed. This PRD is planning evidence only.

Assumptions requiring confirmation are participating institutions, authoritative vocabularies, public-vs-restricted location policy, rights/custody rules, conservation reviewer qualifications, supported media/imports, retention and incident owners. Blockers are all earlier release gates, missing owner acceptance, no verified current implementation, no partner/cultural-patrimony/conservation/security review, no approved production data, no migration/restore evidence and no operational staffing. Human approvals are required from the product owner, Catholic institutional custodian, qualified registrar/conservator, privacy/security, accessibility and operations; legal/rights/building-safety review applies where relevant.

Next authorized action is only to keep this PRD in the complete planning set. When its numeric turn arrives, `HER-35-01` begins with read-only verification and decision closure. Owner summary: the product can eventually coordinate Catholic heritage documentation, preservation needs and historical inventories, but nothing here is implemented or safe to release yet.
