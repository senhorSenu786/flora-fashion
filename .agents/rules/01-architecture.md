---
trigger: always_on
---
# Architecture
- Organise by feature: `src/features/<name>/` holds components, actions, services, data access and schemas.
- `src/app/` is for routing and composition only.
- Dependency direction: UI -> actions/route handlers -> services -> data access. Never backwards.
- UI never queries Supabase for sensitive data; use the server-only data access layer (`import 'server-only'`).
- Features use each other only through public exports.
- Share code after a real second use. Add no layers or libraries without a stated need.
