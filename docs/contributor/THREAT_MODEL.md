# Threat model and DPIA inputs

This is an engineering input, not a completed DPIA and not counsel signoff. Controls below are local. Residual risk stays open until a named owner accepts it.

| Threat | STRIDE or LINDDUN | Control in this build | Residual |
| --- | --- | --- | --- |
| Bootstrap password exposure | Information disclosure, linkability | CSPRNG password, no command argument, redacted report, no database column, handoff interface | Real DPAPI or password-manager delivery was not executed |
| Account takeover of admin | Spoofing, elevation | Supabase remains the intended authority; local privilege requires password change, MFA port, recovery port, notice, AAL2, and recent auth | Catalog admin on this commit still allows AAL1; see provenance |
| Last superadmin loss | Denial of service | Delete and role-change triggers | No second human superadmin exists |
| Applicant enumeration | Information disclosure, identifiability | Generic errors, no public registration, list hiding for project managers | Timing differences were not measured |
| ID or biometric leakage | Information disclosure, identifiability | No image or template columns; mock label is required | No approved vendor or deletion SLA |
| Webhook forgery and replay | Spoofing, repudiation | HMAC over raw body, timestamp window, unique event id, environment and binding checks | Secret must be provisioned outside Git before any real provider |
| Malicious upload | Tampering, elevation | Magic bytes, active-content checks, zip bomb and encryption flags, quarantine | No external malware engine was run |
| Document prompt injection | Tampering | Extracted text is not sent to a model; suggestions use an explicit sanitized field | A future model integration is a new gate |
| Forged reference or priest contact | Spoofing | Priest kind rejected; professional reference stays unsent; no confirmed outcome in schema | Official-channel procedure is not approved |
| Adverse-action bypass | Elevation, non-compliance | Unapproved policy cannot request a report; pure evaluator blocks missing steps and auto-reject | Not a legal FCRA workflow |
| Signature tampering | Tampering, repudiation | Versions are immutable; active status cannot be stored; evaluation grants no access | No counsel text exists |
| Cross-applicant or cross-team read | Information disclosure | Object ownership and team membership checks | Needs a full route matrix test on every future route |
| Audit deletion | Repudiation | Append-only triggers and hash chain | Chain verification is available to a future auditor job |
| Key or IV misuse | Information disclosure | Shared helper uses a new 96-bit IV and AAD; missing key fails before write | Production key ring is not provisioned |
| Denial of service | Denial of service | Body size limits, upload cap, in-memory rate limit | Not a distributed limit |
| Automated discrimination | Non-compliance | AI switch is false; prohibited fields are not ranking inputs | No bias audit was run because no model is used |
| Inaccessible flow | Non-compliance | Semantic pages, labels, unchecked consents, manual identity path | No assistive-technology lab was run |

DPIA inputs still required from the privacy owner: purpose limitation for each field, lawful basis, vendor subprocessors, residency, retention numbers, breach contacts, and a decision on whether belief-adjacent motivation may be collected at all. Until that decision, the local demo can seal the optional answer but production collection remains off.
