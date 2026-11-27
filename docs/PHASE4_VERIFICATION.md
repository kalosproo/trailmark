# Phase 4: skills and roadmap

Implemented private skill creation/editing, levels and targets, case evidence linking with notes, confirmed unlinking, the level >= 3 "Needs proof" rule, milestones with optional linked skills/dates and trail order, completion/reopening, activity logging, calculated Asia/Kolkata streaks, and Today recommendations. Skills have a constellation and equivalent detailed list. The owner trail links milestones to their skill evidence and published cases to their public pages. The home page trail uses its three most recent anonymous published cases only. No dependencies, services or migrations were added. Phase 5 was not started.

Recommendations use overdue active job actions, then overdue incomplete milestones, then the largest positive skill gap. Oldest overdue dates win; ties use stable IDs (skill ties use name then ID). Due today is not overdue. Offer/rejected/withdrawn jobs are treated as closed. The Phase 4 job recommendation links to the due-action text on Today; job editing remains Phase 5. Dates refresh on navigation/refresh, not on a background midnight timer.

## Checks run

- `npm.cmd run lint`: passed.
- `npm.cmd run typecheck`: passed.
- `npm.cmd test`: 88 tests passed. Covers IST midnight, yesterday grace day, duplicates, gaps, leap/year boundaries, recommendation priority and exclusions, needs-proof, server validation, every new action's owner guard, mutations and safe errors, full-history pagination, escaped rendering, evidence controls and public/private separation.
- `npm.cmd run build`: passed. `/app`, `/app/skills`, and public data routes are dynamic.
- `npm.cmd run test:e2e` with `PLAYWRIGHT_PORT=3400`: 10 browser checks passed. Existing login/public checks, signed-out skills denial, and native keyboard/360px/reduced-motion layout checks using isolated rendered growth fixtures. The fixture generation runs automatically through `pretest:e2e`.
- `npx.cmd --yes supabase db query --remote --yes --file tests/rls-growth.sql`: passed against linked project `trailmark` (`ieekagyniohhhmndfcff`). Owner role created/updated growth fixtures, IST date default matched, anonymous reads were denied, and authenticated non-owner reads/writes were blocked. All writes were inside a rolled-back transaction. No owner UID was written to a file.
- Read-only follow-up: `remaining_test_rows = 0`.
- Inspected the generated mobile skill page and desktop Today screenshots. Fixtures are local, ignored test artifacts; no sample content was published.
- `.env.local` is ignored; only empty `.env.example` is tracked. Checked staged files for credential patterns before committing.

Initial browser run failed because the sandbox redirected Playwright's browser cache to an empty location. Retrying outside that redirection used the existing installed Chromium and passed; no browser installation or security-setting change was needed.

## Limits and manual acceptance

The signed-in browser-to-Server-Action-to-database flow has not been exercised live. Action behavior is unit-tested with a mock client; database permissions and writes are independently tested with real roles. Browser fixture checks use static output of real Server Components, so they do not prove hydration, pending/error announcements or save-and-refresh behavior. Screen-reader behavior was not manually tested. A full-history read avoids silently truncating streaks but may need optimization for unusually large datasets.

Manual acceptance, one step at a time when the owner is ready:

1. Sign in and open Skills & roadmap. Create a skill at level 3; confirm Needs proof in the constellation and list.
2. Link a case and add an evidence note. Confirm Needs proof clears and the evidence opens that case. Refresh to verify persistence.
3. Create a milestone linked to the skill with yesterday's date. Open Today and check it is recommended. Complete it, then check the next recommendation; reopen it if desired.
4. Log activity for today and yesterday (IST). Confirm a two-day streak if no earlier consecutive activity exists; a second entry on the same date must not increase the streak.
5. Sign out and verify the skills route returns to login. The public trail must contain published work only, with no skill, activity or milestone data.

## Changed files

- `src/features/skills/logic.ts`, `schema.ts`, `queries.ts`, `actions.ts`
- `src/features/skills/components/growth-form.tsx`, `fields.tsx`, `constellation.tsx`, `trail-map.tsx`
- `src/app/(workspace)/app/skills/page.tsx`, `page.tsx`, `layout.tsx`, `error.tsx`
- `src/app/(public)/page.tsx`, `src/app/globals.css`
- `tests/skills.test.ts`, `skills-actions.test.ts`, `skills-queries.test.ts`, `skills-render.test.ts`, `rls-growth.sql`
- `tests/e2e/skills.spec.ts`, `tests/e2e/foundation.spec.ts`, `playwright.config.ts`, `package.json`
- `docs/PHASE4_VERIFICATION.md`

Official references checked: [Next.js mutations](https://nextjs.org/docs/app/getting-started/mutating-data), [revalidatePath](https://nextjs.org/docs/app/api-reference/functions/revalidatePath), [Supabase upsert](https://supabase.com/docs/reference/javascript/upsert), [returned mutation rows](https://supabase.com/docs/reference/javascript/using-modifiers-select). Gemini is not used in this phase. Applied the existing React best-practices and verification skills during review.
