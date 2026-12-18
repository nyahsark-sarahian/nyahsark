# v5 backend ownership map — Cursor / Grok Build

**Issued:** 2026-12-14 America/New_York  
**Package:** `Nyahs_Ark_Cursor_Backend_8_PRDs_v5`  
**Governing:** START_CURSOR.md, ENGINEERING_CONTRACT.md, SAFETY_POLICY.md, FIGMA_REGISTER.md

## Repositories and worktrees in use

| Workstream | Authoritative code | Current Cursor worktree / branch | Notes |
|---|---|---|---|
| 07 Website + 08 TheArkAdmin + shared Offertory/Rosary/MyWorks/Parish/FamilyTies API surfaces hosted in Worker | `nyahsark-github` | `…/nyahsark-github` on `cursor/com-05-sale-ready-0008-11cf` | Preserve dirty local backend; do not reset. Codex owns `public/` UI and `admin/ui` client only. |
| Native mobile shells (02/03/04/05 clients) | `nyahsark-native-apps` | `…/nyahsark-native-apps` on `cursor/native-mobile-apps-bffe` | Cursor does not edit Codex client trees. Backend remains Worker/D1 in nyahsark-github. |
| Offertory dedicated RN repo | `https://github.com/markgrishaj/Offertory` | **Not present locally** | Scaffold adapters/fixtures in nyahsark-github Offertory API until clone is available. Do not invent a second authoritative Offertory DB. |
| Rosary hardware | `Sarahian_Rosary_Engineering_Lab` | present under work/ | Read-only for firmware; fake controller adapters only. |

## File ownership (single writer)

| Path pattern | Writer |
|---|---|
| `admin/migrations/**`, `admin/src/**` (except UI), `admin/test/**`, Worker bindings, D1 schema | Cursor |
| `docs/nyahs-ark-release/**` release ledger/evidence/contracts | Cursor (backend evidence) |
| `public/**`, `admin/ui/**`, native app UI under native-apps | Cursor temporary sole writer (2026-12-14 owner override: Codex stalled) |
| Shared OpenAPI/fixtures under `docs/nyahs-ark-release/contracts/**` | Cursor publishes; clients consume |

## Commerce preference (not a gate)

Preferred scheduling remains website/admin commerce depth, then artisan, then Offertory. Independent streams 02–06 continue in parallel.

## Safety activations still disabled

Real payments/refunds/payroll, live email/push providers, emergency dispatch, physical rosary actuation, live DNS/deploy, and production role/credential changes stay off until independently authorized. Local fixtures and `live_*=false` flags continue.

## Local v5 slices shipped this session (America/New_York 2026-12-14)

| Migration | Slice | Tests |
|---|---|---|
| 0149 | Rosary reminder delivery queue | `rosary-reminder-delivery` 1/1 |
| 0150 | FamilyTies TV pairing | `familyties-tv-pairing` 1/1 |
| 0151 | Parish synthetic taxonomy | `parish-assistance-taxonomy` 1/1 |
| 0152 | FamilyTies TV rooms (16 cap) | `familyties-tv-rooms` 1/1 |
| 0153 | Parish taxonomy intake + delegation | `parish-assistance-taxonomy-intake` 1/1 |
| 0154 | MyWorks volunteer review + gift preview | `myworks-volunteer-review` 1/1 |
| 0155 | Rosary memorial donation sandbox | `rosary-memorial-donation` 1/1 |
| 0156 | FamilyTies TV synthetic media grants | `familyties-tv-media` 1/1 |
| 0157 | Parish responder credentials + disposition | `parish-assistance-responder` 1/1 |
| 0158 | Parish coordinator routing | `parish-assistance-routing` 1/1 |
| 0159 | Parish taxonomy scheduling + local notices | `parish-assistance-scheduling` 1/1 |
| 0160 | Rosary organization role grants | `rosary-organization-role` 1/1 |
| 0161 | FamilyTies TV captions / recording privacy | `familyties-tv-privacy` 1/1 |
| 0162 | Dual-storefront list-shell projections | `storefront-list-shell` 1/1 |
| 0163 | MyWorks public opportunity list | `myworks-opportunity-public` 1/1 |
| 0167 | Catholic customer return reviews | `storefront-customer-order` 9/9 |
| 0168 | Catholic member support thread | `storefront-member-support-thread` 2/2 |
| 0169 | Catholic technology offerings | `storefront-technology-offering` 1/1 |
| 0170 | Catholic staff order administration | `storefront-staff-order-admin` 1/1 |
| 0171 | Catholic snapshot order confirmations | `storefront-snapshot-confirmation` 1/1 |
| 0172 | Catholic snapshot shipments | `storefront-snapshot-shipment` 1/1 |
| 0173 | FamilyTies media metadata + in-app occasion notices | `family-media` 1/1 |
| 0174 | Inclusive Artisan independent selling | `artisan-independent-selling` 1/1 |
| 0175 | COM-30 Catholic cart/stock/reconciliation | `storefront-cart-control` 1/1 |
| 0176 | COM-31 privacy/accessibility/production health | `storefront-privacy-health` 1/1 |
| 0109 map | Inclusive Artisan member recognition | `artisan-recognition` 1/1 |
| 0109 map | Inclusive Artisan member portfolio | `artisan-portfolio` 1/1 |
| 0109 map | Inclusive Artisan member benefits/grants/messages | `artisan-support-surface` 1/1 |
| 0022 map | Inclusive Artisan member earnings review | `artisan-earnings` 1/1 |
| 0110 map | Inclusive Artisan member templates/materials/incidents | `artisan-enabling-controls` 1/1 |
| 0018 map | Inclusive Artisan member application review | artisan-application-route 5/5 |
| 0110 map | Inclusive Artisan member sandbox settlements | `artisan-enabling-controls` 1/1 |
| 0133 map | Catholic community merchandise metadata | persona HTTP 1/1 |
| 0107 map | Inclusive Artisan member work progress | `artisan-video-progress` 1/1 |
| 0023 map | Inclusive Artisan member QC feedback | artisan HTTP 1/1 |
| 0141 map | Inclusive Artisan member counselor referrals | artisan HTTP 1/1 |
| 0120 map | Catholic engraving constraints | persona HTTP 1/1 |
| 0119 map | Catholic apparel size options | persona HTTP 1/1 |
| 0113 map | Catholic manufacturing estimates | persona HTTP 1/1 |
| 0111 map | Catholic product-kind labels | persona HTTP 1/1 |
| 0118 map | Catholic size and material labels | persona HTTP 1/1 |
| 0115 map | Catholic catalog boundary checks | persona HTTP 1/1 |
| 0148 map | Catholic cart retention marks | persona HTTP 1/1 |
| 0116 map | Catholic cart switch checks | persona HTTP 1/1 |
| 0121 map | Catholic promise delay notices | persona HTTP 1/1 |
| 0112 map | Catholic quote proofs | persona HTTP 1/1 |
| 0113 map | Catholic reservation release | persona HTTP 1/1 |
| 0113 map | Catholic reservation expiry | persona HTTP 1/1 |
| 0113 map | Catholic material codes | persona HTTP 1/1 |
| 0017 map | Catholic subject labels | persona HTTP 1/1 |
| 0113 map | Catholic work dates | persona HTTP 1/1 |
| 0115 map | Catholic publication targets | persona HTTP 1/1 |
| customer orders | Catholic return decisions | persona HTTP 1/1 |
| support cases | Catholic support resolution | persona HTTP 1/1 |
| staff orders | Catholic fulfillment status | persona HTTP 1/1 |
| order shipments | Catholic recorded shipment | persona HTTP 1/1 |
| staff orders | Catholic staff export mark | persona HTTP 1/1 |
| technology offerings | Catholic technology offering publish | persona HTTP 1/1 |
| list shell | Catholic list shell publish | persona HTTP 1/1 |
| list shell | Catholic list shell withdraw | persona HTTP 1/1 |
| catalog order | Catholic catalog order read | persona HTTP 1/1 |
| catalog order | Catholic catalog order move | persona HTTP 1/1 |
| catalog lifecycle | Catholic catalog archive and restore | persona HTTP 1/1 |
| confirmation queue | Catholic confirmation queue and retry | persona HTTP 1/1 |
| catalog seo | Catholic catalog search text | persona HTTP 1/1 |
| catalog seo revision | Catholic catalog search revision | persona HTTP 1/1 |
| shipment list | Catholic recorded shipment list | persona HTTP 1/1 |
| order snapshot | Catholic pending order snapshot | persona HTTP 1/1 |
| staff support note | Catholic staff support note | persona HTTP 1/1 |
| owner support case | Catholic owner support case | persona HTTP 1/1 |
| help acknowledgment | Catholic artisan help acknowledgment | persona HTTP 1/1 |
| assignment offer | Catholic artisan assignment offer | persona HTTP 1/1 |
| family space | FamilyTies invitation-only family space | FamilyTies HTTP 1/1 |
| family tv room | FamilyTies synthetic TV room | FamilyTies HTTP 1/1 |
| family tv invite | FamilyTies TV room household invite | FamilyTies HTTP 1/1 |
| family tv join | FamilyTies TV room waiting request | FamilyTies HTTP 1/1 |
| family tv admit | FamilyTies TV room household admission | FamilyTies HTTP 1/1 |
| family tv lock | FamilyTies TV room lock | FamilyTies HTTP 1/1 |
| family tv close | FamilyTies TV room close | FamilyTies HTTP 1/1 |
| family tv remove | FamilyTies TV household removal | FamilyTies HTTP 1/1 |
| family tv snapshot | FamilyTies TV room snapshot | FamilyTies HTTP 1/1 |
| family tv privacy | FamilyTies TV room privacy | FamilyTies HTTP 1/1 |
| family tv privacy read | FamilyTies TV room privacy read | FamilyTies HTTP 1/1 |
| family tv caption | FamilyTies TV caption publish | FamilyTies HTTP 1/1 |
| family tv preview | FamilyTies TV recording preview marker | FamilyTies HTTP 1/1 |
| family tv pairing | FamilyTies TV pairing challenge | FamilyTies HTTP 1/1 |
| family tv pairing approve | FamilyTies TV pairing approval | FamilyTies HTTP 1/1 |
| family tv pairing revoke | FamilyTies TV receiver grant revocation | FamilyTies HTTP 1/1 |
| family tv pairing status | FamilyTies TV pairing status | FamilyTies HTTP 1/1 |
| family tv media grant | FamilyTies TV media grant | FamilyTies HTTP 1/1 |
| family tv media audio | FamilyTies TV audio route | FamilyTies HTTP 1/1 |
| family tv media revoke | FamilyTies TV media grant revocation | FamilyTies HTTP 1/1 |
| quote proof price | Catholic quote proof price | FamilyTies HTTP 1/1 |
| quote proof approve | Catholic quote proof approval | FamilyTies HTTP 1/1 |
| quote proof checkout bind | Catholic quote proof checkout bind | persona HTTP 1/1 |
| checkout shipping option | Catholic checkout shipping option | persona HTTP 1/1 |
| checkout tax profile | Catholic checkout tax profile | persona HTTP 1/1 |
| checkout context | Catholic checkout context | persona HTTP 1/1 |
| artisan private artifact | Artisan private artifact | FamilyTies HTTP 1/1 |
| artisan catalog draft | Artisan catalog draft | FamilyTies HTTP 1/1 |
| artisan content review | Artisan content review | FamilyTies HTTP 1/1 |
| artisan content approval | Artisan content approval | FamilyTies HTTP 1/1 |
| artisan catalog approval | Artisan catalog approval | FamilyTies HTTP 1/1 |
| material pool | Catholic material pool | persona HTTP 1/1 |
| work-date capacity | Catholic work-date capacity | persona HTTP 1/1 |
| made-to-order hold | Catholic made-to-order hold | persona HTTP 1/1 |
| stock policy | Catholic stock policy | persona HTTP 1/1 |
| earnings approval | Artisan earnings approval | persona HTTP 1/1 |
| shipment support message | Catholic shipment support message | persona HTTP 1/1 |
| shipment support case | Catholic shipment support case | persona HTTP 1/1 |
| shipment support intake | Catholic shipment support intake | persona HTTP 1/1 |
| support shipment record | Catholic support shipment record | persona HTTP 1/1 |
| recorded shipment status | Catholic recorded shipment status | persona HTTP 1/1 |
| shipment case lookup | Catholic shipment case lookup | persona HTTP 1/1 |
| artisan assignment decision | Catholic artisan assignment decision | persona HTTP 1/1 |
| artisan earnings ledger | Catholic artisan earnings ledger | persona HTTP 1/1 |
| artisan submission queue | Catholic artisan submission queue | persona HTTP 1/1 |
| family archive type list | Family archive type list | persona HTTP 1/1 |
| family reunion expense ledger | Family reunion expense ledger | persona HTTP 1/1 |
| Catholic engraving text validation | Catholic engraving text validation | persona HTTP 1/1 |
| Catholic listing consultation | Catholic listing consultation | persona HTTP 1/1 |
| Catholic listing information request | Catholic listing information request | persona HTTP 1/1 |
| Catholic seller disclosure read | Catholic seller disclosure read | persona HTTP 1/1 |
| Catholic draft archive | Catholic draft archive | persona HTTP 1/1 |
| Catholic draft restore | Catholic draft restore | persona HTTP 1/1 |
| Catholic draft readiness | Catholic draft readiness | persona HTTP 1/1 |
| Catholic draft list | Catholic draft list | persona HTTP 1/1 |
| Catholic active assessment | Catholic active assessment | persona HTTP 1/1 |
| Catholic draft save | Catholic draft save | persona HTTP 1/1 |
| Catholic reconciliation readiness | Catholic reconciliation readiness | persona HTTP 1/1 |
| Catholic store order | Catholic store order | persona HTTP 1/1 |
| Catholic image budget | Catholic image budget | persona HTTP 1/1 |
| Catholic artisan inquiry | Catholic artisan inquiry | persona HTTP 1/1 |
| Catholic failed image request | Catholic failed image request | persona HTTP 1/1 |
| Catholic fund activity | Catholic fund activity | persona HTTP 1/1 |
| Catholic managed sign-in status | Catholic managed sign-in status | persona HTTP 1/1 |
| Catholic draft check | Catholic draft check | persona HTTP 1/1 |
| Catholic private catalog count | Catholic private catalog count | persona HTTP 1/1 |
| Catholic calibration mode | Catholic calibration mode | persona HTTP 1/1 |
| Catholic image ceiling | Catholic image ceiling | persona HTTP 1/1 |
| Catholic private catalog row | Catholic private catalog row | persona HTTP 1/1 |
| Catholic commerce gate | Catholic commerce gate | persona HTTP 1/1 |
| Catholic image month | Catholic image month | persona HTTP 1/1 |
| Catholic listing assist readiness | Catholic listing assist readiness | persona HTTP 1/1 |
| Catholic catalog scope | Catholic catalog scope | persona HTTP 1/1 |
| Catholic catalog membership count | Catholic catalog membership count | persona HTTP 1/1 |
| Catholic catalog search scope | Catholic catalog search scope | persona HTTP 1/1 |
| Catholic draft check read | Catholic draft check read | persona HTTP 1/1 |
| Catholic store order read | Catholic store order read | persona HTTP 1/1 |
| Catholic image-request fail read | Catholic image-request fail read | persona HTTP 1/1 |
| Catholic draft restore read | Catholic draft restore read | persona HTTP 1/1 |
| Catholic assessment review read | Catholic assessment review read | persona HTTP 1/1 |
| Catholic draft save read | Catholic draft save read | persona HTTP 1/1 |
| Catholic draft archive read | Catholic draft archive read | persona HTTP 1/1 |
| Catholic consultation read | Catholic consultation read | persona HTTP 1/1 |
| Catholic marketplace gate read | Catholic marketplace gate read | persona HTTP 1/1 |
| Catholic publication target read | Catholic publication target read | persona HTTP 1/1 |
| Catholic cart retention read | Catholic cart retention read | persona HTTP 1/1 |
| Catholic apparel size read | Catholic apparel size read | persona HTTP 1/1 |
| Catholic engraving limit read | Catholic engraving limit read | persona HTTP 1/1 |
| Catholic promise delay read | Catholic promise delay read | persona HTTP 1/1 |
| Catholic delay acknowledgement read | Catholic delay acknowledgement read | persona HTTP 1/1 |
| Catholic technology offering read | Catholic technology offering read | persona HTTP 1/1 |
| Catholic quote proof read | Catholic quote proof read | persona HTTP 1/1 |
| Catholic quote price read | Catholic quote price read | persona HTTP 1/1 |
| Catholic quote approval read | Catholic quote approval read | persona HTTP 1/1 |
| Catholic quote bind read | Catholic quote bind read | persona HTTP 1/1 |
| Catholic shipping option read | Catholic shipping option read | persona HTTP 1/1 |
| Catholic tax profile read | Catholic tax profile read | persona HTTP 1/1 |
| Catholic checkout context read | Catholic checkout context read | persona HTTP 1/1 |
| Catholic cart switch check read | Catholic cart switch check read | persona HTTP 1/1 |
| Catholic made-to-order hold read | Catholic made-to-order hold read | persona HTTP 1/1 |
| Catholic reservation release read | Catholic reservation release read | persona HTTP 1/1 |
| Catholic material pool read | Catholic material pool read | persona HTTP 1/1 |
| Catholic work date read | Catholic work date read | persona HTTP 1/1 |
| Catholic stock policy read | Catholic stock policy read | persona HTTP 1/1 |
| Catholic return decision read | Catholic return decision read | persona HTTP 1/1 |
| Catholic support case read | Catholic support case read | persona HTTP 1/1 |
| Catholic support resolve read | Catholic support resolve read | persona HTTP 1/1 |
| Catholic staff note read | Catholic staff note read | persona HTTP 1/1 |
| Catholic owner case read | Catholic owner case read | persona HTTP 1/1 |
| Catholic shipment message read | Catholic shipment message read | persona HTTP 1/1 |
| Catholic shipment case read | Catholic shipment case read | persona HTTP 1/1 |
| Catholic shipment intake read | Catholic shipment intake read | persona HTTP 1/1 |
| Catholic shipment record read | Catholic shipment record read | persona HTTP 1/1 |
| Catholic pending order read | Catholic pending order read | persona HTTP 1/1 |
| Catholic confirmation read | Catholic confirmation read | persona HTTP 1/1 |
| Catholic confirmation retry read | Catholic confirmation retry read | persona HTTP 1/1 |
| Catholic list shell withdrawal read | Catholic list shell withdrawal read | persona HTTP 1/1 |
| Catholic catalog order move read | Catholic catalog order move read | persona HTTP 1/1 |
| Catholic catalog lifecycle read | Catholic catalog lifecycle read | persona HTTP 1/1 |
| Catholic catalog search-text read | Catholic catalog search-text read | persona HTTP 1/1 |
| Catholic subject label read | Catholic subject label read | persona HTTP 1/1 |
| Family invitation acceptance read | Family invitation acceptance read | FamilyTies HTTP 1/1 |
| Family space read | Family space read | FamilyTies HTTP 1/1 |
| Family TV room read | Family TV room read | FamilyTies HTTP 1/1 |
| Family TV invite read | Family TV invite read | FamilyTies HTTP 1/1 |
| Family TV join read | Family TV join read | FamilyTies HTTP 1/1 |
| Family TV admission read | Family TV admission read | FamilyTies HTTP 1/1 |
| Family TV lock read | Family TV lock read | FamilyTies HTTP 1/1 |
| Family TV close read | Family TV close read | FamilyTies HTTP 1/1 |
| Family TV removal read | Family TV removal read | FamilyTies HTTP 1/1 |
| Family TV privacy read | Family TV privacy read | FamilyTies HTTP 1/1 |
| Family TV caption read | Family TV caption read | FamilyTies HTTP 1/1 |
| Family TV recording preview read | Family TV recording preview read | FamilyTies HTTP 1/1 |
| Family TV pairing read | Family TV pairing read | FamilyTies HTTP 1/1 |
| Family TV pairing approval read | Family TV pairing approval read | FamilyTies HTTP 1/1 |
| Family TV pairing revocation read | Family TV pairing revocation read | FamilyTies HTTP 1/1 |
| Family TV media grant read | Family TV media grant read | FamilyTies HTTP 1/1 |
| Family TV audio route read | Family TV audio route read | FamilyTies HTTP 1/1 |
| Family TV media revocation read | Family TV media revocation read | FamilyTies HTTP 1/1 |
| Family invitation command read | Family invitation command read | FamilyTies HTTP 1/1 |
| Family invitation decline read | Family invitation decline read | FamilyTies HTTP 1/1 |
| Family person command read | Family person command read | FamilyTies HTTP 1/1 |
| Family calendar event read | Family calendar event read | FamilyTies HTTP 1/1 |
| Family forum post read | Family forum post read | FamilyTies HTTP 1/1 |
| Family forum comment read | Family forum comment read | FamilyTies HTTP 1/1 |
| Family reunion command read | Family reunion command read | FamilyTies HTTP 1/1 |
| Family reunion location read | Family reunion location read | FamilyTies HTTP 1/1 |
| Family reunion vote read | Family reunion vote read | FamilyTies HTTP 1/1 |
| Family reunion RSVP read | Family reunion RSVP read | FamilyTies HTTP 1/1 |
| Family reunion expense read | Family reunion expense read | FamilyTies HTTP 1/1 |
| Family reunion distribution read | Family reunion distribution read | FamilyTies HTTP 1/1 |
| Family proposal command read | Family proposal command read | FamilyTies HTTP 1/1 |
| Family ballot command read | Family ballot command read | FamilyTies HTTP 1/1 |
| Family ballot vote read | Family ballot vote read | FamilyTies HTTP 1/1 |
| Family archive command read | Family archive command read | FamilyTies HTTP 1/1 |
| Family media command read | Family media command read | FamilyTies HTTP 1/1 |
| Family occasion notice read | Family occasion notice read | FamilyTies HTTP 1/1 |
| Family timeline command read | Family timeline command read | FamilyTies HTTP 1/1 |
| Family household calendar command read | Family household calendar command read | FamilyTies HTTP 1/1 |
| Family household memory command read | Family household memory command read | FamilyTies HTTP 1/1 |
| Family RSVP command read | Family RSVP command read | FamilyTies HTTP 1/1 |
| Family relationship command read | Family relationship command read | FamilyTies HTTP 1/1 |
| Artisan profile command read | Artisan profile command read | FamilyTies HTTP 1/1 |
| Independent arrangement command read | Independent arrangement command read | FamilyTies HTTP 1/1 |
| Independent catalog command read | Independent catalog command read | FamilyTies HTTP 1/1 |
| Recognition offer command read | Recognition offer command read | FamilyTies HTTP 1/1 |
| Recognition consent command read | Recognition consent command read | FamilyTies HTTP 1/1 |
| Portfolio item command read | Portfolio item command read | FamilyTies HTTP 1/1 |
| Portfolio consent command read | Portfolio consent command read | FamilyTies HTTP 1/1 |
| Benefits resource command read | Benefits resource command read | FamilyTies HTTP 1/1 |
| Benefits referral command read | Benefits referral command read | FamilyTies HTTP 1/1 |
| Support grant command read | Support grant command read | FamilyTies HTTP 1/1 |
| Support message command read | Support message command read | FamilyTies HTTP 1/1 |
| Employment agreement command read | Employment agreement command read | FamilyTies HTTP 1/1 |
| Earnings entry command read | Earnings entry command read | FamilyTies HTTP 1/1 |
| Earnings approval command read | Earnings approval command read | FamilyTies HTTP 1/1 |
| Assignment template command read | Assignment template command read | FamilyTies HTTP 1/1 |
| Material reservation command read | Material reservation command read | FamilyTies HTTP 1/1 |
| Privacy incident command read | Privacy incident command read | FamilyTies HTTP 1/1 |
| Application review command read | Application review command read | FamilyTies HTTP 1/1 |
| Artisan inquiry command read | Artisan inquiry command read | FamilyTies HTTP 1/1 |
| Settlement reconciliation command read | Settlement reconciliation command read | FamilyTies HTTP 1/1 |
| Assignment acceptance command read | Assignment acceptance command read | FamilyTies HTTP 1/1 |
| Work progress command read | Work progress command read | FamilyTies HTTP 1/1 |
| Time entry command read | Time entry command read | FamilyTies HTTP 1/1 |
| Help request command read | Help request command read | FamilyTies HTTP 1/1 |
| Schedule command read | Schedule command read | FamilyTies HTTP 1/1 |
| Skill assessment command read | Skill assessment command read | FamilyTies HTTP 1/1 |
| Ability link command read | Ability link command read | FamilyTies HTTP 1/1 |
| Instruction pack command read | Instruction pack command read | FamilyTies HTTP 1/1 |
| Skills program command read | Skills program command read | FamilyTies HTTP 1/1 |
| Skills enrollment command read | Skills enrollment command read | FamilyTies HTTP 1/1 |
| Skills module command read | Skills module command read | FamilyTies HTTP 1/1 |
| Skills progress command read | Skills progress command read | FamilyTies HTTP 1/1 |
| Assignment offer command read | Assignment offer command read | FamilyTies HTTP 1/1 |
| Assignment decision command read | Assignment decision command read | FamilyTies HTTP 1/1 |
| Submission command read | Submission command read | FamilyTies HTTP 1/1 |
| Review command read | Review command read | FamilyTies HTTP 1/1 |
| Artifact command read | Artifact command read | FamilyTies HTTP 1/1 |
| Publication draft command read | Publication draft command read | FamilyTies HTTP 1/1 |
| Content review command read | Content review command read | FamilyTies HTTP 1/1 |
| Publication approval command read | Publication approval command read | FamilyTies HTTP 1/1 |
| Catalog approval command read | Catalog approval command read | FamilyTies HTTP 1/1 |
| Vault folder command read | Vault folder command read | FamilyTies HTTP 1/1 |
| Vault document command read | Vault document command read | FamilyTies HTTP 1/1 |
| Vault submit command read | Vault submit command read | FamilyTies HTTP 1/1 |
| Vault approval command read | Vault approval command read | FamilyTies HTTP 1/1 |
| Vault decision command read | Vault decision command read | FamilyTies HTTP 1/1 |
| Vault archive command read | Vault archive command read | FamilyTies HTTP 1/1 |
| Vault restore command read | Vault restore command read | FamilyTies HTTP 1/1 |
| Vault backup command read | Vault backup command read | FamilyTies HTTP 1/1 |
| Vault backup check read | Vault backup check read | FamilyTies HTTP 1/1 |
| Vault search index read | Vault search index read | FamilyTies HTTP 1/1 |
| Vault IP command read | Vault IP command read | FamilyTies HTTP 1/1 |
| Contractor application command read | Contractor application command read | FamilyTies HTTP 1/1 |
| Contractor storefront command read | Contractor storefront command read | FamilyTies HTTP 1/1 |
| Contractor listing command read | Contractor listing command read | FamilyTies HTTP 1/1 |
| Contractor customization command read | Contractor customization command read | FamilyTies HTTP 1/1 |
| Contractor availability command read | Contractor availability command read | FamilyTies HTTP 1/1 |
| Verified check command read | Verified check command read | FamilyTies HTTP 1/1 |
| Verified review command read | Verified review command read | FamilyTies HTTP 1/1 |
| Verified announcement command read | Verified announcement command read | FamilyTies HTTP 1/1 |
| Accessibility fact command read | Accessibility fact command read | FamilyTies HTTP 1/1 |
| Accessibility caption command read | Accessibility caption command read | FamilyTies HTTP 1/1 |
| Accessibility accommodation command read | Accessibility accommodation command read | FamilyTies HTTP 1/1 |
| Safeguarding report command read | Safeguarding report command read | FamilyTies HTTP 1/1 |
| Safeguarding resource command read | Safeguarding resource command read | FamilyTies HTTP 1/1 |
| Safeguarding referral command read | Safeguarding referral command read | FamilyTies HTTP 1/1 |
| Sacramental custodian command read | Sacramental custodian command read | FamilyTies HTTP 1/1 |
| Sacramental certificate request command read | Sacramental certificate request command read | FamilyTies HTTP 1/1 |
| Catholic charity command read | Catholic charity command read | FamilyTies HTTP 1/1 |
| Catholic charity program command read | Catholic charity program command read | FamilyTies HTTP 1/1 |
| Catholic charity comparison command read | Catholic charity comparison command read | FamilyTies HTTP 1/1 |
| Catholic charity inquiry command read | Catholic charity inquiry command read | FamilyTies HTTP 1/1 |
| Cyber coach module command read | Cyber coach module command read | FamilyTies HTTP 1/1 |
| Cyber coach guidance command read | Cyber coach guidance command read | FamilyTies HTTP 1/1 |
| Cyber coach check command read | Cyber coach check command read | FamilyTies HTTP 1/1 |
| Support toolkit resource command read | Support toolkit resource command read | FamilyTies HTTP 1/1 |
| Support toolkit guide command read | Support toolkit guide command read | FamilyTies HTTP 1/1 |
| Support toolkit request command read | Support toolkit request command read | FamilyTies HTTP 1/1 |
| Volunteer application command read | Volunteer application command read | FamilyTies HTTP 1/1 |
| Volunteer training command read | Volunteer training command read | FamilyTies HTTP 1/1 |
| Volunteer completion command read | Volunteer completion command read | FamilyTies HTTP 1/1 |
| Volunteer renewal notice command read | Volunteer renewal notice command read | FamilyTies HTTP 1/1 |
| Fact claim command read | Fact claim command read | FamilyTies HTTP 1/1 |
| Fact source command read | Fact source command read | FamilyTies HTTP 1/1 |
| Fact review command read | Fact review command read | FamilyTies HTTP 1/1 |
| Ethics project command read | Ethics project command read | FamilyTies HTTP 1/1 |
| Ethics document command read | Ethics document command read | FamilyTies HTTP 1/1 |
| Ethics comparison command read | Ethics comparison command read | FamilyTies HTTP 1/1 |
| Sacramental offering command read | Sacramental offering command read | FamilyTies HTTP 1/1 |
| Sacramental request command read | Sacramental request command read | FamilyTies HTTP 1/1 |
| Sacramental preparation command read | Sacramental preparation command read | FamilyTies HTTP 1/1 |
| Sacramental offer command read | Sacramental offer command read | FamilyTies HTTP 1/1 |
| Sacramental acceptance command read | Sacramental acceptance command read | FamilyTies HTTP 1/1 |
| Tribunal case command read | Tribunal case command read | FamilyTies HTTP 1/1 |
| Tribunal grant command read | Tribunal grant command read | FamilyTies HTTP 1/1 |
| Tribunal document command read | Tribunal document command read | FamilyTies HTTP 1/1 |
| Tribunal status command read | Tribunal status command read | FamilyTies HTTP 1/1 |
| Translation source command read | Translation source command read | FamilyTies HTTP 1/1 |
| Translation project command read | Translation project command read | FamilyTies HTTP 1/1 |
| Translation term command read | Translation term command read | FamilyTies HTTP 1/1 |
| Translation issue command read | Translation issue command read | FamilyTies HTTP 1/1 |
| Translation resolve command read | Translation resolve command read | FamilyTies HTTP 1/1 |
| Healthcare project command read | Healthcare project command read | FamilyTies HTTP 1/1 |
| Healthcare directive command read | Healthcare directive command read | FamilyTies HTTP 1/1 |
| Healthcare finding command read | Healthcare finding command read | FamilyTies HTTP 1/1 |
| Formation topic command read | Formation topic command read | FamilyTies HTTP 1/1 |
| OCIA program command read | OCIA program command read | FamilyTies HTTP 1/1 |
| Formation plan command read | Formation plan command read | FamilyTies HTTP 1/1 |
| OCIA inquiry command read | OCIA inquiry command read | FamilyTies HTTP 1/1 |
| Assistance triage request command read | Assistance triage request command read | FamilyTies HTTP 1/1 |
| Assistance ministry command read | Assistance ministry command read | FamilyTies HTTP 1/1 |
| Assistance decision command read | Assistance decision command read | FamilyTies HTTP 1/1 |
| Assistance referral command read | Assistance referral command read | FamilyTies HTTP 1/1 |
| Assistance referral approval command read | Assistance referral approval command read | FamilyTies HTTP 1/1 |
| Accessibility profile command read | Accessibility profile command read | FamilyTies HTTP 1/1 |
| Accommodation request command read | Accommodation request command read | FamilyTies HTTP 1/1 |
| Accommodation plan command read | Accommodation plan command read | FamilyTies HTTP 1/1 |
| Accommodation appeal command read | Accommodation appeal command read | FamilyTies HTTP 1/1 |
| Adapted resource command read | Adapted resource command read | FamilyTies HTTP 1/1 |
| Designated fund command read | Designated fund command read | FamilyTies HTTP 1/1 |
| Financial import batch command read | Financial import batch command read | FamilyTies HTTP 1/1 |
| Financial report command read | Financial report command read | FamilyTies HTTP 1/1 |
| Financial anomaly command read | Financial anomaly command read | FamilyTies HTTP 1/1 |
| Financial resolution command read | Financial resolution command read | FamilyTies HTTP 1/1 |
| Ecumenical project command read | Ecumenical project command read | FamilyTies HTTP 1/1 |
| Ecumenical source command read | Ecumenical source command read | FamilyTies HTTP 1/1 |
| Ecumenical review command read | Ecumenical review command read | FamilyTies HTTP 1/1 |
| AI literacy course command read | AI literacy course command read | FamilyTies HTTP 1/1 |
| AI literacy lesson command read | AI literacy lesson command read | FamilyTies HTTP 1/1 |
| AI literacy exercise command read | AI literacy exercise command read | FamilyTies HTTP 1/1 |
| AI literacy attempt command read | AI literacy attempt command read | FamilyTies HTTP 1/1 |
| Institute registration command read | Institute registration command read | FamilyTies HTTP 1/1 |
| Archive collection command read | Archive collection command read | FamilyTies HTTP 1/1 |
| Public archive record command read | Public archive record command read | FamilyTies HTTP 1/1 |
| Restricted archive record command read | Restricted archive record command read | FamilyTies HTTP 1/1 |
| Contribution command read | Contribution command read | FamilyTies HTTP 1/1 |
| Preservation command read | Preservation command read | FamilyTies HTTP 1/1 |
| Crisis report command read | Crisis report command read | FamilyTies HTTP 1/1 |
| Incident command read | Incident command read | FamilyTies HTTP 1/1 |
| Alert command read | Alert command read | FamilyTies HTTP 1/1 |
| Task command read | Task command read | FamilyTies HTTP 1/1 |
| Office command read | Office command read | FamilyTies HTTP 1/1 |
| Appointment command read | Appointment command read | FamilyTies HTTP 1/1 |
| Offer command read | Offer command read | FamilyTies HTTP 1/1 |
| Accept command read | Accept command read | FamilyTies HTTP 1/1 |
| Correspondence command read | Correspondence command read | FamilyTies HTTP 1/1 |
| Draft command read | Draft command read | FamilyTies HTTP 1/1 |
| Office task command read | Office task command read | FamilyTies HTTP 1/1 |
| Program command read | Program command read | FamilyTies HTTP 1/1 |
| Enrollment command read | Enrollment command read | FamilyTies HTTP 1/1 |
| Module command read | Module command read | FamilyTies HTTP 1/1 |
| Assignment command read | Assignment command read | FamilyTies HTTP 1/1 |
| Submission command read | Submission command read | FamilyTies HTTP 1/1 |
| Review command read | Review command read | FamilyTies HTTP 1/1 |
| Resource command read | Resource command read | FamilyTies HTTP 1/1 |
| Archive command read | Archive command read | FamilyTies HTTP 1/1 |
| Document command read | Document command read | FamilyTies HTTP 1/1 |
| Segment command read | Segment command read | FamilyTies HTTP 1/1 |
| Verification command read | Verification command read | FamilyTies HTTP 1/1 |
| Inconsistency command read | Inconsistency command read | FamilyTies HTTP 1/1 |
| Classification command read | Classification command read | FamilyTies HTTP 1/1 |
| Heritage site command read | Heritage site command read | FamilyTies HTTP 1/1 |
| Heritage artifact command read | Heritage artifact command read | FamilyTies HTTP 1/1 |
| Heritage need command read | Heritage need command read | FamilyTies HTTP 1/1 |
| Heritage transition command read | Heritage transition command read | FamilyTies HTTP 1/1 |
| Heritage inventory command read | Heritage inventory command read | FamilyTies HTTP 1/1 |
| Heritage entry command read | Heritage entry command read | FamilyTies HTTP 1/1 |
| Curial matter command read | Curial matter command read | FamilyTies HTTP 1/1 |
| Curial draft command read | Curial draft command read | FamilyTies HTTP 1/1 |
| Curial revision command read | Curial revision command read | FamilyTies HTTP 1/1 |
| Curial precedent command read | Curial precedent command read | FamilyTies HTTP 1/1 |
| Curial finding command read | Curial finding command read | FamilyTies HTTP 1/1 |
| Curial resolution command read | Curial resolution command read | FamilyTies HTTP 1/1 |
| Archive rights work command read | Archive rights work command read | FamilyTies HTTP 1/1 |
| Archive rights assertion command read | Archive rights assertion command read | FamilyTies HTTP 1/1 |
| Archive rights evidence command read | Archive rights evidence command read | FamilyTies HTTP 1/1 |
| Archive rights review command read | Archive rights review command read | FamilyTies HTTP 1/1 |
| Archive rights permission command read | Archive rights permission command read | FamilyTies HTTP 1/1 |
| Archive rights message command read | Archive rights message command read | FamilyTies HTTP 1/1 |
| Archive rights decision command read | Archive rights decision command read | FamilyTies HTTP 1/1 |
| Archive rights license command read | Archive rights license command read | FamilyTies HTTP 1/1 |
| Archive rights term command read | Archive rights term command read | FamilyTies HTTP 1/1 |
| Archive rights use-check command read | Archive rights use-check command read | FamilyTies HTTP 1/1 |
| Appointment dossier command read | Appointment dossier command read | FamilyTies HTTP 1/1 |
| Appointment document command read | Appointment document command read | FamilyTies HTTP 1/1 |
| Appointment grant command read | Appointment grant command read | FamilyTies HTTP 1/1 |
| Appointment requirement set command read | Appointment requirement set command read | FamilyTies HTTP 1/1 |
| Appointment finding command read | Appointment finding command read | FamilyTies HTTP 1/1 |
| Appointment stage command read | Appointment stage command read | FamilyTies HTTP 1/1 |
| Appointment transition command read | Appointment transition command read | FamilyTies HTTP 1/1 |
| Synodal consultation command read | Synodal consultation command read | FamilyTies HTTP 1/1 |
| Synodal grant command read | Synodal grant command read | FamilyTies HTTP 1/1 |
| Synodal response command read | Synodal response command read | FamilyTies HTTP 1/1 |
| Synodal withdrawal command read | Synodal withdrawal command read | FamilyTies HTTP 1/1 |
| Synodal material command read | Synodal material command read | FamilyTies HTTP 1/1 |
| Synodal progress command read | Synodal progress command read | FamilyTies HTTP 1/1 |
| Synodal synthesis command read | Synodal synthesis command read | FamilyTies HTTP 1/1 |
| Synodal approval command read | Synodal approval command read | FamilyTies HTTP 1/1 |
| Canon source command read | Canon source command read | FamilyTies HTTP 1/1 |
| Canon provision command read | Canon provision command read | FamilyTies HTTP 1/1 |
| Canon search command read | Canon search command read | FamilyTies HTTP 1/1 |
| Canon licensed decision command read | Canon licensed decision command read | FamilyTies HTTP 1/1 |
| Canon matter command read | Canon matter command read | FamilyTies HTTP 1/1 |
| Canon flag command read | Canon flag command read | FamilyTies HTTP 1/1 |
| Canon disposition command read | Canon disposition command read | FamilyTies HTTP 1/1 |
| Homily edition command read | Homily edition command read | FamilyTies HTTP 1/1 |
| Homily passage command read | Homily passage command read | FamilyTies HTTP 1/1 |
| Homily work command read | Homily work command read | FamilyTies HTTP 1/1 |
| Homily patristic command read | Homily patristic command read | FamilyTies HTTP 1/1 |
| Homily context command read | Homily context command read | FamilyTies HTTP 1/1 |
| Homily packet command read | Homily packet command read | FamilyTies HTTP 1/1 |
| Liturgy norm command read | Liturgy norm command read | FamilyTies HTTP 1/1 |
| Liturgy passage command read | Liturgy passage command read | FamilyTies HTTP 1/1 |
| Liturgy applicability command read | Liturgy applicability command read | FamilyTies HTTP 1/1 |
| Liturgy confirmation command read | Liturgy confirmation command read | FamilyTies HTTP 1/1 |
| Liturgy plan command read | Liturgy plan command read | FamilyTies HTTP 1/1 |
| Liturgy item command read | Liturgy item command read | FamilyTies HTTP 1/1 |
| Liturgy approval command read | Liturgy approval command read | FamilyTies HTTP 1/1 |
| Sacred music work command read | Sacred music work command read | FamilyTies HTTP 1/1 |
| Sacred music plan command read | Sacred music plan command read | FamilyTies HTTP 1/1 |
| Sacred music resource command read | Sacred music resource command read | FamilyTies HTTP 1/1 |
| Sacred music ensemble command read | Sacred music ensemble command read | FamilyTies HTTP 1/1 |
| Sacred music rehearsal command read | Sacred music rehearsal command read | FamilyTies HTTP 1/1 |
| Formation journal entry command read | Formation journal entry command read | FamilyTies HTTP 1/1 |
| Formation journal seal command read | Formation journal seal command read | FamilyTies HTTP 1/1 |
| Formation journal reading command read | Formation journal reading command read | FamilyTies HTTP 1/1 |
| Formation journal progress command read | Formation journal progress command read | FamilyTies HTTP 1/1 |
| Formation journal goal command read | Formation journal goal command read | FamilyTies HTTP 1/1 |
| Formation journal check-in command read | Formation journal check-in command read | FamilyTies HTTP 1/1 |
| Formation journal status command read | Formation journal status command read | FamilyTies HTTP 1/1 |
| Evangelization resource command read | Evangelization resource command read | FamilyTies HTTP 1/1 |
| Evangelization question command read | Evangelization question command read | FamilyTies HTTP 1/1 |
| Evangelization packet command read | Evangelization packet command read | FamilyTies HTTP 1/1 |
| Evangelization publish command read | Evangelization publish command read | FamilyTies HTTP 1/1 |
| Evangelization contact command read | Evangelization contact command read | FamilyTies HTTP 1/1 |
| Evangelization referral command read | Evangelization referral command read | FamilyTies HTTP 1/1 |
| Vocation path command read | Vocation path command read | FamilyTies HTTP 1/1 |
| Vocation community command read | Vocation community command read | FamilyTies HTTP 1/1 |
| Vocation director command read | Vocation director command read | FamilyTies HTTP 1/1 |
| Vocation inquiry command read | Vocation inquiry command read | FamilyTies HTTP 1/1 |
| Vocation acknowledgment command read | Vocation acknowledgment command read | FamilyTies HTTP 1/1 |
| Adoration schedule command read | Adoration schedule command read | FamilyTies HTTP 1/1 |
| Adoration reservation command read | Adoration reservation command read | FamilyTies HTTP 1/1 |
| Adoration preference command read | Adoration preference command read | FamilyTies HTTP 1/1 |
| Adoration reminder command read | Adoration reminder command read | FamilyTies HTTP 1/1 |
| Adoration substitute command read | Adoration substitute command read | FamilyTies HTTP 1/1 |
| Adoration acceptance command read | Adoration acceptance command read | FamilyTies HTTP 1/1 |
| Facilities report command read | Facilities report command read | FamilyTies HTTP 1/1 |
| Facilities work order command read | Facilities work order command read | FamilyTies HTTP 1/1 |
| Facilities transition command read | Facilities transition command read | FamilyTies HTTP 1/1 |
| Facilities meter command read | Facilities meter command read | FamilyTies HTTP 1/1 |
| Facilities reading command read | Facilities reading command read | FamilyTies HTTP 1/1 |
| Manuscript work command read | Manuscript work command read | FamilyTies HTTP 1/1 |
| Reunion RSVP open list | Reunion RSVP open list | Member HTTP 1/1 |
| Pastoral request event open list | Pastoral request event open list | Member HTTP 1/1 |
| Taxonomy category open list | Taxonomy category open list | Member HTTP 1/1 |
| Pastoral resource event open list | Pastoral resource event open list | Member HTTP 1/1 |
| Travel visit event open list | Travel visit event open list | Member HTTP 1/1 |
| Instruction step open list | Instruction step open list | Member HTTP 1/1 |
| Pastoral escalation open list | Pastoral escalation open list | Member HTTP 1/1 |
| Synod theme open list | Synod theme open list | Member HTTP 1/1 |
| Vault version open list | Vault version open list | Member HTTP 1/1 |
| Parish assignment open list | Parish assignment open list | Member HTTP 1/1 |
| Translation segment open list | Translation segment open list | Member HTTP 1/1 |
| Parish appointment open list | Parish appointment open list | Member HTTP 1/1 |
| Pastoral resource open list | Pastoral resource open list | Member HTTP 1/1 |
| Pastoral request open list | Pastoral request open list | Member HTTP 1/1 |
| Vault document open list | Vault document open list | Member HTTP 1/1 |
| Taxonomy version open list | Taxonomy version open list | Member HTTP 1/1 |
| Translation project open list | Translation project open list | Member HTTP 1/1 |
| Instruction pack open list | Instruction pack open list | Member HTTP 1/1 |
| Artisan profile open list | Artisan profile open list | Member HTTP 1/1 |
| Coordinated session open list | Coordinated session open list | Member HTTP 1/1 |
| Vault membership open list | Vault membership open list | Member HTTP 1/1 |
| Volunteer signup open list | Volunteer signup open list | Member HTTP 1/1 |
| Accommodation plan open list | Accommodation plan open list | Member HTTP 1/1 |
| Rosary participation open list | Rosary participation open list | Member HTTP 1/1 |
| Vault approval open list | Vault approval open list | Member HTTP 1/1 |
| Facilities transition open list | Facilities transition open list | Member HTTP 1/1 |
| Facilities work order open list | Facilities work order open list | Member HTTP 1/1 |
| Family membership open list | Family membership open list | Member HTTP 1/1 |
| Dossier document open list | Dossier document open list | Member HTTP 1/1 |
| Archive verification review open list | Archive verification review open list | Member HTTP 1/1 |
| Heritage transition open list | Heritage transition open list | Member HTTP 1/1 |
| Vault archive open list | Vault archive open list | Member HTTP 1/1 |
| Artisan schedule change open list | Artisan schedule change open list | Member HTTP 1/1 |
| Clergy time offer open list | Clergy time offer open list | Member HTTP 1/1 |
| Sacramental offer open list | Sacramental offer open list | Member HTTP 1/1 |
| Triage decision open list | Triage decision open list | Member HTTP 1/1 |
| Ecumenical review open list | Ecumenical review open list | Member HTTP 1/1 |
| Formation submission open list | Formation submission open list | Member HTTP 1/1 |
| Healthcare ethics finding open list | Healthcare ethics finding open list | Member HTTP 1/1 |
| Fact review open list | Fact review open list | Member HTTP 1/1 |
| Clergy draft open list | Clergy draft open list | Member HTTP 1/1 |
| Safeguarding referral open list | Safeguarding referral open list | Member HTTP 1/1 |
| Research packet open list | Research packet open list | Member HTTP 1/1 |
| Formation review open list | Formation review open list | Member HTTP 1/1 |
| Participating church open list | Participating church open list | Member HTTP 1/1 |
| Testimony open list | Testimony open list | Member HTTP 1/1 |
| Memorial campaign open list | Memorial campaign open list | Member HTTP 1/1 |
| Catalog upload open list | Catalog upload open list | Member HTTP 1/1 |
| Review decision open list | Review decision open list | Member HTTP 1/1 |
| Compliance assessment open list | Compliance assessment open list | Member HTTP 1/1 |
| Parish post open list | Parish post open list | Member HTTP 1/1 |
| Suggestion open list | Suggestion open list | Member HTTP 1/1 |
| Asset observation open list | Asset observation open list | Member HTTP 1/1 |
| Service time open list | Service time open list | Member HTTP 1/1 |
| Annual statement open list | Annual statement open list | Member HTTP 1/1 |
| Provider event open list | Provider event open list | Member HTTP 1/1 |
| Settlement run open list | Settlement run open list | Member HTTP 1/1 |
| Publisher grant open list | Publisher grant open list | Member HTTP 1/1 |
| Donation refund open list | Donation refund open list | Member HTTP 1/1 |
| Group membership open list | Group membership open list | Member HTTP 1/1 |
| Staff export open list | Staff export open list | Member HTTP 1/1 |
| Refund request open list | Refund request open list | Member HTTP 1/1 |
| Support case open list | Support case open list | Member HTTP 1/1 |
| Configuration quote open list | Configuration quote open list | Member HTTP 1/1 |
| Customer order snapshot open list | Customer order snapshot open list | Member HTTP 1/1 |
| Routing proposal open list | Routing proposal open list | Member HTTP 1/1 |
| Responder disposition open list | Responder disposition open list | Member HTTP 1/1 |
| Support message open list | Support message open list | Member HTTP 1/1 |
| Order confirmation open list | Order confirmation open list | Member HTTP 1/1 |
| Checkout context open list | Checkout context open list | Member HTTP 1/1 |
| Pastoral role grant open list | Pastoral role grant open list | Member HTTP 1/1 |
| Independent arrangement open list | Independent arrangement open list | Member HTTP 1/1 |
| Donor support open list | Donor support open list | Member HTTP 1/1 |
| Privacy incident open list | Privacy incident open list | Member HTTP 1/1 |
| Verified responder open list | Verified responder open list | Member HTTP 1/1 |
| Responder credential open list | Responder credential open list | Member HTTP 1/1 |
| Parish notice open list | Parish notice open list | Member HTTP 1/1 |
| Reminder job open list | Reminder job open list | Member HTTP 1/1 |
| Rosary capability open list | Rosary capability open list | Member HTTP 1/1 |
| Sandbox order open list | Sandbox order open list | Member HTTP 1/1 |
| Recording preview open list | Recording preview open list | Member HTTP 1/1 |
| Charity gift preview open list | Charity gift preview open list | Member HTTP 1/1 |
| Volunteer review open list | Volunteer review open list | Member HTTP 1/1 |
| TV media grant open list | TV media grant open list | Member HTTP 1/1 |
| Artisan catalog draft open list | Artisan catalog draft open list | Member HTTP 1/1 |
| Artisan artifact open list | Artisan artifact open list | Member HTTP 1/1 |
| MyWorks profile open list | MyWorks profile open list | Member HTTP 1/1 |
| Artisan agreement open list | Artisan agreement open list | Member HTTP 1/1 |
| Family relationship open list | Family relationship open list | Member HTTP 1/1 |
| Family person open list | Family person open list | Member HTTP 1/1 |
| Organization role open list | Organization role open list | Member HTTP 1/1 |
| Artisan profile open list | Artisan profile open list | Member HTTP 1/1 |
| Rosary account open list | Rosary account open list | Member HTTP 1/1 |
| Assistance delegation open list | Assistance delegation open list | Member HTTP 1/1 |
| Video access grant open list | Video access grant open list | Member HTTP 1/1 |
| Instructional video open list | Instructional video open list | Member HTTP 1/1 |
| Rollback smoke open list | Rollback smoke open list | Member HTTP 1/1 |
| Health snapshot open list | Health snapshot open list | Member HTTP 1/1 |
| Directory parish open list | Directory parish open list | Member HTTP 1/1 |
| Policy record open list | Policy record open list | Member HTTP 1/1 |
| Recurring plan open list | Recurring plan open list | Member HTTP 1/1 |
| Memorial gift open list | Memorial gift open list | Member HTTP 1/1 |
| Donation intent open list | Donation intent open list | Member HTTP 1/1 |
| Travel visit open list | Travel visit open list | Member HTTP 1/1 |
| Parish category open list | Parish category open list | Member HTTP 1/1 |
| Pastoral request open list | Pastoral request open list | Member HTTP 1/1 |
| Verified church open list | Verified church open list | Member HTTP 1/1 |
| Private prayer intention open list | Private prayer intention open list | Member HTTP 1/1 |
| Educational resource open list | Educational resource open list | Member HTTP 1/1 |
| Parish assistance request open list | Parish assistance request open list | Member HTTP 1/1 |
| Rosary prayer session open list | Rosary prayer session open list | Member HTTP 1/1 |
| Reunion vote open list | Reunion vote open list | Member HTTP 1/1 |
| Reunion location open list | Reunion location open list | Member HTTP 1/1 |
| Family RSVP open list | Family RSVP open list | Member HTTP 1/1 |
| TV caption open list | TV caption open list | Member HTTP 1/1 |
| Technology offering open list | Technology offering open list | Member HTTP 1/1 |
| Review escalation open list | Review escalation open list | Member HTTP 1/1 |
| Order shipment open list | Order shipment open list | Member HTTP 1/1 |
| Return review open list | Return review open list | Member HTTP 1/1 |
| Adoration reminder open list | Adoration reminder open list | Member HTTP 1/1 |
| Vocation director open list | Vocation director open list | Member HTTP 1/1 |
| Assistance referral open list | Assistance referral open list | Member HTTP 1/1 |
| Pastoral contact open list | Pastoral contact open list | Member HTTP 1/1 |
| Appointment grant open list | Appointment grant open list | Member HTTP 1/1 |
| Appointment dossier open list | Appointment dossier open list | Member HTTP 1/1 |
| Verification check open list | Verification check open list | Member HTTP 1/1 |
| Contractor application open list | Contractor application open list | Member HTTP 1/1 |
| Publication target open list | Publication target open list | Member HTTP 1/1 |
| Delay notice open list | Delay notice open list | Member HTTP 1/1 |
| Quote proof open list | Quote proof open list | Member HTTP 1/1 |
| Sandbox checkout open list | Sandbox checkout open list | Member HTTP 1/1 |
| Family reunion expense open list | Family reunion expense open list | Member HTTP 1/1 |
| Cart switch check open list | Cart switch check open list | Member HTTP 1/1 |
| Artisan recognition open list | Artisan recognition open list | Member HTTP 1/1 |
| Artisan portfolio open list | Artisan portfolio open list | Member HTTP 1/1 |
| Artisan benefits resource open list | Artisan benefits resource open list | Member HTTP 1/1 |
| Artisan benefits referral open list | Artisan benefits referral open list | Member HTTP 1/1 |
| Artisan support grant open list | Artisan support grant open list | Member HTTP 1/1 |
| Artisan support message open list | Artisan support message open list | Member HTTP 1/1 |
| Artisan earnings open list | Artisan earnings open list | Member HTTP 1/1 |
| Artisan assignment template open list | Artisan assignment template open list | Member HTTP 1/1 |
| Artisan material reservation open list | Artisan material reservation open list | Member HTTP 1/1 |
| Artisan privacy incident open list | Artisan privacy incident open list | Member HTTP 1/1 |
| Artisan settlement reconciliation open list | Artisan settlement reconciliation open list | Member HTTP 1/1 |
| Artisan work progress open list | Artisan work progress open list | Member HTTP 1/1 |
| Artisan assignment offer open list | Artisan assignment offer open list | Member HTTP 1/1 |
| Artisan time entry open list | Artisan time entry open list | Member HTTP 1/1 |
| Artisan submission received open list | Artisan submission received open list | Member HTTP 1/1 |
| Artisan help request open list | Artisan help request open list | Member HTTP 1/1 |
| Artisan schedule open list | Artisan schedule open list | Member HTTP 1/1 |
| Artisan ability link open list | Artisan ability link open list | Member HTTP 1/1 |
| Artisan skills program open list | Artisan skills program open list | Member HTTP 1/1 |
| Artisan skills enrollment open list | Artisan skills enrollment open list | Member HTTP 1/1 |
| Artisan skills module open list | Artisan skills module open list | Member HTTP 1/1 |
| Artisan skills progress open list | Artisan skills progress open list | Member HTTP 1/1 |
| Artisan skill assessment open list | Artisan skill assessment open list | Member HTTP 1/1 |
| Marketplace interest open list | Marketplace interest open list | Member HTTP 1/1 |
| Marketplace listing open list | Marketplace listing open list | Member HTTP 1/1 |
| Vault folder open list | Vault folder open list | Member HTTP 1/1 |
| Vault backup open list | Vault backup open list | Member HTTP 1/1 |
| Contractor storefront open list | Contractor storefront open list | Member HTTP 1/1 |
| Contractor listing open list | Contractor listing open list | Member HTTP 1/1 |
| Contractor customization open list | Contractor customization open list | Member HTTP 1/1 |
| Contractor availability open list | Contractor availability open list | Member HTTP 1/1 |
| Impersonation review open list | Impersonation review open list | Member HTTP 1/1 |
| Verified announcement open list | Verified announcement open list | Member HTTP 1/1 |
| Accessible media open list | Accessible media open list | Member HTTP 1/1 |
| Sacramental record request open list | Sacramental record request open list | Member HTTP 1/1 |
| Catholic charity open list | Catholic charity open list | Member HTTP 1/1 |
| Charity program open list | Charity program open list | Member HTTP 1/1 |
| Charity comparison open list | Charity comparison open list | Member HTTP 1/1 |
| Charity inquiry open list | Charity inquiry open list | Member HTTP 1/1 |
| Cyber module open list | Cyber module open list | Member HTTP 1/1 |
| Cyber guidance open list | Cyber guidance open list | Member HTTP 1/1 |
| Cyber check open list | Cyber check open list | Member HTTP 1/1 |
| Toolkit resource open list | Toolkit resource open list | Member HTTP 1/1 |
| Communication guide open list | Communication guide open list | Member HTTP 1/1 |
| Support request open list | Support request open list | Member HTTP 1/1 |
| Volunteer application open list | Volunteer application open list | Member HTTP 1/1 |
| Volunteer training open list | Volunteer training open list | Member HTTP 1/1 |
| Volunteer completion open list | Volunteer completion open list | Member HTTP 1/1 |
| Volunteer notification open list | Volunteer notification open list | Member HTTP 1/1 |
| Fact claim open list | Fact claim open list | Member HTTP 1/1 |
| Authority source open list | Authority source open list | Member HTTP 1/1 |
| Ethics project open list | Ethics project open list | Member HTTP 1/1 |
| Magisterial document open list | Magisterial document open list | Member HTTP 1/1 |
| Ethics comparison open list | Ethics comparison open list | Member HTTP 1/1 |
| Sacrament offering open list | Sacrament offering open list | Member HTTP 1/1 |
| Tribunal case open list | Tribunal case open list | Member HTTP 1/1 |
| Tribunal grant open list | Tribunal grant open list | Member HTTP 1/1 |
| Tribunal document open list | Tribunal document open list | Member HTTP 1/1 |
| Translation source document open list | Translation source document open list | Member HTTP 1/1 |
| Terminology entry open list | Terminology entry open list | Member HTTP 1/1 |
| Healthcare ethics project open list | Healthcare ethics project open list | Member HTTP 1/1 |
| Healthcare directive open list | Healthcare directive open list | Member HTTP 1/1 |
| Formation topic open list | Formation topic open list | Member HTTP 1/1 |
| OCIA program open list | OCIA program open list | Member HTTP 1/1 |
| Formation plan open list | Formation plan open list | Member HTTP 1/1 |
| OCIA inquiry open list | OCIA inquiry open list | Member HTTP 1/1 |
| Triage request open list | Triage request open list | Member HTTP 1/1 |
| Ministry profile open list | Ministry profile open list | Member HTTP 1/1 |
| Triage referral open list | Triage referral open list | Member HTTP 1/1 |
| Accessibility profile open list | Accessibility profile open list | Member HTTP 1/1 |
| Accommodation request open list | Accommodation request open list | Member HTTP 1/1 |
| Adapted resource open list | Adapted resource open list | Member HTTP 1/1 |
| Financial anomaly open list | Financial anomaly open list | Member HTTP 1/1 |
| Designated fund open list | Designated fund open list | Member HTTP 1/1 |
| Ecumenical project open list | Ecumenical project open list | Member HTTP 1/1 |
| Ecumenical source open list | Ecumenical source open list | Member HTTP 1/1 |
| AI literacy course open list | AI literacy course open list | Member HTTP 1/1 |
| AI literacy lesson open list | AI literacy lesson open list | Member HTTP 1/1 |
| AI literacy exercise open list | AI literacy exercise open list | Member HTTP 1/1 |
| AI literacy attempt open list | AI literacy attempt open list | Member HTTP 1/1 |
| Religious institute open list | Religious institute open list | Member HTTP 1/1 |
| Archive collection open list | Archive collection open list | Member HTTP 1/1 |
| Archive record open list | Archive record open list | Member HTTP 1/1 |
| Knowledge contribution open list | Knowledge contribution open list | Member HTTP 1/1 |
| Crisis report open list | Crisis report open list | Member HTTP 1/1 |
| Crisis alert open list | Crisis alert open list | Member HTTP 1/1 |
| Crisis task open list | Crisis task open list | Member HTTP 1/1 |
| Clergy office open list | Clergy office open list | Member HTTP 1/1 |
| Clergy appointment request open list | Clergy appointment request open list | Member HTTP 1/1 |
| Clergy correspondence open list | Clergy correspondence open list | Member HTTP 1/1 |
| Clergy office task open list | Clergy office task open list | Member HTTP 1/1 |
| Seminary program open list | Seminary program open list | Member HTTP 1/1 |
| Seminary enrollment open list | Seminary enrollment open list | Member HTTP 1/1 |
| Seminary module open list | Seminary module open list | Member HTTP 1/1 |
| Seminary assignment open list | Seminary assignment open list | Member HTTP 1/1 |
| Seminary resource open list | Seminary resource open list | Member HTTP 1/1 |
| Ecclesiastical archive open list | Ecclesiastical archive open list | Member HTTP 1/1 |
| Archive document open list | Archive document open list | Member HTTP 1/1 |
| Archive segment open list | Archive segment open list | Member HTTP 1/1 |
| Archive inconsistency open list | Archive inconsistency open list | Member HTTP 1/1 |
| Curial matter open list | Curial matter open list | Member HTTP 1/1 |
| Curial draft open list | Curial draft open list | Member HTTP 1/1 |
| Curial revision open list | Curial revision open list | Member HTTP 1/1 |
| Curial precedent open list | Curial precedent open list | Member HTTP 1/1 |
| Curial finding open list | Curial finding open list | Member HTTP 1/1 |
| Heritage site open list | Heritage site open list | Member HTTP 1/1 |
| Heritage artifact open list | Heritage artifact open list | Member HTTP 1/1 |
| Preservation need open list | Preservation need open list | Member HTTP 1/1 |
| Heritage inventory open list | Heritage inventory open list | Member HTTP 1/1 |
| Heritage entry open list | Heritage entry open list | Member HTTP 1/1 |
| Archive work open list | Archive work open list | Member HTTP 1/1 |
| Archive evidence open list | Archive evidence open list | Member HTTP 1/1 |
| Archive permission open list | Archive permission open list | Member HTTP 1/1 |
| Archive license open list | Archive license open list | Member HTTP 1/1 |
| Archive license term open list | Archive license term open list | Member HTTP 1/1 |
| Archive use check open list | Archive use check open list | Member HTTP 1/1 |
| Appointment stage open list | Appointment stage open list | Member HTTP 1/1 |
| Appointment finding open list | Appointment finding open list | Member HTTP 1/1 |
| Appointment requirement set open list | Appointment requirement set open list | Member HTTP 1/1 |
| Synod consultation open list | Synod consultation open list | Member HTTP 1/1 |
| Synod grant open list | Synod grant open list | Member HTTP 1/1 |
| Synod response open list | Synod response open list | Member HTTP 1/1 |
| Synod material open list | Synod material open list | Member HTTP 1/1 |
| Synod progress open list | Synod progress open list | Member HTTP 1/1 |
| Synod synthesis open list | Synod synthesis open list | Member HTTP 1/1 |
| Canon source open list | Canon source open list | Member HTTP 1/1 |
| Canon provision open list | Canon provision open list | Member HTTP 1/1 |
| Canon search open list | Canon search open list | Member HTTP 1/1 |
| Canon jurisprudence open list | Canon jurisprudence open list | Member HTTP 1/1 |
| Canon matter open list | Canon matter open list | Member HTTP 1/1 |
| Canon flag open list | Canon flag open list | Member HTTP 1/1 |
| Homily edition open list | Homily edition open list | Member HTTP 1/1 |
| Homily scripture open list | Homily scripture open list | Member HTTP 1/1 |
| Homily work open list | Homily work open list | Member HTTP 1/1 |
| Homily patristic open list | Homily patristic open list | Member HTTP 1/1 |
| Homily context open list | Homily context open list | Member HTTP 1/1 |
| Homily packet open list | Homily packet open list | Member HTTP 1/1 |
| Liturgy norm open list | Liturgy norm open list | Member HTTP 1/1 |
| Liturgy passage open list | Liturgy passage open list | Member HTTP 1/1 |
| Liturgy applicability open list | Liturgy applicability open list | Member HTTP 1/1 |
| Liturgy plan open list | Liturgy plan open list | Member HTTP 1/1 |
| Liturgy item open list | Liturgy item open list | Member HTTP 1/1 |
| Sacred music work open list | Sacred music work open list | Member HTTP 1/1 |
| Sacred music plan open list | Sacred music plan open list | Member HTTP 1/1 |
| Sacred music resource open list | Sacred music resource open list | Member HTTP 1/1 |
| Sacred music ensemble open list | Sacred music ensemble open list | Member HTTP 1/1 |
| Sacred music rehearsal open list | Sacred music rehearsal open list | Member HTTP 1/1 |
| Formation entry open list | Formation entry open list | Member HTTP 1/1 |
| Formation reading open list | Formation reading open list | Member HTTP 1/1 |
| Formation progress open list | Formation progress open list | Member HTTP 1/1 |
| Formation goal open list | Formation goal open list | Member HTTP 1/1 |
| Formation check-in open list | Formation check-in open list | Member HTTP 1/1 |
| Evangelization resource open list | Evangelization resource open list | Member HTTP 1/1 |
| Evangelization question open list | Evangelization question open list | Member HTTP 1/1 |
| Language review open list | Language review open list | Member HTTP 1/1 |
| Language contribution open list | Language contribution open list | Member HTTP 1/1 |
| Language publication open list | Language publication open list | Member HTTP 1/1 |
| Language resource open list | Language resource open list | Member HTTP 1/1 |
| Manuscript translation open list | Manuscript translation open list | Member HTTP 1/1 |
| Manuscript transcription open list | Manuscript transcription open list | Member HTTP 1/1 |
| Manuscript page open list | Manuscript page open list | Member HTTP 1/1 |
| Manuscript work open list | Manuscript work open list | Member HTTP 1/1 |
| Facilities report open list | Facilities report open list | Member HTTP 1/1 |
| Facilities reading open list | Facilities reading open list | Member HTTP 1/1 |
| Facilities meter open list | Facilities meter open list | Member HTTP 1/1 |
| Adoration substitute open list | Adoration substitute open list | Member HTTP 1/1 |
| Adoration reservation open list | Adoration reservation open list | Member HTTP 1/1 |
| Adoration preference open list | Adoration preference open list | Member HTTP 1/1 |
| Adoration schedule open list | Adoration schedule open list | Member HTTP 1/1 |
| Vocation inquiry open list | Vocation inquiry open list | Member HTTP 1/1 |
| Vocation community open list | Vocation community open list | Member HTTP 1/1 |
| Vocation path open list | Vocation path open list | Member HTTP 1/1 |
| Accessibility fact open list | Accessibility fact open list | Member HTTP 1/1 |
| Accessible caption open list | Accessible caption open list | Member HTTP 1/1 |
| Accommodation request open list | Accommodation request open list | Member HTTP 1/1 |
| Safeguarding report open list | Safeguarding report open list | Member HTTP 1/1 |
| Safeguarding resource open list | Safeguarding resource open list | Member HTTP 1/1 |
| Sacramental custodian open list | Sacramental custodian open list | Member HTTP 1/1 |
| Artisan arrangement open list | Artisan arrangement open list | Member HTTP 1/1 |
| Artisan review open list | Artisan review open list | Member HTTP 1/1 |
| Artisan submission open list | Artisan submission open list | Member HTTP 1/1 |
| Artisan time open list | Artisan time open list | Member HTTP 1/1 |
| Artisan assignment open list | Artisan assignment open list | Member HTTP 1/1 |
| Artisan workspace open read | Artisan workspace open read | Member HTTP 1/1 |
| Family space open list | Family space open list | Member HTTP 1/1 |
| Family household detail open read | Family household detail open read | Member HTTP 1/1 |
| Family household calendar open list | Family household calendar open list | Member HTTP 1/1 |
| Family household memory open list | Family household memory open list | Member HTTP 1/1 |
| Family household member open list | Family household member open list | Member HTTP 1/1 |
| Family household open list | Family household open list | Member HTTP 1/1 |
| Family invitation open list | Family invitation open list | Member HTTP 1/1 |
| Family comment open list | Family comment open list | Member HTTP 1/1 |
| Family reunion open list | Family reunion open list | Member HTTP 1/1 |
| Family timeline open list | Family timeline open list | Member HTTP 1/1 |
| Family ballot open list | Family ballot open list | Member HTTP 1/1 |
| Family memorial open list | Family memorial open list | Member HTTP 1/1 |
| Family tree open list | Family tree open list | Member HTTP 1/1 |
| Family proposal open list | Family proposal open list | Member HTTP 1/1 |
| Family calendar open list | Family calendar open list | Member HTTP 1/1 |
| Family archive open list | Family archive open list | Member HTTP 1/1 |
| Family occasion open list | Family occasion open list | Member HTTP 1/1 |
| Family media open list | Family media open list | Member HTTP 1/1 |
| Health status flags | Health status flags | Member HTTP 1/1 |
| Family post open list | Family post open list | Member HTTP 1/1 |
| Live Rosary participation list | Live Rosary participation list | Member HTTP 1/1 |
| Rollback smoke latest | Rollback smoke latest | Member HTTP 1/1 |
| Health alert open list | Health alert open list | Member HTTP 1/1 |
| Vault IP open list | Vault IP open list | Member HTTP 1/1 |
| Mercy opportunity open list | Mercy opportunity open list | Member HTTP 1/1 |
| Mercy opportunity read | Mercy opportunity read | Member HTTP 1/1 |
| Volunteer review read | Volunteer review read | Member HTTP 1/1 |
| Assistance delegation read | Assistance delegation read | Member HTTP 1/1 |
| Organization role read | Organization role read | Member HTTP 1/1 |
| Rosary account read | Rosary account read | Member HTTP 1/1 |
| Participating church read | Participating church read | Member HTTP 1/1 |
| Video access grant read | Video access grant read | Member HTTP 1/1 |
| Instructional video read | Instructional video read | Member HTTP 1/1 |
| Live Rosary session read | Live Rosary session read | Member HTTP 1/1 |
| Artisan profile read | Artisan profile read | Member HTTP 1/1 |
| Benefits resource read | Benefits resource read | Member HTTP 1/1 |
| Archive permission read | Archive permission read | Member HTTP 1/1 |
| Family timeline read | Family timeline read | Member HTTP 1/1 |
| Curial finding read | Curial finding read | Member HTTP 1/1 |
| Household memory read | Household memory read | Member HTTP 1/1 |
| Household calendar read | Household calendar read | Member HTTP 1/1 |
| Verified review read | Verified review read | Member HTTP 1/1 |
| Verified check read | Verified check read | Member HTTP 1/1 |
| Verified announcement read | Verified announcement read | Member HTTP 1/1 |
| Educational resource read | Educational resource read | Member HTTP 1/1 |
| Archive rights evidence read | Archive rights evidence read | Member HTTP 1/1 |
| Vault IP record read | Vault IP record read | Member HTTP 1/1 |
| Parish assistance request read | Parish assistance request read | Member HTTP 1/1 |
| Vault backup read | Vault backup read | Member HTTP 1/1 |
| Vault folder read | Vault folder read | Member HTTP 1/1 |
| Curial revision read | Curial revision read | Member HTTP 1/1 |
| Rollback smoke read | Rollback smoke read | Member HTTP 1/1 |
| Health alert read | Health alert read | Member HTTP 1/1 |
| Health snapshot read | Health snapshot read | Member HTTP 1/1 |
| Evangel resource read | Evangel resource read | Member HTTP 1/1 |
| Formation check-in read | Formation check-in read | Member HTTP 1/1 |
| Liturgy item read | Liturgy item read | Member HTTP 1/1 |
| Liturgy plan read | Liturgy plan read | Member HTTP 1/1 |
| Liturgy applicability read | Liturgy applicability read | Member HTTP 1/1 |
| Liturgy passage read | Liturgy passage read | Member HTTP 1/1 |
| Liturgy norm read | Liturgy norm read | Member HTTP 1/1 |
| Homily packet read | Homily packet read | Member HTTP 1/1 |
| Homily context read | Homily context read | Member HTTP 1/1 |
| Homily patristic passage read | Homily patristic passage read | Member HTTP 1/1 |
| Homily work read | Homily work read | Member HTTP 1/1 |
| Homily passage read | Homily passage read | Member HTTP 1/1 |
| Homily edition read | Homily edition read | Member HTTP 1/1 |
| Canon flag read | Canon flag read | Member HTTP 1/1 |
| Canon matter read | Canon matter read | Member HTTP 1/1 |
| Canon jurisprudence read | Canon jurisprudence read | Member HTTP 1/1 |
| Canon search read | Canon search read | Member HTTP 1/1 |
| Canon provision read | Canon provision read | Member HTTP 1/1 |
| Canon source read | Canon source read | Member HTTP 1/1 |
| Synod material read | Synod material read | Member HTTP 1/1 |
| Synod response read | Synod response read | Member HTTP 1/1 |
| Synod grant read | Synod grant read | Member HTTP 1/1 |
| Synod consultation read | Synod consultation read | Member HTTP 1/1 |
| Appointment requirement set read | Appointment requirement set read | Member HTTP 1/1 |
| Appointment grant read | Appointment grant read | Member HTTP 1/1 |
| Appointment dossier read | Appointment dossier read | Member HTTP 1/1 |
| Archive use check read | Archive use check read | Member HTTP 1/1 |
| Archive license term read | Archive license term read | Member HTTP 1/1 |
| Archive license read | Archive license read | Member HTTP 1/1 |
| Archive rights work read | Archive rights work read | Member HTTP 1/1 |
| Curial precedent read | Curial precedent read | Member HTTP 1/1 |
| Curial matter read | Curial matter read | Member HTTP 1/1 |
| Heritage inventory entry read | Heritage inventory entry read | Member HTTP 1/1 |
| Heritage inventory read | Heritage inventory read | Member HTTP 1/1 |
| Preservation need read | Preservation need read | Member HTTP 1/1 |
| Heritage artifact read | Heritage artifact read | Member HTTP 1/1 |
| Heritage site read | Heritage site read | Member HTTP 1/1 |
| Transcription segment read | Transcription segment read | Member HTTP 1/1 |
| Archive document read | Archive document read | Member HTTP 1/1 |
| Ecclesiastical archive read | Ecclesiastical archive read | Member HTTP 1/1 |
| Seminary resource read | Seminary resource read | Member HTTP 1/1 |
| Seminary assignment read | Seminary assignment read | Member HTTP 1/1 |
| Seminary study module read | Seminary study module read | Member HTTP 1/1 |
| Seminary enrollment read | Seminary enrollment read | Member HTTP 1/1 |
| Seminary program read | Seminary program read | Member HTTP 1/1 |
| Clergy office task read | Clergy office task read | Member HTTP 1/1 |
| Clergy correspondence read | Clergy correspondence read | Member HTTP 1/1 |
| Clergy appointment read | Clergy appointment read | Member HTTP 1/1 |
| Clergy office read | Clergy office read | Member HTTP 1/1 |
| Vocation inquiry read | Vocation inquiry read | Member HTTP 1/1 |
| Vocation director read | Vocation director read | Member HTTP 1/1 |
| Religious community read | Religious community read | Member HTTP 1/1 |
| Vocation path read | Vocation path read | Member HTTP 1/1 |
| Assistance referral read | Assistance referral read | Member HTTP 1/1 |
| Pastoral contact read | Pastoral contact read | Member HTTP 1/1 |
| Evangelization question read | Evangelization question read | Member HTTP 1/1 |
| Formation goal read | Formation goal read | Member HTTP 1/1 |
| Formation reading item read | Formation reading item read | Member HTTP 1/1 |
| Formation journal entry read | Formation journal entry read | Member HTTP 1/1 |
| Sacred music rehearsal read | Sacred music rehearsal read | Member HTTP 1/1 |
| Sacred music ensemble read | Sacred music ensemble read | Member HTTP 1/1 |
| Sacred music resource read | Sacred music resource read | Member HTTP 1/1 |
| Sacred music plan read | Sacred music plan read | Member HTTP 1/1 |
| Sacred music work read | Sacred music work read | Member HTTP 1/1 |
| Accommodation request read | Accommodation request read | Member HTTP 1/1 |
| Manuscript transcription read | Manuscript transcription read | Member HTTP 1/1 |
| Manuscript translation read | Manuscript translation read | Member HTTP 1/1 |
| Substitute request read | Substitute request read | Member HTTP 1/1 |
| Adoration reminder read | Adoration reminder read | Member HTTP 1/1 |
| Reminder preference read | Reminder preference read | Member HTTP 1/1 |
| Adoration reservation read | Adoration reservation read | Member HTTP 1/1 |
| Adoration schedule read | Adoration schedule read | Member HTTP 1/1 |
| Meter reading read | Meter reading read | Member HTTP 1/1 |
| Meter read | Meter read | Member HTTP 1/1 |
| Maintenance report read | Maintenance report read | Member HTTP 1/1 |
| Manuscript work read | Manuscript work read | Member HTTP 1/1 |
| Language contribution read | Language contribution read | Member HTTP 1/1 |
| Language resource read | Language resource read | Member HTTP 1/1 |
| Crisis report read | Crisis report read | Member HTTP 1/1 |
| Knowledge contribution read | Knowledge contribution read | Member HTTP 1/1 |
| Archive record read | Archive record read | Member HTTP 1/1 |
| Archive collection read | Archive collection read | Member HTTP 1/1 |
| Religious institute read | Religious institute read | Member HTTP 1/1 |
| Literacy attempt read | Literacy attempt read | Member HTTP 1/1 |
| Literacy exercise read | Literacy exercise read | Member HTTP 1/1 |
| Literacy lesson read | Literacy lesson read | Member HTTP 1/1 |
| Literacy course read | Literacy course read | Member HTTP 1/1 |
| Ecumenical source read | Ecumenical source read | Member HTTP 1/1 |
| Ecumenical project read | Ecumenical project read | Member HTTP 1/1 |
| Financial anomaly read | Financial anomaly read | Member HTTP 1/1 |
| Designated fund read | Designated fund read | Member HTTP 1/1 |
| Adapted resource read | Adapted resource read | Member HTTP 1/1 |
| Accessibility profile read | Accessibility profile read | Member HTTP 1/1 |
| Ministry profile read | Ministry profile read | Member HTTP 1/1 |
| Assistance triage request read | Assistance triage request read | Member HTTP 1/1 |
| OCIA inquiry read | OCIA inquiry read | Member HTTP 1/1 |
| Formation plan read | Formation plan read | Member HTTP 1/1 |
| OCIA program read | OCIA program read | Member HTTP 1/1 |
| Formation topic read | Formation topic read | Member HTTP 1/1 |
| Healthcare directive read | Healthcare directive read | Member HTTP 1/1 |
| Healthcare project read | Healthcare project read | Member HTTP 1/1 |
| Translation term read | Translation term read | Member HTTP 1/1 |
| Translation source read | Translation source read | Member HTTP 1/1 |
| Tribunal document read | Tribunal document read | Member HTTP 1/1 |
| Tribunal grant read | Tribunal grant read | Member HTTP 1/1 |
| Tribunal case read | Tribunal case read | Member HTTP 1/1 |
| Sacrament offering read | Sacrament offering read | Member HTTP 1/1 |
| Sacramental appointment request read | Sacramental appointment request read | Member HTTP 1/1 |
| Ethics comparison read | Ethics comparison read | Member HTTP 1/1 |
| Magisterial document read | Magisterial document read | Member HTTP 1/1 |
| Ethics project read | Ethics project read | Member HTTP 1/1 |
| Authority source read | Authority source read | Member HTTP 1/1 |
| Fact claim read | Fact claim read | Member HTTP 1/1 |
| Cyber check read | Cyber check read | Member HTTP 1/1 |
| Volunteer renewal notice read | Volunteer renewal notice read | Member HTTP 1/1 |
| Volunteer application read | Volunteer application read | Member HTTP 1/1 |
| Volunteer training read | Volunteer training read | Member HTTP 1/1 |
| Toolkit support read | Toolkit support read | Member HTTP 1/1 |
| Toolkit guide read | Toolkit guide read | Member HTTP 1/1 |
| Toolkit resource read | Toolkit resource read | Member HTTP 1/1 |
| Cyber guidance read | Cyber guidance read | Member HTTP 1/1 |
| Cyber module read | Cyber module read | Member HTTP 1/1 |
| Charity inquiry read | Charity inquiry read | Member HTTP 1/1 |
| Charity comparison read | Charity comparison read | Member HTTP 1/1 |
| Charity program read | Charity program read | Member HTTP 1/1 |
| Catholic charity read | Catholic charity read | Member HTTP 1/1 |
| Sacramental record request read | Sacramental record request read | Member HTTP 1/1 |
| Sacramental custodian read | Sacramental custodian read | Member HTTP 1/1 |
| Safeguarding resource read | Safeguarding resource read | Member HTTP 1/1 |
| Safeguarding report read | Safeguarding report read | Member HTTP 1/1 |
| Accommodation request read | Accommodation request read | Member HTTP 1/1 |
| Accessible media read | Accessible media read | Member HTTP 1/1 |
| Accessibility fact read | Accessibility fact read | Member HTTP 1/1 |
| Artisan work progress read | Artisan work progress read | Member HTTP 1/1 |
| Artisan settlement reconciliation read | Artisan settlement reconciliation read | Member HTTP 1/1 |
| Artisan privacy incident read | Artisan privacy incident read | Member HTTP 1/1 |
| Artisan material reservation read | Artisan material reservation read | Member HTTP 1/1 |
| Artisan assignment template read | Artisan assignment template read | Member HTTP 1/1 |
| Artisan earnings entry read | Artisan earnings entry read | Member HTTP 1/1 |
| Artisan agreement read | Artisan agreement read | Member HTTP 1/1 |
| Artisan support message read | Artisan support message read | Member HTTP 1/1 |
| Artisan support grant read | Artisan support grant read | Member HTTP 1/1 |
| Artisan benefits referral read | Artisan benefits referral read | Member HTTP 1/1 |
| Artisan portfolio item read | Artisan portfolio item read | Member HTTP 1/1 |
| Artisan recognition read | Artisan recognition read | Member HTTP 1/1 |
| Artisan independent arrangement read | Artisan independent arrangement read | Member HTTP 1/1 |
| Artisan skills progress read | Artisan skills progress read | Member HTTP 1/1 |
| Artisan skills enrollment read | Artisan skills enrollment read | Member HTTP 1/1 |
| Artisan skills module read | Artisan skills module read | Member HTTP 1/1 |
| Artisan skills program read | Artisan skills program read | Member HTTP 1/1 |
| Artisan ability link read | Artisan ability link read | Member HTTP 1/1 |
| Artisan instruction step read | Artisan instruction step read | Member HTTP 1/1 |
| Artisan instruction pack read | Artisan instruction pack read | Member HTTP 1/1 |
| Artisan skill assessment read | Artisan skill assessment read | Member HTTP 1/1 |
| Artisan schedule read | Artisan schedule read | Member HTTP 1/1 |
| Artisan help request read | Artisan help request read | Member HTTP 1/1 |
| Artisan artifact read | Artisan artifact read | Member HTTP 1/1 |
| Artisan time entry read | Artisan time entry read | Member HTTP 1/1 |
| Artisan assignment offer read | Artisan assignment offer read | Member HTTP 1/1 |
| Family TV media grant read | Family TV media grant read | Member HTTP 1/1 |
| Family TV preview read | Family TV preview read | Member HTTP 1/1 |
| Family TV caption read | Family TV caption read | Member HTTP 1/1 |
| Family TV privacy read | Family TV privacy read | Member HTTP 1/1 |
| Family TV room membership read | Family TV room membership read | Member HTTP 1/1 |
| Family TV room read | Family TV room read | Member HTTP 1/1 |
| Family comment read | Family comment read | Member HTTP 1/1 |
| Family post read | Family post read | Member HTTP 1/1 |
| Family relationship read | Family relationship read | Member HTTP 1/1 |
| Family person read | Family person read | Member HTTP 1/1 |
| Family media read | Family media read | Member HTTP 1/1 |
| Family archive record read | Family archive record read | Member HTTP 1/1 |
| Family occasion notice read | Family occasion notice read | Member HTTP 1/1 |
| Family ballot vote read | Family ballot vote read | Member HTTP 1/1 |
| Family ballot link read | Family ballot link read | Member HTTP 1/1 |
| Family ballot read | Family ballot read | Member HTTP 1/1 |
| Family proposal read | Family proposal read | Member HTTP 1/1 |
| Family reunion share read | Family reunion share read | Member HTTP 1/1 |
| Family reunion expense read | Family reunion expense read | Member HTTP 1/1 |
| Family reunion RSVP read | Family reunion RSVP read | Member HTTP 1/1 |
| Family reunion vote read | Family reunion vote read | Member HTTP 1/1 |
| Family reunion location read | Family reunion location read | Member HTTP 1/1 |
| Family reunion read | Family reunion read | Member HTTP 1/1 |
| Family invitation read | Family invitation read | Member HTTP 1/1 |
| Family membership read | Family membership read | Member HTTP 1/1 |
| Family space read | Family space read | Member HTTP 1/1 |
| Cart retention mark read | Cart retention mark read | Member HTTP 1/1 |
| Cart retention run read | Cart retention run read | Member HTTP 1/1 |
| Storefront reconciliation read | Storefront reconciliation read | Member HTTP 1/1 |
| Shared stock reservation read | Shared stock reservation read | Member HTTP 1/1 |
| Shared stock seed read | Shared stock seed read | Member HTTP 1/1 |
| Cart-control recovery read | Cart-control recovery read | Member HTTP 1/1 |
| Cart-control event read | Cart-control event read | Member HTTP 1/1 |
| Family RSVP read | Family RSVP read | Member HTTP 1/1 |
| Family calendar event read | Family calendar event read | Member HTTP 1/1 |
| Preservation event read | Preservation event read | Member HTTP 1/1 |
| Tribunal status event read | Tribunal status event read | Member HTTP 1/1 |
| Staff export audit read | Staff export audit read | Member HTTP 1/1 |
| Staff fulfillment audit read | Staff fulfillment audit read | Member HTTP 1/1 |
| Catalog search-text event read | Catalog search-text event read | Member HTTP 1/1 |
| Catalog restore command read | Catalog restore command read | Member HTTP 1/1 |
| Catalog archive command read | Catalog archive command read | Member HTTP 1/1 |
| Catalog store order command read | Catalog store order command read | Member HTTP 1/1 |
| Adoration substitute offer record read | Adoration substitute offer record read | Member HTTP 1/1 |
| Archive rights message record read | Archive rights message record read | Member HTTP 1/1 |
| Clergy calendar offer record read | Clergy calendar offer record read | Member HTTP 1/1 |
| Accommodation plan record read | Accommodation plan record read | Member HTTP 1/1 |
| Triage referral record read | Triage referral record read | Member HTTP 1/1 |
| Triage decision record read | Triage decision record read | Member HTTP 1/1 |
| Sacramental slot offer read | Sacramental slot offer read | Member HTTP 1/1 |
| Sacramental preparation item read | Sacramental preparation item read | Member HTTP 1/1 |
| Artisan schedule change record read | Artisan schedule change record read | Member HTTP 1/1 |
| Artisan QC review record read | Artisan QC review record read | Member HTTP 1/1 |
| Parish cancellation event read | Parish cancellation event read | Member HTTP 1/1 |
| Contractor availability record read | Contractor availability record read | Member HTTP 1/1 |
| Contractor customization record read | Contractor customization record read | Member HTTP 1/1 |
| Contractor listing record read | Contractor listing record read | Member HTTP 1/1 |
| Contractor storefront record read | Contractor storefront record read | Member HTTP 1/1 |
| Contractor application record read | Contractor application record read | Member HTTP 1/1 |
| Sandbox cart line command read | Sandbox cart line command read | Member HTTP 1/1 |
| Bootstrap audit command read | Bootstrap audit command read | Member HTTP 1/1 |
| Member creation audit command read | Member creation audit command read | Member HTTP 1/1 |
| Sign-out audit command read | Sign-out audit command read | Member HTTP 1/1 |
| Password change audit command read | Password change audit command read | Member HTTP 1/1 |
| Sign-in audit command read | Sign-in audit command read | Member HTTP 1/1 |
| Guest cart removal command read | Guest cart removal command read | Member HTTP 1/1 |
| Guest cart quantity command read | Guest cart quantity command read | Member HTTP 1/1 |
| Guest cart line command read | Guest cart line command read | Member HTTP 1/1 |
| Guest cart open command read | Guest cart open command read | Member HTTP 1/1 |
| Denied sign-in command read | Denied sign-in command read | Member HTTP 1/1 |
| Pastoral cancellation command read | Pastoral cancellation command read | Offertory pastoral HTTP 1/1 |
| Pastoral request command read | Pastoral request command read | Offertory pastoral HTTP 1/1 |
| Support message command read | Support message command read | Offertory donor support HTTP 1/1 |
| Support case command read | Support case command read | Offertory donor support HTTP 1/1 |
| Travel removal command read | Travel removal command read | Offertory travel HTTP 1/1 |
| Travel visit command read | Travel visit command read | Offertory travel HTTP 1/1 |
| Memorial gift command read | Memorial gift command read | Offertory pastoral resource HTTP 1/1 |
| Donation intent command read | Donation intent command read | Offertory anonymous giving HTTP 1/1 |
| Owner assignment help command read | Owner assignment help command read | Artisan member HTTP 1/1 |
| Owner assignment decline command read | Owner assignment decline command read | Artisan member HTTP 1/1 |
| Assignment help command read | Assignment help command read | Artisan member HTTP 1/1 |
| Assignment decline command read | Assignment decline command read | Artisan member HTTP 1/1 |
| Prayer intention command read | Prayer intention command read | MyWorks member HTTP 1/1 |
| Profile command read | Profile command read | MyWorks member HTTP 1/1 |
| Parish assistance cancellation command read | Parish assistance cancellation command read | Parish assistance member HTTP 1/1 |
| Parish assistance request command read | Parish assistance request command read | Parish assistance member HTTP 1/1 |
| Prayer start command read | Prayer start command read | Rosary member HTTP 1/1 |
| Volunteer withdrawal command read | Volunteer withdrawal command read | MyWorks member HTTP 1/1 |
| Volunteer signup command read | Volunteer signup command read | MyWorks member HTTP 1/1 |
| Sign-out command read | Sign-out command read | Member identity HTTP 1/1 |
| Password change command read | Password change command read | Member identity HTTP 1/1 |
| Bootstrap command read | Bootstrap command read | Member identity HTTP 1/1 |
| Sign-in command read | Sign-in command read | Member identity HTTP 1/1 |
| Member create command read | Member create command read | Member identity HTTP 1/1 |
| Privacy revoke command read | Privacy revoke command read | MyWorks member HTTP 1/1 |
| Privacy preference command read | Privacy preference command read | MyWorks member HTTP 1/1 |
| Saved parish remove command read | Saved parish remove command read | MyWorks member HTTP 1/1 |
| Home parish clear command read | Home parish clear command read | MyWorks member HTTP 1/1 |
| Home parish command read | Home parish command read | MyWorks member HTTP 1/1 |
| Saved parish command read | Saved parish command read | MyWorks member HTTP 1/1 |
| Pastoral cancel command read | Pastoral cancel command read | MyWorks member HTTP 1/1 |
| Pastoral request command read | Pastoral request command read | MyWorks member HTTP 1/1 |
| Educational guide command read | Educational guide command read | MyWorks member HTTP 1/1 |
| List shell command read | List shell command read | FamilyTies HTTP 1/1 |
| Snapshot shipment command read | Snapshot shipment command read | FamilyTies HTTP 1/1 |
| Return review command read | Return review command read | FamilyTies HTTP 1/1 |
| Variant command read | Variant command read | FamilyTies HTTP 1/1 |
| Product kind command read | Product kind command read | FamilyTies HTTP 1/1 |
| Stock seed command read | Stock seed command read | FamilyTies HTTP 1/1 |
| Marketplace interest command read | Marketplace interest command read | FamilyTies HTTP 1/1 |
| Checkout command read | Checkout command read | FamilyTies HTTP 1/1 |
| Cart quantity command read | Cart quantity command read | FamilyTies HTTP 1/1 |
| Reconcile command read | Reconcile command read | FamilyTies HTTP 1/1 |
| Recovery command read | Recovery command read | FamilyTies HTTP 1/1 |
| Event command read | Event command read | FamilyTies HTTP 1/1 |
| Quote command read | Quote command read | FamilyTies HTTP 1/1 |
| Reserve command read | Reserve command read | FamilyTies HTTP 1/1 |
| Support message command read | Support message command read | Member support HTTP 1/1 |
| Staff export command read | Staff export command read | FamilyTies HTTP 1/1 |
| Fulfillment command read | Fulfillment command read | FamilyTies HTTP 1/1 |
| Cleared plan command read | Cleared plan command read | FamilyTies HTTP 1/1 |
| Rights command read | Rights command read | FamilyTies HTTP 1/1 |
| Support revoke command read | Support revoke command read | FamilyTies HTTP 1/1 |
| Help acknowledgment command read | Help acknowledgment command read | FamilyTies HTTP 1/1 |
| Schedule change command read | Schedule change command read | FamilyTies HTTP 1/1 |
| Instruction publish command read | Instruction publish command read | FamilyTies HTTP 1/1 |
| Assessment submit command read | Assessment submit command read | FamilyTies HTTP 1/1 |
| Engraving validation command read | Engraving validation command read | Persona APIs HTTP 1/1 |
| Rollback smoke command read | Rollback smoke command read | COM-31 privacy preferences HTTP 1/1 |
| Health alert command read | Health alert command read | COM-31 privacy preferences HTTP 1/1 |
| Health snapshot command read | Health snapshot command read | COM-31 privacy preferences HTTP 1/1 |
| Privacy revoke command read | Privacy revoke command read | COM-31 privacy preferences HTTP 1/1 |
| Privacy preference command read | Privacy preference command read | COM-31 privacy preferences HTTP 1/1 |
| Language review command read | Language review command read | FamilyTies HTTP 1/1 |
| Language contribution command read | Language contribution command read | FamilyTies HTTP 1/1 |
| Language publication command read | Language publication command read | FamilyTies HTTP 1/1 |
| Language resource command read | Language resource command read | FamilyTies HTTP 1/1 |
| Manuscript translation command read | Manuscript translation command read | FamilyTies HTTP 1/1 |
| Manuscript verify command read | Manuscript verify command read | FamilyTies HTTP 1/1 |
| Manuscript transcription command read | Manuscript transcription command read | FamilyTies HTTP 1/1 |
| Manuscript page command read | Manuscript page command read | FamilyTies HTTP 1/1 |
| artisan rights clear | Artisan artifact rights clear | FamilyTies HTTP 1/1 |
| educational guide | Catholic educational article guide | MyWorks HTTP 1/1 |

Contract: `docs/nyahs-ark-release/contracts/CURSOR_CODEX_API_CONTRACT_v5.md`. Client adapters: `CLIENT_ADAPTERS_v5.md`. Not committed/deployed unless requested.
