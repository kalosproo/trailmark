# Phase 5 verification

Implemented private jobs pipeline, drag/drop and keyboard/mobile stage menu, application create/edit with HTTPS links and next-action dates, Today links to applications, interview question bank, linked applications, saved answers, practice reveal, confidence and server-calculated IST practice dates. No dependency or migration changes. Phase 6 not started.

Checks: npm.cmd test (100 passed), npm.cmd run lint, npm.cmd run typecheck, npm.cmd run build passed. Browser suite: 11 passed initially with one fixture selector failure; corrected the selector and reran both Phase 5 tests successfully. Tested real interactive components with mocked Server Actions for stage changes, drag/drop, failed saves, answer reveal/save, confidence reordering and 360px reduced-motion layout. Protected live routes redirect to login.

Fixed empty optional job URL validation exposed by unit tests. Browser tests initially started before the build completed; rerun used the completed build.

Not verified: signed-in browser saves against Supabase, actual jobs/interview RLS with database roles, screen-reader behavior. Existing owner policies remain unchanged. Mocked interaction tests do not prove the authenticated end-to-end database flow.

Manual acceptance: create an application, move its stage with menu and drag, add an overdue next action and check Today, refresh; create a question linked to the application, reveal and replace its answer in practice, save confidence, refresh and sign out. Confirm both routes are inaccessible signed out.

Changed files: src/features/jobs/{schema,queries,actions}.ts and components/{application-fields,pipeline}.tsx; src/features/interviews/{schema,queries,actions}.ts and components/{question-fields,practice}.tsx; workspace jobs/page.tsx, interviews/page.tsx, layout.tsx; src/features/skills/logic.ts; globals.css; package.json; tests/jobs-interviews.test.ts; tests/build-phase5-fixture.mjs; tests/e2e/jobs-interviews.spec.ts; this report.

References: https://nextjs.org/docs/app/getting-started/mutating-data and https://supabase.com/docs/reference/javascript/update. Gemini not used.
