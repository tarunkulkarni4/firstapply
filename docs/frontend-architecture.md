# Frontend Architecture

FirstApply consists of two independent React + TypeScript + Vite applications inside one repository:

- `apps/web`: Public job discovery platform (`5173` dev / `4173` preview).
- `apps/admin`: Internal operations & monitoring console (`5174` dev / `4174` preview).

## Feature-Based Structure (`apps/web/src/features/`)

- `jobs/`: Job types, IST/UTC date utilities, HTTP/HTTPS URL validation, `JobPosting` JSON-LD builder, Explore filtering/sorting/pagination, `JobCard`, `JobFilters`, `JobFeed`, `JobDetailsView`.
- `companies/`: Company profile types, company-to-job `companyId` summary derivation, canonical deduplication, directory filters, `CompanyCard`, `CompanyDetailsView`.
- `auth/`: Split-screen `AuthLayout`, `AuthBrandPanel`, React Hook Form + Zod schemas (`PASSWORD_MIN_LENGTH = 12` for registration/reset, un-trimmed passwords), redirect validation (`validateAuthRedirect`), honest unavailable `authService`.
- `bookmarks/`: Lightweight `SavedJobRecord` (`id`, `userId`, `jobId`, `savedAt`), `BookmarkButton` supporting `auth_required` and dev-preview toggling.
- `profile/`: `UserProfile`, `UserPreferences`, `NotificationPreferences`, deterministic `getRecommendedJobs` matcher, `AccountLayout` with production sign-in gate.

## Admin Structure (`apps/admin/src/`)

- `components/layout/AdminLayout.tsx`: Collapsible desktop sidebar (`Overview`, `Content`, `Operations`, `Platform`), mobile drawer, production access gate.
- `components/ui/`: Reusable `DataTable`, `TablePagination`, `StatusBadge`, `MetricCard`, `PageHeader`, `SearchInput`, `ConfirmDialog`, `TimestampDisplay`, `StatePanels`.
- `routes/AppRouter.tsx`: Route-level `React.lazy` + `Suspense` across all 17 admin routes.
- `services/adminService.ts`: Typed service boundaries returning empty datasets and honest unavailable responses in production.
