# Trailmark

Phases 1–2: Next.js foundation, owner authentication, case-study editing, private notes, autosave and file management. Public portfolio pages and later phases are not implemented.

## Local development

Use Node.js 20.9 or later (the installed Node 24 is supported). In PowerShell:

```powershell
npm.cmd ci
npm.cmd run dev
```

Open http://localhost:3000. `.env.local` is ignored by Git. For another checkout, copy `.env.example` to `.env.local` and enter the Supabase project URL and publishable key. Gemini is optional and unused in Phase 1. Never use a secret or service-role key.

## Verification

```powershell
npm.cmd run lint
npm.cmd run typecheck
npm.cmd test
npm.cmd run build
npx.cmd playwright install chromium
npm.cmd run test:e2e
```

Browser tests start the production server on port 3100, separate from the usual preview on port 3000. Unit tests mock Supabase to test owner, non-owner, authentication failures, validation, and sign-out without credentials. Browser tests exercise public pages, signed-out and forged-session refusal, POST protections, keyboard navigation, and the 360px layout.

## Authentication boundaries

The login POST route validates credentials with Zod and checks the request Origin before calling Supabase. It verifies claims with `getClaims()` and calls `is_owner` before granting access; non-owner sessions are signed out locally. Login uses a route handler because a signed-out user cannot satisfy `requireOwner()` before authentication.

The workspace layout and page independently call `requireOwner()`. The sign-out Server Action also calls it. The proxy refreshes cookies; authorization stays at the server access boundary and in database RLS. No `getSession()` or privileged Supabase key is used.

Database types are generated from the hosted public schema. Applied migrations must never be edited. Supabase CLI v3 defaults to local targets: always select `--remote` explicitly when intentionally working on the linked hosted project. Never reset the hosted database.

Manual acceptance: sign in using the owner account in the browser, refresh `/app`, sign out, and confirm `/app` redirects to `/login`. Do not put passwords in chat, source files, or test configuration.
