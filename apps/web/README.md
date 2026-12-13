# FirstApply Web (`apps/web`)

Public job discovery frontend for FirstApply.

## Commands

- `npm run dev` — Start development server on strict port `5173`
- `npm run build` — Run `tsc -b && vite build`
- `npm run preview` — Preview production build on strict port `4173`
- `npm run lint` — Run ESLint
- `npm run test` — Run Vitest unit & component tests
- `npm run test:watch` — Run Vitest in watch mode
- `npm run test:coverage` — Run Vitest with V8 coverage

## Environment Variables

Copy `.env.example` to `.env.local` when connecting Supabase in a later phase. Never commit `.env` or secret keys.

## Development vs Production

- **Development (`import.meta.env.DEV`)**: Displays clearly labelled fictional demonstration jobs, companies, and workspace preview state.
- **Production (`import.meta.env.PROD`)**: Excludes all demonstration fixtures from the bundle, shows empty states until real backend data is connected, and gates `/account/*` behind an honest sign-in boundary.
