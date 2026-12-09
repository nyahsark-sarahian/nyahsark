# Release checklist

Every item is pending. Local tests do not check these boxes.

- [ ] Legal entity, owner, and tax or religious status are written
- [ ] Classification and wage analysis for each role and state
- [ ] Religious-eligibility decision, or a written decision to keep it disabled
- [ ] Jurisdiction matrix for privacy, biometrics, background checks, e-sign, covenants, and automated decisions
- [ ] Neutral identity policy and manual alternative
- [ ] Biometric DPIA, vendor DPA, deletion SLA, and performance evidence, or a decision to keep biometrics off
- [ ] Background-check policy if a consumer report will be used
- [ ] Counsel-approved agreement versions and IP policy
- [ ] Privacy notice, retention numbers, and rights contacts
- [ ] AI decision, if any model will be used
- [ ] Security review with no open critical or high issue. The 2026-11-26 local audit's high and medium code defects were remediated in this worktree. That remediation is not a production security acceptance
- [ ] WCAG 2.2 AA audit
- [ ] Incident contacts and a restore rehearsal
- [ ] Mark's real provider login, MFA, and a one-time handoff rehearsal
- [ ] Staging test with synthetic data
- [ ] Proof that disabled features still fail closed in that environment
- [ ] Release owner names the version and environment

Until those exist, the decision is HOLD. Do not deploy, push, merge, or invite applicants.
