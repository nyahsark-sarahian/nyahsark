# Nyah's Ark native phone apps

Four separate Expo / React Native apps. They are **not** pages on nyahsark.com and are not listed, linked, or advertised in public website HTML.

| App | Path | Concept |
| --- | --- | --- |
| Offertory | `apps/offertory` | 01 |
| Sarahian Rosary | `apps/rosary` | 02 |
| MyWorks | `apps/myworks` | 03 |
| Parish assistance | `apps/parish-assistance` | 08 |

Shared pink-led tokens live in `apps/shared`. Wrangler still serves only `public/`. These folders are a sibling of `public/`, so they are not website assets.

No App Store or Google Play submission. No live charges. No live email. Offertory reuses the existing Worker/D1 parish directory and uncharged donation-intent APIs. It does not add schema.

## Tests

From the repository root:

```
node --test apps/offertory/test/offertory-shell.test.mjs apps/offertory/test/website-isolation.test.mjs apps/rosary/test/rosary-shell.test.mjs apps/myworks/test/myworks-shell.test.mjs apps/parish-assistance/test/parish-assistance-shell.test.mjs
```

Or `npm test` inside `apps`. Offertory tests exercise the local session stub, parish directory, and uncharged give-intent against the existing Offertory services.

## Run Offertory on a phone or emulator

1. Start the local uncharged Offertory API (in-memory D1 using the existing migrations and services):

```
node apps/offertory/dev-api.mjs
```

It listens on `http://0.0.0.0:8787` and seeds `local-sandbox-parish` (labeled not live).

2. In another terminal:

```
cd apps/offertory
npm install
npx expo start
```

3. Open the app:

- Android emulator: press `a`. Set `EXPO_PUBLIC_API_BASE=http://10.0.2.2:8787` so the emulator can reach the host API.
- iOS simulator: press `i`. Default API is `http://127.0.0.1:8787`.
- Physical phone: install Expo Go, scan the QR code, and set `EXPO_PUBLIC_API_BASE` to `http://<your-lan-ip>:8787`. Phone and computer must be on the same network.

Copy `apps/.env.example` to `apps/offertory/.env` if you need a different origin. Do not point this at production.

The first screen is a **local sign-in stub**. It does not call website identity (that work belongs to another worker). Search the parish directory, open the sandbox parish, and record an uncharged give-intent. Confirmations say no payment was attempted and no email was sent.

## Run the other three apps

Same Expo steps in `apps/rosary`, `apps/myworks`, or `apps/parish-assistance`. Those shells use the same local session stub. They do not call owner-only `/api/admin` routes, do not pair hardware, and do not route or email live requests.

## Website

`/`, `/catholic`, and `/jewish` do not list these apps. Do not add nav entries for them on nyahsark.com.
