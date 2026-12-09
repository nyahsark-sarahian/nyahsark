# Data inventory and retention proposal

No real applicant data is authorized. Retention periods are proposals with status `proposal_not_approved`.

| Field or class | Purpose | Basis | Stage | System of record | Recipients | Classification | Encryption | Retention trigger | Deletion | Hold | Rights |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Synthetic email | Local session contact | Test fixture only | Draft | `applicant_contacts` envelope plus HMAC blind index | Applicant export and privacy officer | Restricted contact | AES-256-GCM; lookup uses a separate HMAC key | Draft creation | Delete the envelope and index on an approved deletion | Hold blocks deletion | Access and export of the applicant's own value |
| Optional motivation | Record an unranked answer | Optional consent | Draft | `applications.motivation_envelope` | Not skills review, routing, or team views | Restricted belief-adjacent | AES-256-GCM | Only if a purpose is later approved | Null the envelope | Hold can delay | Correction and deletion |
| Jurisdiction code | Route unknown biometric jurisdictions to manual review | Pending counsel | Draft | `applications.jurisdiction_code` | Compliance reviewer | Operational | Plain code, not an address | Application life | Removed with anonymization | Same as application | Correction |
| Adult confirmation | Keep minors out of this flow | Pending safeguarding review | Draft | Boolean | Compliance reviewer | Operational | Plain boolean | Application life | Anonymize with the application | Same | Not a youth record |
| Identity session metadata | Track a mock or future vendor session | Pending identity approval | After consent | `identity_verifications` | Compliance reviewer | Restricted metadata | No raw image column exists | Short session TTL in the row | Expire the session; vendor deletion is not run | Hold does not keep images because none are stored | Status without raw evidence |
| Document bytes | Résumé or evidence | Pending purpose | Qualification | Private object map; D1 keeps the key and hash | Applicant; skills reviewer for résumé or portfolio; compliance reviewer | Restricted | Object store is private; bytes are not in D1 | Pending schedule | Drop the object and mark the asset rejected or deleted | Hold can retain the object reference | Access through a short-lived grant |
| Background report | Not collected | Pending FCRA decision | Not started | Metadata table only | Compliance reviewer if a future report exists | Restricted | Envelope plus private object key | Not approved | Do not store a report body | Hold would apply only to an approved record | Dispute path is closed until a policy exists |
| Agreement placeholder | Show that no operative text exists | None | Presented | Template version hashes | Template reader | Nonlegal placeholder | Hash only | Until superseded by counsel text | Withdraw the placeholder; do not rewrite a version | Not a signed contract | No legal reliance |
| Audit events | Security and workflow history | Security operations | Every mutation | `audit_events` | Auditors, privacy officer, superadmin | Operational metadata | Hash chain; no document text | Pending schedule | Append-only; anonymize identifiers rather than rewrite history | Hold preserves the audit fact | Access is role-limited |
| Team sandbox text | Exercise isolation | Local mechanics | Sandbox | `deliverable_versions` | That team only | Project draft | Plain bounded text, no vetting data | Sandbox life | Delete with the sandbox | Not a legal hold on vetting | Not an applicant file |

Prohibited in this schema: SSN, EIN, bank or payout token, full ID number, raw ID image, selfie, face embedding, TOTP seed, password, and password hash.

Progressive collection stops at the synthetic draft. Tax and payment onboarding is a separate future flow and is not present.
