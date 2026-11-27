# Trailmark: PM portfolio and growth tracker

"Trailmark" is a working name. Check the name and domain before using it publicly.

## 1. Product

**Core loop:** practise a PM skill, create proof, publish the best proof, apply, learn from the result.

**Users:** the owner (private workspace) and visitors such as recruiters (public pages, no login).

**Version 1 success:** the owner can create a case study, attach a file, link it to a skill, publish it, and track an application, from a phone or a laptop. Data survives refresh and sign-out.

**Not in version 1:** multi-user sign-up, social features, payments, native app, automatic job scraping.

## 2. System

```
Browser
  |-- public pages ------> Next.js on Vercel (server render, anonymous key)
  |-- workspace ---------> Next.js Server Actions (owner session cookie)
  |-- file upload -------> Supabase Storage (direct from browser, not via Vercel)
                              |
Next.js server --------> Supabase: Auth | Postgres with RLS | Storage
Next.js server --------> Gemini API (server only, owner only, 10 requests a day)
```

| Layer | Choice |
|---|---|
| App | Next.js (current stable, App Router), TypeScript strict |
| Styling and motion | Tailwind CSS, Motion, CSS view transitions where supported |
| UI primitives | Radix primitives, cmdk for the command palette |
| Forms and validation | React Hook Form, Zod |
| Data | Supabase with @supabase/ssr, generated database types |
| Tests | Vitest, Playwright |
| Hosting | Vercel Hobby (personal, non-commercial use) |

## 3. Routes

| Route | Access | Purpose |
|---|---|---|
| `/` | Public | Intro, selected work |
| `/work`, `/work/[slug]` | Public | Published case studies |
| `/login` | Public | Owner sign-in |
| `/app` | Owner | Today: next action, streak, due items |
| `/app/cases`, `/app/cases/[id]` | Owner | Editor, files, publish, AI review |
| `/app/skills` | Owner | Skill map, evidence, roadmap |
| `/app/jobs` | Owner | Application pipeline |
| `/app/interviews` | Owner | Question bank and practice |
| `/app/settings` | Owner | Public profile, data export |

## 4. Folder structure

```
src/
  app/(public)/        public pages
  app/(workspace)/app/ owner pages
  app/login/
  features/{cases,skills,jobs,interviews,coach}/
     components/  actions.ts  queries.ts  schema.ts
  components/ui/       shared primitives
  lib/supabase/        client.ts  server.ts  proxy.ts
  lib/auth.ts          requireOwner()
proxy.ts               session refresh (Next.js 16+; place inside src/ when using src/)
supabase/migrations/   SQL, starting with schema.sql
tests/
```

## 5. Data model

`schema.sql` is the source of truth.

- `profile`: public identity.
- `case_studies`: structured work. `case_notes` holds private notes in a separate table, because Row Level Security (RLS) hides rows, not columns.
- `case_assets`: file records; each file has its own public switch.
- `skills`, `skill_evidence`, `milestones`, `activity_logs`: growth tracking.
- `applications`, `interview_questions`: job search.
- `ai_reviews`: coach history and daily cap.

**Rules**
- A skill level of 3 or higher shows "needs proof" until it has linked evidence.
- Streak = consecutive Asia/Kolkata dates with at least one activity, ending today or yesterday. Calculate it; do not store it.
- Edits to a published case study go live when saved. The editor must say so. Unpublish first to rework privately.

## 6. Security

1. Turn off new user sign-ups in Supabase Auth. Create one owner user by hand, then insert its UUID into `app_owner`.
2. RLS is the real protection. Each Server Action also calls `requireOwner()`: verify identity with `getClaims()`, then check the `is_owner` RPC.
3. Use the publishable key in the app. Version 1 needs no Supabase secret key.
4. `GEMINI_API_KEY` is server only. Never prefix it with `NEXT_PUBLIC_`.
5. Files stay in a private bucket. Serve them through short-lived signed URLs (60 seconds). A link already issued works until it expires.
6. Storage path: `{case_id}/{uuid}.{ext}`. Upload the file, then insert its record; if the insert fails, remove the file. When deleting a case, remove its Storage files first: database cascade does not delete them.
7. Render user text as escaped text or sanitised Markdown. No raw HTML. Allow only `https:` links.
8. Do not cache public case pages in version 1, so unpublishing applies to the next request.

## 7. AI PM coach

**Flow:** owner clicks Review, sees exactly what will be sent, confirms. Server verifies owner, validates input (maximum 12,000 characters), calls `reserve_ai_review`, calls Gemini with a timeout, validates the JSON reply with Zod, then calls `finish_ai_review`.

**Sent:** title, type, summary and sections only. **Never sent:** private notes, applications, interview answers, files.

**Privacy:** Google states that free-tier content is used to improve its products. Do not submit confidential, employer, college-internal or personal data about other people.

**Output:** score 1-5 with a reason for each of problem clarity, user evidence, option trade-offs, metrics and risks; up to 3 strengths; up to 3 gaps; 3 interview follow-up questions; one next action. Feedback is advice and never changes skill levels automatically.

**Configuration:** the model ID comes from `GEMINI_MODEL`. Choose a model that AI Studio shows as free for your project. Quotas vary and change. The app must work fully when the key is missing or the quota is used up.

## 8. Design: "The Trail"

A new identity: your PM growth shown as a route you can explore.

| Token | Value | Use |
|---|---|---|
| Night | `#0B1020` | Dark background |
| Paper | `#F4F1EA` | Light background and reading pages |
| Ink | `#171A24` | Text on light |
| Signal | `#C8F560` | Progress and main action on dark |
| Violet | `#7C6CF2` | Decorative route lines and AI coach |
| Coral | `#FF7A66` | Due and attention states, with a text label |

Type: Space Grotesk (headings), Inter (body), JetBrains Mono (data).

**Signature experiences**
1. **Trail map:** SVG route of milestones and published proof. Selecting a node opens its evidence.
2. **Skill constellation:** brightness shows level; links show evidence. A list view gives the same information.
3. **Decision trail:** public case studies move through problem, evidence, options, decision and metrics with a progress rail.
4. **Command palette:** Ctrl/Cmd+K to create, search and move around, with a visible button on mobile.
5. **Today view:** one recommended action chosen by plain rules: overdue job action, then overdue milestone, then largest skill gap.
6. **Recruiter mode:** a 60-second summary of the best three case studies.

**Quality rules:** mobile-first from 360px; keyboard access; visible focus; WCAG AA contrast; respect reduced motion; animate mainly transform and opacity; design loading, empty, error and success states. Targets: LCP under 2.5s, CLS under 0.1, INP under 200ms. Never show invented metrics or sample achievements on public pages.

## 9. Free-tier limits and operations

- Supabase Free: 500 MB database per project, 1 GB file storage, 2 active projects. Check current pricing before launch.
- Free projects pause after a week of low activity. Open the app and your Supabase dashboard before sharing your portfolio with a recruiter. Restore a paused project from the dashboard.
- Do not rely on free-tier backups. Settings must offer a JSON export of all tables. It does not include files, so keep your original uploads. Export monthly.
- Environment variables: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `GEMINI_API_KEY` (optional), `GEMINI_MODEL` (optional).
