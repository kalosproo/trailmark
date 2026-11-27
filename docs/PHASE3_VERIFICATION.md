# Phase 3 verification

User acceptance: the owner reported "all done" after the manual testing handoff and authorized moving to Phase 4. Individual manual test outcomes were not independently observed. Phase 3 push was authorized.

Implemented /, /work, /work/[slug], recruiter mode (up to three most recently published cases), decision-trail navigation, profile links, metadata, public file download route, and loading/empty/unavailable states. Public queries use a separate sessionless anonymous Supabase client and no-store fetches; the public layout is force-dynamic. No private notes are selected. Files are rechecked on request and signed for 60 seconds. No new dependencies or migrations.

Passed commands:
- npm.cmd run lint
- npm.cmd run typecheck
- npm.cmd test: 60 tests
- npm.cmd run build: all public data routes dynamic
- npm.cmd run test:e2e: 8 browser tests; corrected loaded-page screenshot timing and reran the affected test successfully
- npx.cmd --yes supabase db query --remote --yes --file tests/rls-public.sql: passed transactional assertions using actual anon role
- Read-only fixture verification: remaining_test_cases = 0

Database integration assertions prove published case/public file records are readable, drafts/private file records are hidden, private notes access is denied, and case/file records become unreadable after unpublishing. Fixtures were never committed and were rolled back. No Storage objects were created or deleted. Unit tests verify anonymous client configuration, public filtering, 60-second signing, private/unpublished file denial, no-store download responses, HTTPS links, section whitelisting, escaped text, metadata and friendly outage rendering.

Browser checks and visual review:
- Existing authentication checks remain green.
- Public work/recruiter navigation, no-store responses, nonexistent case/file denial, 360px layout and reduced motion passed.
- Loaded desktop work and mobile recruiter screenshots inspected.
- Current live portfolio has no published cases, so the empty states were exercised. Decision-trail content and metadata were render-tested with isolated unit fixtures.

Not checked live: a real published case detail page with content, an actual public Storage download/expiry, or an owner-driven publish-to-unpublish browser cycle. The database role tests cover visibility transitions; real file signing behavior is mocked in unit tests. No user content was published for testing.

Manual acceptance: publish a real or explicitly disposable case, open /work signed out, inspect the decision trail and recruiter summary, make one attachment public and download it, then unpublish and request the case/file again. Previously issued Storage URLs may remain valid until their 60-second expiry.

Official references checked:
- https://nextjs.org/docs/app/api-reference/file-conventions/route-segment-config
- https://nextjs.org/docs/app/api-reference/functions/generate-metadata
- https://supabase.com/docs/reference/javascript/initializing
- https://supabase.com/docs/reference/javascript/storage-from-createsignedurl

Changed files:
- src/app/(public)/error.tsx
- src/app/(public)/layout.tsx
- src/app/(public)/loading.tsx
- src/app/(public)/work/[slug]/files/[id]/route.ts
- src/app/(public)/work/[slug]/page.tsx
- src/app/(public)/work/page.tsx
- src/features/portfolio/components/case-cards.tsx
- src/features/portfolio/components/progress-rail.tsx
- src/features/portfolio/components/unavailable.tsx
- src/features/portfolio/content.ts
- src/features/portfolio/queries.ts
- src/lib/supabase/public.ts
- tests/e2e/portfolio.spec.ts
- tests/portfolio-render.test.ts
- tests/portfolio.test.ts
- tests/public-client.test.ts
- tests/rls-public.sql
- README.md
- playwright.config.ts
- src/app/(public)/page.tsx
- src/app/globals.css
- src/app/layout.tsx
- tests/e2e/foundation.spec.ts
- docs/PHASE3_VERIFICATION.md
