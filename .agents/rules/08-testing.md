---
trigger: model_decision
description: Apply when adding or changing behaviour, tests, migrations, auth or storage.
---
# Testing
- Unit: business logic and schemas. Integration: services, handlers, database. E2E: critical flows.
- Every table: pgTAP RLS tests for anonymous, owner, another user, and admin, for each operation.
- Every protected action: unauthenticated, wrong-role and invalid-input tests.
- Storage: test that another user cannot read, overwrite or delete a file.
- Migrations must apply cleanly to an empty database.
- Before done: typecheck, lint, tests, production build. Report what ran and what did not.
