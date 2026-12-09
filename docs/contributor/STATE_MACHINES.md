# State machines

## Application

Clients never write `applications.state`. A transition inserts an append-only event, and the state update is rejected unless that event exists. Edges live in `application_transition_rules`.

Reachable local path: `draft`, `email_verified`, `notices_presented`, `consents_recorded`, `identity_pending`, `identity_manual_review`, `identity_failed`, `identity_verified`, `documents_pending`, `references_pending`, `agreements_pending`, `ready_to_submit`, `submitted`, `under_review`, `information_requested`, `interview_requested`, `conditionally_approved`, `rejected`, `withdrawn`, `retention_hold`, `deletion_eligible`, `deleted_or_anonymized`.

Blocked by trigger even if a later migration might name them: `approved`, `team_eligible`, `active`, `paused`, `suspended`, `completed`.

`draft` to `email_verified`, and `email_verified` to `notices_presented`, are system steps. The local API exposes them only with `LOCAL_SYSTEM_PROOF` while the execution mode stays local. A caller cannot choose another target state on those routes.

`identity_verified` in this build sets `assurance_label=synthetic_not_a_verification`. It is not a provider result. Withdrawal is applicant-driven and expires identity sessions. Rejection requires a human actor and a reason outside the prohibited automated set. Reapplication inserts a new application row.

Parallel records, rather than more application states, track identity sessions, documents, references, credentials, and signature packets.

## Agreements

Stored statuses: `draft_placeholder`, `counsel_review`, `withdrawn`, `superseded`. `active` cannot be inserted. Versions cannot be updated or deleted. Evaluation of a signature always returns `legalEffect: false` and `grantsProjectAccess: false`.

## References

Professional or community only, status `draft_unsent`. Outcomes that can be recorded later: `pending`, `could_not_confirm`, `disputed`, `declined`, `waived_by_authorized_reviewer`. `confirmed` is not a stored value.

## Credentials

Statuses: `self_claimed`, `evidence_present`, `unable_to_verify`, `expired`, `disputed`. Issuer labels in local mode must contain `(synthetic)`. There is no AI-verified status.

## Work

Project status is only `disabled_nonproduction_template`. Assignments are only `blocked_pending_gates`. Team membership is `sandbox_nonproductive` or `revoked`. High-impact sandbox acceptance requires two team leads who are not the author. Revocation removes membership immediately.

## Admin bootstrap

`must_change_password` starts true. The default password port returns failure and does not clear the gate. A local test double can clear it only when it proves the same profile and subject, names the password-change operation, and reports that it stored nothing and changed no remote account. The bootstrap session then moves through MFA, recovery, and the security notice. Each success revokes that session. After the notice, bootstrap is closed. Privilege still requires MFA, recovery, the notice, assurance `aal2_totp`, and a recent sign-in. Rerunning bootstrap does not reset an account whose password-change flag is already clear.
