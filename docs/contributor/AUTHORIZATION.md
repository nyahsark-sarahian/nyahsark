# Authorization and API matrix

Roles with no contributor grant: `public_visitor`, `approved_contributor`, `legacy_catalog_administrator`.

| Route | Method | Who | Notes |
| --- | --- | --- | --- |
| `/contribute`, `/contribute/applicant`, `/contribute/admin`, `/contribute/team` | GET | Public | No applicant records |
| `/api/contributor/health`, `/api/public/opportunities` | GET | Public | Switches and skill labels only |
| `/api/local/synthetic-application` | POST | Local demo flag only | Exact fictional mailbox; otherwise closed. Motivation is stored only with the current `faith_motivation` consent |
| `/api/local/system/email-verified` | POST | Local system proof | Moves `draft` to `email_verified` only. No proof is 404 |
| `/api/local/system/notices-presented` | POST | Local system proof | Moves `email_verified` to `notices_presented` only |
| `/api/applications` and `/api/applicant/*` | * | Applicant session for that person | Another applicant receives 404 on the singular read |
| `/api/admin/bootstrap/*`, `/api/admin/session/sign-out` | * | Purpose-bound bootstrap session | Password, MFA, recovery, then notice, in that order. Each success revokes that session. The default password port does not clear the gate. After notice, bootstrap is closed |
| `/api/admin/applications` | GET | Compliance, privacy, auditor, superadmin, skills reviewer | Project manager gets an empty list; legacy catalog admin gets 403 |
| `/api/admin/applications/:id` | GET | Same readers, projected by role | Skills projection omits motivation |
| `/api/admin/applications/:id/decision` and identity review | POST | Compliance reviewer or superadmin, recent AAL2 | AI, biometric, background, and résumé-only reasons are rejected; productive states are rejected |
| Background and adverse routes | POST | Compliance role | Always `background_policy_not_approved` |
| `/api/admin/assignments` | POST | `admin.assignments.write`: project manager or superadmin, recent AAL2 | Inserts `blocked_pending_gates` and grants no access. Auditors and read-only roles are denied |
| `/api/admin/audit` | GET | Auditor, privacy officer, superadmin | Metadata only |
| `/api/work/me`, `/api/work/packages/:id` | GET | Team session | Deliverables for that team only; `vettingVisible` is false |
| `/api/work/publish` | POST | Any signed-in caller | 403 `publish_not_permitted` |
| `/api/providers/identity/webhook` | POST | Signed provider | Raw-body HMAC |
| Other provider webhooks | POST | None | 409 `provider_disabled` |

Mutations from a browser require the exact `CONTRIBUTOR_ORIGIN` and `X-Requested-By: nyahsark-contribute`. Idempotency-Key is required on signed-in mutations. The state change and the idempotency record commit in one transaction. Hidden UI is not the control. Each privileged request reloads the role from `admin_role_bindings` or the current team membership. A role string stored on the session is not authority.

Sensitive admin actions also require `must_change_password=0`, provider-port MFA, recovery confirmation, security-notice acknowledgement, assurance `aal2_totp`, authentication within 15 minutes, and a session that has not passed its absolute or idle expiry. A future `auth_time` is rejected. Bootstrap sessions last at most 15 minutes and go idle after 5 minutes.
