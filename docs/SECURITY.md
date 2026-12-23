# Security

## Model
- Authentication: Supabase Auth with `@supabase/ssr` cookie sessions.
- Authorisation: separate from authentication. Proposed: a `user_roles` table that users cannot write, checked on the server and in RLS.
- Admin routes check the role in the data layer for every read and write, not only in the layout or proxy.

## Keys
- `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`: may reach the browser.
- `SUPABASE_SECRET_KEY`: server-only; bypasses RLS. Use only for narrow admin tasks, after an authorisation check.
- Use the new `sb_publishable_` / `sb_secret_` keys, not legacy anon / service_role.

## Sessions
Follow the current official Supabase SSR guide. Do not cache responses that set auth cookies. `getClaims()` verifies the token but may not notice a recent sign-out or ban; use `getUser()` where that matters.

## Storage
Private buckets; policies on `storage.objects`; server-checked type and size limits; generated file paths; short-lived signed URLs.

## Realtime
Off by default. When used, require private channels with authorisation policies.

## Also required
Rate limiting on auth and sensitive endpoints, security headers including CSP, redirect allow-list, dependency patching, audit log for admin actions, MFA for admins (recommended).
