# Development

## Versions (checked 23 Dec 2026; recheck at setup)
- Next.js 16.5.x, latest patch (16.5.2 carried security fixes).
- React, Node.js, TypeScript, supabase-js, @supabase/ssr, Supabase CLI: not yet verified; select and pin at setup.

## Local (future)
Requires Node.js and a Docker-compatible runtime for the Supabase CLI. Keep `.env.local` out of Git; commit `.env.example` with names only.

## Environments
local -> staging -> UAT (optional) -> production, each with its own credentials.

## CI
install from lockfile -> typecheck -> lint -> unit and integration tests -> migration and RLS tests -> build -> E2E.

## Operations
Structured logs without secrets or personal data, error tracking, uptime and database monitoring. Roll back the app by redeploying the previous release; fix the database forward.

## Open decisions
Hosting, site purpose and content, roles, sign-in methods, languages, multi-tenancy, UAT, styling and test tools (proposed: Tailwind, Vitest, Playwright).

## References
- https://supabase.com/docs/guides/auth/server-side/nextjs
- https://nextjs.org/docs
