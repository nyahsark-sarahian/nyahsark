# PRD 37 | Religious Archive Rights Management

Planning status: `NOT_STARTED` • Part II — Catholic Artificial Intelligence and Specialized Applications • Web first, native mobile second, desktop later • December 2, 2026

## 1. Product definition, scope, authority, goals and exclusions

Religious Archive Rights Management is a Catholic-specialized, organization-scoped application for researching ownership, requesting reproduction permission and tracking licensing restrictions for archival works and their physical/digital manifestations. It serves archives, dioceses, parishes, religious institutes, libraries, museums, rights holders, researchers and qualified legal/rights reviewers. It records evidence and workflow; it does not decide ownership, copyright status, public-domain status, moral rights, orphan-work eligibility or legal risk.

Authority is the exact concept 37 source row, `PRD_AUTHORING_CONTRACT.md`, the shared architecture contract, master prompt, current owner directives, `AGENTS.md`, then this proposed design. This Part II application cannot enter development until Part I web (No. 5 → No. 6 → No. 1 and the remaining Part I order) and Part I mobile gates pass. `/` remains the neutral dual-entry page; the module is clearly Catholic and direct archive links bypass `/`. It is not cloned into a Jewish religious archive service merely because the retail platform has a Hebrew/Jewish storefront. Shared accounts do not share rights-management authorization, and module use is never a faith attribute.

Goals are evidence-backed claims, prompt and auditable permission handling, restriction-aware use decisions, rights-holder contact privacy and preservation of uncertainty/dispute. Exclusions are automatic legal conclusions, signing licenses without separately verified authority, collecting payments or royalties, DRM enforcement, takedown adjudication, public exposure of private contacts/evidence, model training on protected collections and replacing counsel. Every implementation and evidence state is `NOT_STARTED`.

## 2. Complete source-feature traceability

Source coordinates are Part II paragraph 244, table 0, row 28, number/title/functions cells 0/1/2 (zero-based).

| Source ID | Exact source text and locator | Disposition / priority | Required behavior and acceptance | Surfaces / services / data / permission | WP / test / evidence |
|---|---|---|---|---|---|
| `SRC-37-F001` | “Identify ownership.” — `table 1 row 029 feature 1`; raw `p244/t0/r28/c2`, feature 0 | `SOURCE_REQUIREMENT` / P0 | Authorized researchers record candidate owners, chains of title and evidence; qualified humans mark claims verified, disputed or unknown. The UI never represents a suggestion as legal ownership. | `/catholic/archive-rights/works/:id/ownership`; ownership/evidence services; `rights_works`, `ownership_assertions`, `ownership_evidence`; researcher/reviewer grants. | `RGT-37-02`; `37-T001`; `NOT_STARTED` |
| `SRC-37-F002` | “Request reproduction permissions.” — `table 1 row 029 feature 2`; raw `p244/t0/r28/c2`, feature 1 | `SOURCE_REQUIREMENT` / P0 | A requester specifies intended use, territory, term, media and audience; the correct verified contact reviews, negotiates and grants/denies through an auditable human workflow. | `/catholic/archive-rights/requests`; request/correspondence/approval services; `permission_requests`, `request_parties`, `request_messages`; requester and rights-agent scopes. | `RGT-37-03`; `37-T002`; `NOT_STARTED` |
| `SRC-37-F003` | “Track licensing restrictions.” — `table 1 row 029 feature 3`; raw `p244/t0/r28/c2`, feature 2 | `SOURCE_REQUIREMENT` / P0 | Approved license terms are structured and versioned; a use check explains allowed, prohibited, conditional, expired or unresolved status without replacing legal review. | `/catholic/archive-rights/licenses`; license/restriction/use-check services; `licenses`, `license_terms`, `use_checks`; registrar/legal reviewer scopes. | `RGT-37-04`; `37-T003`; `NOT_STARTED` |

Additional controls: `37-T004` cross-tenant/role isolation, `37-T005` disputed/orphan/public-domain uncertainty, `37-T006` accessibility/localization, `37-T007` AI provenance and human review, `37-T008` migration/restore/rollback/deep links, `37-T009` release evidence.

## 3. Personas, organizations, tenancy, roles and consent

Verified custodial organizations are tenants. A work can be referenced across tenants only through a controlled external reference; evidence, contacts and licenses remain owned by the contributing tenant. `work`, `manifestation`, `physical item`, `digital asset`, `ownership`, `custody` and `permission authority` are distinct.

| Role | Allowed | Restricted |
|---|---|---|
| Public researcher | approved public metadata and published use guidance | private contacts/evidence, license documents, unpublished assets or definitive legal conclusions |
| Archive registrar | assigned works, manifestations, provenance, contacts and restriction metadata | legal verification outside credentials or cross-tenant records |
| Requester | own use plans, requests, messages, decisions and issued terms | another requester’s correspondence or holder evidence |
| Rights-holder/agent | requests addressed to a verified represented party, proposed/approved terms | other owners/works; representation must be verified and expiring |
| Qualified legal/rights reviewer | assigned assertions, public-domain/orphan analysis and license review | automatic signing authority; advice limited to verified scope |
| Publication/collection operator | consumes an approved use check for a named asset/use | raw legal evidence or reuse beyond the approved purpose |
| Platform support | temporary audited technical access | routine document/contact access or bulk export |

Delegation identifies represented party, works/categories, permitted actions, authority evidence, effective period and revocation. A holder may control reproduction while another owns the object. Living-person contact data, correspondence, signatures and identity documents use purpose-limited consent/authority and restricted storage. Public credit/attribution is separate from contact disclosure. Appeals and conflict-of-interest reassignment go to named humans. No religion field or inferred faith is stored for requesters or holders.

## 4. Frontend architecture, routes, screens and states

Proposed base `/catholic/archive-rights` is direct-linkable and clearly Catholic. It does not rely on the storefront cookie and is absent from Hebrew/Jewish retail religious-service navigation.

| Route | Required experience |
|---|---|
| `/catholic/archive-rights` | approved public guidance/search plus authorized dashboard; clear “not legal advice” and data-source dates |
| `/works`, `/works/:workId` | work/manifestation/item hierarchy, creator/date/status qualifications, approved thumbnails and restriction summary |
| `/works/:workId/ownership` | assertion timeline, candidate parties, evidence checklist, conflict/dispute/unknown status and reviewer decisions |
| `/requests/new`, `/requests/:requestId` | structured intended use, asset/edition, territory/term/media/audience, deadline, correspondence, counterterms and decision |
| `/licenses`, `/licenses/:licenseId` | human-readable term summary plus authoritative document, validity, territory, media, attribution, transformation, sublicensing and expiry |
| `/use-check` | choose exact work/asset and proposed use; receive cited conditions/unknowns and human-review requirement, never a legal guarantee |
| `/admin/archive-rights/parties`, `/policies`, `/imports`, `/access`, `/operations` | representation verification, controlled vocabularies, import reports, grants, audit and queue health |

Screens include loading, empty, draft, submitted, awaiting party, negotiation, granted, denied, withdrawn, expired, disputed, incomplete evidence, conflict and provider failure. Forms save explicit drafts and preserve work after validation errors. WCAG 2.2 AA requirements include keyboard completion, visible focus, 44px targets, semantic timelines/tables, text alternatives, non-color status, zoom/reflow, reduced motion, forced colors and screen-reader announcements. Contract scans need accessible summaries and remediation; the authoritative original remains available only to authorized users. Mixed-language names/terms use correct `lang`, `dir` and bidi isolation; text is never mirrored.

## 5. Backend services, rules and state machines

Services: `ArchiveWorkService`, `PartyAuthorityService`, `OwnershipResearchService`, `PermissionRequestService`, `LicenseService`, `RestrictionEvaluator`, `CorrespondenceService`, `EvidenceService`, `RightsAuditService` and outbox jobs. Every write validates tenant, object grant, representation, version and idempotency.

Ownership assertion lifecycle is `UNASSESSED -> RESEARCHING -> ASSERTED -> REVIEW -> VERIFIED`, with `DISPUTED`, `INSUFFICIENT_EVIDENCE`, `UNKNOWN`, `SUPERSEDED` and `WITHDRAWN`; “verified” means reviewed under the recorded policy, not a court judgment. Permission request is `DRAFT -> SUBMITTED -> AUTHORITY_VERIFICATION -> ACKNOWLEDGED -> NEGOTIATION -> GRANTED/DENIED`, with `NEEDS_INFORMATION`, `WITHDRAWN`, `EXPIRED` and `CANCELLED`. License is `DRAFT -> REVIEW -> EXECUTED -> ACTIVE -> EXPIRED/TERMINATED/SUPERSEDED`, and only an authority verified outside the request can execute if policy requires separation.

A restriction evaluator uses structured terms pinned to a license version and exact use plan. It returns `ALLOWED`, `PROHIBITED`, `CONDITIONAL`, `EXPIRED` or `UNRESOLVED`, with cited terms; `UNRESOLVED` is the safe default. AI may extract candidate parties/terms or rank evidence only as reviewable suggestions with source spans, confidence, provider/policy versions and no autonomous state transition. Source documents are untrusted input. No AI determines public domain, orphan-work diligence, fair use/fair dealing, ownership or contract meaning. Jobs send consent-aware reminders, expire delegations/licenses, scan files, validate links, and surface overdue requests; retries are bounded and idempotent.

## 6. Data model, storage, isolation and lifecycle

Use additive D1 migrations and private object storage; identity remains Supabase-backed but rights roles are separate grants.

| Entity | Required fields / constraints |
|---|---|
| `rights_organizations`, `rights_parties` | tenant, party type, verified name/contact vault, identifiers, representation status/source/expiry; public contact separate |
| `rights_works` | tenant, stable ID, title/type, creator assertions, creation/publication dates qualified by certainty, jurisdiction/status, version |
| `work_manifestations`, `archive_items`, `digital_assets` | work link, edition/format/language, custodial identifier, file hash/object key, rights/publication classification; no global visibility |
| `ownership_assertions` | work/asset, candidate party, right type/share/territory/period, basis, status, policy version, reviewer, effective dates |
| `ownership_evidence`, `diligence_steps` | assertion, source/citation/private file, obtained date, reliability/limitations, actor/result; append-only after review |
| `representation_grants` | party, representative subject/org, work scope/actions, authority evidence, effective/expiry/revocation; unique active scope |
| `permission_requests`, `request_use_plans`, `request_parties` | requester, exact assets, media/purpose/audience/territory/term/copies/transformation, deadline, status/version and authority route |
| `request_messages`, `request_decisions` | participants, safe content/private attachments, decision/reason/authority/version/timestamp; immutable decision |
| `licenses`, `license_terms`, `license_assets` | parties, executed document hash/key, effective dates/status, asset scope, structured restrictions/obligations, version; terms reference source clause |
| `use_checks`, `rights_audit`, `rights_outbox` | exact proposed use, license version, result/cited terms/human disposition; audit/event idempotency |

Indexes lead with tenant and include stable work ID, normalized title/creator, party, assertion status, request owner/status/deadline, license party/status/expiry and grant expiry. Public search is a separately approved projection and cannot join contacts/evidence/licenses. Private files use scanning, encryption, short-lived URLs and download audit. Retention honors contracts, record schedules, holds, privacy and evidence needs; correction creates versions. Backups and restores preserve hashes, revocations and immutable decisions. Synthetic tests use fictional works/parties.

## 7. Versioned APIs, integrations, jobs and events

Proposed `/api/v1` contracts use typed schemas, cursor pagination, rate limits, request IDs, tenant/object authorization, version preconditions and stable errors (`RIGHTS_SCOPE_REQUIRED`, `AUTHORITY_UNVERIFIED`, `USE_UNRESOLVED`, `LICENSE_EXPIRED`, `VERSION_CONFLICT`).

| Method / path | Contract |
|---|---|
| `GET/POST /archive-rights/works`, `GET/PATCH /archive-rights/works/:id` | public-safe or authorized work/manifestation data; versioned changes |
| `POST /archive-rights/works/:id/ownership-assertions`, `POST /archive-rights/assertions/:id/transitions` | researcher evidence and authorized human review/decision |
| `POST /archive-rights/requests`, `GET/PATCH /archive-rights/requests/:id` | own/assigned exact use plan, parties, draft/version/status |
| `POST /archive-rights/requests/:id/messages`, `POST /archive-rights/requests/:id/decisions` | scoped correspondence and verified-authority grant/deny/counterterms |
| `GET /archive-rights/licenses`, `POST /archive-rights/licenses/:id/terms` | authorized license metadata and clause-linked structured terms |
| `POST /archive-rights/use-checks` | asset IDs + proposed use + as-of date -> cited status/conditions/unknowns; no guarantee |
| `POST /admin/archive-rights/parties/:id/verify-representation`, `POST /admin/archive-rights/imports` | high-risk reauthenticated authority verification and dry-run import |

External collection systems, rights databases, e-signature, email or payment/royalty providers require separate verified contracts; this release does not assume or activate them. Events: `archive_rights.assertion_reviewed.v1`, `archive_rights.request_submitted.v1`, `archive_rights.request_decided.v1`, `archive_rights.license_activated.v1`, `archive_rights.license_expiring.v1`, `archive_rights.restriction_changed.v1`, `archive_rights.grant_revoked.v1`. Minimal opaque payloads, at-least-once delivery and idempotent consumers are required.

## 8. Security, privacy, safeguarding, compliance and human review

Threats include cross-tenant IDOR, forged representation, altered license scans, malicious uploads, impersonated rights holder, prompt injection, unsafe public-domain suggestion, private contact leakage, insider export and deleted dispute history. Controls: least privilege, object authorization, MFA/reauth for authority/decision/export, optional dual approval, verified contact channel, file hashes/signature evidence, malware scanning, private storage, expiring URLs, redacted logs, export limits, anomaly alerts, immutable audit and incident response.

Copyright, related rights, contract, privacy, cultural-patrimony and canonical policies vary by jurisdiction and require qualified humans. The UI distinguishes source fact, party assertion, reviewer conclusion and unresolved issue. A person can challenge/correct identity/contact data. Restricted archives and living-person data do not enter public search or general AI training. Every AI extraction/retrieval result is traceable and reviewable. Only verified authorized humans decide ownership-status labels, representation, permission and license interpretation; conflicts are reassigned. No use of rights data for religious inference, marketing or store routing.

## 9. Repository implementation map and compatibility decisions

Verified stack is Cloudflare Workers, D1, Supabase auth, JavaScript and npm. Relevant existing paths: `public/`, `public-worker/gallery-worker.js`, `public-worker/dual-entry-contract.mjs`, `admin/src/{entrypoint,auth,http,schema,media}.js`, `admin/ui/`, `admin/migrations/`, `public-worker/test/`, `admin/test/`. No verified archive-rights module exists.

Proposed placement: `public/archive-rights/`, `public-worker/archive-rights/`, `admin/src/archive-rights/`, `admin/ui/archive-rights/`, additive `admin/migrations/00xx_archive_rights_*.sql`, and matching tests. Reuse shared media/auth/audit/outbox primitives after isolation review; do not expose private archive assets through commerce galleries. Proposed bindings such as `ARCHIVE_RIGHTS_FILES_BUCKET` are subject to naming/secret review.

Implementation commands: `npm test`, `npm run test:storefront`, `npm run test:admin`, `npm --prefix admin run check`, `npm run deploy:dry`. No result is evidence now. Open decisions: supported jurisdictions/rights vocabularies, organization/authority verification, external contacts/correspondence, signature boundary, fees/royalties exclusion, retention and connections to No. 35/49/50.

## 10. Test strategy and acceptance evidence

Unit tests cover work/manifestation distinctions, rights states, structured-term evaluation, uncertainty defaults, versions, authority expiry and AI gates. Integration tests cover D1 transactions, private files, representation, signed URLs, outbox dedup, imports and restore. E2E executes `37-T001`–`37-T009` for requester, holder/agent, registrar, reviewer, revoked role, unrelated tenant and public visitor.

Negative cases: conflicting owners, incomplete chain, orphan candidate, superseded license, wrong asset/territory/media/term, concurrent counterterms, duplicate decision, stale version, forged agent, expired delegation, malicious PDF, prompt-injected contract, unauthorized export, public cache leak, provider/email outage and restored revoked access. Accessibility tests cover search, ownership timeline, use-plan form, correspondence and license summary with keyboard, screen readers, zoom/reflow, forced colors and reduced motion. Security includes IDOR, upload, XSS/injection, rate limits and audit integrity. Evidence names command/commit/environment/time/result; human legal/rights approval and live behavior are separate gates.

## 11. Deployment, observability, migration, rollback and operations

Local/staging uses synthetic works and isolated private storage. CI gates schema dry run, tests, auth/accessibility/security, backup/restore and dry deploy. Rollout is additive schema, registrar-only records, ownership research, request workflow, license tracking, evaluator, controlled partner pilot, then separately authorized production/public projections. No real contract or personal contact is imported before authority, privacy, legal, retention and incident approval.

Observe errors/latency, queue age, request aging, expiring licenses/grants, unresolved use checks, scan failures, exports and unauthorized attempts without logging correspondence or documents. Abort on cross-tenant leak, incorrect allowed result, authority bypass, lost audit, failed restore or deep-link/root/store regression. Rollback disables new writes/integrations/public projections, preserves records/evidence/decisions and uses the last-known-good module. `/` remains dual entry.

## 12. Native mobile, desktop, offline and future integrations

Responsive web comes first. Native iOS/Android after Part I mobile may support request/status, secure notifications and evidence capture; contract review/execution remains web until secure parity. Offline private records are disabled by default; any later device-bound encrypted drafts require expiry/remote revocation and explicit conflicts. Desktop may later support managed bulk ingestion and side-by-side review after platform governance.

No. 35 may reference a rights status by versioned asset ID; Nos. 49–50 may request permission for digitization/transcription/language materials. They receive only an allow/condition/unresolved response and cited license version, not private evidence. No integration creates public rights or authorizes model training automatically.

## 13. Dependency-ordered work packages

| Package | Objective | Proof / rollback |
|---|---|---|
| `RGT-37-01` | After release gates, verify repo, tenants, jurisdictions, authority/licensing vocabulary, threat model and synthetic fixtures. | Decisions/path map/baseline regressions; no implementation. |
| `RGT-37-02` | Additive work/manifestation/party/assertion/evidence schema, scoped UI/API and human review. | `37-T001`, tenant/role/dispute/accessibility tests; flag rollback retains history. |
| `RGT-37-03` | Permission use plans, representation verification, correspondence and grant/deny workflow. | `37-T002`, impersonation/concurrency/expiry/notification tests; disable writes, retain requests. |
| `RGT-37-04` | License/term records, restriction evaluator, expiry jobs and human-reviewed extraction assistance. | `37-T003`, boundary/unknown/prompt-injection tests; safe default unresolved. |
| `RGT-37-05` | Security/privacy/a11y hardening, import/restore, partner staging pilot and minimal cross-module contract. | `37-T004`–`37-T008`, backup/restore and isolation evidence; isolate on failure. |
| `RGT-37-06` | Separately authorized production rollout and controlled live verification. | `37-T009`, URLs/commit/deployment/approvals/smoke; preserve root and data on rollback. |

Packages map actual files first, pair schema/API/UI/tests, document compatibility and never import real contracts, send requests, execute licenses or deploy without authority.

## 14. Release decision, assumptions, blockers and next action

**Decision: `NOT_STARTED`.** No route, schema, workflow, integration, test, pilot or deployment is claimed. Assumptions needing confirmation: participating archives, jurisdictions, rights terminology, verified agents/approvers, signing/correspondence, retention, providers and operating owners. Blockers are earlier release gates, absent verified implementation, legal/privacy/security/accessibility review, synthetic-to-live migration, qualified staff and production authorization.

Next authorized action at concept 37’s numeric turn is `RGT-37-01` read-only verification. Owner summary: this design can organize evidence and permission workflows, but it cannot establish ownership or legal permission until qualified humans and authoritative documents do so.
