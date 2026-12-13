# Frontend Testing

Both `apps/web` and `apps/admin` use **Vitest** + **React Testing Library** (`jsdom`) for permanent automated unit and component tests.

## Running Tests

```bash
# Public app
cd apps/web
npm run test
npm run test:coverage

# Admin app
cd apps/admin
npm run test
npm run test:coverage
```

## Coverage Scope

- `apps/web`:
  - `jobsLogic.test.ts`: IST/UTC date formatting, date-only deadline boundaries (provisional UTC end-of-day policy), 72-hour closing-soon logic, URL & eligibility gating, Explore Jobs AND/OR filters, pagination, `JobPosting` JSON-LD eligibility.
  - `companiesLogic.test.ts`: Company-to-job `companyId` summaries, canonical `applyUrl` deduplication, sorting, URL validation.
  - `authLogic.test.ts`: Email trimming, Unicode names, 12-char password policy without trimming, redirect validation & loop rejection.
  - `workspaceLogic.test.ts`: Profile & preference validation, duplicate tag prevention, saved-job joins/sorting, deterministic recommendations.
  - `jobComponents.test.tsx`: `JobCard`, `JobFilters`, `BookmarkButton`, `TagInputField`, `LoginPage`.
- `apps/admin`:
  - `adminLogic.test.ts`: Derived dashboard metrics, 5-stage pipeline aggregation, publication vs availability & duplicate separation, source config vs health separation, manual publishing Zod validation, pagination, unavailable service boundaries.
  - `adminComponents.test.tsx`: `StatusBadge`, `ConfirmDialog` (Escape dismissal), `SearchInput`, `ManualPublishingPage`, read-only `AuditLogsPage`.

## Playwright End-to-End Configuration

Playwright configurations (`playwright.config.ts`) and E2E specs (`e2e/`) are provided in both apps targeting Chromium. Browser execution requires Chromium binaries (`npx playwright install chromium`) in an environment with network/browser support.
