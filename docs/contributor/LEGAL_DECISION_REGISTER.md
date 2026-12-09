# Legal and product decision register

A row in this file is not counsel approval. Status values are `pending_counsel`, `pending_owner`, `disabled`, or `local_only`. No approval date is recorded because none was supplied.

| Gate | Owner | Status | Scope | Evidence | Approval | Review due | Limit |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Legal entity, ownership, tax and religious status | Mark and qualified counsel | pending_counsel | Organization receiving any work | `approval_evidence.gate_classification` and `organizations.legal_name_status=unknown_pending_counsel` | none | before any release | No entity name was invented |
| Worker classification and unpaid work | Qualified labor counsel | pending_counsel | Every role and work state | Database accepts only `pending_legal_review` | none | before any task assignment | Productive states cannot be stored |
| Religious eligibility and priest contact | Qualified counsel | pending_counsel | Every jurisdiction | Priest kind cannot be stored; contact switch is false | none | before any religious question is required | Faith motivation is optional and not a ranking input |
| Neutral identity evidence and accommodation | Qualified counsel and privacy owner | pending_counsel | Identity proofing | Mock adapter only; manual path is the local behavior | none | before any vendor session | No citizenship or specific ID demand is implemented |
| Biometric comparison | Counsel, privacy, security, accessibility | pending_counsel | Capture, processing, storage jurisdictions including IL, TX, and WA | Real biometric switch is false | none | before any face comparison | No templates or images are stored |
| Background checks and adverse action | Qualified counsel | pending_counsel | FCRA and state or local fair-chance rules, if a consumer report is used | Policy status is only `not_approved` | none | before any report request | Provider status cannot reject an applicant |
| Agreement text, e-sign, and IP | Qualified counsel | pending_counsel | Each classification and jurisdiction | Template status cannot be `active` | none | before any signature is relied on | Placeholder text is not legal prose |
| Noncompete | Qualified counsel | disabled | All relationships | Category `noncompete` is rejected by schema | none | remain disabled absent a narrow written approval | A volunteer form must not carry one |
| Automated routing and AEDT | Governance owner and counsel | pending_counsel | NYC Local Law 144, Colorado, and other locations before launch | `ALLOW_AI_ROUTING` is false | none | immediately before any model use | Suggestions are unverified and nonfinal |
| Minors | Counsel and safeguarding reviewer | pending_counsel | Anyone under 18 | Unchecked or false adult confirmation does not open a youth path | none | before any minor path | Local draft does not collect youth data |
| Production route and release owner | Mark | pending_owner | `nyahsark.com/contribute` and the runtime environment | No storefront asset was added | none | before publication | Local preview is `127.0.0.1` only |

Authoritative public references used as research starting points are listed in the master prompt. They were not re-fetched from the official sites during this local build, so they are not marked as a current legal opinion. Recheck the official text before design signoff and again before launch.
