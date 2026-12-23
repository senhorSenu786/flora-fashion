---
trigger: glob
globs: "**/supabase/**, **/*.sql"
---
# Database
- All schema changes are CLI migrations in Git. Never edit an applied migration; add a new one.
- Each new exposed table ships in one migration with: constraints, indexes, grants, RLS enabled, policies, and tests.
- Write separate policies per operation, with `to authenticated` (or the intended role). UPDATE needs `using` and `with check`.
- Use `(select auth.uid())` in policies and index the columns policies filter on.
- Views exposed to clients use `security_invoker = true`.
- `security definer` only when required: `set search_path = ''`, qualified names, revoked execute from `public`.
- Related writes go in one transaction (a database function). Paginate lists; avoid N+1.
- Regenerate types after each schema change.
