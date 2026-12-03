# PRD 48 | Church Facilities Management

Planning status: `NOT_STARTED` • Part II Catholic-specialized • Web → mobile → desktop • December 2, 2026

## 1. Product definition, scope, authority, goals and exclusions

A Catholic institutional facilities application to report maintenance needs, track repairs and monitor facilities/energy consumption. Authority: exact concept 48 and governing contracts/directives. Gated after Part I web/mobile; `/` neutral, Catholic direct links bypass it, no faith inference/Jewish clone. Excludes emergency dispatch, autonomous safety/repair decisions, building-code certification, utility billing truth, employee surveillance, access-control commands and unverified sensor claims. `NOT_STARTED`.

## 2. Complete source-feature traceability

Source Part II paragraph 244, table 1, row 9, cells 0/1/2 zero-based.

| ID | Exact source / locator | Disposition | Acceptance / mapping | WP/test/status |
|---|---|---|---|---|
| `SRC-48-F001` | “Report maintenance needs.” — `table 2 row 010 feature 1`; raw `p244/t1/r9/c2`, feature 0 | `SOURCE_REQUIREMENT` P0 | Authorized/public configured reporter submits site/asset/category/description/media/urgency; receives reference; safety notice/human triage; duplicate retry safe. `/catholic/facilities/report`; intake service; `maintenance_reports`; reporter/triager. | `FAC-48-02`; `48-T001`; `NOT_STARTED` |
| `SRC-48-F002` | “Track repairs.” — `table 2 row 010 feature 2`; raw `p244/t1/r9/c2`, feature 1 | `SOURCE_REQUIREMENT` P0 | Human-approved work order records assignment, estimates/authorization, parts, status, inspection/QC and closure evidence; immutable history. | `/work-orders`; workflow service; `work_orders/transitions`; staff/vendor/approver. | `FAC-48-03`; `48-T002`; `NOT_STARTED` |
| `SRC-48-F003` | “Monitor facilities and energy consumption.” — `table 2 row 010 feature 3`; raw `p244/t1/r9/c2`, feature 2 | `SOURCE_REQUIREMENT` P0 | Ingest validated meter/readings, show source/interval/quality/baseline, anomalies for human review and accessible reports; no surveillance/control. | `/energy`; meter/analytics service; `meters/readings`; facilities/energy manager. | `FAC-48-04`; `48-T003`; `NOT_STARTED` |

`48-T004`–`009`: tenant/vendor/access, safety/concurrency, accessibility, sensor/AI human review, restore/deep-link/rollback, release.

## 3. Personas, organizations, tenancy, roles and consent

Verified parish/diocese/site tenant; reporter; facilities coordinator; qualified inspector/trade; vendor technician; finance approver; energy manager; support. Grants site/asset/work-order/action/expiry scoped; vendor sees assigned minimum only. Site plans, keys/codes, vulnerabilities, vendor contacts and occupancy are restricted. Public reporting is optional, anti-abuse and reveals no internal status beyond own reference. Safety/licensure/permit approvals remain human. No worshipper/employee tracking or religion field.

## 4. Frontend architecture, routes, screens and states

Routes `/catholic/facilities`, `/report`, `/reports/:reference`, `/sites/:id/assets`, `/work-orders`, `/work-orders/:id`, `/inspections`, `/energy`; admin `/admin/facilities/{sites,vendors,meters,policies,operations}`. States report submitted/triaged/converted/referred/closed; work order draft/approved/assigned/scheduled/in-progress/on-hold/inspection/completed/cancelled/reopened; reading valid/estimated/missing/rejected. Emergency/utility/safety contacts clearly shown. WCAG 2.2 AA, keyboard/focus/44px/reflow/forced colors/reduced motion, accessible charts/tables/media, screen-reader status, direct links.

## 5. Backend services, rules and state machines

`FacilityRegistryService`, `AssetService`, `MaintenanceIntakeService`, `WorkOrderService`, `VendorService`, `InspectionService`, `MeterReadingService`, `EnergyAnalyticsService`, audit/outbox. Report `SUBMITTED -> TRIAGED -> WORK_ORDER_CREATED/REFERRED/CLOSED`; work order states above with legal transition, version/idempotency and approval thresholds. Meter readings preserve raw/source/quality; corrections append. AI/sensor rules may flag possible issue/anomaly only; never diagnose hazards, order repairs, control equipment or close work. Jobs preventive maintenance, overdue escalation, reading validation and human alerts.

## 6. Data model, storage, isolation and lifecycle

Additive D1/private files: `facility_orgs/sites/zones` (restricted maps separate), `facility_assets/asset_versions`, `maintenance_reports/media`, `work_orders/tasks/transitions`, `vendor_orgs/assignments`, `inspections/findings`, `parts/cost_authorizations`, `meters/meter_bindings/readings/quality_flags`, `energy_baselines/anomalies`, `facility_grants/audit/outbox`. Tenant/site first indexes; money minor units/currency; units explicit; unique source+reading timestamp/version; public projection minimal. Retention/backup/restore and synthetic sites/readings.

## 7. Versioned APIs, integrations, jobs and events

Typed `/api/v1`: `POST /facilities/reports`; own reference status; CRUD assets/work orders; work-order transitions/assignments/inspections; `POST /energy/readings` authenticated provider/idempotency; GET energy series with interval/cursor; admin vendors/meters/grants. Errors `SITE_SCOPE_REQUIRED`, `UNSAFE_ACTION_REQUIRES_HUMAN`, `READING_QUALITY_REJECTED`, `WORK_ORDER_CONFLICT`. Vendors/IoT/utilities verified separately. Minimal events `facilities.report_submitted.v1`, `work_order_transitioned.v1`, `energy_anomaly_flagged.v1`, no plans/codes/occupancy.

## 8. Security, privacy, safeguarding, compliance and human review

Threats critical-infrastructure/site-plan leak, vendor IDOR, malicious upload, forged sensor, unsafe automation, cost fraud and occupancy inference. Controls least privilege, MFA/reauth high-risk approvals/export, private segmented maps/codes, scanned files, signed provider credentials/replay protection, no remote control, quality flags, redacted logs, audit/access review/incident. Qualified humans triage, approve cost/vendor, inspect/close and interpret anomalies. Legal/building/fire/environmental/energy requirements need local professionals. No commerce/religious profiling.

## 9. Repository implementation map and compatibility decisions

Verified stack/paths as prior; module absent. Proposed `public/facilities/`, `public-worker/facilities/`, `admin/src|ui/facilities/`, additive migrations/tests/private media. Standard tests/check/dry deploy; none claimed. Decide sites/assets/emergency policy/vendors/approvals/meters/units/baselines/providers/retention.

## 10. Test strategy and acceptance evidence

Unit state/permission/unit/reading/threshold; integration D1/media/provider/outbox/restore; E2E `48-T001`–`009`: duplicate report, urgent notice, wrong site/vendor, concurrent transition, unapproved cost, malicious media, forged/out-of-order reading, DST/missing data, anomaly not action, restore/deep link. Accessibility charts/forms/work orders. Actual evidence/qualified safety approval required.

## 11. Deployment, observability, migration, rollback and operations

Synthetic staging. CI gates migration/auth/safety/a11y/provider/restore/dry deploy. Rollout registry/assets → reports → work orders/vendors → inspections → meter sandbox → pilot → authorized production. Observe queue/overdue/provider quality/access without plans/codes. Abort safety/leak/incorrect action/restore/root regression. Rollback disables ingestion/writes, preserves work/history/readings/audit and dual-entry root.

## 12. Native mobile, desktop, offline and future integrations

Web first; mobile after Part I for photo reports, assigned work and offline encrypted drafts with conflict/idempotent sync; no offline approval/closure. Desktop later for operations. No.35 may reference building ID, not restricted details. `NOT_STARTED`.

## 13. Dependency-ordered work packages

`FAC-48-01` verify repo/sites/policies; `-02` registry/reports (`48-T001`); `-03` work orders/vendors/inspections (`48-T002`); `-04` energy/readings (`48-T003`); `-05` security/a11y/restore/pilot (`48-T004`–`008`); `-06` authorized production (`48-T009`). Pair UI/API/schema/tests; additive/data-preserving rollback.

## 14. Release decision, assumptions, blockers and next action

**`NOT_STARTED`.** Assumptions: verified sites/assets/staff/vendors/safety policies/meters/providers. Blocked by prior gates and absent implementation/professional/privacy/security/accessibility/restore/release approval. Next `FAC-48-01` read-only verification.
