# Nyah's Ark native phone apps

Four separate Expo / React Native apps. They are **not** pages on nyahsark.com and are not listed, linked, or advertised in public website HTML.

| App | Path | Concept |
| --- | --- | --- |
| Offertory | `apps/offertory` | 01 |
| Sarahian Rosary | `apps/rosary` | 02 |
| MyWorks | `apps/myworks` | 03 |
| Parish assistance | `apps/parish-assistance` | 08 |

Shared tokens, session stub, and the local Worker/D1 API live in `apps/shared`. Wrangler still serves only `public/`.

No App Store or Google Play submission. No live charges. No live email. No new schema. Screens expose empty / loading / error / success.

## Tests

From the repository root:

```
node --test apps/offertory/test/offertory-shell.test.mjs apps/offertory/test/website-isolation.test.mjs apps/rosary/test/rosary-shell.test.mjs apps/myworks/test/myworks-shell.test.mjs apps/parish-assistance/test/parish-assistance-shell.test.mjs
```

## Run on a phone or emulator

1. Start the shared local API (in-memory D1 using existing migrations and services):

```
node apps/shared/dev-api.mjs
```

It listens on `http://0.0.0.0:8787`. Sandbox parish `local-sandbox-parish` is labeled not live. Same origin serves Rosary, MyWorks, and Parish assistance member routes.

2. In another terminal:

```
cd apps/offertory
npm install
npx expo start
```

Same Expo steps in `apps/rosary`, `apps/myworks`, or `apps/parish-assistance`.

3. Open the app:

- Android emulator: press `a`. Set `EXPO_PUBLIC_API_BASE=http://10.0.2.2:8787`.
- iOS simulator: press `i`. Default API is `http://127.0.0.1:8787`.
- Physical phone: Expo Go QR and `EXPO_PUBLIC_API_BASE=http://<lan-ip>:8787`.

Copy `apps/.env.example` if you need a different origin. Do not point this at production.

Offertory: local sign-in stub, parish directory, Mass/confession times, announcements, campaigns with uncharged pledged-vs-received gifts, home parish, travel save, saved parishes, annual statement (not a receipt), uncharged intents, budget, recurring plans, plus CONFIRMED spine screens for pastoral intake (self and for-another, no payment fields), uncharged memorial contributions with PRIVATE dedication, informational parish resources (not a legal product), and PRIVATE privacy preferences with save/revoke. Each screen has empty / loading / error / success.

Rosary: member prayer account, 59-bead Worker session, parish/org/private group create and join, coordinated prayer counts, lighting-off device record, delivery-off reminders including a weekly in-app schedule, reminder cadence as a selector, language/reminder settings, uncharged Offertory memorial handoff, local phone-only light preview (`hardwareCommandAvailable: false`), and an on-device offline checkpoint. Hardware, lighting, and crucifix counts stay unavailable. Each screen has empty / loading / error / success.

MyWorks: lay profile, church directory, testimonies, request list, private intentions, mercy signup, learn, safeguarded theological questions (human review, no autonomous answer), uncharged Offertory charity handoff, settings, published parish events/announcements. Pastoral requests include Anointing of the Sick for **human** clergy (911 copy, no dispatch) and requester cancel. Priest queue is a separate grant and is denied without live authority. Corporal/spiritual work category stays a selector. Requests stay SUBMITTED until a human priest reviews them or the requester cancels. No dispatch. Each screen has empty / loading / error / success.

Parish assistance: request intake, on-behalf relationship/authority selectors, minister queue with accept/decline, status events, appointments with propose/confirm/reschedule, accessibility facts, captioned media, accommodation, human triage, consent-gated referral, in-app notice plus `EMAIL_QUEUED` (not sent), notification settings that save as `IN_APP_QUEUED` (not sent). Each screen has empty / loading / error / success.

## Website

`/`, `/catholic`, and `/jewish` do not list these apps. Do not add nav entries for them on nyahsark.com.
