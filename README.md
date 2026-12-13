# FirstApply

Automated job discovery platform helping job seekers discover newly posted opportunities sooner, become early applicants, and apply directly through original application links.

## Applications

- `apps/web` — Public job discovery website (Vite dev port `5173`, preview port `4173`)
- `apps/admin` — Independent internal operations & monitoring console (Vite dev port `5174`, preview port `4174`)

Both applications are independently deployable frontend applications with zero runtime coupling. Shared backend infrastructure (Supabase PostgreSQL, Auth, Python collection workers, and GitHub Actions) will be integrated in later phases.

## Quick Start

### Public Website (`apps/web`)
```bash
cd apps/web
npm install
npm run dev        # http://localhost:5173
npm run build      # tsc -b && vite build
npm run preview    # http://localhost:4173
npm run test       # Vitest unit & component tests
npm run lint       # ESLint
```

### Admin Console (`apps/admin`)
```bash
cd apps/admin
npm install
npm run dev        # http://localhost:5174
npm run build      # tsc -b && vite build
npm run preview    # http://localhost:4174
npm run test       # Vitest unit & component tests
npm run lint       # ESLint
```

## Documentation

- [Frontend Architecture](docs/frontend-architecture.md)
- [Frontend Testing](docs/frontend-testing.md)
- [Frontend Performance](docs/frontend-performance.md)
- [Domain Contracts](docs/domain-contracts.md)
- [Backend Integration Readiness](docs/backend-integration-readiness.md)
- [Frontend Security Review](docs/frontend-security-review.md)
