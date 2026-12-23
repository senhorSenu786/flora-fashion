# Database strategy
- Normalised schema; UUID keys; `timestamptz` timestamps; foreign keys with deliberate delete behaviour.
- Constraints enforce integrity (not null, unique, check).
- Supabase CLI migrations are the only source of truth.
- Grants and RLS are both written explicitly for every exposed table.
- Generate types with `supabase gen types typescript --local > src/types/database.ts`.
- Single-tenant assumed; multi-tenancy needs a decision before the first table.

## Release and recovery
Test on an empty local database, then staging. Note a recovery plan in each risky migration. Prefer forward fixes. Confirm the backup and point-in-time options of the chosen Supabase plan and test a restore. Database backups do not include Storage files.

## Schema decisions
| Date | Decision | Reason |
|---|---|---|
