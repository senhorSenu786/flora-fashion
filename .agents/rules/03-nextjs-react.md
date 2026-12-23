---
trigger: glob
globs: "**/*.tsx, **/app/**/*.ts, **/proxy.ts"
---
# Next.js and React
- Server Components by default; `'use client'` only for interaction, state or browser APIs, as low in the tree as possible.
- Use `proxy.ts`, not `middleware.ts`.
- Request APIs (`cookies`, `headers`, `params`, `searchParams`) are async.
- Do not fetch in `useEffect` when the server can fetch.
- Never cache user-specific data in a shared cache.
- Provide loading, error and empty states. Use semantic, keyboard-accessible markup.
- Follow hook rules; avoid global state unless several distant parts need it.
