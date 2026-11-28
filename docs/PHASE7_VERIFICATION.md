# Phase 7 verification

Implemented cmdk workspace command palette with visible mobile button, Ctrl/Cmd+K, page commands, case-title search, dialog keyboard controls and Motion entrance respecting reduced motion. Added progressive CSS full-document view transitions where supported. Added owner Settings and JSON download for all 12 public owner tables with stable pagination, no-store headers and no partial exports on error. Updated README with current features, local setup, Vercel deployment instructions, credentials handling, backups and manual acceptance.

No deployment or push was performed. No database migration or reset. cmdk and motion are dependencies explicitly specified by the architecture. Export excludes file bytes and Auth credentials and is not a transactional snapshot; its UI explains these limitations.

## Commands and results

- npm.cmd test: 114 tests passed.
- npm.cmd run lint: passed after replacing native programmatic navigation with Next router navigation.
- npm.cmd run typecheck: passed.
- npm.cmd run build: passed, including final loading-state change.
- npm.cmd run test:e2e: initial run had 12 passed, 2 failed, 1 skipped. Fixed test assumptions about cmdk's accessible input name and Next loading/final heading overlap. Focused reruns passed all 4 affected checks; final launch rerun passed 2 and skipped the owner scenario. Across the suite, 14 checks passed and 1 remains skipped; this was not a single all-green full-suite run.
- npm.cmd audit --omit=dev: 0 vulnerabilities after retrying outside sandbox DNS restriction. Installation audit also reported 0 vulnerabilities.
- Export unit tests cover all tables, more than 500 rows, failure without partial backup, owner authorization and private download headers.
- Browser checks cover palette search/open/Escape using real components in an isolated fixture, protected settings/export routes, public mobile geometry, keyboard behavior and prior phase regressions. Navigation in the fixture is mocked; live owner palette navigation is not verified.

## Measured local performance

Chromium, local production server, 360x800 viewport, no CPU/network throttling. Samples collected after content/fonts rendered; these are short lab observations, not field Core Web Vitals or representative mobile-network measurements.

| Page | LCP sample | CLS sample |
|---|---:|---:|
| Home | 404 ms | 0 |
| Work | 52 ms | 0.0190 |
| Login | 48 ms | 0 |

Initial home/work CLS was 0.1159/0.1020. Reserving a viewport of space in the public loading state reduced it to the values above. INP was not measured. Public pages tested currently have no published cases, so populated portfolio performance is unverified. Inspected the home mobile screenshot; automated checks found no horizontal overflow on tested 360px pages. Existing fixture tests cover skills, Today, jobs and interview layouts. This is not a complete WCAG audit or manual screen-reader test.

## Remaining acceptance and launch work

The owner create/upload/publish/signed-out-view/unpublish/application scenario was added in tests/e2e/launch.spec.ts but skipped because TRAILMARK_OWNER_STATE was not supplied. A real signed-in session must be captured locally; credentials must never be sent in chat. The scenario retains its unpublished case, upload and application for inspection and does not delete them. Live successful login, private export contents, saved-data persistence, and owner command navigation still require acceptance. No claim is made that these end-to-end flows passed during Phase 7.

Live Gemini generation, production deployment, deployed security configuration, real-device testing and field performance remain unverified. The app's profile table is displayed publicly but a profile-editing UI is not implemented. Command create entries open the appropriate creation page rather than immediately creating a record. CSS document transitions do not cover every Next client navigation.

Manual next step: open the app and sign in, then follow the acceptance flow one instruction at a time. After acceptance, push reviewed commits and follow README deployment steps. Phase 7 stops here.

## Changed files

README.md; package.json; package-lock.json; src/app/globals.css; src/app/(public)/loading.tsx; src/app/(workspace)/app/layout.tsx; src/app/(workspace)/app/settings/page.tsx; src/app/(workspace)/app/settings/export/route.ts; src/features/navigation/command-palette.tsx; src/features/settings/export.ts; tests/export.test.ts; tests/e2e/launch.spec.ts; tests/e2e/jobs-interviews.spec.ts; tests/build-phase5-fixture.mjs; docs/PHASE7_VERIFICATION.md.

Official references checked: https://vercel.com/docs/git, https://vercel.com/docs/environment-variables, https://vercel.com/docs/project-configuration/project-settings, https://supabase.com/docs/reference/javascript/using-modifiers-range. No Gemini API changes in this phase.
