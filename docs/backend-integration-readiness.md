# Backend Integration Readiness

## Public Application (`apps/web`)

| Service | Current State | Auth Required | Future Integration Point |
| --- | --- | --- | --- |
| `jobsService.fetchJobs` | Dev fixtures / `[]` in prod | No | Supabase `jobs` table with server-side filters, sort & pagination |
| `jobsService.fetchJobById` | Dev fixtures / `null` in prod | No | Supabase `jobs` query by `id` |
| `companiesService` | Dev fixtures / `[]` in prod | No | Supabase `companies` + aggregated job counts view/RPC |
| `authService` | Honest `unavailable` | N/A | Supabase Auth (`signInWithPassword`, `signUp`, OAuth, reset, verify) |
| `bookmarksService` | Honest `unavailable` | Yes | Supabase `saved_jobs` table with RLS (`user_id = auth.uid()`) |
| `profileService` | Honest `unavailable` | Yes | Supabase `profiles`, `user_preferences`, `notification_preferences` with RLS |

## Admin Application (`apps/admin`)

All 12 operational domains (`adminService`) currently return empty datasets and `unavailable` mutation responses in production.

Future integration requires:
1. Supabase Auth + server-verified administrator role & MFA.
2. Row Level Security and privileged backend/Edge Function endpoints for job publishing, source configuration, collection run triggering, error resolution, report moderation, user management, and immutable audit log insertion.

## SEO & Structured Data Integration Point

`buildJobPostingJsonLd(job)` in `apps/web/src/features/jobs/utils/jobPostingSchema.ts` is ready to inject `<script type="application/ld+json">` on `/jobs/:jobId` once real, non-demo job records are served from Supabase. Note: pure client-side rendered metadata has indexing limitations for crawlers that do not execute JS; SSR/prerendering can be evaluated after backend launch.
