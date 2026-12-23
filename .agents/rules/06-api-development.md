---
trigger: glob
globs: "**/route.ts, **/actions.ts, **/actions/**/*.ts"
---
# API
- Order: rate limit (sensitive endpoints) -> authenticate -> validate (Zod) -> authorise -> execute.
- Allow-list writable fields; never spread a request body into an insert or update.
- Response shape: `{ data }` or `{ error: { code, message } }`.
- Status codes: 400, 401, 403, 404, 409, 422, 429, 500.
- No internal errors or SQL in responses.
- Set timeouts on external calls; retry only idempotent ones, with backoff and a limit.
