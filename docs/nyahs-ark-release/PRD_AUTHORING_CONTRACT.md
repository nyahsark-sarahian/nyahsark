# Nyah’s Ark PRD authoring contract

Version 1.0 • December 2, 2026 • Applies to the complete 50-concept inventory

## Authority and document set

`NyahsArk Website and App Idea.docx` is the product-feature authority for the original concept numbers, titles, purposes, and 314 user-facing functions. The three detailed governing PRDs already preserved under `docs/nyahs-ark-release/source/` remain the primary specifications for Nos. 01, 05, and 06. The files under `docs/nyahs-ark-release/prds/` supply the 47 missing primary PRDs. Together, and only together, they form the complete set of 50 primary PRDs.

The shared architecture contract, current repository evidence, later owner directives, and this authoring contract control implementation detail that the source inventory does not state. They may add necessary engineering controls, but they must not delete, renumber, silently merge, or falsely claim completion of a source function.

## Current owner directive

The complete 50-PRD package is authorized for preparation now. Cursor is authorized to begin the Part I program, concepts 01 through 09, tonight. Execution remains dependency-aware and must preserve working code and current uncommitted changes. The established implementation order remains 05, 06, 01, 02, 03, 04, 07, 08, 09 unless a later owner instruction expressly changes that order. Planning and interface-contract work may cover all nine; code changes proceed one bounded, independently testable package at a time.

This authorization does not by itself authorize a commit, push, pull request, production deployment, DNS change, live database migration, real payment or donation, customer email, password reset, account-permission change, or use of missing credentials. Those actions retain their existing gates. Hardware-dependent Rosary behavior, pastoral/emergency routing, safeguarding, disability/employment, financial, canonical, legal, cultural, and language-dependent work remains evidence- and human-review-gated where applicable.

## Required 14-section structure

Every primary PRD must contain these sections in order:

1. Product definition, scope, source authority, audience, goals, exclusions, phase, classification, dependencies, and measurable outcomes.
2. Complete source-feature traceability with stable IDs, exact source text and locator, behavior, acceptance, surfaces, services, data, permissions, work package, and test ID.
3. Personas, organizations, tenancy, role and permission matrix, delegated/revoked access, consent, and public/private boundary.
4. Frontend architecture: sitemap, routes, responsive screens, fields, components, loading/empty/error/success/unauthorized states, accessibility, localization, and cross-client parity.
5. Backend architecture: bounded services, state machines, domain rules, authorization, jobs/events, concurrency, idempotency, failure recovery, and human-review gates.
6. Database and storage: entity relationships, key fields/types, constraints, indexes, ownership/RLS, file security, audit, migrations, retention, backup/restore, and fixtures.
7. API and integration contracts: versioning, methods and paths, callers/roles, request/response semantics, errors, pagination, rate limits, provider boundaries, webhooks, and events.
8. Security, privacy, safeguarding, and compliance: concept-specific threat model, least privilege, reauthentication/MFA where justified, logging, incident response, professional review, and AI controls where applicable.
9. Repository plan: verified current stack and paths versus proposed additive modules, package manager and commands, interface mapping, configuration names without secrets, compatibility, and recorded decisions.
10. Testing and acceptance: unit, integration, contract, end-to-end, permissions, accessibility, failure, concurrency, security, migration/rollback, performance, and regression evidence.
11. Deployment and operations: local/staging/production isolation, CI and approval gates, migrations, observability, backup/restore, rollout, abort thresholds, rollback/roll-forward, and live evidence.
12. Native mobile, desktop, offline, notification, and future integration contracts in the correct platform phase.
13. Dependency-ordered work packages with objective, files/surfaces, implementation steps, prohibitions, tests, expected result, migration, compatibility window, rollback, preserved data, and evidence.
14. Release decision with actual status, assumptions, blockers, approvals, evidence, next action, and a plain-language owner summary.

The immutable governing PRDs for Nos. 01, 05, and 06 predate this 14-heading layout and organize equivalent material in ten larger sections. They are grandfathered as the authoritative first three PRDs and must not be rewritten merely to renumber headings. `PRD_INDEX.md` and the shared contracts supply their cross-set mapping. The 47 newly authored PRDs must use all 14 headings above.

## Atomic requirement contract

Each source function is assigned exactly one stable identifier `SRC-NN-F###`, where `NN` is the original two-digit concept number and `###` is its order within that concept. The PRD must preserve the exact source text and source locator. A row also identifies:

- source disposition: `SOURCE_REQUIREMENT`, `OWNER_DIRECTIVE`, `PROPOSED_DESIGN`, `EXTERNAL_APPROVAL_REQUIRED`, `OPEN_DECISION`, or `DEPENDENCY_GATED`;
- priority and observable behavior;
- acceptance criterion and matching test ID `NN-T###`;
- frontend surface and backend service;
- authoritative data entity and permission boundary;
- implementation work package and evidence status.

All statuses begin `NOT_STARTED` unless repository, test, staging, or live evidence proves a later state. Specification completion is never implementation evidence.

## Cross-platform and faith-boundary rules

- Web is first. The integrated iOS/Android client follows the Part I web platform. Part II follows Part I web and mobile. Desktop macOS/Windows follows the shared platform.
- `/` remains the neutral dual-entry choice page. Storefront choice is explicit navigation, not inferred religion, identity, or permission.
- Catholic-specific institutional, sacramental, pastoral, giving, marketplace, and specialized concepts remain Catholic. A Hebrew/Jewish retail storefront does not create Jewish religious-service analogues.
- No. 05 owns the two retail storefronts and shared commerce; No. 06 may publish approved artisan products only through explicit independently reviewed storefront assignments; No. 01 remains Catholic-only.
- Preserve direct and legacy links, current legitimate administrator access, separate storefront catalogs and carts, immutable order attribution, the pink-led design system, WCAG 2.2 AA target, reduced motion, bidi-safe approved language, and data isolation across modules.
- Shared identity is not shared authorization. Donor, pastoral, family, employment/disability, safeguarding, tribunal, health, formation, and project-vault data use distinct purposes, roles, retention, and access controls.

## Architecture and implementation quality bar

PRDs must map to the verified Cloudflare Workers, D1, Supabase, JavaScript, and npm repository unless an evidenced decision approves another component. Proposed routes and tables are contracts to reconcile, not permission to build a duplicate stack. Prefer additive migrations, versioned APIs, typed validation, server-side authorization, idempotency for consequential writes, append-only financial/audit events, private object storage, redacted logs, least-privilege service identities, and explicit human review.

No PRD may invent production credentials, fake successful transactions, fake inventory, unsupported provider capabilities, professional approval, linguistic/cultural approval, hardware behavior, or live status. A missing prerequisite becomes a named blocker with a safe next action.

## Validation rules

The complete package must prove:

- exactly one primary PRD for every number 01 through 50;
- exactly 50 unique concept numbers and no No. 51;
- every one of the 314 source functions appears once with a stable source ID and locator;
- all 14 required sections appear in every primary PRD;
- Nos. 01, 05, and 06 resolve to the immutable governing source PRDs;
- all relative PRD links resolve;
- the current execution order and platform phases are explicit;
- implementation and release status are not overstated;
- no Catholic-specific service is silently cloned into a Jewish religious service;
- no source file under `docs/nyahs-ark-release/source/` is changed while preparing the missing PRDs.

