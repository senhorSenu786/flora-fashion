---
trigger: glob
globs: "**/*.ts, **/*.tsx"
---
# TypeScript
- `strict: true`. No `any`; use `unknown` and narrow.
- Use generated database types; never hand-copy or edit them.
- Derive input types from Zod schemas.
- Handle `null`/`undefined` and every Supabase `error` explicitly.
- Names: `kebab-case` files, `PascalCase` components and types, `camelCase` values.
