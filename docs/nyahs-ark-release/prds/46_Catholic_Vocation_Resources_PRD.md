# PRD 46 | Catholic Vocation Resources

Planning status: `NOT_STARTED` • Part II Catholic-specialized • Web → mobile → desktop • December 2, 2026

## 1. Product definition, scope, authority, goals and exclusions

A Catholic directory/resource/contact product to explore vocations, discover verified religious communities and contact vocation directors. Authority: exact concept 46 and governing contracts/directives. Gated after Part I web/mobile. `/` remains neutral; Catholic direct links bypass it; no faith inference or Jewish religious-community clone. Excludes vocation-suitability scoring, prediction, recruitment targeting, automatic discernment, guaranteed response/admission, background checks, minors contact outside safeguarding, and private-data model training. `NOT_STARTED`.

## 2. Complete source-feature traceability

Source Part II paragraph 244, table 1, row 7, cells 0/1/2 zero-based.

| ID | Exact source / locator | Disposition | Acceptance / mapping | WP/test/status |
|---|---|---|---|---|
| `SRC-46-F001` | “Explore vocations.” — `table 2 row 008 feature 1`; raw `p244/t1/r7/c2`, feature 0 | `SOURCE_REQUIREMENT` P0 | Browse human-reviewed vocation paths/resources with source/date/language/accessibility; filters are explicit and never suitability recommendations. `/catholic/vocations/paths`; resource service; `vocation_paths`; public/curator. | `VOC-46-02`; `46-T001`; `NOT_STARTED` |
| `SRC-46-F002` | “Discover religious communities.” — `table 2 row 008 feature 2`; raw `p244/t1/r7/c2`, feature 1 | `SOURCE_REQUIREMENT` P0 | Search verified communities by user-selected criteria; show identity, charism, location, eligibility information as provided/dated, verification and honest gaps. | `/communities`; directory/verification; `religious_communities`; public/verifier. | `VOC-46-03`; `46-T002`; `NOT_STARTED` |
| `SRC-46-F003` | “Contact vocation directors.” — `table 2 row 008 feature 3`; raw `p244/t1/r7/c2`, feature 2 | `SOURCE_REQUIREMENT` P0 | Submit minimal consented inquiry to verified director, with acknowledgment/status/safeguarding and no promise. | `/inquiries`; routing/consent; `vocation_inquiries`; inquirer/assigned director. | `VOC-46-04`; `46-T003`; `NOT_STARTED` |

`46-T004`–`009` cover tenant/role/contact isolation, verification/safeguarding, accessibility, no-scoring/human review, restore/deep-link/rollback and release.

## 3. Personas, organizations, tenancy, roles and consent

Public visitor/inquirer, verified community editor, vocation director, directory verifier, safeguarding reviewer, resource curator, support. Community tenancy and director representation require official-source/contact/authority/expiry verification. Grants are organization/profile/inquiry/action/expiry scoped. Inquiry collects only name/preferred identifier, age-band only if required, contact, location/timezone, selected community/path, availability and minimal message/consent. No inferred vocation/religion, rankings, health or confession data. Minor/third-party contact follows approved safeguarding/guardian rules. Revocation and complaint routes are visible.

## 4. Frontend architecture, routes, screens and states

Routes `/catholic/vocations`, `/paths`, `/paths/:slug`, `/communities`, `/communities/:slug`, `/inquiries/new`, `/inquiries/:reference`; admin `/admin/vocations/{communities,contacts,inquiries,resources,operations}`. States verified/pending/stale/suspended, inquiry draft/submitted/routed/acknowledged/needs-info/closed/unable-to-serve. Exact filters and clear no-results; no personalized “fit.” WCAG 2.2 AA keyboard/focus/44px/reflow/forced colors/reduced motion/screen readers/captions, correct language/bidi and direct links.

## 5. Backend services, rules and state machines

`VocationResourceService`, `CommunityDirectoryService`, `CommunityVerificationService`, `DirectorAuthorityService`, `InquiryService`, `Consent/SafeguardingService`, notification/audit/outbox. Community `UNVERIFIED -> REVIEW -> VERIFIED -> STALE/SUSPENDED/ARCHIVED`; inquiry `DRAFT -> SUBMITTED -> SAFEGUARDING_CHECK -> ROUTED -> ACKNOWLEDGED -> IN_PROGRESS -> CLOSED`, with needs-info/withdrawn/unable/reassigned. Search filters explicit directory fields only; no inferred/ranked suitability. AI may assist metadata extraction as human-reviewed suggestions, never score persons or draft consequential messages. Jobs freshness, authority expiry, generic reminders and escalation.

## 6. Data model, storage, isolation and lifecycle

Additive D1/private storage: `vocation_paths/resources/versions/localizations`; `religious_communities`, `community_profiles/locations/charisms`, `community_verifications`; `vocation_directors`, `director_authority_grants`; `vocation_inquiries`, `inquiry_assignments/transitions/messages`, `inquiry_consents`; safeguarding cases separately restricted; audit/outbox. Fields include official source, verification/expiry, public contact vs private route, language/accessibility, encrypted inquirer contact/minimal message, retention. Public projection never joins inquiries. Synthetic data, restore/revocation tests.

## 7. Versioned APIs, integrations, jobs and events

Typed `/api/v1`: `GET /vocations/paths`, `GET /vocations/communities`, `GET /communities/:slug`, `POST /vocations/inquiries`, `GET /inquiries/:reference`, assigned messages/transitions, admin verify/contact/grants/resources. Cursor/rate/version/idempotency/errors `COMMUNITY_UNVERIFIED`, `DIRECTOR_AUTHORITY_EXPIRED`, `SAFEGUARDING_REVIEW_REQUIRED`, `INQUIRY_SCOPE_REQUIRED`. Email/SMS/map providers require verification. Events minimal `vocations.inquiry_submitted/assigned.v1`, `community_verification_changed.v1`, no message/contact in shared payload.

## 8. Security, privacy, safeguarding, compliance and human review

Threats fake community/director, minor grooming, inquiry/contact leak, IDOR, spam, coercive targeting, prompt injection. Controls official verification, least privilege, MFA/reauth for contacts/grants/export, private encrypted inquiries, generic notifications, rate/abuse limits without religious profiling, safeguarding escalation, redacted logs, audit/access review/incident. Humans approve resources/community/director and route inquiries. No fit score, protected-trait inference, guaranteed outcome, advertising/commerce use or model training.

## 9. Repository implementation map and compatibility decisions

Verified Workers/D1/Supabase/JS/npm and dual-entry/auth/http/schema/UI/migrations/tests; module absent. Proposed `public/vocations/`, `public-worker/vocations/`, `admin/src|ui/vocations/`, additive migrations/tests/private inquiries. Standard test/check/dry-deploy commands; none claimed. Decide verification sources, supported communities/jurisdictions, minors/safeguarding, contacts/providers/retention.

## 10. Test strategy and acceptance evidence

Unit verification/search/state/grants/safeguarding; integration D1/files/notifications/outbox/restore; E2E `46-T001`–`009`: explicit filters/no ranking, stale/fake community, expired director, minor path, spam/rate, wrong inquiry/tenant, reassignment, withdrawal, outage, notification redaction, direct link. Accessibility/manual and actual evidence/approvals required.

## 11. Deployment, observability, migration, rollback and operations

Synthetic staging. CI gates verification/auth/safeguarding/a11y/restore/dry deploy. Rollout resources → verified directory → inquiry sandbox → trained pilot → authorized production. Observe freshness, inquiry queue/acknowledgment, access/abuse without messages. Abort fake contact/leak/safeguarding/restore/root regression. Rollback suspends contact/public profile, preserves inquiries/audit and dual-entry root.

## 12. Native mobile, desktop, offline and future integrations

Web first; mobile after Part I for directory, saved resources and generic inquiry status; offline private inquiries off. Desktop later. No. 45 may link public directory or create a consented minimal inquiry, not access records. `NOT_STARTED`.

## 13. Dependency-ordered work packages

`VOC-46-01` verify sources/roles/safeguarding/repo; `-02` paths (`46-T001`); `-03` community directory/verification (`46-T002`); `-04` director/inquiry (`46-T003`); `-05` security/a11y/restore/pilot (`46-T004`–`008`); `-06` authorized production (`46-T009`). Additive paired UI/API/schema/tests and data-preserving rollback.

## 14. Release decision, assumptions, blockers and next action

**`NOT_STARTED`.** Assumptions: verified communities/directors, resources, safeguarding, providers/operations. Blocked by prior gates and absent implementation/qualified Catholic/privacy/security/accessibility/restore/release approval. Next: `VOC-46-01` read-only verification. Humans discern vocations and respond to inquiries.
