---
trigger: always_on
---
# Security
- Treat every Server Action and Route Handler as a public endpoint: validate input, authenticate, authorise.
- Verify identity on the server with `supabase.auth.getClaims()`. Never trust `getSession()` in server code.
- Proxy refreshes sessions; it is not the authorisation boundary.
- Take the user ID from verified claims, never from the client.
- Never use `user_metadata` for authorisation (users can edit it).
- Browser gets the publishable key only. Secret keys are server-only and never used for ordinary user operations.
- RLS on every exposed table, with least-privilege grants.
- Private buckets by default. No secrets in code, logs or Git.
