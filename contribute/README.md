# Nyah's Ark Contributor Application

Local, provider-neutral implementation on `feature/contributor-qualification-portal-20261126`.

This is not a production release. Registration is closed, productive work is blocked, and every `ALLOW_*` switch in `contribute/src/constants.js` is false.

Read `docs/contributor/COMPLETION_REPORT.md` before using any script. The preview server is:

```text
node contribute/scripts/local-preview.mjs
```

It listens on `127.0.0.1:8787` and can create only the labeled mailbox `synthetic+local-demo@example.test`. Do not type information about a real person.

The bootstrap command refuses production and refuses to read an email from the command line:

```text
node contribute/scripts/bootstrap-superadmin.mjs
```
