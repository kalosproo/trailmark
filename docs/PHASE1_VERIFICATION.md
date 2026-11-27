# Phase 1 verification

Implemented Next.js 16 foundation, Trail design tokens/fonts, public placeholder, owner login POST, Supabase clients, session refresh, requireOwner, protected workspace and sign-out.

Checks passed:
- npm.cmd run lint (no warnings)
- npm.cmd run typecheck
- npm.cmd test (13 tests)
- npm.cmd run build
- npm.cmd run test:e2e (4 browser tests)
- Desktop and 360px screenshots inspected; no horizontal overflow.

Unit tests cover signed-out/non-owner denial, owner access, claims errors, login validation, cross-origin denial, session clearing and sign-out. Browser tests exercise the actual production build with real signed-out Supabase access. Successful owner and non-owner authentication responses are mocked in unit tests.

Live manual acceptance passed on 2026-11-27 against the local production build and hosted Supabase project. The owner entered credentials privately and confirmed successful login, persistence after a page refresh, successful sign-out, and refusal to reopen the workspace after sign-out. Screenshots supplied by the owner confirmed the workspace and signed-out confirmation pages.

Not checked: session refresh after token expiry and live authentication with a separate non-owner account. Non-owner refusal is covered by unit tests. No Phase 2 functionality or production deployment.

Initial browser failure was an ambiguous test selector matching the Next.js route announcer; corrected and all browser tests passed. Setup remains unchanged; no database migration was edited or applied during Phase 1.

Official references checked:
- https://nextjs.org/docs/app/getting-started/installation
- https://nextjs.org/docs/app/api-reference/file-conventions/route
- https://supabase.com/docs/guides/auth/server-side/nextjs

Changed files:
- .env.example
- README.md
- eslint.config.mjs
- next-env.d.ts
- next.config.ts
- package-lock.json
- package.json
- playwright.config.ts
- postcss.config.mjs
- src/app/(public)/page.tsx
- src/app/(workspace)/app/layout.tsx
- src/app/(workspace)/app/loading.tsx
- src/app/(workspace)/app/page.tsx
- src/app/error.tsx
- src/app/globals.css
- src/app/layout.tsx
- src/app/login/page.tsx
- src/app/login/session/route.ts
- src/app/not-found.tsx
- src/components/ui/empty-state.tsx
- src/features/auth/actions.ts
- src/features/auth/components/login-form.tsx
- src/features/auth/schema.ts
- src/lib/auth.ts
- src/lib/supabase/client.ts
- src/lib/supabase/config.ts
- src/lib/supabase/database.types.ts
- src/lib/supabase/proxy.ts
- src/lib/supabase/server.ts
- src/proxy.ts
- tests/auth.test.ts
- tests/e2e/foundation.spec.ts
- tsconfig.json
- vitest.config.ts
- .gitignore
- docs/PHASE1_VERIFICATION.md
