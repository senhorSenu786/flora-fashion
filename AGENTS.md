# Agent Instructions

Website with an admin panel. Next.js 16 App Router, TypeScript strict, Supabase.

## Current phase: 2 (home page and section admin, no database)
Temporary JSON file storage. No Supabase, auth, tables or migrations until the owner approves. Admin stays disabled in production until login exists.

## Always
- Work one approved phase at a time. The owner provides the design; do not invent screens or features.
- Check official docs before version-specific work. Record chosen versions in docs/DEVELOPMENT.md.
- Never expose secret keys, weaken RLS, or run destructive production operations without explicit approval.
- Never claim a test or build passed unless you ran it.
- If rules conflict, security wins. Ask when a decision is missing.

## Where to look
- Rules: `.agents/rules/`
- Design and reasoning: `docs/ARCHITECTURE.md`, `SECURITY.md`, `DATABASE.md`, `DEVELOPMENT.md`

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
