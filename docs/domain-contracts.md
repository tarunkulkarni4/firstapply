# Domain Contracts (`apps/web` ↔ `apps/admin`)

`apps/admin` intentionally avoids importing directly from `apps/web/src` to preserve independent deployment. Overlapping domain concepts are kept compatible for future extraction into a shared package once the PostgreSQL schema is finalized.

## Contract Mapping

| Concept | `apps/web` (`JobListing` / `CompanyProfile`) | `apps/admin` (`AdminJobRecord` / `AdminCompanyRecord`) |
| --- | --- | --- |
| Job ID | `id: string` | `id: string` |
| Company ID | `companyId: string \| null` | `companyId: string \| null` |
| Availability | `status: 'active' \| 'closed' \| 'expired' \| 'unverified'` | `availabilityStatus: 'active' \| 'closed' \| 'expired' \| 'unknown'` |
| Publication | Implicit (`published` only on public site) | `publicationStatus: 'draft' \| 'pending_review' \| 'published' \| 'rejected' \| 'unpublished' \| 'archived'` |
| Work Mode | `'remote' \| 'hybrid' \| 'onsite'` | `'remote' \| 'hybrid' \| 'onsite'` |
| Employment Type | `'full_time' \| 'part_time' \| 'internship' \| 'contract' \| 'freelance' \| 'apprenticeship'` | `'full_time' \| 'part_time' \| 'internship' \| 'contract' \| 'freelance' \| 'apprenticeship'` |
| Company Type | `'startup' \| 'mnc' \| 'product' \| 'service' \| 'agency' \| 'nonprofit' \| 'government' \| 'other'` | `'startup' \| 'mnc' \| 'product' \| 'service' \| 'agency' \| 'nonprofit' \| 'government' \| 'other'` |
| Entry Type | `'automatic' \| 'manual'` | `'automatic' \| 'manual'` |
| Timestamps | `postedAt`, `discoveredAt`, `lastFetchedAt`, `lastVerifiedAt`, `applicationDeadline` (UTC ISO 8601 or `YYYY-MM-DD`) | Identical UTC ISO 8601 / `YYYY-MM-DD` semantics |

## Provisional Date-Only Deadline Policy

When a source provides only a date (`YYYY-MM-DD`) for `applicationDeadline` without a time or timezone, the frontend conservatively treats it as valid through the end of that UTC day (`23:59:59.999Z`) and never invents a local posting hour/minute for `postedAt`.
