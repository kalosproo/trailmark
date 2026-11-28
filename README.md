# Trailmark

A single-owner PM growth tracker and public portfolio. Includes case studies and files, skills/evidence, roadmap and IST streaks, applications, interview practice, optional Gemini feedback, workspace commands (Ctrl/Cmd+K) and private JSON export.

## Run locally (Windows PowerShell)

Use Node.js 20.9+ (Node 24 LTS was used here). Do not change execution policy.

```powershell
npm.cmd ci
npm.cmd run dev
```

Open http://localhost:3000. Copy `.env.example` to ignored `.env.local` for a new checkout. Enter values locally: NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY. Never use Supabase secret/service_role keys. Optional GEMINI_API_KEY and GEMINI_MODEL enable the coach; choose a model shown as free for your own project in AI Studio. No model is hardcoded. Free-tier content may be used to improve Google products; inspect the consent preview before sending anything.

## Verify

```powershell
npm.cmd run lint
npm.cmd run typecheck
npm.cmd test
npm.cmd run build
npx.cmd playwright install chromium
npm.cmd run test:e2e
```

Playwright uses port 3300 by default; set PLAYWRIGHT_PORT to choose another. Its pretest builds isolated UI fixtures with mocked writes. Those checks do not prove authenticated database saves. The optional owner acceptance scenario requires TRAILMARK_OWNER_STATE to point to a local, ignored Playwright storage-state file captured after manual login. Treat that file as a password; never commit or share it. The scenario creates test records, briefly publishes its case, then unpublishes and retains records. Run only on a project where those test writes are intended. No database reset or automatic deletion occurs.

## Deploy on Vercel

These are deployment instructions, not evidence of a deployment. Finish manual acceptance before sharing publicly.

1. Push the reviewed commits to your private GitHub repository.
2. In the official Vercel dashboard choose Add New → Project, connect GitHub and import `trailmark`. Select the correct personal account and the Next.js preset, repository root, and supported Node LTS. Hobby is for personal, non-commercial use.
3. Add the Supabase URL and publishable key in Vercel Project Settings → Environment Variables for the intended environment. Enter Gemini values only if desired. Never paste keys in chat or commit env files. Public-prefixed values are bundled at build time; redeploy after changing them.
4. Keep Next.js build/output defaults and deploy. Importing Git enables automatic deployments on subsequent pushes; production and preview branches may share data if configured with the same Supabase project.
5. In Supabase Auth URL Configuration, set Site URL to the production HTTPS URL and allow only intended redirect URLs. Keep new sign-ups disabled and exactly one app_owner row. This app's password login uses the same-origin `/login/session` route.
6. Test production: anonymous portfolio; login and refresh; create/upload/publish; view signed out; unpublish; track an application; export. Check mobile keyboard access and real performance before sharing. Confirm public pages have no private data.

Never reset the hosted database. `supabase/migrations` is the source of truth; do not edit applied migrations. Review/approve any new migration separately. CLI v3 remote commands must explicitly target `--remote`.

Official references: [Vercel Git imports](https://vercel.com/docs/git), [environment variables](https://vercel.com/docs/environment-variables), [project settings](https://vercel.com/docs/project-configuration/project-settings).

## Backups and security

Settings → Download private JSON export includes all 12 public owner tables, with pagination, but excludes uploaded file bytes and Auth credentials. Store it privately, retain original files separately, and export monthly. Avoid editing during export; sequential reads are not a transactional snapshot. On a table-read failure no partial export is downloaded. RLS and requireOwner protect private access; getClaims is used for server authentication. Signed public file URLs expire after 60 seconds.

## Verification limits

See `docs/PHASE7_VERIFICATION.md` for measured lab results and outstanding manual checks. Local browser metrics are not field Core Web Vitals. CSS view transitions progressively enhance full-document navigation where supported; client navigation remains functional without them. Motion respects reduced-motion preferences. No Vercel production deployment has been performed by this phase.
