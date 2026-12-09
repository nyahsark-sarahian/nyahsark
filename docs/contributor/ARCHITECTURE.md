# Architecture, trust boundaries, and data flow

Local execution mode is `LOCAL_BUILD_AND_TEST_ONLY`. The contributor Worker is not the storefront and not the catalog admin.

```mermaid
flowchart LR
  visitor[Public browser] --> pages[Contributor pages]
  applicant[Synthetic applicant session] --> api[Contributor API]
  reviewer[Admin session] --> api
  team[Sandbox team session] --> api
  pages --> api
  api --> authz[Deny-by-default RBAC and object checks]
  authz --> d1[SQLite or D1 metadata]
  authz --> objects[Private object map]
  api --> crypto[AES-256-GCM helper]
  api --> sink[Notification sink]
  api -. blocked .-> vendors[Identity, background, email, SMS, Supabase Admin]
```

Trust boundaries:

- Public pages disclose process only. They do not list applicants or load analytics.
- Applicant tokens are bearer secrets stored as SHA-256 hashes. They authorize one synthetic applicant.
- Admin tokens bind a server-owned profile and role. Request JSON cannot change the role.
- Team tokens read only that team's sandbox deliverables. They do not read vetting tables.
- Provider webhooks are signature checks over the raw body. Redirects are not trusted. Disabled providers never open a network call.
- Object bytes stay in the private object map. D1 stores the opaque key, hash, and scan result.

End-to-end local flow:

1. A labeled synthetic draft is created only for an `example.test` mailbox when the local demo switch is on, or by the in-process test issuer.
2. Optional motivation is sealed with the shared helper before insert. Skills review projections omit it.
3. Identity creates a mock session labeled `SYNTHETIC / NOT A REAL VERIFICATION` and offers human review. Provider failure does not reject the applicant.
4. Uploads are decoded, quarantined, scanned, and stored outside D1 only if accepted.
5. References stay `draft_unsent`. Priest contact is rejected.
6. Signature evaluation never persists a legally effective signature.
7. Human reviewers can move an application through non-productive states. `approved` and every later work state are rejected by a database trigger.
8. Sandbox teams can draft and review isolated deliverables. Those rows are not productive assignments.

The default Worker export returns `503 local_binding_required` so a bare deploy does not boot the demo.
