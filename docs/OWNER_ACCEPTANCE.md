# Owner acceptance progress

User-reported checks passed: owner login and refresh persistence; command search to Cases; draft creation; summary save/refresh; explicit save confirmation; file upload; public file toggle; publish; anonymous case view and download; unpublish and anonymous not-found; application creation, menu stage save/refresh, drag/drop with visible notification; overdue next action on Today and navigation to application details.

Manual testing paused at the user's request before interview testing. Remaining: interview practice, skills/evidence/milestones/activity, coach configuration and consent flow, export contents, final sign-out/private-route denial and production-specific verification. User explicitly authorized GitHub push and Vercel deployment before completing remaining checks.

Save-button feedback and fixed-position stage notifications were added during acceptance. Validation passed: 114 unit tests, lint, typecheck, production build and both focused jobs/interviews browser tests. Build initially failed to fetch fonts inside sandbox; network-enabled rebuild passed. No records were deleted.
