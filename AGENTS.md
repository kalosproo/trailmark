# Instructions for Codex

## Project
Trailmark: a single-owner PM growth tracker with a public portfolio.
Read `docs/ARCHITECTURE.md` before any task. `supabase/migrations/` is the database source of truth.

## Working rules
- Do one phase at a time. State a short plan, build, verify, report, then stop.
- Never edit an applied migration. Add a new one.
- Ask before adding a service that costs money or a dependency outside the architecture.
- Check current official docs for Next.js, Supabase and Gemini APIs; do not rely on memory.
- Do not claim something works unless you ran it. List what you could not test.

## Code
- TypeScript strict. No `any` without a written reason.
- Server Components by default; client components only for interaction.
- Organise by feature. Validate every write with Zod on the server.
- Every Server Action calls `requireOwner()`. Use `getClaims()`; never trust `getSession()` on the server.
- Never use a Supabase secret or service_role key. Never disable RLS.
- Never commit `.env*` files except `.env.example` with empty values.

## UI
- Follow section 8 of the architecture. It must not look like a default admin template.
- Works at 360px, by keyboard and with reduced motion.
- Every data view has loading, empty and error states.
- No fake data on public pages.

## Done means
- `npm run lint`, `npm run typecheck`, `npm test` and `npm run build` pass.
- New behaviour has a test.
- The report lists changed files, commands run, results and manual steps.
