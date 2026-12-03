# PRD 39 | Synodal Consultation

Planning status: `NOT_STARTED` • Part II — Catholic Artificial Intelligence and Specialized Applications • Web first, native mobile second, desktop later • December 2, 2026

## 1. Product definition, scope, authority, goals and exclusions

Synodal Consultation is a Catholic-specialized consultation platform for submitting responses, reviewing discussion materials and producing human-approved summaries of collective feedback. It supports diocesan/institutional consultation owners, participants, facilitators, moderators, translators, synthesizers and competent approvers. It is not an election, referendum, doctrinal poll, public-opinion targeting system or autonomous sentiment/decision engine.

Authority: exact concept 39 source row; authoring contract; shared architecture/release contract; master prompt; current owner directives; `AGENTS.md`; then this proposed design. Part II is gated behind validated Part I web (05 → 06 → 01 before later concepts) and Part I mobile. `/` remains the neutral dual-faith chooser. Catholic consultation routes are direct and do not require a splash/store choice; no Jewish consultation analogue is created from the retail storefront. Shared identity does not confer consultation access or record faith.

Goals are accessible participation, informed responses, transparent methods, privacy-preserving aggregation, faithful representation of majority and minority themes, traceable human synthesis and clear correction/appeal. Exclusions include voter profiling, microtargeting, automated doctrinal judgment, respondent ranking, demographic/religious inference, public raw-response dumps, AI-authored final conclusions, emergency reporting and promises that feedback determines an ecclesiastical outcome. Status is wholly `NOT_STARTED`.

## 2. Complete source-feature traceability

Source coordinates: Part II paragraph 244, table 0, row 30, cells 0/1/2 (zero-based).

| Source ID | Exact source text and locator | Disposition / priority | Required behavior and acceptance | Surfaces / services / data / permission | WP / test / evidence |
|---|---|---|---|---|---|
| `SRC-39-F001` | “Submit consultation responses.” — `table 1 row 031 feature 1`; raw `p244/t0/r30/c2`, feature 0 | `SOURCE_REQUIREMENT` / P0 | Eligible participants save, review, submit, obtain acknowledgment and, where policy allows, amend/withdraw a response; duplicate retry is safe and privacy choice enforced. | `/catholic/synod/consultations/:id/respond`; response/eligibility/consent services; `consultation_responses`, `response_answers`, `participation_grants`; participant scope. | `SYN-39-02`; `39-T001`; `NOT_STARTED` |
| `SRC-39-F002` | “Review discussion materials.” — `table 1 row 031 feature 2`; raw `p244/t0/r30/c2`, feature 1 | `SOURCE_REQUIREMENT` / P0 | Participants access approved, versioned, accessible materials with source, language, corrections and reading progress; unpublished or withdrawn versions do not leak. | `/catholic/synod/consultations/:id/materials`; publication/localization services; `discussion_materials`, `material_versions`, `material_localizations`; public/eligible read scope. | `SYN-39-03`; `39-T002`; `NOT_STARTED` |
| `SRC-39-F003` | “Summarize collective feedback.” — `table 1 row 031 feature 3`; raw `p244/t0/r30/c2`, feature 2 | `SOURCE_REQUIREMENT` / P0 | Authorized synthesizers create method-disclosed, source-linked drafts; human reviewers verify coverage, minority themes, privacy thresholds and approve only a reviewed version. | `/catholic/synod/consultations/:id/synthesis`; synthesis/review/privacy services; `synthesis_runs`, `themes`, `summary_versions`; synthesizer/approver grants. | `SYN-39-04`; `39-T003`; `NOT_STARTED` |

Controls: `39-T004` eligibility/tenant/privacy isolation, `39-T005` moderation/abuse and withdrawal, `39-T006` accessibility/localization, `39-T007` AI traceability/bias/human approval, `39-T008` migration/restore/deep links/rollback, `39-T009` release evidence.

## 3. Personas, organizations, tenancy, roles and consent

A verified diocese, parish, religious institute or authorized consultation body is a tenant. Each consultation specifies owner, audience/eligibility, participation mode (public, invited, anonymous, pseudonymous or identified), privacy notice, lawful/organizational basis, moderation, languages, opening/closing times, synthesis method and retention. Participation never proves Catholic identity.

| Role | Allowed | Denied |
|---|---|---|
| Public/eligible participant | approved materials, own draft/submission/receipt and allowed withdrawal/correction | other responses, hidden cohort attributes, synthesis workspace |
| Facilitator | accessible session/material support and authorized aggregate progress | altering responses or seeing identity absent explicit need |
| Moderator/safeguarding reviewer | queued content under policy, reasoned restrict/refer decision | doctrinal scoring, silent deletion or broad identity access |
| Synthesizer | de-identified authorized corpus, method, themes/excerpts and draft summary | respondent identity by default, final approval or unsupported claims |
| Translation/review specialist | assigned material/summary language versions | raw responses outside assignment |
| Consultation owner/approver | setup, publication, review plan and final summary approval | changing submitted response or bypassing privacy thresholds |
| Privacy/system operator | consent/data requests, audited technical operations | routine content browsing or reuse for marketing |

Delegation is consultation/action/language scoped and expiring. Anonymous mode must be honestly defined: direct identifiers are not collected, while necessary abuse controls are minimized and disclosed. Pseudonymous and identified modes are separate. Optional demographic questions require necessity, noncoercion, “prefer not to answer,” minimum-cell rules and no faith inference. Consent versions, withdrawal effects and retention are shown before submission. Human appeal exists for moderation and data corrections.

## 4. Frontend architecture, routes, screens and states

Proposed base `/catholic/synod`; direct consultation URLs bypass `/` and clearly state Catholic sponsorship. No storefront cookie changes content or eligibility.

| Route | Required interface |
|---|---|
| `/catholic/synod` | approved open consultations, purpose/method/privacy/closing date and accessible help; no inferred recommendation |
| `/consultations/:slug` | owner, scope, status, participation rules, timeline, materials and response action |
| `/consultations/:id/materials/:materialId` | version/source/date/language, accessible document/media, correction notice and related discussion prompts |
| `/consultations/:id/respond` | eligibility/consent, sectioned autosaved draft, attachments if approved, review, submit/receipt and permitted amend/withdraw |
| `/consultations/:id/my-response` | own status/version/privacy mode and allowed actions; no comparison/ranking |
| `/consultations/:id/synthesis` | approved public summary or restricted drafting workspace with method, coverage, themes, excerpts and reviewer checklist |
| `/admin/synod/consultations`, `/materials`, `/moderation`, `/synthesis`, `/access`, `/operations` | setup, versions/localization, queues, thresholds, approvals, jobs and audit |

States include scheduled/open/paused/closed/synthesis/archived; draft/saving/conflict/submitted/amended/withdrawn/restricted; translation pending; summary draft/review/changes-required/approved. Forms work without animation, preserve drafts and offer plain-language errors. WCAG 2.2 AA: keyboard, visible focus, 44px targets, logical headings, status announcements, 400% reflow, reduced motion, forced colors, captions/transcripts, accessible document alternatives and screen-reader tested response/review. Languages use approved translations, exact Unicode, `lang`, `dir` and bidi isolation; no mirrored text. Public charts have tables/text and do not expose small cohorts.

## 5. Backend services, rules and state machines

Services: `ConsultationService`, `EligibilityService`, `MaterialPublicationService`, `ResponseService`, `ConsentService`, `ModerationService`, `SynthesisService`, `PrivacyThresholdService`, `LocalizationService`, `NotificationService` and audit/outbox. Writes validate consultation state, eligibility, consent, response owner/pseudonym, version and idempotency.

Consultation: `DRAFT -> GOVERNANCE_REVIEW -> PUBLISHED -> OPEN -> CLOSED -> SYNTHESIS -> SUMMARY_REVIEW -> COMPLETE -> ARCHIVED`, with `CHANGES_REQUIRED`, `PAUSED`, `CANCELLED`. Response: `DRAFT -> SUBMITTED`, with `AMENDED`, `WITHDRAWN`, `RESTRICTED_BY_POLICY` and immutable versions; closing-time rules and timezone are explicit. Material: `DRAFT -> REVIEW -> PUBLISHED -> CORRECTED/SUPERSEDED/WITHDRAWN`. Summary: `DRAFT -> SOURCE_REVIEW -> PRIVACY_REVIEW -> APPROVAL -> PUBLISHED`, with `CHANGES_REQUIRED`.

Synthesis preserves response/version scope, method, excluded items/reasons, theme evidence, counterexamples and reviewer dispositions. AI may propose clusters, translations or draft language only in a restricted suggestion layer; it cannot infer respondent demographics/religion, score orthodoxy, suppress minority views, decide moderation, calculate “consensus” without an approved method, or publish. Prompt injection in responses/materials is ignored as data. Every excerpt is source-linked and redacted; minimum-cell/singling-out rules apply. Manual synthesis remains available during provider outage. Jobs open/close consultations, expire invitations, send minimal reminders, scan attachments, refresh translations and queue privacy review.

## 6. Data model, storage, isolation and lifecycle

Use additive D1 and private storage; Supabase identity is shared only where the selected participation mode needs it.

| Entity | Required fields / constraints |
|---|---|
| `consultation_orgs`, `consultations` | verified tenant/owner, slug, purpose/audience/mode, eligibility/privacy/moderation/synthesis policy versions, languages, open/close timezone, status/version |
| `participation_grants`, `participant_pseudonyms` | consultation, subject/invite hash or opaque pseudonym, eligibility source, expiry/revocation; identity separated from answers |
| `consultation_questions`, `question_versions` | consultation/section/order/type/schema, required/optional, language key and approved version |
| `discussion_materials`, `material_versions`, `material_localizations` | title/source/rights, private/public file, accessible alternative, language/direction, review/publication state and hash |
| `consultation_responses`, `response_versions`, `response_answers` | consultation, owner/pseudonym nullable by mode, consent version, status, submitted time/version; encrypted answer/attachment references, immutable submitted versions |
| `moderation_cases`, `response_restrictions` | response/version, policy rule, reviewer, decision/reason/appeal and timestamps; no destructive edit |
| `synthesis_runs`, `synthesis_inputs`, `themes`, `theme_evidence` | corpus cutoff/version, method/model/policy, inclusion/exclusion, theme label/description, response span refs, human disposition |
| `summary_versions`, `summary_reviews` | consultation, structured summary, methods/limitations, source run, privacy checks, reviewer/decision and publication version |
| `consultation_consents`, `synod_audit`, `synod_outbox` | subject/pseudonym, policy/action/version/time/withdrawal; tamper-evident audit and minimal idempotent events |

Indexes are tenant+consultation, public slug/status, question order, response owner/pseudonym/status/version, moderation queue, synthesis run and grants. Public projections include only approved summaries/materials and thresholded aggregates. Identity mapping and answers use separate grants/storage; logs contain no content. Retention distinguishes drafts, submitted records, identity mapping, audit and public summary; withdrawal is explained and preserves required aggregate/audit integrity. Backup/restore tests identity separation and revoked grants. Fixtures are synthetic and multilingual.

## 7. Versioned APIs, integrations, jobs and events

Proposed `/api/v1` APIs use typed schemas, cursor pagination, rate limits/anti-abuse, request IDs, object authorization, versions and stable errors (`CONSULTATION_CLOSED`, `ELIGIBILITY_REQUIRED`, `CONSENT_VERSION_CHANGED`, `RESPONSE_ALREADY_SUBMITTED`, `PRIVACY_THRESHOLD_BLOCKED`).

| Method / path | Contract |
|---|---|
| `GET /synod/consultations`, `GET /synod/consultations/:slug` | approved visible consultation metadata/material links based on public/invite mode |
| `GET /synod/consultations/:id/materials` | approved version/localization/accessibility metadata; no drafts |
| `POST /synod/consultations/:id/responses`, `PATCH /synod/responses/:id/draft` | eligibility+consent, idempotent create, own versioned draft |
| `POST /synod/responses/:id/submit`, `/amend`, `/withdraw` | legal transition under policy/current version, opaque receipt |
| `POST /synod/moderation/:id/decision` | assigned human policy decision/reason/appeal path |
| `POST /synod/consultations/:id/synthesis-runs`, `POST /synod/themes/:id/disposition` | authorized de-identified corpus/method and human theme review |
| `POST /synod/summaries/:id/reviews`, `POST /synod/summaries/:id/publish` | source/privacy/approver gates and reauth |
| `POST /admin/synod/consultations`, `POST /admin/synod/invitations` | scoped setup and hashed/time-bound invitations; no faith profiling |

Email/SMS, meeting or translation/model providers require verified data use, retention and accessibility; no provider is assumed. Events: `synod.consultation_opened.v1`, `synod.response_submitted.v1`, `synod.response_withdrawn.v1`, `synod.synthesis_review_requested.v1`, `synod.summary_published.v1`, `synod.grant_revoked.v1`. Shared event payloads contain opaque IDs/state/version, never response content, identity, demographics or inferred themes. At-least-once delivery is deduplicated.

## 8. Security, privacy, safeguarding, compliance and human review

Threats: ballot stuffing, invitation theft, cross-tenant IDOR, deanonymization, small-cohort inference, malicious attachments, prompt injection, biased synthesis, moderator abuse, public cache leak and notification disclosure. Controls: mode-specific identity separation, eligibility tokens hashed/expiring, rate limits and abuse review without covert fingerprinting, least privilege, MFA/reauth for export/publish/access, private files, scan/size/type checks, thresholded aggregates, redacted logs, no raw-response general analytics, audit, access reviews and incident runbooks.

Privacy notice must explain participation mode, purpose, access, publication, withdrawal and retention. Sensitive/free-text data is never used for ads, commerce, store choice, religious profiling or general model training. Safeguarding/moderation policy distinguishes threats or unlawful content from disagreement and routes urgent concerns to named humans without claiming emergency service. Humans approve eligibility policy, materials, moderation, synthesis method/themes/excerpts and final summary. Published methods disclose limitations, exclusions and whether assistance was used. Corrections/appeals remain available.

## 9. Repository implementation map and compatibility decisions

Verified stack: Cloudflare Workers, D1, Supabase, JavaScript/npm. Current relevant paths: `public/`, `public-worker/{gallery-worker,dual-entry-contract}.mjs/js`, `admin/src/{entrypoint,auth,http,schema,ai-policy-gate}.js`, `admin/ui/`, `admin/migrations/`, test directories. No synodal module exists.

Proposed paths: `public/synod/`, `public-worker/synod/`, `admin/src/synod/`, `admin/ui/synod/`, `admin/migrations/00xx_synod_*.sql` and matching tests. Reuse auth/audit/media/outbox carefully; keep identity mapping separate. Proposed bindings for private attachments/provider require security review.

Commands: `npm test`, `npm run test:storefront`, `npm run test:admin`, `npm --prefix admin run check`, `npm run deploy:dry`; none executed as evidence. Open decisions: consultation owners/modes, eligibility, moderation/safeguarding, languages/reviewers, synthesis methodology, thresholds, providers, retention and public-summary rules.

## 10. Test strategy and acceptance evidence

Unit tests cover time/state, consent, pseudonym separation, thresholds, synthesis provenance and AI gates. Integration covers D1 atomicity, invite/response idempotency, private files, localization versions, outbox and restore. E2E executes `39-T001`–`39-T009` across modes/roles and direct links.

Test duplicate submit, deadline boundary/timezone, invitation theft/revocation, cross-tenant/response ID, anonymous identity absence, pseudonym mapping denial, withdrawal, malicious attachment, prompt-injected response, minority theme preservation, unsafe excerpt, small cohort, model outage, moderator appeal, stale material/consent, public cache and restore. Accessibility includes full multilingual material/response/synthesis journeys with keyboard, screen readers, zoom/reflow, forced colors and reduced motion. Evidence records commands/commit/environment/time and human reviews; stage results do not prove production.

## 11. Deployment, observability, migration, rollback and operations

Local/staging uses synthetic consultations and isolated provider/storage. CI gates migration, auth/privacy/a11y, synthesis provenance, restore and dry deploy. Roll out schema, materials, private invited response, moderation, manual synthesis, optional assistant, public summary and then controlled verified consultation. No real consultation before policy/staff/privacy/security/accessibility approval.

Observe health, queue age, submit failures, invitation abuse, access denials, moderation/synthesis latency, threshold blocks and publications without response contents. Abort on identity/content leak, lost response, biased/untraceable summary, failed withdrawal/restore or dual-entry/deep-link regression. Rollback pauses consultation and disables writes/assistant/publication while preserving drafts/responses/audit; `/` remains dual entry.

## 12. Native mobile, desktop, offline and future integrations

Responsive web first. Native iOS/Android after Part I mobile may provide materials, draft/submit and generic reminders with encrypted device storage; shared devices default to no offline answers. Conflict/expiry/withdrawal must work identically. Desktop later may support synthesizer review, never uncontrolled corpus export. Meeting/No.18-type future integrations receive consented material/opaque participation references only. All are `NOT_STARTED`.

## 13. Dependency-ordered work packages

| Package | Objective | Proof / rollback |
|---|---|---|
| `SYN-39-01` | After gates, verify repo and decide tenant/modes/eligibility/privacy/moderation/languages/method/fixtures. | Decisions, threat model, route/data map; no implementation. |
| `SYN-39-02` | Consultation/questions/eligibility/consent/responses with accessible draft-submit-receipt-withdraw. | `39-T001`, modes/idempotency/deadline/accessibility; pause writes, retain data. |
| `SYN-39-03` | Versioned accessible materials/localization and publication/correction. | `39-T002`, rights/translation/withdrawal/cache tests; revert projection only. |
| `SYN-39-04` | Moderation, de-identified manual/assisted synthesis, theme evidence, thresholds and summary approval. | `39-T003`, bias/minority/privacy/prompt-injection/provider-outage tests. |
| `SYN-39-05` | Security/privacy/a11y, restore, operations and restricted staging consultation. | `39-T004`–`39-T008`; isolate/pause on failure. |
| `SYN-39-06` | Separately authorized production consultation and summary verification. | `39-T009`, approvals/URLs/commit/deployment/smoke/rollback. |

Packages pair UI/API/schema/tests, identify actual paths first and never contact real participants or deploy absent authority.

## 14. Release decision, assumptions, blockers and next action

**Decision: `NOT_STARTED`.** Nothing is implemented, tested or released. Assumptions needing approval: owners/audiences, modes, eligibility, privacy/retention, moderation, languages, synthesis and providers. Blockers are prior release gates, absent implementation and qualified Catholic governance/privacy/security/accessibility/operations review. Next action at numeric turn is `SYN-39-01` read-only verification. Owner summary: the product can support transparent consultation, but only authorized humans may interpret and approve collective feedback.
