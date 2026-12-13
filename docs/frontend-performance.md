# Frontend Performance

## Route-Level Code Splitting

- `apps/web`: `Home` is loaded eagerly for fast initial paint (`/`), while all 15 secondary routes (`ExploreJobsPage`, `JobDetailsPage`, `CompaniesPage`, `CompanyDetailsPage`, auth pages, `AccountLayout`, and account pages) use `React.lazy` and `Suspense`.
- `apps/admin`: All 17 routes use `React.lazy` and `Suspense`.

## TanStack Query Configuration

Both apps configure `QueryClient` with:
- `staleTime: 60_000` (1 minute) to avoid redundant fetches during navigation.
- `refetchOnWindowFocus: false` to prevent unexpected UI refetches.
- Smart `retry` skipping retries on `401`, `403`, and `404` responses (up to 2 retries for transient errors).

### Future Backend Adjustments

Once Supabase and backend APIs are connected:
- Move Explore Jobs and Company Directory filtering/sorting/pagination from client-side `useMemo` to server-side paginated queries keyed by filter/page params.
- Scope private `/account/*` query keys with `userId` (`getPrivateAccountQueryKey`) and call `clearPrivateAccountCache(queryClient)` on sign-out or user switch.
