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

## Fixture package for Codex

Synthetic JSON fixtures for the new routes live beside tests under `admin/test/*` and may be mirrored into client fixture folders by Codex without editing server files.
