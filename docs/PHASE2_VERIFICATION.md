# Phase 2 verification

Implemented case list/create/editor, eight structured sections, separate private notes, serialized debounced autosave with revision-conflict detection and retry, publish/unpublish confirmation, per-file visibility, direct browser-to-Storage uploads, metadata verification, failed-insert cleanup, 60-second signed downloads, and Storage-first file/case deletion. All exported Server Actions call requireOwner and all writes validate with Zod. No new dependencies or database migrations.

Checks passed:
- npm.cmd run lint
- npm.cmd run typecheck
- npm.cmd test: 45 tests
- npm.cmd run build
- npm.cmd run test:e2e: 5 browser tests

Coverage includes owner guards on every case action, validation, private note separation, partial-save reporting, revision conflicts, publish/unpublish confirmation, upload verification and cleanup failures, idempotent registration, per-file visibility, signed URL lifetime, Storage-before-database deletion, and autosave coalescing/retry. Browser checks cover signed-out case list/editor refusal plus existing public/login keyboard and 360px checks.

Limitations and manual acceptance:
- The owner confirmed access to the live case list, then reported checking all details and authorized the Phase 2 push. Individual authenticated create/edit/upload/publish/unpublish/delete results and mobile rendering were not independently observed by the agent. Storage and database writes in unit tests use controlled test doubles.
- Sign in privately, open Cases, create a draft, edit each section and private notes, wait for All changes saved, refresh and check persistence.
- Upload a supported file, download it, toggle its public setting, publish and verify the live-edit warning, then unpublish. Public portfolio rendering belongs to Phase 3.
- Only with a disposable case/file, confirm deletion and verify it disappears; cancel a deletion first to check confirmation behavior.
- Storage and Postgres cannot share a transaction. If Storage cleanup succeeds but database deletion fails, the UI reports the partial result and supports retry. Avoid editing/uploading the same case from another tab during deletion.
- If the browser closes between upload and registration, an unfinished private object can remain; case deletion lists the actual Storage folder to include these objects. No background cleanup service was added.

Resolved during verification: React ref initialization lint issue; browser tests moved to isolated port 3100 because the existing preview occupied port 3000. No security protections were weakened.

Official docs checked:
- https://nextjs.org/docs/app/getting-started/mutating-data
- https://supabase.com/docs/reference/javascript/storage-from-upload
- https://supabase.com/docs/reference/javascript/storage-from-info
- https://supabase.com/docs/reference/javascript/storage-from-remove
- https://supabase.com/docs/reference/javascript/storage-from-createsignedurl

Changed files:
- src/app/(workspace)/app/cases/[id]/page.tsx
- src/app/(workspace)/app/cases/error.tsx
- src/app/(workspace)/app/cases/loading.tsx
- src/app/(workspace)/app/cases/page.tsx
- src/features/cases/actions.ts
- src/features/cases/autosave.ts
- src/features/cases/components/assets.tsx
- src/features/cases/components/editor.tsx
- src/features/cases/components/new-case.tsx
- src/features/cases/queries.ts
- src/features/cases/schema.ts
- src/features/cases/service.ts
- tests/case-actions.test.ts
- tests/cases.test.ts
- README.md
- playwright.config.ts
- src/app/(workspace)/app/layout.tsx
- src/app/globals.css
- tests/e2e/foundation.spec.ts
- docs/PHASE2_VERIFICATION.md
