# Authorization matrix

Roles are `BUYER`, `MAKER`, `ADMIN`, and `SUPERADMIN`. The server loads roles from `role_grants` for the session user. Client role fields are not accepted. Sessions store only a SHA-256 token hash, must be synthetic, and expire after 8 hours or 15 idle minutes. Privileged actions also require AAL2 and authentication within 15 minutes.

| Action | Buyer | Maker | Admin | Superadmin | AAL2 |
| --- | --- | --- | --- | --- | --- |
| Read own orders | yes | no | yes | yes | no |
| Open a return on an owned order | yes | no | no | no | no |
| Read own suborders | no | yes | no | no | no |
| Edit own draft listing, policy, fulfillment | no | yes | no | no | sale activation only |
| Read maker queue | no | no | yes | yes | no |
| Approve a maker | no | no | yes | yes | yes |
| Change Sarah's order rank | no | no | yes | yes | yes |
| Plan a refund | no | no | yes | yes | yes |
| Export tax CSV | no | no | yes | yes | yes |
| Add a commission version | no | no | no | yes | yes |
| Grant or revoke a role | no | no | no | yes | yes |

Maker and buyer routes compare the owner or buyer id on the row. A mismatch is `403`. Missing rows are `404` only after the session is allowed to attempt the lookup for that route family. Role changes revoke the target user's sessions.

Passwords are not stored. Supabase remains the password authority for the existing admin, and this marketplace does not provision a local hash or a production superadmin. `POST /api/passwords` returns `404 password_authority_external`.

Mutations require the configured origin. JSON mutations also require `x-marketplace-intent: mutate`. The fixture-session form works only for `127.0.0.1` when `LOCAL_SYNTHETIC_DEMO=yes`. It has no password field. Cookies are `HttpOnly` and `SameSite=Strict`, and include `Secure` only when the origin is HTTPS.
