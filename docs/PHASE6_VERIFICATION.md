# Phase 6 verification

Implemented owner-only PM coach with an explicit snapshot preview and renewed consent for every request, privacy warning, a 12,000-character serialized case-input limit, 30-second Gemini timeout, Zod response validation, reserve_ai_review / finish_ai_review lifecycle, and recent private review history. Only title, kind, summary and known sections are sent. No private notes, files, applications or interview answers are selected for the model. No skills are changed. No new dependency, migration, model selection or paid service was added.

Commands passed: npm.cmd test (110 tests), npm.cmd run lint, npm.cmd run typecheck, npm.cmd run build. Regression browser suite: npm.cmd run test:e2e with PLAYWRIGHT_PORT=3500 (12 checks). Coach tests mock the provider and database: owner guard, allowlisting, consent, size limit, missing configuration, reserve-before-generation, daily-cap denial, success/failure persistence, header authentication, timeout, 429, invalid JSON and invalid scores.

No live Gemini request was made and no case content was sent. Not checked live: provider model compatibility/quota, authenticated coach UI flow, RPC concurrency/ten-request enforcement, failure persistence against Supabase, coach screen-reader/mobile interactions. The existing reservation function uses an advisory transaction lock and counts all attempts on Asia/Kolkata dates; it was inspected, not altered. An interrupted request can leave a pending record which still counts toward the cap. History explains that state.

Manual acceptance: open a case, click Review with AI, inspect the exact snapshot and privacy warning, cancel first; repeat and consent only with nonconfidential data. Missing key/model must give a friendly message with the editor still usable. With a model confirmed free for your own project in AI Studio and credentials entered locally, confirm one request, inspect scores and saved history, and refresh. Never put credentials in chat. No model is hardcoded; configuration uses GEMINI_API_KEY and GEMINI_MODEL. The preview includes current editor fields and does not implicitly save them.

Changed files: src/features/coach/schema.ts, gemini.ts, service.ts, actions.ts, history.tsx, components/coach.tsx; src/features/cases/components/editor.tsx; src/app/(workspace)/app/cases/[id]/page.tsx; src/app/globals.css; tests/coach.test.ts; this report.

Official docs checked: https://ai.google.dev/api/generate-content, https://ai.google.dev/gemini-api/docs/structured-output, https://ai.google.dev/gemini-api/terms, https://nextjs.org/docs/app/getting-started/mutating-data, https://supabase.com/docs/reference/javascript/rpc. Google pages currently redirect to aistudio.google.com. Used REST generateContent and JSON schema output with application-side validation. Gemini free-tier data-use warning follows the official terms.

Phase 7 was not started. Phase 6 is a local commit, not pushed.
