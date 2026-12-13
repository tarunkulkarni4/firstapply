# Frontend Security Review

## Controls Verified

1. **No Secrets or Service-Role Keys**: Neither `apps/web` nor `apps/admin` contains hardcoded credentials, API secrets, or Supabase service-role keys. `.env.example` files document only public `VITE_*` placeholders.
2. **XSS / Untrusted Content**: All externally sourced job and company descriptions render as plain React text nodes (`whitespace-pre-line`). `dangerouslySetInnerHTML` is never used.
3. **URL & Redirect Safety**:
   - `isValidHttpUrl` restricts external application, source, website, and careers links to `http:` and `https:`, rejecting `javascript:`, `data:`, `vbscript:`, and `file:`.
   - External links open with `rel="noopener noreferrer"`.
   - `validateAuthRedirect` rejects external URLs, protocol-relative URLs (`//`), backslashes, control characters, and auth-route loops.
4. **No Fake Auth or Browser Persistence**:
   - No passwords, JWTs, or private user data are stored in `localStorage` or logged to the console.
   - `WorkspaceProvider` and `AdminStateProvider` never fabricate authenticated sessions; production builds exclude all dev fixtures via `import.meta.env.DEV` dead-code elimination.
5. **Hosting Headers (`public/_headers`)**:
   - Both apps include `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, and `X-Frame-Options: DENY`.
   - `apps/admin` includes `X-Robots-Tag: noindex, nofollow` and `Disallow: /` in `robots.txt`.

## Remaining Security Requirements (Backend Phase)

- Frontend route guards (`AccountLayout`, `AdminLayout`) are UX boundaries only, not security boundaries.
- Enforce RLS on all user and admin tables, server-side admin role + MFA checks, CSP headers once API origins are finalized, and server-generated audit logs.
