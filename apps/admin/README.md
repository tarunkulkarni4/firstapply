# FirstApply Admin (`apps/admin`)

Internal operations and monitoring console for the FirstApply automated job discovery platform.

`apps/admin` and `apps/web` are completely independent, separately deployable frontend applications that will share future backend infrastructure (Supabase PostgreSQL, Auth, and Python collection workers).

## Installation & Development

```bash
cd apps/admin
npm install
npm run dev
```

- **Development port**: `5174` (`strictPort: true` in `vite.config.ts`).
- **Lint**: `npm run lint`
- **Production build**: `npm run build` (`tsc -b && vite build`)

## Routes

- `/login` — Internal administrator sign-in page
- `/` — Operations overview dashboard & 5-stage pipeline visualization
- `/jobs` & `/jobs/:jobId` — Job management & administrative job details
- `/companies` — Company registry & ATS board configuration
- `/sources` & `/sources/:sourceId` — Source integrations, configuration status & health
- `/collection-runs` & `/collection-runs/:runId` — Collection run history & sanitized logs
- `/errors` — Centralized operational error logs
- `/manual-publishing` — Exception-handling manual job publishing form
- `/reports` — User report moderation queue
- `/users` — Restrained user directory
- `/analytics` — Product usage analytics (click tracking vs external applications)
- `/audit-logs` — Read-only administrative audit history
- `/settings` — Planned collection schedules, policies & non-secret environment info

## Development Preview vs Production

- **Development (`import.meta.env.DEV`)**: Loads fictional operational fixtures from `src/data/devFixtures.ts` and allows temporary in-memory state updates for UI testing.
- **Production (`import.meta.env.PROD`)**: Excludes development fixtures from the bundle and blocks access to operational views until trusted backend authentication and server-verified administrator authorization are implemented.

## Security Limitations

- Frontend route guards are **not** a security boundary.
- Future integration must enforce administrator role verification, MFA, Row Level Security, and privileged audit logging on the backend.
- Never place service-role keys or administrative secrets in frontend environment variables.
