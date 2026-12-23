# Architecture

## Decisions
- One Next.js app serves the public site and the admin panel, using route groups.
- Server-first rendering; Server Actions for UI mutations; Route Handlers for webhooks and external clients.
- Authorisation is enforced in the server data layer and again by RLS.

## Intended structure (not yet created)
    src/
      app/(site)/            public pages
      app/(auth)/            sign-in flows
      app/admin/             admin panel
      app/api/               route handlers
      features/<name>/       components, actions, services, data, schemas
      components/ui/         shared UI
      lib/supabase/          client.ts, server.ts, proxy.ts, admin.ts (server-only)
      lib/                   env validation, errors, utilities
      types/database.ts      generated
      proxy.ts
    supabase/                config.toml, migrations/, tests/, seed.sql
    tests/                   integration/, e2e/

## Request flow
Browser -> proxy (session refresh) -> page or action -> auth and role check -> service -> data access -> Postgres (RLS)

## Phases
1. Foundation docs (this)
2. Project setup
3. Design system and public pages from the owner's design
4. Auth and roles
5. Admin panel features
6. Hardening and release

Phases after 1 are a proposal until the owner confirms them.
