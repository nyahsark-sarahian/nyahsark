# Migrations

Forward migrations, in order:

- `contribute/migrations/0001_contributor_qualification.sql`
- `contribute/migrations/0002_session_authority.sql`

`0002` adds bootstrap closure, session purpose, absolute and idle expiry, role and assurance checks, and subject bindings. Rows copied from the earlier session table expire immediately so an old session does not become a long-lived credential.

Rollbacks for a local database only, in reverse order:

- `contribute/migrations/0002_session_authority_rollback.sql`
- `contribute/migrations/0001_contributor_qualification_rollback.sql`

Do not run either rollback against a database that holds records you must keep. Production is out of scope.

The migration tests apply `0001` to an empty database, roll it back, and apply it again. They also copy a `0001` session through `0002`, reject an unknown role and a mismatched subject, roll `0002` back, and then roll `0001` back. A second apply of either file fails closed. Do not edit `0001` after it has been applied anywhere. `0002` is the local correction for session authority.

Guards that later counsel approval would replace, in a new migration, not by an environment flag:

- `worker_classification` can only be `pending_legal_review`.
- Feature gates can only be disabled.
- Agreement and background policy statuses cannot become approved or active.
- Productive application states abort in `application_event_productive`.
- Sessions must have `synthetic=1`.
- `secret_material_recorded` must stay 0.

Foreign keys, opaque text keys, UTC text timestamps, and append-only triggers for audit, security events, state events, template versions, signature events, and deliverable versions are in the forward file.
