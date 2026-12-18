# Cursor ↔ Codex API contract — v5.0

**Contract version:** `nyahsark.backend-contract.v5.0`  
**Publisher:** Cursor (backend sole schema writer)  
**Consumer:** Codex (typed clients / UI)  
**Date:** 2026-12-14 America/New_York

Codex may build against these routes with local fixtures immediately. Cursor implements and tests the server. Compatible additive fields are allowed; incompatible meaning changes require a new contract version.

## Shared rules

- Idempotent mutations: `request_id` + content hash; same payload → prior result; conflicting payload → 409.
- Money: integer minor units + ISO currency; unknowns are `null`, never `0` pretending known.
- Auth: server-derived subject/grants; client-supplied role/tenant is never authority.
- Errors: `code`, `message`, `requestId`, `retryable`; no SQL/stack/secrets.
- Live side effects: `live_email_sent`, `live_push_sent`, `live_payment_executed`, `emergency_dispatch` remain false until authorized.

## Active backend surfaces (existing + this stretch)

| Area | Methods / paths | Status |
|---|---|---|
| Dual storefront catalog | `GET /api/catalog`, `GET /api/catalog/:id` | Existing |
| Server cart / quote | `POST /api/cart/quote`, guest cart ops | Existing |
| Cart retention | `POST /api/admin/commerce/carts/expire-abandoned` | LOCAL_TESTED (0148) |
| Offertory pastoral workflow | `POST /api/admin/offertory/pastoral/{roles,triage,assign,acknowledge,escalate,messages,close}` | LOCAL_TESTED (0145) |
| Offertory content moderation | `POST /api/admin/offertory/content/{publishers,sources,posts/publish,posts/withdraw,safe-notices}` | LOCAL_TESTED (0146) |
| Offertory policies | `POST\|GET /api/admin/offertory/policies`, `…/approve`, `…/retire` | LOCAL_TESTED (0147) |
| Offertory transaction integrity | `POST /api/admin/offertory/{provider-events,settlements/reconcile,refunds,refunds/approve}` | LOCAL_TESTED (0144) |
| Rosary reminders | `PUT\|GET /api/admin/rosary/reminders` | Existing prefs |
| Rosary reminder delivery queue | `POST /api/admin/rosary/reminders/enqueue`, `POST …/delivery-runs` | LOCAL_TESTED (0149) |
| FamilyTies TV pairing | `POST /api/family/tv/challenges`, `POST …/approve`, `GET …/status?challenge_id=`, `POST …/grants/revoke` | LOCAL_TESTED (0150) |
| Parish taxonomy | `GET /api/parish-assistance/taxonomy`, `POST /api/admin/parish-assistance/taxonomy/publish` | LOCAL_TESTED (0151) |
| FamilyTies TV rooms | `POST /api/family/tv/rooms`, `…/invite\|join\|admit\|remove\|lock\|close`, `GET …/snapshot?room_id=` | LOCAL_TESTED (0152) |
| Parish taxonomy intake | `POST /api/parish-assistance/delegations`, `…/revoke`, `POST …/intake/drafts`, `…/submit`, `GET …/intake?intake_request_id=` | LOCAL_TESTED (0153) |
| MyWorks volunteer review | `POST /api/admin/myworks/volunteers/review\|assign`, `POST /api/myworks/volunteers/withdraw`, `POST /api/myworks/charity-gifts/preview` | LOCAL_TESTED (0154) |
| Rosary memorial sandbox | `POST /api/admin/rosary/memorial/campaigns`, `…/publish`, `…/confirm`, `…/refund-review`, `POST /api/rosary/memorial/checkout`, `GET …/donations/status` | LOCAL_TESTED (0155) |
| FamilyTies TV media grants | `POST /api/family/tv/media/grants`, `…/audio-route`, `…/revoke` | LOCAL_TESTED (0156) |
| Parish responder credentials | `POST /api/admin/parish-assistance/responders/verify\|revoke`, `POST /api/parish-assistance/responders/disposition` | LOCAL_TESTED (0157) |
| Parish coordinator routing | `GET /api/admin/parish-assistance/routing/queue`, `POST …/propose\|confirm\|reassign` | LOCAL_TESTED (0158) |
| Parish taxonomy scheduling | `POST /api/admin/parish-assistance/scheduling/propose\|accept` | LOCAL_TESTED (0159) |
| Rosary organization roles | `POST /api/admin/rosary/organizations`, `…/grants`, `…/grants/revoke`, `GET /api/rosary/organizations/finance-summary` | LOCAL_TESTED (0160) |
| FamilyTies TV privacy / captions | `POST\|GET /api/family/tv/rooms/privacy`, `POST …/captions`, `POST …/recording/preview` | LOCAL_TESTED (0161) |
| Dual-storefront list shells | `POST /api/admin/storefronts/{catholic-christian\|hebrew-jewish}/list-shell/publish\|withdraw`, `GET /api/storefronts/{slug}/list-shell` | LOCAL_TESTED (0162) |
| MyWorks public opportunities | `POST /api/admin/myworks/opportunities/publish-public\|withdraw-public`, `GET /api/myworks/opportunities`, `GET /api/myworks/opportunities/:slug` | LOCAL_TESTED (0163) |
| Catholic customer return reviews | `GET /api/app/orders/item`, `POST /api/app/orders/return-reviews`, `GET /api/app/orders/operation`, `POST /api/admin/commerce/customer-orders`, `GET /api/admin/commerce/return-reviews`, `POST …/decide` | LOCAL_TESTED (0167) |
| Catholic member support thread | `GET /api/app/orders/support-case`, `POST /api/app/orders/support-cases`, `POST /api/app/orders/support-cases/messages`, `GET /api/admin/commerce/support-cases`, `GET …/item`, `POST …/resolve` | LOCAL_TESTED (0168) |
| Catholic technology offerings | `GET /api/catholic/technology-offerings`, `GET /api/app/technology-offerings`, `POST\|GET /api/admin/commerce/technology-offerings` | LOCAL_TESTED (0169) |
| Catholic staff order administration | `GET /api/admin/commerce/staff-orders`, `GET …/item`, `GET …/audit`, `POST …/fulfillment`, `POST …/export` | LOCAL_TESTED (0170) |
| Catholic snapshot order confirmations | `GET /api/app/orders/confirmation`, `POST /api/admin/commerce/order-confirmations/snapshot`, `POST …/retry` | LOCAL_TESTED (0171) |
| Catholic snapshot shipments | `GET /api/app/orders/shipment`, `POST /api/admin/commerce/order-shipments/snapshot` | LOCAL_TESTED (0172) |
| FamilyTies media + occasion notices | `GET\|POST /api/app/family/media`, `GET /api/app/family/media/item`, `GET\|POST /api/app/family/occasions`, `GET /api/app/family/occasions/item` | LOCAL_TESTED (0173) |
| Inclusive Artisan independent selling | `GET\|POST /api/app/artisan/independent-agreements`, `GET /api/app/artisan/independent-agreement`, `POST /api/app/artisan/independent-agreements/catalog` | LOCAL_TESTED (0174) |
| COM-30 Catholic cart/stock/reconciliation | `GET\|POST /api/app/cart/controls`, `GET /api/app/cart/controls/item`, `POST /api/app/cart/controls/reserve`, `POST /api/app/cart/controls/quote`, `POST /api/app/cart/controls/event`, `POST /api/app/cart/controls/recovery`, `POST /api/app/cart/controls/reconcile` | LOCAL_TESTED (0175) |
| COM-31 privacy/accessibility/production health | `GET\|POST /api/app/privacy/preferences`, `POST /api/app/privacy/preferences/revoke`, `GET /api/app/privacy/accessibility`, `GET /api/app/ops-health/status`, `POST /api/app/ops-health/snapshots`, `GET\|POST /api/app/ops-health/alerts`, `GET /api/app/ops-health/alert`, `GET\|POST /api/app/ops-health/rollback-smoke` | LOCAL_TESTED (0176) |
| Inclusive Artisan member recognition | `GET\|POST /api/app/artisan/recognitions`, `GET /api/app/artisan/recognition`, `POST /api/app/artisan/recognitions/consent` | LOCAL_TESTED (0109 map) |
| Inclusive Artisan member portfolio | `GET\|POST /api/app/artisan/portfolio`, `GET /api/app/artisan/portfolio/item`, `POST /api/app/artisan/portfolio/consent` | LOCAL_TESTED (0109 map) |
| Inclusive Artisan member benefits/grants/messages | `GET\|POST /api/app/artisan/benefits`, `GET /api/app/artisan/benefit`, `GET\|POST /api/app/artisan/support-grants`, `GET /api/app/artisan/support-grant`, `GET\|POST /api/app/artisan/support-messages`, `GET /api/app/artisan/support-message` | LOCAL_TESTED (0109 map) |
| Inclusive Artisan member earnings review | `POST /api/app/artisan/agreements`, `GET\|POST /api/app/artisan/earnings`, `GET /api/app/artisan/earnings/item` | LOCAL_TESTED (0022 map) |
| Inclusive Artisan member templates/materials/incidents | `GET\|POST /api/app/artisan/templates`, `GET /api/app/artisan/template`, `GET\|POST /api/app/artisan/materials`, `GET /api/app/artisan/material`, `GET\|POST /api/app/artisan/incidents`, `GET /api/app/artisan/incident` | LOCAL_TESTED (0110 map) |
| Inclusive Artisan member application review | `GET\|POST /api/app/artisan/applications`, `GET /api/app/artisan/application` | LOCAL_TESTED (0018 map) |
| Inclusive Artisan member sandbox settlements | `GET\|POST /api/app/artisan/settlements`, `GET /api/app/artisan/settlement` | LOCAL_TESTED (0110 map) |
| Catholic community merchandise metadata | `GET /api/app/contractor/community-merchandise`, `GET /api/app/contractor/community-merchandise/item` | LOCAL_TESTED (0133 map) |
| Inclusive Artisan member work progress | `GET\|POST /api/app/artisan/progress`, `GET /api/app/artisan/progress/item` | LOCAL_TESTED (0107 map) |
| Inclusive Artisan member support-grant revoke | `POST /api/app/artisan/support-grants/revoke` | LOCAL_TESTED (0109 map) |
| Inclusive Artisan member QC feedback | `GET\|POST /api/app/artisan/reviews`, `GET /api/app/artisan/review` | LOCAL_TESTED (0023 map) |
| Inclusive Artisan member counselor referrals | `GET\|POST /api/app/artisan/benefits/referrals`, `GET /api/app/artisan/benefits/referral` | LOCAL_TESTED (0141 map) |
| Catholic engraving constraints | `GET\|POST /api/app/orders/engraving`, `GET /api/app/orders/engraving/profile`, `POST /api/app/orders/engraving/preview` | LOCAL_TESTED (0120 map) |
| Catholic apparel size options | `GET\|POST /api/app/orders/apparel`, `GET /api/app/orders/apparel/option`, `POST /api/app/orders/apparel/check` | LOCAL_TESTED (0119 map) |
| Catholic manufacturing estimates | `GET\|POST /api/app/orders/lead-times`, `GET /api/app/orders/lead-time` | LOCAL_TESTED (0113 map) |
| Catholic product-kind labels | `GET\|POST /api/app/orders/product-kinds`, `GET /api/app/orders/product-kind` | LOCAL_TESTED (0111 map) |
| Catholic size and material labels | `GET\|POST /api/app/orders/variants`, `GET /api/app/orders/variant` | LOCAL_TESTED (0118 map) |
| Catholic catalog boundary checks | `GET /api/app/orders/boundaries`, `GET /api/app/orders/boundary`, `POST /api/app/orders/boundaries/catholic-only`, `POST /api/app/orders/boundaries/marketplace` | LOCAL_TESTED (0115 map) |
| Catholic cart retention marks | `GET\|POST /api/app/cart/retention`, `GET /api/app/cart/retention/run` | LOCAL_TESTED (0148 map) |
| Catholic cart switch checks | `GET\|POST /api/app/cart/switch/checks` | LOCAL_TESTED (0116 map) |
| Catholic promise delay notices | `GET\|POST /api/app/orders/delays`, `GET /api/app/orders/delay`, `POST /api/app/orders/delays/acknowledge` | LOCAL_TESTED (0121 map) |
| Catholic quote proofs | `GET\|POST /api/app/orders/proofs`, `GET /api/app/orders/proof` | LOCAL_TESTED (0112 map) |
| Catholic reservation release | `GET /api/app/orders/queue`, `GET /api/app/orders/queue/item`, `POST /api/app/orders/queue/release` | LOCAL_TESTED (0113 map) |
| Catholic reservation expiry | `POST /api/app/orders/queue/expire` | LOCAL_TESTED (0113 map) |
| Catholic material codes | `GET /api/app/orders/materials`, `GET /api/app/orders/material` | LOCAL_TESTED (0113 map) |
| Catholic material pool | `POST /api/app/orders/materials` | LOCAL_TESTED |
| Catholic subject labels | `GET /api/app/catalog/tags`, `POST /api/app/catalog/tags` | LOCAL_TESTED (0017 map) |
| Catholic work dates | `GET /api/app/orders/work-dates`, `GET /api/app/orders/work-date` | LOCAL_TESTED (0113 map) |
| Catholic work-date capacity | `POST /api/app/orders/work-dates` | LOCAL_TESTED |
| Catholic made-to-order hold | `POST /api/app/orders/holds` | LOCAL_TESTED |
| Catholic stock policy | `POST /api/app/orders/stock-policies` | LOCAL_TESTED |
| Artisan earnings approval | `POST /api/app/artisan/earnings/approve` | LOCAL_TESTED |
| Catholic shipment support message | `POST /api/app/orders/support-cases/shipment-messages` | LOCAL_TESTED |
| Catholic shipment support case | `POST /api/app/orders/support-cases/shipment-cases` | LOCAL_TESTED |
| Catholic shipment support intake | `POST /api/app/orders/support-cases/shipment-intake` | LOCAL_TESTED |
| Catholic support shipment record | `POST /api/app/orders/shipment-records` | LOCAL_TESTED |
| Catholic recorded shipment status | `POST /api/app/orders/shipment-status` | LOCAL_TESTED |
| Catholic shipment case lookup | `POST /api/app/orders/support-cases/shipment-lookup` | LOCAL_TESTED |
| Catholic artisan assignment decision | `POST /api/app/artisan/assignments/owner-decision` | LOCAL_TESTED |
| Catholic artisan earnings ledger | `GET /api/app/artisan/earnings/ledger` | LOCAL_TESTED |
| Catholic artisan submission queue | `GET /api/app/artisan/submissions/queue` | LOCAL_TESTED |
| Family archive type list | `GET /api/app/family/archive/by-type` | LOCAL_TESTED |
| Family reunion expense ledger | `GET /api/app/family/reunions/expenses/ledger` | LOCAL_TESTED |
| Catholic engraving text validation | `POST /api/app/orders/engraving/validate` | LOCAL_TESTED |
| Catholic listing consultation | `GET /api/app/orders/review-escalations`, `POST /api/app/orders/review-escalations` | LOCAL_TESTED |
| Catholic listing information request | `GET /api/app/orders/assessments`, `POST /api/app/orders/assessments/review` | LOCAL_TESTED |
| Catholic seller disclosure read | `GET /api/app/orders/disclosures` | LOCAL_TESTED |
| Catholic draft archive | `GET /api/app/orders/archive`, `POST /api/app/orders/archive` | LOCAL_TESTED |
| Catholic draft restore | `POST /api/app/orders/archive/restore` | LOCAL_TESTED |
| Catholic draft readiness | `GET /api/app/orders/archive/preview` | LOCAL_TESTED |
| Catholic draft list | `GET /api/app/orders/archive/list` | LOCAL_TESTED |
| Catholic active assessment | `GET /api/app/orders/assessments/active` | LOCAL_TESTED |
| Catholic draft save | `POST /api/app/orders/archive/draft` | LOCAL_TESTED |
| Catholic reconciliation readiness | `GET /api/app/orders/reconciliation` | LOCAL_TESTED |
| Catholic store order | `POST /api/app/orders/store-order` | LOCAL_TESTED |
| Catholic image budget | `GET /api/app/orders/ai-budget` | LOCAL_TESTED |
| Catholic artisan inquiry | `POST /api/app/artisan/inquiry` | LOCAL_TESTED |
| Catholic failed image request | `POST /api/app/orders/ai-budget/fail` | LOCAL_TESTED |
| Catholic fund activity | `GET /api/app/financial-integrity/fund/activity` | LOCAL_TESTED |
| Catholic managed sign-in status | `GET /api/app/session/auth-readiness` | LOCAL_TESTED |
| Catholic draft check | `POST /api/app/orders/draft-check` | LOCAL_TESTED |
| Catholic private catalog count | `GET /api/app/catalog/legacy-count` | LOCAL_TESTED |
| Catholic calibration mode | `GET /api/app/ops-health/calibration` | LOCAL_TESTED |
| Catholic image ceiling | `GET /api/app/orders/ai-budget/policy` | LOCAL_TESTED |
| Catholic private catalog row | `GET /api/app/catalog/legacy-item` | LOCAL_TESTED |
| Catholic commerce gate | `GET /api/app/orders/commerce-storefront` | LOCAL_TESTED |
| Catholic image month | `GET /api/app/orders/ai-budget/month` | LOCAL_TESTED |
| Catholic listing assist readiness | `GET /api/app/orders/ai-assist/capabilities` | LOCAL_TESTED |
| Catholic catalog scope | `GET /api/app/catalog/public-scope` | LOCAL_TESTED |
| Catholic catalog membership count | `GET /api/app/catalog/membership-count` | LOCAL_TESTED |
| Catholic catalog search scope | `GET /api/app/catalog/search-scope` | LOCAL_TESTED |
| Catholic draft check read | `GET /api/app/orders/draft-check` | LOCAL_TESTED |
| Catholic store order read | `GET /api/app/orders/store-order` | LOCAL_TESTED |
| Catholic image-request fail read | `GET /api/app/orders/ai-budget/fail` | LOCAL_TESTED |
| Catholic draft restore read | `GET /api/app/orders/archive/restore` | LOCAL_TESTED |
| Catholic assessment review read | `GET /api/app/orders/assessments/review` | LOCAL_TESTED |
| Catholic draft save read | `GET /api/app/orders/archive/draft` | LOCAL_TESTED |
| Catholic draft archive read | `GET /api/app/orders/archive?request_id=` | LOCAL_TESTED |
| Catholic consultation read | `GET /api/app/orders/review-escalations?request_id=` | LOCAL_TESTED |
| Catholic marketplace gate read | `GET /api/app/orders/boundaries/marketplace` | LOCAL_TESTED |
| Catholic publication target read | `GET /api/app/orders/boundaries/publication-target?request_id=` | LOCAL_TESTED |
| Catholic cart retention read | `GET /api/app/cart/retention?request_id=` | LOCAL_TESTED |
| Catholic apparel size read | `GET /api/app/orders/apparel?request_id=` | LOCAL_TESTED |
| Catholic engraving limit read | `GET /api/app/orders/engraving?request_id=` | LOCAL_TESTED |
| Catholic promise delay read | `GET /api/app/orders/delays?request_id=` | LOCAL_TESTED |
| Catholic delay acknowledgement read | `GET /api/app/orders/delays/acknowledge?request_id=` | LOCAL_TESTED |
| Catholic technology offering read | `GET /api/app/technology-offerings?request_id=` | LOCAL_TESTED |
| Catholic quote proof read | `GET /api/app/orders/proofs?request_id=` | LOCAL_TESTED |
| Catholic quote price read | `GET /api/app/orders/proofs/price?request_id=` | LOCAL_TESTED |
| Catholic quote approval read | `GET /api/app/orders/proofs/approve?request_id=` | LOCAL_TESTED |
| Catholic quote bind read | `GET /api/app/orders/proofs/bind?request_id=` | LOCAL_TESTED |
| Catholic shipping option read | `GET /api/app/orders/shipping-options?request_id=` | LOCAL_TESTED |
| Catholic tax profile read | `GET /api/app/orders/tax-profiles?request_id=` | LOCAL_TESTED |
| Catholic checkout context read | `GET /api/app/orders/checkout-contexts?request_id=` | LOCAL_TESTED |
| Catholic cart switch check read | `GET /api/app/cart/switch/checks?request_id=` | LOCAL_TESTED |
| Catholic made-to-order hold read | `GET /api/app/orders/holds?request_id=` | LOCAL_TESTED |
| Catholic reservation release read | `GET /api/app/orders/queue/release?request_id=` | LOCAL_TESTED |
| Catholic material pool read | `GET /api/app/orders/materials?request_id=` | LOCAL_TESTED |
| Catholic work date read | `GET /api/app/orders/work-dates?request_id=` | LOCAL_TESTED |
| Catholic stock policy read | `GET /api/app/orders/stock-policies?request_id=` | LOCAL_TESTED |
| Catholic return decision read | `GET /api/app/orders/return-reviews/decision?request_id=` | LOCAL_TESTED |
| Catholic support case read | `GET /api/app/orders/support-cases?request_id=` | LOCAL_TESTED |
| Catholic support resolve read | `GET /api/app/orders/support-cases/resolve?request_id=` | LOCAL_TESTED |
| Catholic staff note read | `GET /api/app/orders/support-cases/staff-notes?request_id=` | LOCAL_TESTED |
| Catholic owner case read | `GET /api/app/orders/support-cases/open?request_id=` | LOCAL_TESTED |
| Catholic shipment message read | `GET /api/app/orders/support-cases/shipment-messages?request_id=` | LOCAL_TESTED |
| Catholic shipment case read | `GET /api/app/orders/support-cases/shipment-cases?request_id=` | LOCAL_TESTED |
| Catholic shipment intake read | `GET /api/app/orders/support-cases/shipment-intake?request_id=` | LOCAL_TESTED |
| Catholic shipment record read | `GET /api/app/orders/shipment-records?request_id=` | LOCAL_TESTED |
| Catholic pending order read | `GET /api/app/orders/snapshots?request_id=` | LOCAL_TESTED |
| Catholic confirmation read | `GET /api/app/orders/confirmations?request_id=` | LOCAL_TESTED |
| Catholic confirmation retry read | `GET /api/app/orders/confirmations/retry?request_id=` | LOCAL_TESTED |
| Catholic list shell withdrawal read | `GET /api/app/catalog/list-shell/withdraw?request_id=` | LOCAL_TESTED |
| Catholic catalog order move read | `GET /api/app/catalog/order?request_id=` | LOCAL_TESTED |
| Catholic catalog lifecycle read | `GET /api/app/catalog/lifecycle?request_id=` | LOCAL_TESTED |
| Catholic catalog search-text read | `GET /api/app/catalog/seo?request_id=` | LOCAL_TESTED |
| Catholic subject label read | `GET /api/app/catalog/tags?request_id=` | LOCAL_TESTED |
| Family invitation acceptance read | `GET /api/app/family/invitations/accept?request_id=` | LOCAL_TESTED |
| Family space read | `GET /api/app/family/space?request_id=` | LOCAL_TESTED |
| Family TV room read | `GET /api/app/family/tv/rooms?request_id=` | LOCAL_TESTED |
| Family TV invite read | `GET /api/app/family/tv/rooms/invite?request_id=` | LOCAL_TESTED |
| Family TV join read | `GET /api/app/family/tv/rooms/join?request_id=` | LOCAL_TESTED |
| Family TV admission read | `GET /api/app/family/tv/rooms/admit?request_id=` | LOCAL_TESTED |
| Family TV lock read | `GET /api/app/family/tv/rooms/lock?request_id=` | LOCAL_TESTED |
| Family TV close read | `GET /api/app/family/tv/rooms/close?request_id=` | LOCAL_TESTED |
| Family TV removal read | `GET /api/app/family/tv/rooms/remove?request_id=` | LOCAL_TESTED |
| Family TV privacy read | `GET /api/app/family/tv/rooms/privacy?request_id=` | LOCAL_TESTED |
| Family TV caption read | `GET /api/app/family/tv/rooms/captions?request_id=` | LOCAL_TESTED |
| Family TV recording preview read | `GET /api/app/family/tv/rooms/recording-preview?request_id=` | LOCAL_TESTED |
| Family TV pairing read | `GET /api/app/family/tv/pairing?request_id=` | LOCAL_TESTED |
| Family TV pairing approval read | `GET /api/app/family/tv/pairing/approve?request_id=` | LOCAL_TESTED |
| Family TV pairing revocation read | `GET /api/app/family/tv/pairing/revoke?request_id=` | LOCAL_TESTED |
| Family TV media grant read | `GET /api/app/family/tv/media/grants?request_id=` | LOCAL_TESTED |
| Family TV audio route read | `GET /api/app/family/tv/media/audio-route?request_id=` | LOCAL_TESTED |
| Family TV media revocation read | `GET /api/app/family/tv/media/revoke?request_id=` | LOCAL_TESTED |
| Family invitation command read | `GET /api/app/family/invitations?request_id=` | LOCAL_TESTED |
| Family invitation decline read | `GET /api/app/family/invitations/decline?request_id=` | LOCAL_TESTED |
| Family person command read | `GET /api/app/family/people?request_id=` | LOCAL_TESTED |
| Family calendar event read | `GET /api/app/family/calendar?request_id=` | LOCAL_TESTED |
| Family forum post read | `GET /api/app/family/forum?request_id=` | LOCAL_TESTED |
| Family forum comment read | `GET /api/app/family/comments?request_id=` | LOCAL_TESTED |
| Family reunion command read | `GET /api/app/family/reunions?request_id=` | LOCAL_TESTED |
| Family reunion location read | `GET /api/app/family/reunions/locations?request_id=` | LOCAL_TESTED |
| Family reunion vote read | `GET /api/app/family/reunions/votes?request_id=` | LOCAL_TESTED |
| Family reunion RSVP read | `GET /api/app/family/reunions/rsvp?request_id=` | LOCAL_TESTED |
| Family reunion expense read | `GET /api/app/family/reunions/expenses?request_id=` | LOCAL_TESTED |
| Family reunion distribution read | `GET /api/app/family/reunions/expenses/distribute?request_id=` | LOCAL_TESTED |
| Family proposal command read | `GET /api/app/family/proposals?request_id=` | LOCAL_TESTED |
| Family ballot command read | `GET /api/app/family/ballots?request_id=` | LOCAL_TESTED |
| Family ballot vote read | `GET /api/app/family/ballots/votes?request_id=` | LOCAL_TESTED |
| Family archive command read | `GET /api/app/family/archive?request_id=` | LOCAL_TESTED |
| Family media command read | `GET /api/app/family/media?request_id=` | LOCAL_TESTED |
| Family occasion notice read | `GET /api/app/family/occasions?request_id=` | LOCAL_TESTED |
| Family timeline command read | `GET /api/app/family/timeline?request_id=` | LOCAL_TESTED |
| Family household calendar command read | `GET /api/app/family/household/calendar?request_id=` | LOCAL_TESTED |
| Family household memory command read | `GET /api/app/family/household/memories?request_id=` | LOCAL_TESTED |
| Family RSVP command read | `GET /api/app/family/rsvp?request_id=` | LOCAL_TESTED |
| Family relationship command read | `GET /api/app/family/relationships?request_id=` | LOCAL_TESTED |
| Artisan profile command read | `GET /api/app/artisan/profile?request_id=` | LOCAL_TESTED |
| Independent arrangement command read | `GET /api/app/artisan/independent-agreements?request_id=` | LOCAL_TESTED |
| Independent catalog command read | `GET /api/app/artisan/independent-agreements/catalog?request_id=` | LOCAL_TESTED |
| Recognition offer command read | `GET /api/app/artisan/recognitions?request_id=` | LOCAL_TESTED |
| Recognition consent command read | `GET /api/app/artisan/recognitions/consent?request_id=` | LOCAL_TESTED |
| Portfolio item command read | `GET /api/app/artisan/portfolio?request_id=` | LOCAL_TESTED |
| Portfolio consent command read | `GET /api/app/artisan/portfolio/consent?request_id=` | LOCAL_TESTED |
| Benefits resource command read | `GET /api/app/artisan/benefits?request_id=` | LOCAL_TESTED |
| Benefits referral command read | `GET /api/app/artisan/benefits/referrals?request_id=` | LOCAL_TESTED |
| Support grant command read | `GET /api/app/artisan/support-grants?request_id=` | LOCAL_TESTED |
| Support message command read | `GET /api/app/artisan/support-messages?request_id=` | LOCAL_TESTED |
| Employment agreement command read | `GET /api/app/artisan/agreements?request_id=` | LOCAL_TESTED |
| Earnings entry command read | `GET /api/app/artisan/earnings?request_id=` | LOCAL_TESTED |
| Earnings approval command read | `GET /api/app/artisan/earnings/approve?request_id=` | LOCAL_TESTED |
| Assignment template command read | `GET /api/app/artisan/templates?request_id=` | LOCAL_TESTED |
| Material reservation command read | `GET /api/app/artisan/materials?request_id=` | LOCAL_TESTED |
| Privacy incident command read | `GET /api/app/artisan/incidents?request_id=` | LOCAL_TESTED |
| Application review command read | `GET /api/app/artisan/applications?request_id=` | LOCAL_TESTED |
| Artisan inquiry command read | `GET /api/app/artisan/inquiry?request_id=` | LOCAL_TESTED |
| Settlement reconciliation command read | `GET /api/app/artisan/settlements?request_id=` | LOCAL_TESTED |
| Assignment acceptance command read | `GET /api/app/artisan/assignments/respond?request_id=` | LOCAL_TESTED |
| Work progress command read | `GET /api/app/artisan/progress?request_id=` | LOCAL_TESTED |
| Time entry command read | `GET /api/app/artisan/times?request_id=` | LOCAL_TESTED |
| Help request command read | `GET /api/app/artisan/helps?request_id=` | LOCAL_TESTED |
| Schedule command read | `GET /api/app/artisan/schedules?request_id=` | LOCAL_TESTED |
| Skill assessment command read | `GET /api/app/artisan/assessments?request_id=` | LOCAL_TESTED |
| Ability link command read | `GET /api/app/artisan/abilities?request_id=` | LOCAL_TESTED |
| Instruction pack command read | `GET /api/app/artisan/instructions?request_id=` | LOCAL_TESTED |
| Skills program command read | `GET /api/app/artisan/skills/programs?request_id=` | LOCAL_TESTED |
| Skills enrollment command read | `GET /api/app/artisan/skills/enrollments?request_id=` | LOCAL_TESTED |
| Skills module command read | `GET /api/app/artisan/skills/modules?request_id=` | LOCAL_TESTED |
| Skills progress command read | `GET /api/app/artisan/skills/progress?request_id=` | LOCAL_TESTED |
| Assignment offer command read | `GET /api/app/artisan/assignments?request_id=` | LOCAL_TESTED |
| Assignment decision command read | `GET /api/app/artisan/assignments/owner-decision?request_id=` | LOCAL_TESTED |
| Submission command read | `GET /api/app/artisan/submissions?request_id=` | LOCAL_TESTED |
| Review command read | `GET /api/app/artisan/reviews?request_id=` | LOCAL_TESTED |
| Artifact command read | `GET /api/app/artisan/artifacts?request_id=` | LOCAL_TESTED |
| Publication draft command read | `GET /api/app/artisan/artifacts/publications?request_id=` | LOCAL_TESTED |
| Content review command read | `GET /api/app/artisan/artifacts/publications/content-review?request_id=` | LOCAL_TESTED |
| Publication approval command read | `GET /api/app/artisan/artifacts/publications/approve?request_id=` | LOCAL_TESTED |
| Catalog approval command read | `GET /api/app/artisan/artifacts/publications/catalog-approve?request_id=` | LOCAL_TESTED |
| Vault folder command read | `GET /api/app/vault/folders/command?request_id=` | LOCAL_TESTED |
| Vault document command read | `GET /api/app/vault/documents/command?request_id=` | LOCAL_TESTED |
| Vault submit command read | `GET /api/app/vault/document/submit?request_id=` | LOCAL_TESTED |
| Vault approval command read | `GET /api/app/vault/approvals/command?request_id=` | LOCAL_TESTED |
| Vault decision command read | `GET /api/app/vault/approvals/decide?request_id=` | LOCAL_TESTED |
| Vault archive command read | `GET /api/app/vault/document/archive?request_id=` | LOCAL_TESTED |
| Vault restore command read | `GET /api/app/vault/document/restore?request_id=` | LOCAL_TESTED |
| Vault backup command read | `GET /api/app/vault/backups/command?request_id=` | LOCAL_TESTED |
| Vault backup check read | `GET /api/app/vault/backups/verify?request_id=` | LOCAL_TESTED |
| Vault search index read | `GET /api/app/vault/search/index?request_id=` | LOCAL_TESTED |
| Vault IP command read | `GET /api/app/vault/ip/records?request_id=` | LOCAL_TESTED |
| Contractor application command read | `GET /api/app/contractor/applications/command?request_id=` | LOCAL_TESTED |
| Contractor storefront command read | `GET /api/app/contractor/storefronts/command?request_id=` | LOCAL_TESTED |
| Contractor listing command read | `GET /api/app/contractor/listings/command?request_id=` | LOCAL_TESTED |
| Contractor customization command read | `GET /api/app/contractor/customizations/command?request_id=` | LOCAL_TESTED |
| Contractor availability command read | `GET /api/app/contractor/availabilities/command?request_id=` | LOCAL_TESTED |
| Verified check command read | `GET /api/app/verified/checks/command?request_id=` | LOCAL_TESTED |
| Verified review command read | `GET /api/app/verified/reviews/command?request_id=` | LOCAL_TESTED |
| Verified announcement command read | `GET /api/app/verified/announcements/command?request_id=` | LOCAL_TESTED |
| Accessibility fact command read | `GET /api/app/accessibility/facts/command?request_id=` | LOCAL_TESTED |
| Accessibility caption command read | `GET /api/app/accessibility/media/command?request_id=` | LOCAL_TESTED |
| Accessibility accommodation command read | `GET /api/app/accessibility/requests/command?request_id=` | LOCAL_TESTED |
| Safeguarding report command read | `GET /api/app/safeguarding/reports/command?request_id=` | LOCAL_TESTED |
| Safeguarding resource command read | `GET /api/app/safeguarding/resources/command?request_id=` | LOCAL_TESTED |
| Safeguarding referral command read | `GET /api/app/safeguarding/referrals/command?request_id=` | LOCAL_TESTED |
| Sacramental custodian command read | `GET /api/app/sacramental-records/custodians/command?request_id=` | LOCAL_TESTED |
| Sacramental certificate request command read | `GET /api/app/sacramental-records/requests/command?request_id=` | LOCAL_TESTED |
| Catholic charity command read | `GET /api/app/catholic-charities/command?request_id=` | LOCAL_TESTED |
| Catholic charity program command read | `GET /api/app/catholic-charities/programs/command?request_id=` | LOCAL_TESTED |
| Catholic charity comparison command read | `GET /api/app/catholic-charities/comparisons/command?request_id=` | LOCAL_TESTED |
| Catholic charity inquiry command read | `GET /api/app/catholic-charities/inquiries/command?request_id=` | LOCAL_TESTED |
| Cyber coach module command read | `GET /api/app/cyber-coach/modules/command?request_id=` | LOCAL_TESTED |
| Cyber coach guidance command read | `GET /api/app/cyber-coach/guidance/command?request_id=` | LOCAL_TESTED |
| Cyber coach check command read | `GET /api/app/cyber-coach/checks/command?request_id=` | LOCAL_TESTED |
| Support toolkit resource command read | `GET /api/app/support-toolkit/resources/command?request_id=` | LOCAL_TESTED |
| Support toolkit guide command read | `GET /api/app/support-toolkit/guides/command?request_id=` | LOCAL_TESTED |
| Support toolkit request command read | `GET /api/app/support-toolkit/requests/command?request_id=` | LOCAL_TESTED |
| Volunteer application command read | `GET /api/app/volunteer/applications/command?request_id=` | LOCAL_TESTED |
| Volunteer training command read | `GET /api/app/volunteer/training/command?request_id=` | LOCAL_TESTED |
| Volunteer completion command read | `GET /api/app/volunteer/completions/command?request_id=` | LOCAL_TESTED |
| Volunteer renewal notice command read | `GET /api/app/volunteer/notifications/command?request_id=` | LOCAL_TESTED |
| Fact claim command read | `GET /api/app/fact-checker/claims/command?request_id=` | LOCAL_TESTED |
| Fact source command read | `GET /api/app/fact-checker/sources/command?request_id=` | LOCAL_TESTED |
| Fact review command read | `GET /api/app/fact-checker/reviews/command?request_id=` | LOCAL_TESTED |
| Ethics project command read | `GET /api/app/ethics/projects/command?request_id=` | LOCAL_TESTED |
| Ethics document command read | `GET /api/app/ethics/documents/command?request_id=` | LOCAL_TESTED |
| Ethics comparison command read | `GET /api/app/ethics/comparisons/command?request_id=` | LOCAL_TESTED |
| Sacramental offering command read | `GET /api/app/sacramental-scheduling/offerings/command?request_id=` | LOCAL_TESTED |
| Sacramental request command read | `GET /api/app/sacramental-scheduling/requests/command?request_id=` | LOCAL_TESTED |
| Sacramental preparation command read | `GET /api/app/sacramental-scheduling/preparation/command?request_id=` | LOCAL_TESTED |
| Sacramental offer command read | `GET /api/app/sacramental-scheduling/offers/command?request_id=` | LOCAL_TESTED |
| Sacramental acceptance command read | `GET /api/app/sacramental-scheduling/accept/command?request_id=` | LOCAL_TESTED |
| Tribunal case command read | `GET /api/app/tribunal/cases/command?request_id=` | LOCAL_TESTED |
| Tribunal grant command read | `GET /api/app/tribunal/grants/command?request_id=` | LOCAL_TESTED |
| Tribunal document command read | `GET /api/app/tribunal/documents/command?request_id=` | LOCAL_TESTED |
| Tribunal status command read | `GET /api/app/tribunal/events/command?request_id=` | LOCAL_TESTED |
| Translation source command read | `GET /api/app/translation/sources/command?request_id=` | LOCAL_TESTED |
| Translation project command read | `GET /api/app/translation/projects/command?request_id=` | LOCAL_TESTED |
| Translation term command read | `GET /api/app/translation/terms/command?request_id=` | LOCAL_TESTED |
| Translation issue command read | `GET /api/app/translation/issues/command?request_id=` | LOCAL_TESTED |
| Translation resolve command read | `GET /api/app/translation/resolve/command?request_id=` | LOCAL_TESTED |
| Healthcare project command read | `GET /api/app/healthcare-ethics/projects/command?request_id=` | LOCAL_TESTED |
| Healthcare directive command read | `GET /api/app/healthcare-ethics/directives/command?request_id=` | LOCAL_TESTED |
| Healthcare finding command read | `GET /api/app/healthcare-ethics/findings/command?request_id=` | LOCAL_TESTED |
| Formation topic command read | `GET /api/app/ocia/topics/command?request_id=` | LOCAL_TESTED |
| OCIA program command read | `GET /api/app/ocia/programs/command?request_id=` | LOCAL_TESTED |
| Formation plan command read | `GET /api/app/ocia/plans/command?request_id=` | LOCAL_TESTED |
| OCIA inquiry command read | `GET /api/app/ocia/inquiries/command?request_id=` | LOCAL_TESTED |
| Assistance triage request command read | `GET /api/app/assistance-triage/requests/command?request_id=` | LOCAL_TESTED |
| Assistance ministry command read | `GET /api/app/assistance-triage/ministries/command?request_id=` | LOCAL_TESTED |
| Assistance decision command read | `GET /api/app/assistance-triage/decisions/command?request_id=` | LOCAL_TESTED |
| Assistance referral command read | `GET /api/app/assistance-triage/referrals/command?request_id=` | LOCAL_TESTED |
| Assistance referral approval command read | `GET /api/app/assistance-triage/referrals/decide/command?request_id=` | LOCAL_TESTED |
| Accessibility profile command read | `GET /api/app/disability-accommodation/profiles/command?request_id=` | LOCAL_TESTED |
| Accommodation request command read | `GET /api/app/disability-accommodation/requests/command?request_id=` | LOCAL_TESTED |
| Accommodation plan command read | `GET /api/app/disability-accommodation/plans/command?request_id=` | LOCAL_TESTED |
| Accommodation appeal command read | `GET /api/app/disability-accommodation/appeals/command?request_id=` | LOCAL_TESTED |
| Adapted resource command read | `GET /api/app/disability-accommodation/resources/command?request_id=` | LOCAL_TESTED |
| Designated fund command read | `GET /api/app/financial-integrity/funds/command?request_id=` | LOCAL_TESTED |
| Financial import batch command read | `GET /api/app/financial-integrity/batches/command?request_id=` | LOCAL_TESTED |
| Financial report command read | `GET /api/app/financial-integrity/reports/command?request_id=` | LOCAL_TESTED |
| Financial anomaly command read | `GET /api/app/financial-integrity/anomalies/command?request_id=` | LOCAL_TESTED |
| Financial resolution command read | `GET /api/app/financial-integrity/anomalies/resolve/command?request_id=` | LOCAL_TESTED |
| Ecumenical project command read | `GET /api/app/ecumenical-research/projects/command?request_id=` | LOCAL_TESTED |
| Ecumenical source command read | `GET /api/app/ecumenical-research/sources/command?request_id=` | LOCAL_TESTED |
| Ecumenical review command read | `GET /api/app/ecumenical-research/reviews/command?request_id=` | LOCAL_TESTED |
| AI literacy course command read | `GET /api/app/ai-literacy/courses/command?request_id=` | LOCAL_TESTED |
| AI literacy lesson command read | `GET /api/app/ai-literacy/lessons/command?request_id=` | LOCAL_TESTED |
| AI literacy exercise command read | `GET /api/app/ai-literacy/exercises/command?request_id=` | LOCAL_TESTED |
| AI literacy attempt command read | `GET /api/app/ai-literacy/attempts/command?request_id=` | LOCAL_TESTED |
| Institute registration command read | `GET /api/app/institute-knowledge/institutes/command?request_id=` | LOCAL_TESTED |
| Archive collection command read | `GET /api/app/institute-knowledge/collections/command?request_id=` | LOCAL_TESTED |
| Public archive record command read | `GET /api/app/institute-knowledge/records/command?request_id=` | LOCAL_TESTED |
| Restricted archive record command read | `GET /api/app/institute-knowledge/records/restricted/command?request_id=` | LOCAL_TESTED |
| Contribution command read | `GET /api/app/institute-knowledge/contributions/command?request_id=` | LOCAL_TESTED |
| Preservation command read | `GET /api/app/institute-knowledge/preservation/command?request_id=` | LOCAL_TESTED |
| Crisis report command read | `GET /api/app/crisis-coordination/reports/command?request_id=` | LOCAL_TESTED |
| Incident command read | `GET /api/app/crisis-coordination/incidents/command?request_id=` | LOCAL_TESTED |
| Alert command read | `GET /api/app/crisis-coordination/alerts/command?request_id=` | LOCAL_TESTED |
| Task command read | `GET /api/app/crisis-coordination/tasks/command?request_id=` | LOCAL_TESTED |
| Office command read | `GET /api/app/clergy-office/offices/command?request_id=` | LOCAL_TESTED |
| Appointment command read | `GET /api/app/clergy-office/appointments/command?request_id=` | LOCAL_TESTED |
| Offer command read | `GET /api/app/clergy-office/offers/command?request_id=` | LOCAL_TESTED |
| Accept command read | `GET /api/app/clergy-office/accept/command?request_id=` | LOCAL_TESTED |
| Correspondence command read | `GET /api/app/clergy-office/correspondence/command?request_id=` | LOCAL_TESTED |
| Draft command read | `GET /api/app/clergy-office/drafts/command?request_id=` | LOCAL_TESTED |
| Office task command read | `GET /api/app/clergy-office/tasks/command?request_id=` | LOCAL_TESTED |
| Program command read | `GET /api/app/seminary-formation/programs/command?request_id=` | LOCAL_TESTED |
| Enrollment command read | `GET /api/app/seminary-formation/enrollments/command?request_id=` | LOCAL_TESTED |
| Module command read | `GET /api/app/seminary-formation/modules/command?request_id=` | LOCAL_TESTED |
| Assignment command read | `GET /api/app/seminary-formation/assignments/command?request_id=` | LOCAL_TESTED |
| Submission command read | `GET /api/app/seminary-formation/submissions/command?request_id=` | LOCAL_TESTED |
| Review command read | `GET /api/app/seminary-formation/reviews/command?request_id=` | LOCAL_TESTED |
| Resource command read | `GET /api/app/seminary-formation/resources/command?request_id=` | LOCAL_TESTED |
| Archive command read | `GET /api/app/archive-verification/archives/command?request_id=` | LOCAL_TESTED |
| Document command read | `GET /api/app/archive-verification/documents/command?request_id=` | LOCAL_TESTED |
| Segment command read | `GET /api/app/archive-verification/segments/command?request_id=` | LOCAL_TESTED |
| Verification command read | `GET /api/app/archive-verification/verify/command?request_id=` | LOCAL_TESTED |
| Inconsistency command read | `GET /api/app/archive-verification/inconsistencies/command?request_id=` | LOCAL_TESTED |
| Classification command read | `GET /api/app/archive-verification/classify/command?request_id=` | LOCAL_TESTED |
| Heritage site command read | `GET /api/app/heritage-preservation/sites/command?request_id=` | LOCAL_TESTED |
| Heritage artifact command read | `GET /api/app/heritage-preservation/artifacts/command?request_id=` | LOCAL_TESTED |
| Heritage need command read | `GET /api/app/heritage-preservation/needs/command?request_id=` | LOCAL_TESTED |
| Heritage transition command read | `GET /api/app/heritage-preservation/transition/command?request_id=` | LOCAL_TESTED |
| Heritage inventory command read | `GET /api/app/heritage-preservation/inventories/command?request_id=` | LOCAL_TESTED |
| Heritage entry command read | `GET /api/app/heritage-preservation/entries/command?request_id=` | LOCAL_TESTED |
| Curial matter command read | `GET /api/app/curial-drafting/matters/command?request_id=` | LOCAL_TESTED |
| Curial draft command read | `GET /api/app/curial-drafting/drafts/command?request_id=` | LOCAL_TESTED |
| Curial revision command read | `GET /api/app/curial-drafting/revisions/command?request_id=` | LOCAL_TESTED |
| Curial precedent command read | `GET /api/app/curial-drafting/precedents/command?request_id=` | LOCAL_TESTED |
| Curial finding command read | `GET /api/app/curial-drafting/findings/command?request_id=` | LOCAL_TESTED |
| Curial resolution command read | `GET /api/app/curial-drafting/resolve/command?request_id=` | LOCAL_TESTED |
| Archive rights work command read | `GET /api/app/archive-rights/works/command?request_id=` | LOCAL_TESTED |
| Archive rights assertion command read | `GET /api/app/archive-rights/assertions/command?request_id=` | LOCAL_TESTED |
| Archive rights evidence command read | `GET /api/app/archive-rights/evidence/command?request_id=` | LOCAL_TESTED |
| Archive rights review command read | `GET /api/app/archive-rights/review/command?request_id=` | LOCAL_TESTED |
| Archive rights permission command read | `GET /api/app/archive-rights/permissions/command?request_id=` | LOCAL_TESTED |
| Archive rights message command read | `GET /api/app/archive-rights/messages/command?request_id=` | LOCAL_TESTED |
| Archive rights decision command read | `GET /api/app/archive-rights/decide/command?request_id=` | LOCAL_TESTED |
| Archive rights license command read | `GET /api/app/archive-rights/licenses/command?request_id=` | LOCAL_TESTED |
| Archive rights term command read | `GET /api/app/archive-rights/terms/command?request_id=` | LOCAL_TESTED |
| Archive rights use-check command read | `GET /api/app/archive-rights/checks/command?request_id=` | LOCAL_TESTED |
| Appointment dossier command read | `GET /api/app/appointment-dossiers/dossiers/command?request_id=` | LOCAL_TESTED |
| Appointment document command read | `GET /api/app/appointment-dossiers/documents/command?request_id=` | LOCAL_TESTED |
| Appointment grant command read | `GET /api/app/appointment-dossiers/grants/command?request_id=` | LOCAL_TESTED |
| Appointment requirement set command read | `GET /api/app/appointment-dossiers/requirement-sets/command?request_id=` | LOCAL_TESTED |
| Appointment finding command read | `GET /api/app/appointment-dossiers/findings/command?request_id=` | LOCAL_TESTED |
| Appointment stage command read | `GET /api/app/appointment-dossiers/stages/command?request_id=` | LOCAL_TESTED |
| Appointment transition command read | `GET /api/app/appointment-dossiers/transitions/command?request_id=` | LOCAL_TESTED |
| Synodal consultation command read | `GET /api/app/synodal-consultation/consultations/command?request_id=` | LOCAL_TESTED |
| Synodal grant command read | `GET /api/app/synodal-consultation/grants/command?request_id=` | LOCAL_TESTED |
| Synodal response command read | `GET /api/app/synodal-consultation/responses/command?request_id=` | LOCAL_TESTED |
| Synodal withdrawal command read | `GET /api/app/synodal-consultation/withdraw/command?request_id=` | LOCAL_TESTED |
| Synodal material command read | `GET /api/app/synodal-consultation/materials/command?request_id=` | LOCAL_TESTED |
| Synodal progress command read | `GET /api/app/synodal-consultation/progress/command?request_id=` | LOCAL_TESTED |
| Synodal synthesis command read | `GET /api/app/synodal-consultation/synthesis/command?request_id=` | LOCAL_TESTED |
| Synodal approval command read | `GET /api/app/synodal-consultation/approve/command?request_id=` | LOCAL_TESTED |
| Canon source command read | `GET /api/app/canon-law/sources/command?request_id=` | LOCAL_TESTED |
| Canon provision command read | `GET /api/app/canon-law/provisions/command?request_id=` | LOCAL_TESTED |
| Canon search command read | `GET /api/app/canon-law/search/command?request_id=` | LOCAL_TESTED |
| Canon licensed decision command read | `GET /api/app/canon-law/jurisprudence/command?request_id=` | LOCAL_TESTED |
| Canon matter command read | `GET /api/app/canon-law/matters/command?request_id=` | LOCAL_TESTED |
| Canon flag command read | `GET /api/app/canon-law/flags/command?request_id=` | LOCAL_TESTED |
| Canon disposition command read | `GET /api/app/canon-law/dispose/command?request_id=` | LOCAL_TESTED |
| Homily edition command read | `GET /api/app/homily-research/editions/command?request_id=` | LOCAL_TESTED |
| Homily passage command read | `GET /api/app/homily-research/passages/command?request_id=` | LOCAL_TESTED |
| Homily work command read | `GET /api/app/homily-research/works/command?request_id=` | LOCAL_TESTED |
| Homily patristic command read | `GET /api/app/homily-research/patristic-passages/command?request_id=` | LOCAL_TESTED |
| Homily context command read | `GET /api/app/homily-research/context/command?request_id=` | LOCAL_TESTED |
| Homily packet command read | `GET /api/app/homily-research/packets/command?request_id=` | LOCAL_TESTED |
| Liturgy norm command read | `GET /api/app/liturgical-rubrics/norms/command?request_id=` | LOCAL_TESTED |
| Liturgy passage command read | `GET /api/app/liturgical-rubrics/passages/command?request_id=` | LOCAL_TESTED |
| Liturgy applicability command read | `GET /api/app/liturgical-rubrics/applicability/command?request_id=` | LOCAL_TESTED |
| Liturgy confirmation command read | `GET /api/app/liturgical-rubrics/confirm/command?request_id=` | LOCAL_TESTED |
| Liturgy plan command read | `GET /api/app/liturgical-rubrics/plans/command?request_id=` | LOCAL_TESTED |
| Liturgy item command read | `GET /api/app/liturgical-rubrics/items/command?request_id=` | LOCAL_TESTED |
| Liturgy approval command read | `GET /api/app/liturgical-rubrics/approve/command?request_id=` | LOCAL_TESTED |
| Sacred music work command read | `GET /api/app/sacred-music/works/command?request_id=` | LOCAL_TESTED |
| Sacred music plan command read | `GET /api/app/sacred-music/plans/command?request_id=` | LOCAL_TESTED |
| Sacred music resource command read | `GET /api/app/sacred-music/resources/command?request_id=` | LOCAL_TESTED |
| Sacred music ensemble command read | `GET /api/app/sacred-music/ensembles/command?request_id=` | LOCAL_TESTED |
| Sacred music rehearsal command read | `GET /api/app/sacred-music/rehearsals/command?request_id=` | LOCAL_TESTED |
| Formation journal entry command read | `GET /api/app/formation-journal/entries/command?request_id=` | LOCAL_TESTED |
| Formation journal seal command read | `GET /api/app/formation-journal/seal/command?request_id=` | LOCAL_TESTED |
| Formation journal reading command read | `GET /api/app/formation-journal/reading/command?request_id=` | LOCAL_TESTED |
| Formation journal progress command read | `GET /api/app/formation-journal/progress/command?request_id=` | LOCAL_TESTED |
| Formation journal goal command read | `GET /api/app/formation-journal/goals/command?request_id=` | LOCAL_TESTED |
| Formation journal check-in command read | `GET /api/app/formation-journal/checkins/command?request_id=` | LOCAL_TESTED |
| Formation journal status command read | `GET /api/app/formation-journal/status/command?request_id=` | LOCAL_TESTED |
| Evangelization resource command read | `GET /api/app/evangelization/resources/command?request_id=` | LOCAL_TESTED |
| Evangelization question command read | `GET /api/app/evangelization/questions/command?request_id=` | LOCAL_TESTED |
| Evangelization packet command read | `GET /api/app/evangelization/packets/command?request_id=` | LOCAL_TESTED |
| Evangelization publish command read | `GET /api/app/evangelization/publish/command?request_id=` | LOCAL_TESTED |
| Evangelization contact command read | `GET /api/app/evangelization/contacts/command?request_id=` | LOCAL_TESTED |
| Evangelization referral command read | `GET /api/app/evangelization/referrals/command?request_id=` | LOCAL_TESTED |
| Vocation path command read | `GET /api/app/vocation-resources/paths/command?request_id=` | LOCAL_TESTED |
| Vocation community command read | `GET /api/app/vocation-resources/communities/command?request_id=` | LOCAL_TESTED |
| Vocation director command read | `GET /api/app/vocation-resources/directors/command?request_id=` | LOCAL_TESTED |
| Vocation inquiry command read | `GET /api/app/vocation-resources/inquiries/command?request_id=` | LOCAL_TESTED |
| Vocation acknowledgment command read | `GET /api/app/vocation-resources/acknowledge/command?request_id=` | LOCAL_TESTED |
| Adoration schedule command read | `GET /api/app/adoration-scheduler/schedules/command?request_id=` | LOCAL_TESTED |
| Adoration reservation command read | `GET /api/app/adoration-scheduler/commitments/command?request_id=` | LOCAL_TESTED |
| Adoration preference command read | `GET /api/app/adoration-scheduler/preferences/command?request_id=` | LOCAL_TESTED |
| Adoration reminder command read | `GET /api/app/adoration-scheduler/reminders/command?request_id=` | LOCAL_TESTED |
| Adoration substitute command read | `GET /api/app/adoration-scheduler/substitutes/command?request_id=` | LOCAL_TESTED |
| Adoration acceptance command read | `GET /api/app/adoration-scheduler/offers/command?request_id=` | LOCAL_TESTED |
| Facilities report command read | `GET /api/app/facilities-management/reports/command?request_id=` | LOCAL_TESTED |
| Facilities work order command read | `GET /api/app/facilities-management/work-orders/command?request_id=` | LOCAL_TESTED |
| Facilities transition command read | `GET /api/app/facilities-management/transitions/command?request_id=` | LOCAL_TESTED |
| Facilities meter command read | `GET /api/app/facilities-management/meters/command?request_id=` | LOCAL_TESTED |
| Facilities reading command read | `GET /api/app/facilities-management/readings/command?request_id=` | LOCAL_TESTED |
| Manuscript work command read | `GET /api/app/manuscript-transcription/works/command?request_id=` | LOCAL_TESTED |
| Reunion RSVP open list | `GET /api/app/family/reunions/rsvps/open` | LOCAL_TESTED |
| Pastoral request event open list | `GET /api/app/offertory/pastoral-request-events/open` | LOCAL_TESTED |
| Taxonomy category open list | `GET /api/app/parish-assistance/taxonomy/categories/open` | LOCAL_TESTED |
| Pastoral resource event open list | `GET /api/app/offertory/pastoral-resource-events/open` | LOCAL_TESTED |
| Travel visit event open list | `GET /api/app/offertory/travel-visit-events/open` | LOCAL_TESTED |
| Instruction step open list | `GET /api/app/artisan/instructions/steps/open` | LOCAL_TESTED |
| Pastoral escalation open list | `GET /api/app/offertory/pastoral-escalations/open` | LOCAL_TESTED |
| Synod theme open list | `GET /api/app/synodal-consultation/themes/open` | LOCAL_TESTED |
| Vault version open list | `GET /api/app/vault/versions/open` | LOCAL_TESTED |
| Parish assignment open list | `GET /api/app/parish-assistance/assignments/open` | LOCAL_TESTED |
| Translation segment open list | `GET /api/app/translation/segments/open` | LOCAL_TESTED |
| Parish appointment open list | `GET /api/app/parish-assistance/appointments/open` | LOCAL_TESTED |
| Pastoral resource open list | `GET /api/app/offertory/pastoral-resources/open` | LOCAL_TESTED |
| Pastoral request open list | `GET /api/app/offertory/pastoral-requests/open` | LOCAL_TESTED |
| Vault document open list | `GET /api/app/vault/documents/open` | LOCAL_TESTED |
| Taxonomy version open list | `GET /api/app/parish-assistance/taxonomy/open` | LOCAL_TESTED |
| Translation project open list | `GET /api/app/translation/projects/open` | LOCAL_TESTED |
| Instruction pack open list | `GET /api/app/artisan/instructions/open` | LOCAL_TESTED |
| Artisan profile open list | `GET /api/app/artisan/profile/open` | LOCAL_TESTED |
| Coordinated session open list | `GET /api/app/rosary/coordinated-sessions/open` | LOCAL_TESTED |
| Vault membership open list | `GET /api/app/vault/memberships/open` | LOCAL_TESTED |
| Volunteer signup open list | `GET /api/app/myworks/volunteer-signups/open` | LOCAL_TESTED |
| Accommodation plan open list | `GET /api/app/disability-accommodation/plans/open` | LOCAL_TESTED |
| Rosary participation open list | `GET /api/app/rosary/coordinated-sessions/participations/open` | LOCAL_TESTED |
| Vault approval open list | `GET /api/app/vault/approvals/open` | LOCAL_TESTED |
| Facilities transition open list | `GET /api/app/facilities-management/transitions/open` | LOCAL_TESTED |
| Facilities work order open list | `GET /api/app/facilities-management/work-orders/open` | LOCAL_TESTED |
| Family membership open list | `GET /api/app/family/memberships/open` | LOCAL_TESTED |
| Dossier document open list | `GET /api/app/appointment-dossiers/documents/open` | LOCAL_TESTED |
| Archive verification review open list | `GET /api/app/archive-verification/reviews/open` | LOCAL_TESTED |
| Heritage transition open list | `GET /api/app/heritage-preservation/transitions/open` | LOCAL_TESTED |
| Vault archive open list | `GET /api/app/vault/archives/open` | LOCAL_TESTED |
| Artisan schedule change open list | `GET /api/app/artisan/schedules/changes/open` | LOCAL_TESTED |
| Clergy time offer open list | `GET /api/app/clergy-office/offers/open` | LOCAL_TESTED |
| Sacramental offer open list | `GET /api/app/sacramental-scheduling/offers/open` | LOCAL_TESTED |
| Triage decision open list | `GET /api/app/assistance-triage/decisions/open` | LOCAL_TESTED |
| Ecumenical review open list | `GET /api/app/ecumenical-research/reviews/open` | LOCAL_TESTED |
| Formation submission open list | `GET /api/app/seminary-formation/submissions/open` | LOCAL_TESTED |
| Healthcare ethics finding open list | `GET /api/app/healthcare-ethics/findings/open` | LOCAL_TESTED |
| Fact review open list | `GET /api/app/fact-checker/reviews/open` | LOCAL_TESTED |
| Clergy draft open list | `GET /api/app/clergy-office/drafts/open` | LOCAL_TESTED |
| Safeguarding referral open list | `GET /api/app/safeguarding/referrals/open` | LOCAL_TESTED |
| Research packet open list | `GET /api/app/evangelization/packets/open` | LOCAL_TESTED |
| Formation review open list | `GET /api/app/seminary-formation/reviews/open` | LOCAL_TESTED |
| Participating church open list | `GET /api/app/myworks/participating-churches/open` | LOCAL_TESTED |
| Testimony open list | `GET /api/app/myworks/testimonies/open` | LOCAL_TESTED |
| Memorial campaign open list | `GET /api/app/rosary/memorial-campaigns/open` | LOCAL_TESTED |
| Catalog upload open list | `GET /api/app/catalog/uploads/open` | LOCAL_TESTED |
| Review decision open list | `GET /api/app/catalog/review-decisions/open` | LOCAL_TESTED |
| Compliance assessment open list | `GET /api/app/catalog/compliance-assessments/open` | LOCAL_TESTED |
| Parish post open list | `GET /api/app/offertory/parish-posts/open` | LOCAL_TESTED |
| Suggestion open list | `GET /api/app/catalog/suggestions/open` | LOCAL_TESTED |
| Asset observation open list | `GET /api/app/catalog/observations/open` | LOCAL_TESTED |
| Service time open list | `GET /api/app/offertory/service-times/open` | LOCAL_TESTED |
| Annual statement open list | `GET /api/app/offertory/annual-statements/open` | LOCAL_TESTED |
| Provider event open list | `GET /api/app/offertory/provider-events/open` | LOCAL_TESTED |
| Settlement run open list | `GET /api/app/offertory/settlement-runs/open` | LOCAL_TESTED |
| Publisher grant open list | `GET /api/app/offertory/publisher-grants/open` | LOCAL_TESTED |
| Donation refund open list | `GET /api/app/offertory/donation-refunds/open` | LOCAL_TESTED |
| Group membership open list | `GET /api/app/rosary/groups/memberships/open` | LOCAL_TESTED |
| Staff export open list | `GET /api/app/orders/staff/audit/open` | LOCAL_TESTED |
| Refund request open list | `GET /api/app/orders/refunds/open` | LOCAL_TESTED |
| Support case open list | `GET /api/app/orders/support-cases/records/open` | LOCAL_TESTED |
| Configuration quote open list | `GET /api/app/cart/controls/quotes/open` | LOCAL_TESTED |
| Customer order snapshot open list | `GET /api/app/orders/snapshots/open` | LOCAL_TESTED |
| Routing proposal open list | `GET /api/app/parish-assistance/routing-proposals/open` | LOCAL_TESTED |
| Responder disposition open list | `GET /api/app/parish-assistance/dispositions/open` | LOCAL_TESTED |
| Support message open list | `GET /api/app/orders/support-cases/messages/open` | LOCAL_TESTED |
| Order confirmation open list | `GET /api/app/orders/confirmations/open` | LOCAL_TESTED |
| Checkout context open list | `GET /api/app/orders/checkout-contexts/open` | LOCAL_TESTED |
| Pastoral role grant open list | `GET /api/app/offertory/pastoral-role-grants/open` | LOCAL_TESTED |
| Independent arrangement open list | `GET /api/app/artisan/independent-arrangements/open` | LOCAL_TESTED |
| Donor support open list | `GET /api/app/offertory/support-cases/open` | LOCAL_TESTED |
| Privacy incident open list | `GET /api/app/artisan/privacy-incidents/open` | LOCAL_TESTED |
| Verified responder open list | `GET /api/app/parish-assistance/verified-responders/open` | LOCAL_TESTED |
| Responder credential open list | `GET /api/app/parish-assistance/credentials/open` | LOCAL_TESTED |
| Parish notice open list | `GET /api/app/parish-assistance/notifications/open` | LOCAL_TESTED |
| Reminder job open list | `GET /api/app/rosary/reminders/open` | LOCAL_TESTED |
| Rosary capability open list | `GET /api/app/rosary/capabilities/open` | LOCAL_TESTED |
| Sandbox order open list | `GET /api/app/artisan/artifacts/sandbox-orders/open` | LOCAL_TESTED |
| Recording preview open list | `GET /api/app/family/tv/rooms/recording-preview/open` | LOCAL_TESTED |
| Charity gift preview open list | `GET /api/app/myworks/charity-gifts/open` | LOCAL_TESTED |
| Volunteer review open list | `GET /api/app/myworks/volunteer-reviews/open` | LOCAL_TESTED |
| TV media grant open list | `GET /api/app/family/tv/media/grants/open` | LOCAL_TESTED |
| Artisan catalog draft open list | `GET /api/app/artisan/artifacts/publications/open` | LOCAL_TESTED |
| Artisan artifact open list | `GET /api/app/artisan/artifacts/open` | LOCAL_TESTED |
| MyWorks profile open list | `GET /api/app/myworks/profile/open` | LOCAL_TESTED |
| Artisan agreement open list | `GET /api/app/artisan/agreements/open` | LOCAL_TESTED |
| Family relationship open list | `GET /api/app/family/relationships/open` | LOCAL_TESTED |
| Family person open list | `GET /api/app/family/people/open` | LOCAL_TESTED |
| Organization role open list | `GET /api/app/rosary/organizations/grants/open` | LOCAL_TESTED |
| Artisan profile open list | `GET /api/app/artisan/participants/open` | LOCAL_TESTED |
| Rosary account open list | `GET /api/app/rosary/accounts/open` | LOCAL_TESTED |
| Assistance delegation open list | `GET /api/app/parish-assistance/delegations/open` | LOCAL_TESTED |
| Video access grant open list | `GET /api/app/artisan/videos/grants/open` | LOCAL_TESTED |
| Instructional video open list | `GET /api/app/artisan/videos/open` | LOCAL_TESTED |
| Rollback smoke open list | `GET /api/app/ops-health/rollback-smoke/open` | LOCAL_TESTED |
| Health snapshot open list | `GET /api/app/ops-health/snapshots/open` | LOCAL_TESTED |
| Directory parish open list | `GET /api/app/offertory/parishes/open` | LOCAL_TESTED |
| Policy record open list | `GET /api/app/offertory/policy-records/open` | LOCAL_TESTED |
| Recurring plan open list | `GET /api/app/offertory/recurring-plans/open` | LOCAL_TESTED |
| Memorial gift open list | `GET /api/app/offertory/memorial-gifts/open` | LOCAL_TESTED |
| Donation intent open list | `GET /api/app/offertory/donation-intents/open` | LOCAL_TESTED |
| Travel visit open list | `GET /api/app/offertory/travel-visits/open` | LOCAL_TESTED |
| Parish category open list | `GET /api/app/parish-assistance/categories/open` | LOCAL_TESTED |
| Pastoral request open list | `GET /api/app/myworks/requests/open` | LOCAL_TESTED |
| Verified church open list | `GET /api/app/myworks/churches/open` | LOCAL_TESTED |
| Private prayer intention open list | `GET /api/app/myworks/intentions/open` | LOCAL_TESTED |
| Educational resource open list | `GET /api/app/myworks/resources/open` | LOCAL_TESTED |
| Parish assistance request open list | `GET /api/app/parish-assistance/requests/open` | LOCAL_TESTED |
| Rosary prayer session open list | `GET /api/app/rosary/prayer-sessions/open` | LOCAL_TESTED |
| Reunion vote open list | `GET /api/app/family/reunions/votes/open` | LOCAL_TESTED |
| Reunion location open list | `GET /api/app/family/reunions/locations/open` | LOCAL_TESTED |
| Family RSVP open list | `GET /api/app/family/rsvp/open` | LOCAL_TESTED |
| TV caption open list | `GET /api/app/family/tv/rooms/captions/open` | LOCAL_TESTED |
| Technology offering open list | `GET /api/app/technology-offerings/open` | LOCAL_TESTED |
| Review escalation open list | `GET /api/app/orders/review-escalations/open` | LOCAL_TESTED |
| Order shipment open list | `GET /api/app/orders/shipments/open` | LOCAL_TESTED |
| Return review open list | `GET /api/app/orders/return-reviews/open` | LOCAL_TESTED |
| Adoration reminder open list | `GET /api/app/adoration-scheduler/reminders/open` | LOCAL_TESTED |
| Vocation director open list | `GET /api/app/vocation-resources/directors/open` | LOCAL_TESTED |
| Assistance referral open list | `GET /api/app/evangelization/referrals/open` | LOCAL_TESTED |
| Pastoral contact open list | `GET /api/app/evangelization/contacts/open` | LOCAL_TESTED |
| Appointment grant open list | `GET /api/app/appointment-dossiers/grants/open` | LOCAL_TESTED |
| Appointment dossier open list | `GET /api/app/appointment-dossiers/dossiers/open` | LOCAL_TESTED |
| Verification check open list | `GET /api/app/verified/checks/open` | LOCAL_TESTED |
| Contractor application open list | `GET /api/app/contractor/applications/open` | LOCAL_TESTED |
| Publication target open list | `GET /api/app/orders/boundaries/publication-targets/open` | LOCAL_TESTED |
| Delay notice open list | `GET /api/app/orders/delays/open` | LOCAL_TESTED |
| Quote proof open list | `GET /api/app/orders/proofs/open` | LOCAL_TESTED |
| Sandbox checkout open list | `GET /api/app/checkouts/open` | LOCAL_TESTED |
| Family reunion expense open list | `GET /api/app/family/reunions/expenses/open` | LOCAL_TESTED |
| Cart switch check open list | `GET /api/app/cart/switch/checks/open` | LOCAL_TESTED |
| Artisan recognition open list | `GET /api/app/artisan/recognitions/open` | LOCAL_TESTED |
| Artisan portfolio open list | `GET /api/app/artisan/portfolio/open` | LOCAL_TESTED |
| Artisan benefits resource open list | `GET /api/app/artisan/benefits/open` | LOCAL_TESTED |
| Artisan benefits referral open list | `GET /api/app/artisan/benefits/referrals/open` | LOCAL_TESTED |
| Artisan support grant open list | `GET /api/app/artisan/support-grants/open` | LOCAL_TESTED |
| Artisan support message open list | `GET /api/app/artisan/support-messages/open` | LOCAL_TESTED |
| Artisan earnings open list | `GET /api/app/artisan/earnings/open` | LOCAL_TESTED |
| Artisan assignment template open list | `GET /api/app/artisan/templates/open` | LOCAL_TESTED |
| Artisan material reservation open list | `GET /api/app/artisan/materials/open` | LOCAL_TESTED |
| Artisan privacy incident open list | `GET /api/app/artisan/incidents/open` | LOCAL_TESTED |
| Artisan settlement reconciliation open list | `GET /api/app/artisan/settlements/open` | LOCAL_TESTED |
| Artisan work progress open list | `GET /api/app/artisan/progress/open` | LOCAL_TESTED |
| Artisan assignment offer open list | `GET /api/app/artisan/assignments/open` | LOCAL_TESTED |
| Artisan time entry open list | `GET /api/app/artisan/times/open` | LOCAL_TESTED |
| Artisan submission received open list | `GET /api/app/artisan/submissions/open` | LOCAL_TESTED |
| Artisan help request open list | `GET /api/app/artisan/helps/open` | LOCAL_TESTED |
| Artisan schedule open list | `GET /api/app/artisan/schedules/open` | LOCAL_TESTED |
| Artisan ability link open list | `GET /api/app/artisan/abilities/open` | LOCAL_TESTED |
| Artisan skills program open list | `GET /api/app/artisan/skills/programs/open` | LOCAL_TESTED |
| Artisan skills enrollment open list | `GET /api/app/artisan/skills/enrollments/open` | LOCAL_TESTED |
| Artisan skills module open list | `GET /api/app/artisan/skills/modules/open` | LOCAL_TESTED |
| Artisan skills progress open list | `GET /api/app/artisan/skills/progress/open` | LOCAL_TESTED |
| Artisan skill assessment open list | `GET /api/app/artisan/assessments/open` | LOCAL_TESTED |
| Marketplace interest open list | `GET /api/app/marketplace/interests/open` | LOCAL_TESTED |
| Marketplace listing open list | `GET /api/app/marketplace/listings/open` | LOCAL_TESTED |
| Vault folder open list | `GET /api/app/vault/folders/open` | LOCAL_TESTED |
| Vault backup open list | `GET /api/app/vault/backups/open` | LOCAL_TESTED |
| Contractor storefront open list | `GET /api/app/contractor/storefronts/open` | LOCAL_TESTED |
| Contractor listing open list | `GET /api/app/contractor/listings/open` | LOCAL_TESTED |
| Contractor customization open list | `GET /api/app/contractor/customizations/open` | LOCAL_TESTED |
| Contractor availability open list | `GET /api/app/contractor/availabilities/open` | LOCAL_TESTED |
| Impersonation review open list | `GET /api/app/verified/reviews/open` | LOCAL_TESTED |
| Verified announcement open list | `GET /api/app/verified/announcements/open` | LOCAL_TESTED |
| Accessible media open list | `GET /api/app/accessibility/media/open` | LOCAL_TESTED |
| Sacramental record request open list | `GET /api/app/sacramental-records/requests/open` | LOCAL_TESTED |
| Catholic charity open list | `GET /api/app/catholic-charities/open` | LOCAL_TESTED |
| Charity program open list | `GET /api/app/catholic-charities/programs/open` | LOCAL_TESTED |
| Charity comparison open list | `GET /api/app/catholic-charities/comparisons/open` | LOCAL_TESTED |
| Charity inquiry open list | `GET /api/app/catholic-charities/inquiries/open` | LOCAL_TESTED |
| Cyber module open list | `GET /api/app/cyber-coach/modules/open` | LOCAL_TESTED |
| Cyber guidance open list | `GET /api/app/cyber-coach/guidance/open` | LOCAL_TESTED |
| Cyber check open list | `GET /api/app/cyber-coach/checks/open` | LOCAL_TESTED |
| Toolkit resource open list | `GET /api/app/support-toolkit/resources/open` | LOCAL_TESTED |
| Communication guide open list | `GET /api/app/support-toolkit/guides/open` | LOCAL_TESTED |
| Support request open list | `GET /api/app/support-toolkit/requests/open` | LOCAL_TESTED |
| Volunteer application open list | `GET /api/app/volunteer/applications/open` | LOCAL_TESTED |
| Volunteer training open list | `GET /api/app/volunteer/training/open` | LOCAL_TESTED |
| Volunteer completion open list | `GET /api/app/volunteer/completions/open` | LOCAL_TESTED |
| Volunteer notification open list | `GET /api/app/volunteer/notifications/open` | LOCAL_TESTED |
| Fact claim open list | `GET /api/app/fact-checker/claims/open` | LOCAL_TESTED |
| Authority source open list | `GET /api/app/fact-checker/sources/open` | LOCAL_TESTED |
| Ethics project open list | `GET /api/app/ethics/projects/open` | LOCAL_TESTED |
| Magisterial document open list | `GET /api/app/ethics/documents/open` | LOCAL_TESTED |
| Ethics comparison open list | `GET /api/app/ethics/comparisons/open` | LOCAL_TESTED |
| Sacrament offering open list | `GET /api/app/sacramental-scheduling/offerings/open` | LOCAL_TESTED |
| Tribunal case open list | `GET /api/app/tribunal/cases/open` | LOCAL_TESTED |
| Tribunal grant open list | `GET /api/app/tribunal/grants/open` | LOCAL_TESTED |
| Tribunal document open list | `GET /api/app/tribunal/documents/open` | LOCAL_TESTED |
| Translation source document open list | `GET /api/app/translation/sources/open` | LOCAL_TESTED |
| Terminology entry open list | `GET /api/app/translation/terms/open` | LOCAL_TESTED |
| Healthcare ethics project open list | `GET /api/app/healthcare-ethics/projects/open` | LOCAL_TESTED |
| Healthcare directive open list | `GET /api/app/healthcare-ethics/directives/open` | LOCAL_TESTED |
| Formation topic open list | `GET /api/app/ocia/topics/open` | LOCAL_TESTED |
| OCIA program open list | `GET /api/app/ocia/programs/open` | LOCAL_TESTED |
| Formation plan open list | `GET /api/app/ocia/plans/open` | LOCAL_TESTED |
| OCIA inquiry open list | `GET /api/app/ocia/inquiries/open` | LOCAL_TESTED |
| Triage request open list | `GET /api/app/assistance-triage/requests/open` | LOCAL_TESTED |
| Ministry profile open list | `GET /api/app/assistance-triage/ministries/open` | LOCAL_TESTED |
| Triage referral open list | `GET /api/app/assistance-triage/referrals/open` | LOCAL_TESTED |
| Accessibility profile open list | `GET /api/app/disability-accommodation/profiles/open` | LOCAL_TESTED |
| Accommodation request open list | `GET /api/app/disability-accommodation/requests/open` | LOCAL_TESTED |
| Adapted resource open list | `GET /api/app/disability-accommodation/resources/open` | LOCAL_TESTED |
| Financial anomaly open list | `GET /api/app/financial-integrity/anomalies/open` | LOCAL_TESTED |
| Designated fund open list | `GET /api/app/financial-integrity/funds/open` | LOCAL_TESTED |
| Ecumenical project open list | `GET /api/app/ecumenical-research/projects/open` | LOCAL_TESTED |
| Ecumenical source open list | `GET /api/app/ecumenical-research/sources/open` | LOCAL_TESTED |
| AI literacy course open list | `GET /api/app/ai-literacy/courses/open` | LOCAL_TESTED |
| AI literacy lesson open list | `GET /api/app/ai-literacy/lessons/open` | LOCAL_TESTED |
| AI literacy exercise open list | `GET /api/app/ai-literacy/exercises/open` | LOCAL_TESTED |
| AI literacy attempt open list | `GET /api/app/ai-literacy/attempts/open` | LOCAL_TESTED |
| Religious institute open list | `GET /api/app/institute-knowledge/institutes/open` | LOCAL_TESTED |
| Archive collection open list | `GET /api/app/institute-knowledge/collections/open` | LOCAL_TESTED |
| Archive record open list | `GET /api/app/institute-knowledge/records/open` | LOCAL_TESTED |
| Knowledge contribution open list | `GET /api/app/institute-knowledge/contributions/open` | LOCAL_TESTED |
| Crisis report open list | `GET /api/app/crisis-coordination/reports/open` | LOCAL_TESTED |
| Crisis alert open list | `GET /api/app/crisis-coordination/alerts/open` | LOCAL_TESTED |
| Crisis task open list | `GET /api/app/crisis-coordination/tasks/open` | LOCAL_TESTED |
| Clergy office open list | `GET /api/app/clergy-office/offices/open` | LOCAL_TESTED |
| Clergy appointment request open list | `GET /api/app/clergy-office/appointments/open` | LOCAL_TESTED |
| Clergy correspondence open list | `GET /api/app/clergy-office/correspondence/open` | LOCAL_TESTED |
| Clergy office task open list | `GET /api/app/clergy-office/tasks/open` | LOCAL_TESTED |
| Seminary program open list | `GET /api/app/seminary-formation/programs/open` | LOCAL_TESTED |
| Seminary enrollment open list | `GET /api/app/seminary-formation/enrollments/open` | LOCAL_TESTED |
| Seminary module open list | `GET /api/app/seminary-formation/modules/open` | LOCAL_TESTED |
| Seminary assignment open list | `GET /api/app/seminary-formation/assignments/open` | LOCAL_TESTED |
| Seminary resource open list | `GET /api/app/seminary-formation/resources/open` | LOCAL_TESTED |
| Ecclesiastical archive open list | `GET /api/app/archive-verification/archives/open` | LOCAL_TESTED |
| Archive document open list | `GET /api/app/archive-verification/documents/open` | LOCAL_TESTED |
| Archive segment open list | `GET /api/app/archive-verification/segments/open` | LOCAL_TESTED |
| Archive inconsistency open list | `GET /api/app/archive-verification/inconsistencies/open` | LOCAL_TESTED |
| Curial matter open list | `GET /api/app/curial-drafting/matters/open` | LOCAL_TESTED |
| Curial draft open list | `GET /api/app/curial-drafting/drafts/open` | LOCAL_TESTED |
| Curial revision open list | `GET /api/app/curial-drafting/revisions/open` | LOCAL_TESTED |
| Curial precedent open list | `GET /api/app/curial-drafting/precedents/open` | LOCAL_TESTED |
| Curial finding open list | `GET /api/app/curial-drafting/findings/open` | LOCAL_TESTED |
| Heritage site open list | `GET /api/app/heritage-preservation/sites/open` | LOCAL_TESTED |
| Heritage artifact open list | `GET /api/app/heritage-preservation/artifacts/open` | LOCAL_TESTED |
| Preservation need open list | `GET /api/app/heritage-preservation/needs/open` | LOCAL_TESTED |
| Heritage inventory open list | `GET /api/app/heritage-preservation/inventories/open` | LOCAL_TESTED |
| Heritage entry open list | `GET /api/app/heritage-preservation/entries/open` | LOCAL_TESTED |
| Archive work open list | `GET /api/app/archive-rights/works/open` | LOCAL_TESTED |
| Archive evidence open list | `GET /api/app/archive-rights/evidence/open` | LOCAL_TESTED |
| Archive permission open list | `GET /api/app/archive-rights/permissions/open` | LOCAL_TESTED |
| Archive license open list | `GET /api/app/archive-rights/licenses/open` | LOCAL_TESTED |
| Archive license term open list | `GET /api/app/archive-rights/terms/open` | LOCAL_TESTED |
| Archive use check open list | `GET /api/app/archive-rights/checks/open` | LOCAL_TESTED |
| Appointment stage open list | `GET /api/app/appointment-dossiers/stages/open` | LOCAL_TESTED |
| Appointment finding open list | `GET /api/app/appointment-dossiers/findings/open` | LOCAL_TESTED |
| Appointment requirement set open list | `GET /api/app/appointment-dossiers/requirement-sets/open` | LOCAL_TESTED |
| Synod consultation open list | `GET /api/app/synodal-consultation/consultations/open` | LOCAL_TESTED |
| Synod grant open list | `GET /api/app/synodal-consultation/grants/open` | LOCAL_TESTED |
| Synod response open list | `GET /api/app/synodal-consultation/responses/open` | LOCAL_TESTED |
| Synod material open list | `GET /api/app/synodal-consultation/materials/open` | LOCAL_TESTED |
| Synod progress open list | `GET /api/app/synodal-consultation/progress/open` | LOCAL_TESTED |
| Synod synthesis open list | `GET /api/app/synodal-consultation/synthesis/open` | LOCAL_TESTED |
| Canon source open list | `GET /api/app/canon-law/sources/open` | LOCAL_TESTED |
| Canon provision open list | `GET /api/app/canon-law/provisions/open` | LOCAL_TESTED |
| Canon search open list | `GET /api/app/canon-law/search/open` | LOCAL_TESTED |
| Canon jurisprudence open list | `GET /api/app/canon-law/jurisprudence/open` | LOCAL_TESTED |
| Canon matter open list | `GET /api/app/canon-law/matters/open` | LOCAL_TESTED |
| Canon flag open list | `GET /api/app/canon-law/flags/open` | LOCAL_TESTED |
| Homily edition open list | `GET /api/app/homily-research/editions/open` | LOCAL_TESTED |
| Homily scripture open list | `GET /api/app/homily-research/passages/open` | LOCAL_TESTED |
| Homily work open list | `GET /api/app/homily-research/works/open` | LOCAL_TESTED |
| Homily patristic open list | `GET /api/app/homily-research/patristic-passages/open` | LOCAL_TESTED |
| Homily context open list | `GET /api/app/homily-research/context/open` | LOCAL_TESTED |
| Homily packet open list | `GET /api/app/homily-research/packets/open` | LOCAL_TESTED |
| Liturgy norm open list | `GET /api/app/liturgical-rubrics/norms/open` | LOCAL_TESTED |
| Liturgy passage open list | `GET /api/app/liturgical-rubrics/passages/open` | LOCAL_TESTED |
| Liturgy applicability open list | `GET /api/app/liturgical-rubrics/applicability/open` | LOCAL_TESTED |
| Liturgy plan open list | `GET /api/app/liturgical-rubrics/plans/open` | LOCAL_TESTED |
| Liturgy item open list | `GET /api/app/liturgical-rubrics/items/open` | LOCAL_TESTED |
| Sacred music work open list | `GET /api/app/sacred-music/works/open` | LOCAL_TESTED |
| Sacred music plan open list | `GET /api/app/sacred-music/plans/open` | LOCAL_TESTED |
| Sacred music resource open list | `GET /api/app/sacred-music/resources/open` | LOCAL_TESTED |
| Sacred music ensemble open list | `GET /api/app/sacred-music/ensembles/open` | LOCAL_TESTED |
| Sacred music rehearsal open list | `GET /api/app/sacred-music/rehearsals/open` | LOCAL_TESTED |
| Formation entry open list | `GET /api/app/formation-journal/entries/open` | LOCAL_TESTED |
| Formation reading open list | `GET /api/app/formation-journal/reading/open` | LOCAL_TESTED |
| Formation progress open list | `GET /api/app/formation-journal/progress/open` | LOCAL_TESTED |
| Formation goal open list | `GET /api/app/formation-journal/goals/open` | LOCAL_TESTED |
| Formation check-in open list | `GET /api/app/formation-journal/checkins/open` | LOCAL_TESTED |
| Evangelization resource open list | `GET /api/app/evangelization/resources/open` | LOCAL_TESTED |
| Evangelization question open list | `GET /api/app/evangelization/questions/open` | LOCAL_TESTED |
| Language review open list | `GET /api/app/language-preservation/reviews/open` | LOCAL_TESTED |
| Language contribution open list | `GET /api/app/language-preservation/contributions/open` | LOCAL_TESTED |
| Language publication open list | `GET /api/app/language-preservation/publications/open` | LOCAL_TESTED |
| Language resource open list | `GET /api/app/language-preservation/resources/open` | LOCAL_TESTED |
| Manuscript translation open list | `GET /api/app/manuscript-transcription/translations/open` | LOCAL_TESTED |
| Manuscript transcription open list | `GET /api/app/manuscript-transcription/transcriptions/open` | LOCAL_TESTED |
| Manuscript page open list | `GET /api/app/manuscript-transcription/pages/open` | LOCAL_TESTED |
| Manuscript work open list | `GET /api/app/manuscript-transcription/works/open` | LOCAL_TESTED |
| Facilities report open list | `GET /api/app/facilities-management/reports/open` | LOCAL_TESTED |
| Facilities reading open list | `GET /api/app/facilities-management/readings/open` | LOCAL_TESTED |
| Facilities meter open list | `GET /api/app/facilities-management/meters/open` | LOCAL_TESTED |
| Adoration substitute open list | `GET /api/app/adoration-scheduler/substitutes/open` | LOCAL_TESTED |
| Adoration reservation open list | `GET /api/app/adoration-scheduler/commitments/open` | LOCAL_TESTED |
| Adoration preference open list | `GET /api/app/adoration-scheduler/preferences/open` | LOCAL_TESTED |
| Adoration schedule open list | `GET /api/app/adoration-scheduler/schedules/open` | LOCAL_TESTED |
| Vocation inquiry open list | `GET /api/app/vocation-resources/inquiries/open` | LOCAL_TESTED |
| Vocation community open list | `GET /api/app/vocation-resources/communities/open` | LOCAL_TESTED |
| Vocation path open list | `GET /api/app/vocation-resources/paths/open` | LOCAL_TESTED |
| Accessibility fact open list | `GET /api/app/accessibility/facts/open` | LOCAL_TESTED |
| Accessible caption open list | `GET /api/app/accessibility/captions/open` | LOCAL_TESTED |
| Accommodation request open list | `GET /api/app/accessibility/requests/open` | LOCAL_TESTED |
| Safeguarding report open list | `GET /api/app/safeguarding/reports/open` | LOCAL_TESTED |
| Safeguarding resource open list | `GET /api/app/safeguarding/resources/open` | LOCAL_TESTED |
| Sacramental custodian open list | `GET /api/app/sacramental-records/custodians/open` | LOCAL_TESTED |
| Artisan arrangement open list | `GET /api/app/artisan/independent-agreements/open` | LOCAL_TESTED |
| Artisan review open list | `GET /api/app/artisan/reviews/open` | LOCAL_TESTED |
| Artisan submission open list | `GET /api/app/artisan/submissions/open` | LOCAL_TESTED |
| Artisan time open list | `GET /api/app/artisan/times/open` | LOCAL_TESTED |
| Artisan assignment open list | `GET /api/app/artisan/assignments/open` | LOCAL_TESTED |
| Artisan workspace open read | `GET /api/app/artisan/workspace/open` | LOCAL_TESTED |
| Family space open list | `GET /api/app/family/spaces/open` | LOCAL_TESTED |
| Family household detail open read | `GET /api/app/family/household/open` | LOCAL_TESTED |
| Family household calendar open list | `GET /api/app/family/household/calendar/open` | LOCAL_TESTED |
| Family household memory open list | `GET /api/app/family/household/memories/open` | LOCAL_TESTED |
| Family household member open list | `GET /api/app/family/household/members/open` | LOCAL_TESTED |
| Family household open list | `GET /api/app/family/households/open` | LOCAL_TESTED |
| Family invitation open list | `GET /api/app/family/invitations/open` | LOCAL_TESTED |
| Family comment open list | `GET /api/app/family/comments/open` | LOCAL_TESTED |
| Family reunion open list | `GET /api/app/family/reunions/open` | LOCAL_TESTED |
| Family timeline open list | `GET /api/app/family/timelines/open` | LOCAL_TESTED |
| Family ballot open list | `GET /api/app/family/ballots/open` | LOCAL_TESTED |
| Family memorial open list | `GET /api/app/family/memorials/open` | LOCAL_TESTED |
| Family tree open list | `GET /api/app/family/tree/open` | LOCAL_TESTED |
| Family proposal open list | `GET /api/app/family/proposals/open` | LOCAL_TESTED |
| Family calendar open list | `GET /api/app/family/calendar/open` | LOCAL_TESTED |
| Family archive open list | `GET /api/app/family/archive/open` | LOCAL_TESTED |
| Family occasion open list | `GET /api/app/family/occasions/open` | LOCAL_TESTED |
| Family media open list | `GET /api/app/family/media/open` | LOCAL_TESTED |
| Health status flags | `GET /api/app/ops-health/status/flags` | LOCAL_TESTED |
| Family post open list | `GET /api/app/family/forum/open` | LOCAL_TESTED |
| Live Rosary participation list | `GET /api/app/rosary/coordinated-sessions/live` | LOCAL_TESTED |
| Rollback smoke latest | `GET /api/app/ops-health/rollback-smoke/latest` | LOCAL_TESTED |
| Health alert open list | `GET /api/app/ops-health/alerts/open` | LOCAL_TESTED |
| Vault IP open list | `GET /api/app/vault/ip/records/open?project_id=` | LOCAL_TESTED |
| Mercy opportunity open list | `GET /api/app/myworks/mercy-opportunities/open` | LOCAL_TESTED |
| Mercy opportunity read | `GET /api/app/myworks/mercy-opportunities/recorded?request_id=` | LOCAL_TESTED |
| Volunteer review read | `GET /api/app/myworks/volunteer-reviews/recorded?request_id=` | LOCAL_TESTED |
| Assistance delegation read | `GET /api/app/parish-assistance/delegations/recorded?request_id=` | LOCAL_TESTED |
| Organization role read | `GET /api/app/rosary/organizations/grants/recorded?request_id=` | LOCAL_TESTED |
| Rosary account read | `GET /api/app/rosary/accounts/recorded?request_id=` | LOCAL_TESTED |
| Participating church read | `GET /api/app/myworks/participating-churches/recorded?request_id=` | LOCAL_TESTED |
| Video access grant read | `GET /api/app/artisan/videos/grants/recorded?request_id=` | LOCAL_TESTED |
| Instructional video read | `GET /api/app/artisan/videos/recorded?request_id=` | LOCAL_TESTED |
| Live Rosary session read | `GET /api/app/rosary/coordinated-sessions/recorded?request_id=` | LOCAL_TESTED |
| Artisan profile read | `GET /api/app/artisan/profile/recorded?request_id=` | LOCAL_TESTED |
| Benefits resource read | `GET /api/app/artisan/benefits/recorded?request_id=` | LOCAL_TESTED |
| Archive permission read | `GET /api/app/archive-rights/permissions/recorded?request_id=` | LOCAL_TESTED |
| Family timeline read | `GET /api/app/family/timeline/recorded?request_id=` | LOCAL_TESTED |
| Curial finding read | `GET /api/app/curial-drafting/findings/recorded?request_id=` | LOCAL_TESTED |
| Household memory read | `GET /api/app/family/household/memories/recorded?request_id=` | LOCAL_TESTED |
| Household calendar read | `GET /api/app/family/household/calendar/recorded?request_id=` | LOCAL_TESTED |
| Verified review read | `GET /api/app/verified/reviews/recorded?request_id=` | LOCAL_TESTED |
| Verified check read | `GET /api/app/verified/checks/recorded?request_id=` | LOCAL_TESTED |
| Verified announcement read | `GET /api/app/verified/announcements/recorded?request_id=` | LOCAL_TESTED |
| Educational resource read | `GET /api/app/myworks/resources/recorded?request_id=` | LOCAL_TESTED |
| Archive rights evidence read | `GET /api/app/archive-rights/evidence/recorded?request_id=` | LOCAL_TESTED |
| Vault IP record read | `GET /api/app/vault/ip/records/recorded?request_id=` | LOCAL_TESTED |
| Parish assistance request read | `GET /api/app/parish-assistance/requests/recorded?request_id=` | LOCAL_TESTED |
| Vault backup read | `GET /api/app/vault/backups/recorded?request_id=` | LOCAL_TESTED |
| Vault folder read | `GET /api/app/vault/folders/recorded?request_id=` | LOCAL_TESTED |
| Curial revision read | `GET /api/app/curial-drafting/revisions/recorded?request_id=` | LOCAL_TESTED |
| Rollback smoke read | `GET /api/app/ops-health/rollback-smoke/recorded?request_id=` | LOCAL_TESTED |
| Health alert read | `GET /api/app/ops-health/alerts/recorded?request_id=` | LOCAL_TESTED |
| Health snapshot read | `GET /api/app/ops-health/snapshots/recorded?request_id=` | LOCAL_TESTED |
| Evangel resource read | `GET /api/app/evangelization/resources/recorded?request_id=` | LOCAL_TESTED |
| Formation check-in read | `GET /api/app/formation-journal/checkins/recorded?request_id=` | LOCAL_TESTED |
| Liturgy item read | `GET /api/app/liturgical-rubrics/items/recorded?request_id=` | LOCAL_TESTED |
| Liturgy plan read | `GET /api/app/liturgical-rubrics/plans/recorded?request_id=` | LOCAL_TESTED |
| Liturgy applicability read | `GET /api/app/liturgical-rubrics/applicability/recorded?request_id=` | LOCAL_TESTED |
| Liturgy passage read | `GET /api/app/liturgical-rubrics/passages/recorded?request_id=` | LOCAL_TESTED |
| Liturgy norm read | `GET /api/app/liturgical-rubrics/norms/recorded?request_id=` | LOCAL_TESTED |
| Homily packet read | `GET /api/app/homily-research/packets/recorded?request_id=` | LOCAL_TESTED |
| Homily context read | `GET /api/app/homily-research/context/recorded?request_id=` | LOCAL_TESTED |
| Homily patristic passage read | `GET /api/app/homily-research/patristic-passages/recorded?request_id=` | LOCAL_TESTED |
| Homily work read | `GET /api/app/homily-research/works/recorded?request_id=` | LOCAL_TESTED |
| Homily passage read | `GET /api/app/homily-research/passages/recorded?request_id=` | LOCAL_TESTED |
| Homily edition read | `GET /api/app/homily-research/editions/recorded?request_id=` | LOCAL_TESTED |
| Canon flag read | `GET /api/app/canon-law/flags/recorded?request_id=` | LOCAL_TESTED |
| Canon matter read | `GET /api/app/canon-law/matters/recorded?request_id=` | LOCAL_TESTED |
| Canon jurisprudence read | `GET /api/app/canon-law/jurisprudence/recorded?request_id=` | LOCAL_TESTED |
| Canon search read | `GET /api/app/canon-law/search/recorded?request_id=` | LOCAL_TESTED |
| Canon provision read | `GET /api/app/canon-law/provisions/recorded?request_id=` | LOCAL_TESTED |
| Canon source read | `GET /api/app/canon-law/sources/recorded?request_id=` | LOCAL_TESTED |
| Synod material read | `GET /api/app/synodal-consultation/materials/recorded?request_id=` | LOCAL_TESTED |
| Synod response read | `GET /api/app/synodal-consultation/responses/recorded?request_id=` | LOCAL_TESTED |
| Synod grant read | `GET /api/app/synodal-consultation/grants/recorded?request_id=` | LOCAL_TESTED |
| Synod consultation read | `GET /api/app/synodal-consultation/consultations/recorded?request_id=` | LOCAL_TESTED |
| Appointment requirement set read | `GET /api/app/appointment-dossiers/requirement-sets/recorded?request_id=` | LOCAL_TESTED |
| Appointment grant read | `GET /api/app/appointment-dossiers/grants/recorded?request_id=` | LOCAL_TESTED |
| Appointment dossier read | `GET /api/app/appointment-dossiers/dossiers/recorded?request_id=` | LOCAL_TESTED |
| Archive use check read | `GET /api/app/archive-rights/checks/recorded?request_id=` | LOCAL_TESTED |
| Archive license term read | `GET /api/app/archive-rights/terms/recorded?request_id=` | LOCAL_TESTED |
| Archive license read | `GET /api/app/archive-rights/licenses/recorded?request_id=` | LOCAL_TESTED |
| Archive rights work read | `GET /api/app/archive-rights/works/recorded?request_id=` | LOCAL_TESTED |
| Curial precedent read | `GET /api/app/curial-drafting/precedents/recorded?request_id=` | LOCAL_TESTED |
| Curial matter read | `GET /api/app/curial-drafting/matters/recorded?request_id=` | LOCAL_TESTED |
| Heritage inventory entry read | `GET /api/app/heritage-preservation/entries/recorded?request_id=` | LOCAL_TESTED |
| Heritage inventory read | `GET /api/app/heritage-preservation/inventories/recorded?request_id=` | LOCAL_TESTED |
| Preservation need read | `GET /api/app/heritage-preservation/needs/recorded?request_id=` | LOCAL_TESTED |
| Heritage artifact read | `GET /api/app/heritage-preservation/artifacts/recorded?request_id=` | LOCAL_TESTED |
| Heritage site read | `GET /api/app/heritage-preservation/sites/recorded?request_id=` | LOCAL_TESTED |
| Transcription segment read | `GET /api/app/archive-verification/segments/recorded?request_id=` | LOCAL_TESTED |
| Archive document read | `GET /api/app/archive-verification/documents/recorded?request_id=` | LOCAL_TESTED |
| Ecclesiastical archive read | `GET /api/app/archive-verification/archives/recorded?request_id=` | LOCAL_TESTED |
| Seminary resource read | `GET /api/app/seminary-formation/resources/recorded?request_id=` | LOCAL_TESTED |
| Seminary assignment read | `GET /api/app/seminary-formation/assignments/recorded?request_id=` | LOCAL_TESTED |
| Seminary study module read | `GET /api/app/seminary-formation/modules/recorded?request_id=` | LOCAL_TESTED |
| Seminary enrollment read | `GET /api/app/seminary-formation/enrollments/recorded?request_id=` | LOCAL_TESTED |
| Seminary program read | `GET /api/app/seminary-formation/programs/recorded?request_id=` | LOCAL_TESTED |
| Clergy office task read | `GET /api/app/clergy-office/tasks/recorded?request_id=` | LOCAL_TESTED |
| Clergy correspondence read | `GET /api/app/clergy-office/correspondence/recorded?request_id=` | LOCAL_TESTED |
| Clergy appointment read | `GET /api/app/clergy-office/appointments/recorded?request_id=` | LOCAL_TESTED |
| Clergy office read | `GET /api/app/clergy-office/offices/recorded?request_id=` | LOCAL_TESTED |
| Vocation inquiry read | `GET /api/app/vocation-resources/inquiries/recorded?request_id=` | LOCAL_TESTED |
| Vocation director read | `GET /api/app/vocation-resources/directors/recorded?request_id=` | LOCAL_TESTED |
| Religious community read | `GET /api/app/vocation-resources/communities/recorded?request_id=` | LOCAL_TESTED |
| Vocation path read | `GET /api/app/vocation-resources/paths/recorded?request_id=` | LOCAL_TESTED |
| Assistance referral read | `GET /api/app/evangelization/referrals/recorded?request_id=` | LOCAL_TESTED |
| Pastoral contact read | `GET /api/app/evangelization/contacts/recorded?request_id=` | LOCAL_TESTED |
| Evangelization question read | `GET /api/app/evangelization/questions/recorded?request_id=` | LOCAL_TESTED |
| Formation goal read | `GET /api/app/formation-journal/goals/recorded?request_id=` | LOCAL_TESTED |
| Formation reading item read | `GET /api/app/formation-journal/reading/recorded?request_id=` | LOCAL_TESTED |
| Formation journal entry read | `GET /api/app/formation-journal/entries/recorded?request_id=` | LOCAL_TESTED |
| Sacred music rehearsal read | `GET /api/app/sacred-music/rehearsals/recorded?request_id=` | LOCAL_TESTED |
| Sacred music ensemble read | `GET /api/app/sacred-music/ensembles/recorded?request_id=` | LOCAL_TESTED |
| Sacred music resource read | `GET /api/app/sacred-music/resources/recorded?request_id=` | LOCAL_TESTED |
| Sacred music plan read | `GET /api/app/sacred-music/plans/recorded?request_id=` | LOCAL_TESTED |
| Sacred music work read | `GET /api/app/sacred-music/works/recorded?request_id=` | LOCAL_TESTED |
| Accommodation request read | `GET /api/app/disability-accommodation/requests/recorded?request_id=` | LOCAL_TESTED |
| Manuscript transcription read | `GET /api/app/manuscript-transcription/transcriptions/recorded?request_id=` | LOCAL_TESTED |
| Manuscript translation read | `GET /api/app/manuscript-transcription/translations/recorded?request_id=` | LOCAL_TESTED |
| Substitute request read | `GET /api/app/adoration-scheduler/substitutes/recorded?request_id=` | LOCAL_TESTED |
| Adoration reminder read | `GET /api/app/adoration-scheduler/reminders/recorded?request_id=` | LOCAL_TESTED |
| Reminder preference read | `GET /api/app/adoration-scheduler/preferences/recorded?request_id=` | LOCAL_TESTED |
| Adoration reservation read | `GET /api/app/adoration-scheduler/commitments/recorded?request_id=` | LOCAL_TESTED |
| Adoration schedule read | `GET /api/app/adoration-scheduler/schedules/recorded?request_id=` | LOCAL_TESTED |
| Meter reading read | `GET /api/app/facilities-management/readings/recorded?request_id=` | LOCAL_TESTED |
| Meter read | `GET /api/app/facilities-management/meters/recorded?request_id=` | LOCAL_TESTED |
| Maintenance report read | `GET /api/app/facilities-management/reports/recorded?request_id=` | LOCAL_TESTED |
| Manuscript work read | `GET /api/app/manuscript-transcription/works/recorded?request_id=` | LOCAL_TESTED |
| Language contribution read | `GET /api/app/language-preservation/contributions/recorded?request_id=` | LOCAL_TESTED |
| Language resource read | `GET /api/app/language-preservation/resources/recorded?request_id=` | LOCAL_TESTED |
| Crisis report read | `GET /api/app/crisis-coordination/reports/recorded?request_id=` | LOCAL_TESTED |
| Knowledge contribution read | `GET /api/app/institute-knowledge/contributions/recorded?request_id=` | LOCAL_TESTED |
| Archive record read | `GET /api/app/institute-knowledge/records/recorded?request_id=` | LOCAL_TESTED |
| Archive collection read | `GET /api/app/institute-knowledge/collections/recorded?request_id=` | LOCAL_TESTED |
| Religious institute read | `GET /api/app/institute-knowledge/institutes/recorded?request_id=` | LOCAL_TESTED |
| Literacy attempt read | `GET /api/app/ai-literacy/attempts/recorded?request_id=` | LOCAL_TESTED |
| Literacy exercise read | `GET /api/app/ai-literacy/exercises/recorded?request_id=` | LOCAL_TESTED |
| Literacy lesson read | `GET /api/app/ai-literacy/lessons/recorded?request_id=` | LOCAL_TESTED |
| Literacy course read | `GET /api/app/ai-literacy/courses/recorded?request_id=` | LOCAL_TESTED |
| Ecumenical source read | `GET /api/app/ecumenical-research/sources/recorded?request_id=` | LOCAL_TESTED |
| Ecumenical project read | `GET /api/app/ecumenical-research/projects/recorded?request_id=` | LOCAL_TESTED |
| Financial anomaly read | `GET /api/app/financial-integrity/anomalies/recorded?request_id=` | LOCAL_TESTED |
| Designated fund read | `GET /api/app/financial-integrity/funds/recorded?request_id=` | LOCAL_TESTED |
| Adapted resource read | `GET /api/app/disability-accommodation/resources/recorded?request_id=` | LOCAL_TESTED |
| Accessibility profile read | `GET /api/app/disability-accommodation/profiles/recorded?request_id=` | LOCAL_TESTED |
| Ministry profile read | `GET /api/app/assistance-triage/ministries/recorded?request_id=` | LOCAL_TESTED |
| Assistance triage request read | `GET /api/app/assistance-triage/requests/recorded?request_id=` | LOCAL_TESTED |
| OCIA inquiry read | `GET /api/app/ocia/inquiries/recorded?request_id=` | LOCAL_TESTED |
| Formation plan read | `GET /api/app/ocia/plans/recorded?request_id=` | LOCAL_TESTED |
| OCIA program read | `GET /api/app/ocia/programs/recorded?request_id=` | LOCAL_TESTED |
| Formation topic read | `GET /api/app/ocia/topics/recorded?request_id=` | LOCAL_TESTED |
| Healthcare directive read | `GET /api/app/healthcare-ethics/directives/recorded?request_id=` | LOCAL_TESTED |
| Healthcare project read | `GET /api/app/healthcare-ethics/projects/recorded?request_id=` | LOCAL_TESTED |
| Translation term read | `GET /api/app/translation/terms/recorded?request_id=` | LOCAL_TESTED |
| Translation source read | `GET /api/app/translation/sources/recorded?request_id=` | LOCAL_TESTED |
| Tribunal document read | `GET /api/app/tribunal/documents/recorded?request_id=` | LOCAL_TESTED |
| Tribunal grant read | `GET /api/app/tribunal/grants/recorded?request_id=` | LOCAL_TESTED |
| Tribunal case read | `GET /api/app/tribunal/cases/recorded?request_id=` | LOCAL_TESTED |
| Sacrament offering read | `GET /api/app/sacramental-scheduling/offerings/recorded?request_id=` | LOCAL_TESTED |
| Sacramental appointment request read | `GET /api/app/sacramental-scheduling/appointment-requests/recorded?request_id=` | LOCAL_TESTED |
| Ethics comparison read | `GET /api/app/ethics/comparisons/recorded?request_id=` | LOCAL_TESTED |
| Magisterial document read | `GET /api/app/ethics/documents/recorded?request_id=` | LOCAL_TESTED |
| Ethics project read | `GET /api/app/ethics/projects/recorded?request_id=` | LOCAL_TESTED |
| Authority source read | `GET /api/app/fact-checker/sources/recorded?request_id=` | LOCAL_TESTED |
| Fact claim read | `GET /api/app/fact-checker/claims/recorded?request_id=` | LOCAL_TESTED |
| Cyber check read | `GET /api/app/cyber-coach/checks/recorded?request_id=` | LOCAL_TESTED |
| Volunteer renewal notice read | `GET /api/app/volunteer/notifications/recorded?request_id=` | LOCAL_TESTED |
| Volunteer application read | `GET /api/app/volunteer/applications/recorded?request_id=` | LOCAL_TESTED |
| Volunteer training read | `GET /api/app/volunteer/training/recorded?request_id=` | LOCAL_TESTED |
| Toolkit support read | `GET /api/app/support-toolkit/requests/recorded?request_id=` | LOCAL_TESTED |
| Toolkit guide read | `GET /api/app/support-toolkit/guides/recorded?request_id=` | LOCAL_TESTED |
| Toolkit resource read | `GET /api/app/support-toolkit/resources/recorded?request_id=` | LOCAL_TESTED |
| Cyber guidance read | `GET /api/app/cyber-coach/guidance/recorded?request_id=` | LOCAL_TESTED |
| Cyber module read | `GET /api/app/cyber-coach/modules/recorded?request_id=` | LOCAL_TESTED |
| Charity inquiry read | `GET /api/app/catholic-charities/inquiries/recorded?request_id=` | LOCAL_TESTED |
| Charity comparison read | `GET /api/app/catholic-charities/comparisons/recorded?request_id=` | LOCAL_TESTED |
| Charity program read | `GET /api/app/catholic-charities/programs/recorded?request_id=` | LOCAL_TESTED |
| Catholic charity read | `GET /api/app/catholic-charities/recorded?request_id=` | LOCAL_TESTED |
| Sacramental record request read | `GET /api/app/sacramental-records/requests/recorded?request_id=` | LOCAL_TESTED |
| Sacramental custodian read | `GET /api/app/sacramental-records/custodians/recorded?request_id=` | LOCAL_TESTED |
| Safeguarding resource read | `GET /api/app/safeguarding/resources/recorded?request_id=` | LOCAL_TESTED |
| Safeguarding report read | `GET /api/app/safeguarding/reports/recorded?request_id=` | LOCAL_TESTED |
| Accommodation request read | `GET /api/app/accessibility/requests/recorded?request_id=` | LOCAL_TESTED |
| Accessible media read | `GET /api/app/accessibility/media/recorded?request_id=` | LOCAL_TESTED |
| Accessibility fact read | `GET /api/app/accessibility/facts/recorded?request_id=` | LOCAL_TESTED |
| Artisan work progress read | `GET /api/app/artisan/progress/recorded?request_id=` | LOCAL_TESTED |
| Artisan settlement reconciliation read | `GET /api/app/artisan/settlements/recorded?request_id=` | LOCAL_TESTED |
| Artisan privacy incident read | `GET /api/app/artisan/incidents/recorded?request_id=` | LOCAL_TESTED |
| Artisan material reservation read | `GET /api/app/artisan/materials/recorded?request_id=` | LOCAL_TESTED |
| Artisan assignment template read | `GET /api/app/artisan/templates/recorded?request_id=` | LOCAL_TESTED |
| Artisan earnings entry read | `GET /api/app/artisan/earnings/recorded?request_id=` | LOCAL_TESTED |
| Artisan agreement read | `GET /api/app/artisan/agreements/recorded?request_id=` | LOCAL_TESTED |
| Artisan support message read | `GET /api/app/artisan/support-messages/recorded?request_id=` | LOCAL_TESTED |
| Artisan support grant read | `GET /api/app/artisan/support-grants/recorded?request_id=` | LOCAL_TESTED |
| Artisan benefits referral read | `GET /api/app/artisan/benefits/referrals/recorded?request_id=` | LOCAL_TESTED |
| Artisan portfolio item read | `GET /api/app/artisan/portfolio/recorded?request_id=` | LOCAL_TESTED |
| Artisan recognition read | `GET /api/app/artisan/recognitions/recorded?request_id=` | LOCAL_TESTED |
| Artisan independent arrangement read | `GET /api/app/artisan/independent-agreements/recorded?request_id=` | LOCAL_TESTED |
| Artisan skills progress read | `GET /api/app/artisan/skills/progress/recorded?request_id=` | LOCAL_TESTED |
| Artisan skills enrollment read | `GET /api/app/artisan/skills/enrollments/recorded?request_id=` | LOCAL_TESTED |
| Artisan skills module read | `GET /api/app/artisan/skills/modules/recorded?request_id=` | LOCAL_TESTED |
| Artisan skills program read | `GET /api/app/artisan/skills/programs/recorded?request_id=` | LOCAL_TESTED |
| Artisan ability link read | `GET /api/app/artisan/abilities/recorded?request_id=` | LOCAL_TESTED |
| Artisan instruction step read | `GET /api/app/artisan/instructions/steps/recorded?request_id=` | LOCAL_TESTED |
| Artisan instruction pack read | `GET /api/app/artisan/instructions/recorded?request_id=` | LOCAL_TESTED |
| Artisan skill assessment read | `GET /api/app/artisan/assessments/recorded?request_id=` | LOCAL_TESTED |
| Artisan schedule read | `GET /api/app/artisan/schedules/recorded?request_id=` | LOCAL_TESTED |
| Artisan help request read | `GET /api/app/artisan/helps/recorded?request_id=` | LOCAL_TESTED |
| Artisan artifact read | `GET /api/app/artisan/artifacts/recorded?request_id=` | LOCAL_TESTED |
| Artisan time entry read | `GET /api/app/artisan/times/recorded?request_id=` | LOCAL_TESTED |
| Artisan assignment offer read | `GET /api/app/artisan/assignments/recorded?request_id=` | LOCAL_TESTED |
| Family TV media grant read | `GET /api/app/family/tv/media/grants/recorded?request_id=` | LOCAL_TESTED |
| Family TV preview read | `GET /api/app/family/tv/rooms/recording-preview/recorded?request_id=` | LOCAL_TESTED |
| Family TV caption read | `GET /api/app/family/tv/rooms/captions/recorded?request_id=` | LOCAL_TESTED |
| Family TV privacy read | `GET /api/app/family/tv/rooms/privacy/recorded?request_id=` | LOCAL_TESTED |
| Family TV room membership read | `GET /api/app/family/tv/rooms/membership/recorded?request_id=` | LOCAL_TESTED |
| Family TV room read | `GET /api/app/family/tv/rooms/recorded?request_id=` | LOCAL_TESTED |
| Family comment read | `GET /api/app/family/comments/recorded?request_id=` | LOCAL_TESTED |
| Family post read | `GET /api/app/family/forum/recorded?request_id=` | LOCAL_TESTED |
| Family relationship read | `GET /api/app/family/relationships/recorded?request_id=` | LOCAL_TESTED |
| Family person read | `GET /api/app/family/people/recorded?request_id=` | LOCAL_TESTED |
| Family media read | `GET /api/app/family/media/recorded?request_id=` | LOCAL_TESTED |
| Family archive record read | `GET /api/app/family/archive/recorded?request_id=` | LOCAL_TESTED |
| Family occasion notice read | `GET /api/app/family/occasions/recorded?request_id=` | LOCAL_TESTED |
| Family ballot vote read | `GET /api/app/family/ballots/votes/recorded?request_id=` | LOCAL_TESTED |
| Family ballot link read | `GET /api/app/family/ballots/links/recorded?request_id=` | LOCAL_TESTED |
| Family ballot read | `GET /api/app/family/ballots/recorded?request_id=` | LOCAL_TESTED |
| Family proposal read | `GET /api/app/family/proposals/recorded?request_id=` | LOCAL_TESTED |
| Family reunion share read | `GET /api/app/family/reunions/expenses/shares/recorded?request_id=` | LOCAL_TESTED |
| Family reunion expense read | `GET /api/app/family/reunions/expenses/recorded?request_id=` | LOCAL_TESTED |
| Family reunion RSVP read | `GET /api/app/family/reunions/rsvp/recorded?request_id=` | LOCAL_TESTED |
| Family reunion vote read | `GET /api/app/family/reunions/votes/recorded?request_id=` | LOCAL_TESTED |
| Family reunion location read | `GET /api/app/family/reunions/locations/recorded?request_id=` | LOCAL_TESTED |
| Family reunion read | `GET /api/app/family/reunions/recorded?request_id=` | LOCAL_TESTED |
| Family invitation read | `GET /api/app/family/invitations/recorded?request_id=` | LOCAL_TESTED |
| Family membership read | `GET /api/app/family/space/membership/recorded?request_id=` | LOCAL_TESTED |
| Family space read | `GET /api/app/family/space/recorded?request_id=` | LOCAL_TESTED |
| Cart retention mark read | `GET /api/app/cart/retention/mark/recorded?request_id=` | LOCAL_TESTED |
| Cart retention run read | `GET /api/app/cart/retention/recorded?request_id=` | LOCAL_TESTED |
| Storefront reconciliation read | `GET /api/app/cart/controls/reconcile/recorded?request_id=` | LOCAL_TESTED |
| Shared stock reservation read | `GET /api/app/cart/controls/reserve/recorded?request_id=` | LOCAL_TESTED |
| Shared stock seed read | `GET /api/app/cart/controls/recorded?request_id=` | LOCAL_TESTED |
| Cart-control recovery read | `GET /api/app/cart/controls/recovery/recorded?request_id=` | LOCAL_TESTED |
| Cart-control event read | `GET /api/app/cart/controls/event/recorded?request_id=` | LOCAL_TESTED |
| Family RSVP read | `GET /api/app/family/rsvp/recorded?request_id=` | LOCAL_TESTED |
| Family calendar event read | `GET /api/app/family/calendar/recorded?request_id=` | LOCAL_TESTED |
| Preservation event read | `GET /api/app/institute-knowledge/preservation/recorded?request_id=` | LOCAL_TESTED |
| Tribunal status event read | `GET /api/app/tribunal/events/recorded?request_id=` | LOCAL_TESTED |
| Staff export audit read | `GET /api/app/orders/staff/export/recorded?request_id=` | LOCAL_TESTED |
| Staff fulfillment audit read | `GET /api/app/orders/staff/fulfillment/recorded?request_id=` | LOCAL_TESTED |
| Catalog search-text event read | `GET /api/app/catalog/seo/recorded?request_id=` | LOCAL_TESTED |
| Catalog restore command read | `GET /api/app/orders/archive/restore/recorded?request_id=` | LOCAL_TESTED |
| Catalog archive command read | `GET /api/app/orders/archive/recorded?request_id=` | LOCAL_TESTED |
| Catalog store order command read | `GET /api/app/orders/store-order/recorded?request_id=` | LOCAL_TESTED |
| Adoration substitute offer record read | `GET /api/app/adoration-scheduler/offers/recorded?request_id=` | LOCAL_TESTED |
| Archive rights message record read | `GET /api/app/archive-rights/messages/recorded?request_id=` | LOCAL_TESTED |
| Clergy calendar offer record read | `GET /api/app/clergy-office/offers/recorded?request_id=` | LOCAL_TESTED |
| Accommodation plan record read | `GET /api/app/disability-accommodation/plans/recorded?request_id=` | LOCAL_TESTED |
| Triage referral record read | `GET /api/app/assistance-triage/referrals/recorded?request_id=` | LOCAL_TESTED |
| Triage decision record read | `GET /api/app/assistance-triage/decisions/recorded?request_id=` | LOCAL_TESTED |
| Sacramental slot offer read | `GET /api/app/sacramental-scheduling/offers/recorded?request_id=` | LOCAL_TESTED |
| Sacramental preparation item read | `GET /api/app/sacramental-scheduling/requests/recorded?request_id=` | LOCAL_TESTED |
| Artisan schedule change record read | `GET /api/app/artisan/schedules/changes/recorded?request_id=` | LOCAL_TESTED |
| Artisan QC review record read | `GET /api/app/artisan/reviews/recorded?request_id=` | LOCAL_TESTED |
| Parish cancellation event read | `GET /api/app/parish-assistance/request/cancel/recorded?request_id=` | LOCAL_TESTED |
| Contractor availability record read | `GET /api/app/contractor/availabilities/recorded?request_id=` | LOCAL_TESTED |
| Contractor customization record read | `GET /api/app/contractor/customizations/recorded?request_id=` | LOCAL_TESTED |
| Contractor listing record read | `GET /api/app/contractor/listings/recorded?request_id=` | LOCAL_TESTED |
| Contractor storefront record read | `GET /api/app/contractor/storefronts/recorded?request_id=` | LOCAL_TESTED |
| Contractor application record read | `GET /api/app/contractor/applications/recorded?request_id=` | LOCAL_TESTED |
| Sandbox cart line command read | `GET /api/app/cart/lines/recorded?request_id=` | LOCAL_TESTED |
| Bootstrap audit command read | `GET /api/app/bootstrap/audit?request_id=` | LOCAL_TESTED |
| Member creation audit command read | `GET /api/app/members/audit?request_id=` | LOCAL_TESTED |
| Sign-out audit command read | `GET /api/app/session/sign-out/audit?request_id=` | LOCAL_TESTED |
| Password change audit command read | `GET /api/app/password-change/audit?request_id=` | LOCAL_TESTED |
| Sign-in audit command read | `GET /api/app/session/sign-in/audit?request_id=` | LOCAL_TESTED |
| Guest cart removal command read | `GET /api/app/cart/lines/remove/command?idempotency_key=` | LOCAL_TESTED |
| Guest cart quantity command read | `GET /api/app/cart/lines/set-quantity/command?idempotency_key=` | LOCAL_TESTED |
| Guest cart line command read | `GET /api/app/cart/lines/add/command?idempotency_key=` | LOCAL_TESTED |
| Guest cart open command read | `GET /api/app/cart/open/command?idempotency_key=` | LOCAL_TESTED |
| Denied sign-in command read | `GET /api/app/session/denied/command?request_id=` | LOCAL_TESTED |
| Pastoral cancellation command read | `GET /api/app/offertory/pastoral-request/cancel/command?request_id=` | LOCAL_TESTED |
| Pastoral request command read | `GET /api/app/offertory/pastoral-requests/command?request_id=` | LOCAL_TESTED |
| Support message command read | `GET /api/app/offertory/support/cases/messages/command?request_id=` | LOCAL_TESTED |
| Support case command read | `GET /api/app/offertory/support/cases/command?request_id=` | LOCAL_TESTED |
| Travel removal command read | `GET /api/app/offertory/travel-visits/remove/command?request_id=` | LOCAL_TESTED |
| Travel visit command read | `GET /api/app/offertory/travel-visits/command?request_id=` | LOCAL_TESTED |
| Memorial gift command read | `GET /api/app/offertory/memorial-gifts/command?request_id=` | LOCAL_TESTED |
| Donation intent command read | `GET /api/app/offertory/donation-intents/command?request_id=` | LOCAL_TESTED |
| Owner assignment help command read | `GET /api/app/artisan/assignments/owner-help/command?request_id=` | LOCAL_TESTED |
| Owner assignment decline command read | `GET /api/app/artisan/assignments/owner-decline/command?request_id=` | LOCAL_TESTED |
| Assignment help command read | `GET /api/app/artisan/assignments/help/command?request_id=` | LOCAL_TESTED |
| Assignment decline command read | `GET /api/app/artisan/assignments/decline/command?request_id=` | LOCAL_TESTED |
| Prayer intention command read | `GET /api/app/myworks/intentions/command?request_id=` | LOCAL_TESTED |
| Profile command read | `GET /api/app/myworks/profile/command?request_id=` | LOCAL_TESTED |
| Parish assistance cancellation command read | `GET /api/app/parish-assistance/request/cancel/command?request_id=` | LOCAL_TESTED |
| Parish assistance request command read | `GET /api/app/parish-assistance/requests/command?request_id=` | LOCAL_TESTED |
| Prayer start command read | `GET /api/app/rosary/prayer-sessions/command?request_id=` | LOCAL_TESTED |
| Volunteer withdrawal command read | `GET /api/app/myworks/volunteer-signup/cancel/command?request_id=` | LOCAL_TESTED |
| Volunteer signup command read | `GET /api/app/myworks/volunteer-signups/command?request_id=` | LOCAL_TESTED |
| Sign-out command read | `GET /api/app/session/sign-out/command?request_id=` | LOCAL_TESTED |
| Password change command read | `GET /api/app/password-change/command?request_id=` | LOCAL_TESTED |
| Bootstrap command read | `GET /api/app/bootstrap/command?request_id=` | LOCAL_TESTED |
| Sign-in command read | `GET /api/app/session/command?request_id=` | LOCAL_TESTED |
| Member create command read | `GET /api/app/members/command?request_id=` | LOCAL_TESTED |
| Privacy revoke command read | `GET /api/app/offertory/privacy-preferences/revoke/command?request_id=` | LOCAL_TESTED |
| Privacy preference command read | `GET /api/app/offertory/privacy-preferences/command?request_id=` | LOCAL_TESTED |
| Saved parish remove command read | `GET /api/app/offertory/saved-parishes/remove/command?request_id=` | LOCAL_TESTED |
| Home parish clear command read | `GET /api/app/offertory/home-parish/clear/command?request_id=` | LOCAL_TESTED |
| Home parish command read | `GET /api/app/offertory/home-parish/command?request_id=` | LOCAL_TESTED |
| Saved parish command read | `GET /api/app/offertory/saved-parishes/command?request_id=` | LOCAL_TESTED |
| Pastoral cancel command read | `GET /api/app/myworks/request/cancel/command?request_id=` | LOCAL_TESTED |
| Pastoral request command read | `GET /api/app/myworks/requests/command?request_id=` | LOCAL_TESTED |
| Educational guide command read | `GET /api/app/myworks/resources/command?request_id=` | LOCAL_TESTED |
| List shell command read | `GET /api/app/catalog/list-shell/command?request_id=` | LOCAL_TESTED |
| Snapshot shipment command read | `GET /api/app/orders/shipments/command?request_id=` | LOCAL_TESTED |
| Return review command read | `GET /api/app/orders/return-reviews/command?request_id=` | LOCAL_TESTED |
| Variant command read | `GET /api/app/orders/variants/command?request_id=` | LOCAL_TESTED |
| Product kind command read | `GET /api/app/orders/product-kinds/command?request_id=` | LOCAL_TESTED |
| Stock seed command read | `GET /api/app/cart/controls/command?request_id=` | LOCAL_TESTED |
| Marketplace interest command read | `GET /api/app/marketplace/interest/command?request_id=` | LOCAL_TESTED |
| Checkout command read | `GET /api/app/checkout/command?request_id=` | LOCAL_TESTED |
| Cart quantity command read | `GET /api/app/cart/lines/quantity/command?request_id=` | LOCAL_TESTED |
| Reconcile command read | `GET /api/app/cart/controls/reconcile/command?request_id=` | LOCAL_TESTED |
| Recovery command read | `GET /api/app/cart/controls/recovery/command?request_id=` | LOCAL_TESTED |
| Event command read | `GET /api/app/cart/controls/event/command?request_id=` | LOCAL_TESTED |
| Quote command read | `GET /api/app/cart/controls/quote/command?request_id=` | LOCAL_TESTED |
| Reserve command read | `GET /api/app/cart/controls/reserve/command?request_id=` | LOCAL_TESTED |
| Support message command read | `GET /api/app/orders/support-cases/messages/command?request_id=` | LOCAL_TESTED |
| Staff export command read | `GET /api/app/orders/staff/export/command?request_id=` | LOCAL_TESTED |
| Fulfillment command read | `GET /api/app/orders/staff/fulfillment/command?request_id=` | LOCAL_TESTED |
| Cleared plan command read | `GET /api/app/ocia/plans/clear/command?request_id=` | LOCAL_TESTED |
| Rights command read | `GET /api/app/artisan/artifacts/rights-clear/command?request_id=` | LOCAL_TESTED |
| Support revoke command read | `GET /api/app/artisan/support-grants/revoke/command?request_id=` | LOCAL_TESTED |
| Help acknowledgment command read | `GET /api/app/artisan/helps/acknowledge/command?request_id=` | LOCAL_TESTED |
| Schedule change command read | `GET /api/app/artisan/schedules/changes/command?request_id=` | LOCAL_TESTED |
| Instruction publish command read | `GET /api/app/artisan/instructions/publish/command?request_id=` | LOCAL_TESTED |
| Assessment submit command read | `GET /api/app/artisan/assessments/submit/command?request_id=` | LOCAL_TESTED |
| Engraving validation command read | `GET /api/app/orders/engraving/validate/command?request_id=` | LOCAL_TESTED |
| Rollback smoke command read | `GET /api/app/ops-health/rollback-smoke/command?request_id=` | LOCAL_TESTED |
| Health alert command read | `GET /api/app/ops-health/alerts/command?request_id=` | LOCAL_TESTED |
| Health snapshot command read | `GET /api/app/ops-health/snapshots/command?request_id=` | LOCAL_TESTED |
| Privacy revoke command read | `GET /api/app/privacy/preferences/revoke/command?request_id=` | LOCAL_TESTED |
| Privacy preference command read | `GET /api/app/privacy/preferences/command?request_id=` | LOCAL_TESTED |
| Language review command read | `GET /api/app/language-preservation/reviews/command?request_id=` | LOCAL_TESTED |
| Language contribution command read | `GET /api/app/language-preservation/contributions/command?request_id=` | LOCAL_TESTED |
| Language publication command read | `GET /api/app/language-preservation/publications/command?request_id=` | LOCAL_TESTED |
| Language resource command read | `GET /api/app/language-preservation/resources/command?request_id=` | LOCAL_TESTED |
| Manuscript translation command read | `GET /api/app/manuscript-transcription/translations/command?request_id=` | LOCAL_TESTED |
| Manuscript verify command read | `GET /api/app/manuscript-transcription/verify/command?request_id=` | LOCAL_TESTED |
| Manuscript transcription command read | `GET /api/app/manuscript-transcription/transcriptions/command?request_id=` | LOCAL_TESTED |
| Manuscript page command read | `GET /api/app/manuscript-transcription/pages/command?request_id=` | LOCAL_TESTED |
| Catholic publication targets | `GET /api/app/orders/boundaries/publication-targets`, `GET /api/app/orders/boundaries/publication-target`, `POST /api/app/orders/boundaries/publication-target` | LOCAL_TESTED (0115 map) |
| Catholic return decisions | `GET /api/app/orders/return-reviews`, `POST /api/app/orders/return-reviews/decision` | LOCAL_TESTED |
| Catholic support resolution | `GET /api/app/orders/support-cases`, `GET /api/app/orders/support-cases/item`, `POST /api/app/orders/support-cases/resolve` | LOCAL_TESTED |
| Catholic fulfillment status | `GET /api/app/orders/staff`, `GET /api/app/orders/staff/item`, `GET /api/app/orders/staff/audit`, `POST /api/app/orders/staff/fulfillment` | LOCAL_TESTED |
| Catholic recorded shipment | `POST /api/app/orders/shipments` | LOCAL_TESTED |
| Catholic staff export mark | `POST /api/app/orders/staff/export` | LOCAL_TESTED |
| Catholic technology offering publish | `POST /api/app/technology-offerings` | LOCAL_TESTED |
| Catholic list shell publish | `GET /api/app/catalog/list-shell`, `POST /api/app/catalog/list-shell` | LOCAL_TESTED |
| Catholic list shell withdraw | `POST /api/app/catalog/list-shell/withdraw` | LOCAL_TESTED |
| Catholic catalog order read | `GET /api/app/catalog/order` | LOCAL_TESTED |
| Catholic catalog order move | `POST /api/app/catalog/order` | LOCAL_TESTED |
| Catholic catalog lifecycle | `POST /api/app/catalog/lifecycle` | LOCAL_TESTED |
| Catholic confirmation queue | `POST /api/app/orders/confirmations`, `POST /api/app/orders/confirmations/retry` | LOCAL_TESTED |
| Catholic catalog search text | `POST /api/app/catalog/seo` | LOCAL_TESTED |
| Catholic catalog search revision | `POST /api/app/catalog/seo` | LOCAL_TESTED |
| Catholic shipment list | `GET /api/app/orders/shipments` | LOCAL_TESTED |
| Catholic pending order snapshot | `POST /api/app/orders/snapshots` | LOCAL_TESTED |
| Catholic staff support note | `POST /api/app/orders/support-cases/staff-notes` | LOCAL_TESTED |
| Catholic owner support case | `POST /api/app/orders/support-cases/open` | LOCAL_TESTED |
| Catholic artisan help acknowledgment | `POST /api/app/artisan/helps/acknowledge` | LOCAL_TESTED |
| Catholic artisan assignment offer | `POST /api/app/artisan/assignments` | LOCAL_TESTED |
| FamilyTies family space | `POST /api/app/family/space` | LOCAL_TESTED |
| FamilyTies TV room | `POST /api/app/family/tv/rooms` | LOCAL_TESTED |
| FamilyTies TV room invite | `POST /api/app/family/tv/rooms/invite` | LOCAL_TESTED |
| FamilyTies TV room join | `POST /api/app/family/tv/rooms/join` | LOCAL_TESTED |
| FamilyTies TV room admission | `POST /api/app/family/tv/rooms/admit` | LOCAL_TESTED |
| FamilyTies TV room lock | `POST /api/app/family/tv/rooms/lock` | LOCAL_TESTED |
| FamilyTies TV room close | `POST /api/app/family/tv/rooms/close` | LOCAL_TESTED |
| FamilyTies TV household removal | `POST /api/app/family/tv/rooms/remove` | LOCAL_TESTED |
| FamilyTies TV room snapshot | `GET /api/app/family/tv/rooms/snapshot` | LOCAL_TESTED |
| FamilyTies TV room privacy | `POST /api/app/family/tv/rooms/privacy` | LOCAL_TESTED |
| FamilyTies TV room privacy read | `GET /api/app/family/tv/rooms/privacy` | LOCAL_TESTED |
| FamilyTies TV caption publish | `POST /api/app/family/tv/rooms/captions` | LOCAL_TESTED |
| FamilyTies TV recording preview marker | `POST /api/app/family/tv/rooms/recording-preview` | LOCAL_TESTED |
| FamilyTies TV pairing challenge | `POST /api/app/family/tv/pairing` | LOCAL_TESTED |
| FamilyTies TV pairing approval | `POST /api/app/family/tv/pairing/approve` | LOCAL_TESTED |
| FamilyTies TV receiver grant revocation | `POST /api/app/family/tv/pairing/revoke` | LOCAL_TESTED |
| FamilyTies TV pairing status | `GET /api/app/family/tv/pairing/status` | LOCAL_TESTED |
| FamilyTies TV media grant | `POST /api/app/family/tv/media/grants` | LOCAL_TESTED |
| FamilyTies TV audio route | `POST /api/app/family/tv/media/audio-route` | LOCAL_TESTED |
| FamilyTies TV media grant revocation | `POST /api/app/family/tv/media/revoke` | LOCAL_TESTED |
| Catholic quote proof price | `POST /api/app/orders/proofs/price` | LOCAL_TESTED |
| Catholic quote proof approval | `POST /api/app/orders/proofs/approve` | LOCAL_TESTED |
| Catholic quote proof checkout bind | `POST /api/app/orders/proofs/bind` | LOCAL_TESTED |
| Catholic checkout shipping option | `POST /api/app/orders/shipping-options` | LOCAL_TESTED |
| Catholic checkout tax profile | `POST /api/app/orders/tax-profiles` | LOCAL_TESTED |
| Catholic checkout context | `POST /api/app/orders/checkout-contexts` | LOCAL_TESTED |
| Artisan private artifact | `POST /api/app/artisan/artifacts` | LOCAL_TESTED |
| Artisan catalog draft | `POST /api/app/artisan/artifacts/publications` | LOCAL_TESTED |
| Artisan content review | `POST /api/app/artisan/artifacts/publications/content-review` | LOCAL_TESTED |
| Artisan content approval | `POST /api/app/artisan/artifacts/publications/approve` | LOCAL_TESTED |
| Artisan catalog approval | `POST /api/app/artisan/artifacts/publications/catalog-approve` | LOCAL_TESTED |
| Artisan artifact rights clear | `POST /api/app/artisan/artifacts/rights-clear` | LOCAL_TESTED |
| Catholic educational guide | `POST /api/app/myworks/resources` | LOCAL_TESTED |
| Catholic educational guide list | `GET /api/app/myworks/resources` | LOCAL_TESTED |

### Rosary reminder delivery (0149)

- `POST /api/admin/rosary/reminders/enqueue` body: `request_id`, `preference_id`, `scheduled_for`, `local_hour` → `{job_id,status:QUEUED|SUPPRESSED_QUIET_HOURS,live_push_sent:false,live_email_sent:false}`
- `POST /api/admin/rosary/reminders/delivery-runs` body: `request_id`, `job_id` → `{status:BLOCKED_LIVE,live_push_sent:false,live_email_sent:false}` (live providers stay off)

### FamilyTies TV pairing (0150)

- `POST /api/family/tv/challenges` body: `request_id`, `family_space_id`, `device_label?`, `display_code` (6 digits), `now?` → `{challenge_id,ttl_seconds:120,status:OPEN}`
- `POST /api/family/tv/challenges/approve` body: `request_id`, `display_code`, `now?` → `{grant_id,scope:TV_RECEIVER,unrestricted_admin:false}`
- `GET /api/family/tv/challenges/status?challenge_id=` → `{status,expires_at}`
- `POST /api/family/tv/grants/revoke` body: `request_id`, `grant_id` → `{status:REVOKED}`

### Parish assistance taxonomy (0151)

- `GET /api/parish-assistance/taxonomy` → published ten categories or empty; always `live_routing_enabled:false`
- `POST /api/admin/parish-assistance/taxonomy/publish` body: `request_id`, `version_label?` → `{category_count:10,synthetic_fixture:true,live_routing_enabled:false}`

### FamilyTies TV rooms (0152)

- `POST /api/family/tv/rooms` → `{room_id,max_households:16,live_sfu_bound:false,public_discovery:false}`
- Invite/join/admit/remove/lock/close; 17th household admit → 409; media tokens not issued

### Parish taxonomy intake (0153)

- Delegation create/revoke; draft requires taxonomy category; `client_eligibility_claimed:true` → 400
- Submit → `{status:SUBMITTED,assigned:false,live_routing_enabled:false}`

### MyWorks volunteer review (0154)

- Review decisions: `INTEREST_ONLY|ELIGIBLE|INELIGIBLE` (assignment false); AI determination → 400
- Assign only after ELIGIBLE; withdraw cancels future interest; charity gift preview never confirms payment

### Rosary memorial sandbox (0155)

- Campaign draft/publish (`live_eligible:false`); checkout refuses `charge_for_prayer`; org mismatch → 403
- Sandbox PENDING→CONFIRMED keeps `live_payment_executed:false`; refund review never auto-refunds

### FamilyTies TV media (0156)

- Issue PHONE_PUBLISHER / TV_RECEIVER grants; cross-room source refused; no live SFU token material
- Set audio route; revoke stops publisher

### Parish responder credentials (0157)

- Verify/revoke role credentials; disposition ACCEPTED/DECLINED with `automatic_assignment:false`
- Deacon on priest-only category → 403; expired credential → 403; confessional content → 400

### Parish coordinator routing (0158)

- Human propose/confirm/reassign on taxonomy intake; `automatic_assignment:true` → 400; stale confirm → 409

### Parish taxonomy scheduling (0159)

- `POST …/scheduling/propose` body: `request_id`, `intake_request_id`, `proposed_start_at`, `timezone?` → `{status:PROPOSED,notice_queued:true,live_email_sent:false}`
- `POST …/scheduling/accept` body: `request_id`, `appointment_id` → `{status:ACCEPTED,live_email_sent:false}`; duplicate slot → 409

### Rosary organization roles (0160)

- Register org with founder OWNER grant and sandbox finance summary (`live_payment_executed:false`)
- Grant/revoke roles; revoking sole OWNER → 409; finance summary requires OWNER or FINANCE grant

### FamilyTies TV privacy (0161)

- Privacy flags: `recording_default_off` always true; `live_recording` or `recording_active` → 400
- Caption publish stores `track_ref` text only; recording preview → `{status:PREVIEW_ONLY,live_recording_executed:false}`

### Dual-storefront list shells (0162)

- Publish sealed shell per storefront; `cart_merge_allowed` / `discard_other_cart` → 409; invent inventory or proposed-copy production approval → 400
- Public GET returns `{storefront_key,empty_catalog_allowed,cart_merge_forbidden:true,other_cart_preserved:true,proposed_copy_production_approved:false,catalog_items_invented:false}`

### MyWorks public opportunities (0163)

- Admin publish/withdraw OPEN opportunities to public projection; AI eligibility → 400
- Public list/detail omit volunteer subjects and accommodation notes; `live_payment_executed:false`

### Catholic customer return reviews (0167)

- Owner seed `POST /api/admin/commerce/customer-orders`; Hebrew `storefront_key` → 403; `live_refund_executed` / `live_email_sent` true → 400
- Member `GET /api/app/orders/item?order_ref=` returns masked Catholic snapshot; other buyer → 404; `PENDING` keeps `pending_not_paid:true` and `paid:false`
- Member `POST /api/app/orders/return-reviews` body: `request_id|idempotency_key`, `order_ref`, `expected_version`, `resolution` (`QUESTION|CORRECTION|RETURN_REVIEW`), `details` (12–1000); `REFUND` / `ai_determination` → 400; stale version or open review → 409
- Member `GET /api/app/orders/operation?operation_reference=` returns `{status,operation_reference,state,live_refund_executed:false,live_email_sent:false}`
- Admin `GET /api/admin/commerce/return-reviews`; `POST …/decide` body: `request_id`, `review_id`, `decision`, `decision_note?`; `execute_refund:true` → 400
- Unauthenticated public-edge `/api/customer/*` remains 404; `/order.html` stays shipment-only

### Catholic member support thread (0168)

- Member `GET /api/app/orders/support-case?order_ref=` returns `{status:NONE|OPEN|ASSIGNED|AWAITING_CUSTOMER|RESOLVED|CLOSED,messages[],live_email_sent:false}`; other buyer → 404
- Member `POST /api/app/orders/support-cases` body: `request_id`, `order_ref`, `subject_summary`, `body_summary`; opens one in-app case with the first customer message; extra query → 404; `live_email_sent` / `execute_refund` → 400; Hebrew `storefront_key` → 403; second open case → 409
- Member `POST /api/app/orders/support-cases/messages` body: `request_id`, `order_ref`, `body_summary`; closed/resolved → 409
- Admin `GET /api/admin/commerce/support-cases`; `GET …/item?case_id=`; staff `POST …/messages`; `POST …/resolve` body: `request_id`, `case_id`, `resolution_note?`; `execute_refund:true` → 400
- Public unauthenticated GET `/api/orders/support-cases` remains the shipment-proof contract and stays edge-closed without member session

### Catholic technology offerings (0169)

- Owner `POST /api/admin/commerce/technology-offerings` body: `request_id`, `slug`, `title`, `summary`, `href`, `concept_code`, `availability` (`LIVE_LOCAL|DEPENDENCY_GATED`)
- `LIVE_LOCAL` requires concept `04|05|06|07|09|10|26` and a same-origin path that is not Offertory/Rosary/Parish Assistance/MyWorks
- `DEPENDENCY_GATED` records native `GATED-01|02|03|08` with `live_presented:false`
- Hebrew `storefront_key` → 403; `live_email_sent` / `live_payment_executed` true → 400
- Public `GET /api/catholic/technology-offerings` returns only `LIVE_LOCAL` items; `native_apps_listed:false`; extra query → 404
- `/api/hebrew/technology-offerings` is not a live Jewish technology catalog

### Catholic staff order administration (0170)

- Owner `GET /api/admin/commerce/staff-orders?storefront_key=&fulfillment_state=` lists 0167 Catholic snapshots; Hebrew `storefront_key` → 403; `hebrew_orders_invented:false`
- Owner `GET …/item?order_ref=` and `GET …/audit?order_ref=`; extra query → 404
- Owner `POST …/fulfillment` body: `request_id`, `order_ref`, `expected_version`, `fulfillment_state`, `staff_role?` (`OWNER|OPERATIONS|FINANCE`), `note?`
- `OPERATIONS` + `execute_refund` → 403; finance/owner live refund/email still 400; `target_storefront_key` other than Catholic → 400 immutable
- Owner `POST …/export` records a JSON export of staff-visible fields without buyer subjects; `live_email_sent:false`

### Catholic snapshot order confirmations (0171)

- Owner `POST /api/admin/commerce/order-confirmations/snapshot` body: `request_id`, `order_ref` queues one `EMAIL_OUTBOX` row for a paid 0167 Catholic snapshot
- Pending/unpaid snapshot → 400; Hebrew `storefront_key` → 403; `live_email_sent` true → 400
- Owner `POST …/retry` sets `RETRY_QUEUED` on the same confirmation id; `duplicated:false`; does not create a second row
- Member `GET /api/app/orders/confirmation?order_ref=` returns queued status, totals, and lines without payment-instrument data; other buyer → 404; extra query → 404

### Catholic snapshot shipments (0172)

- Owner `POST /api/admin/commerce/order-shipments/snapshot` body: `request_id`, `order_ref`, `carrier_code`, `tracking_reference` records a 0167 snapshot shipment
- Invented tracking (`UNKNOWN`, `TBD`, zeros) → 400; Hebrew → 403; `live_carrier_tracking` / `carrier_api_called` true → 400
- Member `GET /api/app/orders/shipment?order_ref=` returns masked tracking or `status:NONE`; other buyer → 404; extra query → 404; never invents a tracking number

### FamilyTies media and in-app occasion notices (0173)

- Member `POST /api/app/family/media` body: `request_id`, `family_id`, `media_kind` (`PHOTO`\|`VIDEO`\|`YOUTUBE_UNLISTED`\|`YOUTUBE_PRIVATE`), `title`, `note`, optional `person_id`, optional `youtube_video_id`/`youtube_url`
- PHOTO/VIDEO: metadata only; `file`/`bytes`/`live_storage` → 400; `file_uploaded` and `live_storage` stay false
- YouTube: 11-character id or watch/youtu.be/embed URL; `listing_status=PUBLIC` → 400; embed URL is `youtube-nocookie.com`; no live player, no file bytes
- Member `POST /api/app/family/occasions` body: `request_id`, `family_id`, `person_id`, `occasion_kind` (`BIRTHDAY`\|`ANNIVERSARY`), `occurs_on`; channel is `IN_APP`; `live_email_sent`/`live_push_sent` true → 400
- Hebrew `storefront_key` → 403; extra query on POST → 404; replay same `request_id` returns the original id

### Inclusive Artisan independent selling (0174)

- Member `POST /api/app/artisan/independent-agreements` body: `request_id`, `label` creates an `INDEPENDENT` DRAFT arrangement for the signed-in participant
- `classification=EMPLOYMENT` → 400; `live_payment_executed` true → 400; Hebrew `storefront_key` → 403
- Member `POST /api/app/artisan/independent-agreements/catalog` body: `request_id`, `arrangement_id` assigns `CATHOLIC_CHRISTIAN`; `classification_changed:false`; does not mix employment earnings
- Member `GET /api/app/artisan/independent-agreements` and `GET /api/app/artisan/independent-agreement?arrangement_id=` return sandbox status only

### Inclusive Artisan member sandbox settlements (0110 map)

- Owner `POST /api/app/artisan/settlements` body: `request_id`, `participant_id`, `agreement_id`, `period_label`, `gross_cents`, `adjustment_cents`, `export_duplicate_guard` records a RECONCILED sandbox row
- Maker POST → 403; Hebrew `storefront_key` → 403; `live_payment_executed:true` → 400; duplicate export guard → 409
- Member `GET /api/app/artisan/settlements` and `GET /api/app/artisan/settlement?reconciliation_id=` list/open own or owner-visible rows
- Live payment stays off. No payment instrument data.

### Inclusive Artisan member application review (0018 map)

- Owner `GET /api/app/artisan/applications` lists inquiries on existing `artisan_applications` without contact ciphertext
- Owner `GET /api/app/artisan/application?application_id=` opens one inquiry; `contact_revealed:false`
- Owner `POST /api/app/artisan/applications` body: `request_id`, `application_id`, `status`, optional `note` records UNDER_REVIEW/NEEDS_INFO/ACCEPTED/DECLINED/WITHDRAWN
- Maker GET/POST → 403; Hebrew `storefront_key` → 403; `live_email_sent:true` → 400
- Contact stays encrypted. Public POST `/api/artisans/applications` is unchanged.

### Inclusive Artisan member templates, materials, and privacy incidents (0110 map)

- Owner `POST /api/app/artisan/templates` body: `request_id`, `title`, `content_classification`, `steps_summary`, `kit_items_summary`, `accommodations_summary` approves a Catholic/Neutral template on existing `artisan_assignment_templates`
- Maker POST approve → 403; `content_classification=JEWISH` → 403; Hebrew `storefront_key` → 403
- Member `GET /api/app/artisan/templates` and `GET /api/app/artisan/template?template_id=` list/open APPROVED Neutral/Catholic templates
- Owner `POST /api/app/artisan/materials` reserves a kit on existing `artisan_material_reservations`; maker POST → 403; maker GET list is empty
- Participant or owner `POST /api/app/artisan/incidents` routes a privacy concern; `human_appeal_available:true`; live email stays off
- Member `GET /api/app/artisan/incidents` and `GET /api/app/artisan/incident?incident_id=` return own or owner-visible rows; other subjects 403

### Inclusive Artisan member earnings review (0022 map)

- Owner `POST /api/app/artisan/agreements` body: `request_id`, `participant_id`, `agreement_type`, `label`, `rate_cents`, `effective_from` records a sandbox agreement on existing `artisan_agreements`
- Owner `POST /api/app/artisan/earnings` body: `request_id`, `participant_id`, `agreement_id`, `source_type`, `source_id`, `amount_cents` records a PENDING earnings entry; maker POST → 403
- Member `GET /api/app/artisan/earnings` returns own estimated/approved/paid totals; `unconfirmed_never_marked_paid:true`; `live_payroll_executed:false`
- Member `GET /api/app/artisan/earnings/item?earnings_id=` opens one own row; other subjects 403
- Hebrew `storefront_key` → 403; `live_payroll_executed` true → 400

### Inclusive Artisan member benefits, grants, and messages (0109 map)

- Owner `POST /api/app/artisan/benefits` body: `request_id`, `title`, `jurisdiction_label`, `source_label`, `source_date_utc`, `summary`, `counselor_referral_label` publishes a dated educational resource on existing `artisan_benefits_resources`
- Maker POST publish → 403; `certainty_claim` true → 400; Hebrew `storefront_key` → 403; live email stays off
- Member `GET /api/app/artisan/benefits` and `GET /api/app/artisan/benefit?resource_id=` list/open PUBLISHED Catholic resources
- Owner `POST /api/app/artisan/support-grants` body: `request_id`, `participant_id`, `support_subject` grants ACTIVE scoped access on existing `artisan_support_grants`; maker POST → 403
- Member `GET /api/app/artisan/support-grants` and `GET /api/app/artisan/support-grant?grant_id=` return the signed-in participant's rows; other subjects 403
- Owner `POST /api/app/artisan/support-messages` body: `request_id`, `grant_id`, `body_summary` queues an in-app message; `notification_status:QUEUED`; `live_email_sent` true → 400
- Member `GET /api/app/artisan/support-messages` and `GET /api/app/artisan/support-message?message_id=` return the signed-in participant's queued rows; other subjects 403

### Inclusive Artisan member portfolio (0109 map)

- Owner `POST /api/app/artisan/portfolio` body: `request_id`, `participant_id`, `title`, `object_key` adds a PRIVATE metadata-only item on existing `artisan_portfolio_items`
- Maker POST add → 403; Hebrew `storefront_key` → 403; `live_storage` true → 400
- Member GET list/item omit `object_key`; `file_uploaded:false`, `live_storage:false`
- Member `POST /api/app/artisan/portfolio/consent` — participant or owner; Catholic public share only; Hebrew target 403

### Inclusive Artisan member recognition (0109 map)

- Owner `POST /api/app/artisan/recognitions` body: `request_id`, `participant_id`, `title`, `body_summary` offers an `OFFERED` Catholic recognition on existing `artisan_recognitions`
- Maker POST offer → 403; `comparison_rank` → 400; Hebrew `storefront_key` → 403; `live_email_sent` true → 400
- Member `GET /api/app/artisan/recognitions` and `GET /api/app/artisan/recognition?recognition_id=` return the signed-in participant's rows; other subjects 403
- Member `POST /api/app/artisan/recognitions/consent` body: `request_id`, `recognition_id`, `public_share_consent` — participant or owner; `ACCEPTED` or `DECLINED_PUBLIC`; ranking stays off

### COM-30 Catholic cart/stock/reconciliation (0175)

- Member `POST /api/app/cart/controls` seeds a Catholic shared SKU and both unmerged cart contexts
- Parallel `POST /api/app/cart/controls/reserve` cannot oversell; Hebrew storefront_key → 403
- `POST /api/app/cart/controls/quote` computes sandbox tax/shipping; live payment stays off
- Provider `TIMEOUT`/`DUPLICATE` replay; `COMMIT` after `CANCELLATION` → 409 out-of-order
- `FAILED_SHIPMENT` records no invented tracking; cancellation releases reserved units
- Per-store `POST /api/app/cart/controls/reconcile`: Catholic BALANCED against reserved units; Hebrew empty with `hebrew_goods_invented:false`

### COM-31 privacy/accessibility/production health (0176)

- Member `GET|POST /api/app/privacy/preferences` — marketing/directory default off; last-store `CATHOLIC_CHRISTIAN` or null; never skips `/`
- `skip_selector` true, `religion`, live email, or Hebrew storefront_key → 400/403
- Member `POST /api/app/privacy/preferences/revoke` clears marketing, directory, and last-store
- `GET /api/app/privacy/accessibility` records skip-link, keyboard, reduced-motion, RTL/bidi, and no-JS choice flags
- `GET /api/app/ops-health/status` is minimized; `religious_profiling:false`; buyer `can_record:false`
- Owner `POST /api/app/ops-health/snapshots|alerts|rollback-smoke`; rollback retains dual entry and refuses Catholic-only root; live deploy/email/pay stay off

## Fixture package for Codex

Synthetic JSON fixtures for the new routes live beside tests under `admin/test/*` and may be mirrored into client fixture folders by Codex without editing server files.
