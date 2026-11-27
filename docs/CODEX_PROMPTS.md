# Codex build prompts

## Setup (you do this once)
1. Create an empty GitHub repository.
2. Add `AGENTS.md` at the root, `docs/ARCHITECTURE.md`, and `supabase/migrations/0001_init.sql` (the contents of `schema.sql`). Add this file as `docs/CODEX_PROMPTS.md`.
3. Create a Supabase project. Run the migration once in the SQL Editor.
4. In Auth settings, turn off new sign-ups. Add your user (email and password), copy its UUID, then run:
   `insert into public.app_owner (user_id) values ('YOUR-UUID');`
5. Put your keys in `.env.local` on your machine, or in your Codex environment settings. Never paste secrets into a prompt.

Send one prompt at a time. Test and commit before the next.

## Phase 1: Foundation and login
```
Read AGENTS.md and docs/ARCHITECTURE.md. Set up Next.js with TypeScript and Tailwind in this repo without removing existing docs or supabase files. Add scripts lint, typecheck, test, build. Add Supabase browser and server clients, session-refresh proxy, requireOwner(), email/password login, sign-out and a protected /app layout. Add .env.example. Build design tokens, fonts, navigation and base UI states. Test that signed-out and non-owner access is refused. Stop after this phase and report.
```

## Phase 2: Case studies and files
```
Build Phase 2: case study list and structured editor, private notes, autosave with a visible saved/failed state, direct-to-Storage upload (PNG, JPEG, WebP, PDF up to 10 MB), per-file public switch, publish and unpublish with confirmation, safe delete that removes Storage files first. Follow security section 6. Add tests. Stop and report.
```

## Phase 3: Public portfolio
```
Build /, /work and /work/[slug] using only anonymous access. Add the decision trail, recruiter mode (up to three most recently published cases), signed file URLs, page metadata and a friendly state for when the database is unavailable. Add tests proving drafts, private notes and private files are not readable anonymously. Stop and report.
```

## Phase 4: Skills and roadmap
```
Build skills, evidence linking, the "needs proof" rule, milestones, activity logging, the Asia/Kolkata streak, the skill constellation with a list alternative, the trail map and the Today recommendation rules. The public trail map may use only published case studies. Unit test streak and recommendation logic, including midnight IST. Stop and report.
```

## Phase 5: Jobs and interviews
```
Build the application pipeline with drag and drop plus a keyboard and mobile stage menu, next-action dates, and the interview question bank with practice mode and confidence rating. All of it is private. Add tests. Stop and report.
```

## Phase 6: AI coach
```
Build the AI PM coach exactly as in architecture section 7. Check current official Gemini API docs. Mock the model in tests. Cover missing key, timeout, 429, invalid JSON and the daily cap. Show what will be sent and a privacy warning before each request. Never log case content or keys. Stop and report.
```

## Phase 7: Polish and launch
```
Add the command palette, motion and view transitions, JSON export of all owner tables, and a full pass on mobile, accessibility and performance. Run all checks and Playwright tests for: login, create, upload, publish, view signed out, unpublish, track an application. Write README.md with Vercel deployment steps. Report measured results and remaining issues honestly.
```

## When something breaks
```
Here is the exact error and the steps to reproduce it: [paste, with secrets removed]. Find the root cause first, explain it briefly, make the smallest fix, add a test that would have caught it, and run all checks. Do not weaken RLS or authentication to make it pass.
```

## Final review
```
Review the repo as a sceptical security and UX reviewer. Check RLS, storage access, Server Action authorisation, secret exposure, XSS, mobile layout and keyboard access. List findings by severity with file and line. Do not change code yet.
```

## Acceptance checklist (test yourself)
- [ ] Signed out, /app redirects to login.
- [ ] A new sign-up is refused.
- [ ] A draft's public URL shows not found.
- [ ] Unpublished and private files cannot get a new link.
- [ ] Data is still there after refresh and sign-out.
- [ ] The app works with no Gemini key.
- [ ] The main flows work on your phone.
- [ ] The JSON export downloads and contains your records.
