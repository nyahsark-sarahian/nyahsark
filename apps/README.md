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

Offertory: local sign-in stub, parish directory with country and query filters including listed-only parishes, Mass/confession times, announcements and dated events, campaigns, home parish, saved parishes, annual statement (not a receipt), anonymous and named uncharged intents, uncharged budget by year, uncharged daily/weekly/monthly plans with pause/resume/amount/schedule/cancel.

Rosary: member prayer account reload, 59-bead Worker session, parish and organization groups, coordinated prayer counts, lighting-off device record, delivery-off reminders with quiet hours. Hardware, lighting, and crucifix counts stay unavailable.

MyWorks: lay profile reload, church directory/detail with city/region/country, testimonies, request list including on-behalf and hospital-visit categories, private intentions, mercy signup with category filter, learn (guide and article). Pastoral requests stay SUBMITTED for **human** priest routing. No dispatch.

Parish assistance: request intake including on-behalf, minister queue, accept/decline, cancel/status events, in-person/phone/video appointments, accessibility facts, captioned media, accommodation requests, human triage and consent-gated referral (approve/decline/withdraw), in-app notice plus `EMAIL_QUEUED` (not sent).

## Website

`/`, `/catholic`, and `/jewish` do not list these apps. Do not add nav entries for them on nyahsark.com.
