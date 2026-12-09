# Secret inventory

Names only. No values belong in this file, in Git, or in Wrangler `vars`.

| Name | Purpose | Owner | Environments |
| --- | --- | --- | --- |
| `SUPABASE_URL` | Existing admin issuer check | Catalog admin operator | Staging and production admin, already present as a nonsecret URL |
| `SUPABASE_PUBLISHABLE_KEY` | Existing browser auth | Catalog admin operator | Staging and production admin |
| `SARAH_AUTH_SUB` | Existing single-subject catalog boundary | Catalog admin operator | Staging and production admin |
| Supabase service role | Not used by this feature | Security owner | Do not add it for contributor bootstrap until production provisioning is separately authorized |
| `MARK_SUPERADMIN_EMAIL` | Bootstrap login identifier | Mark, via the process environment | Local handoff only; not read during this build |
| `SENSITIVE_DATA_ACTIVE_KEY_ID` | Nonsecret id of the write key | Security owner | Local tests generate an ephemeral id |
| `SENSITIVE_DATA_KEYS_JSON` | AES-256-GCM key ring | Security owner | Worker secret; tests generate ephemeral keys |
| `CONTACT_INDEX_KEY_B64` | HMAC blind index for synthetic email | Security owner | Separate from the AES key |
| `IDENTITY_WEBHOOK_SECRET_B64` | Mock webhook HMAC | Security owner | Local tests only until a vendor exists |
| Temporary superadmin password | One-time handoff | Mark | Generated in tests inside a memory double; not provisioned for a real account |

Generation, rotation, and destruction of the AES ring are the operations already described for `admin/src/sensitive-data.js`: add a new key id, point the active id at it, re-encrypt with a fresh IV and the same AAD, then remove the old id only after verification. Compromise response is in the runbook. This build did not generate or store a long-lived key.
