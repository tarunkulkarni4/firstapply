import type { JobListing } from '../../jobs/types/job.types'
import { isDeadlinePassed, parseIsoTimestamp } from '../../jobs/utils/date'
import { sortJobsByLatestDiscovered } from '../../jobs/utils/filterJobs'
import { isValidHttpUrl } from '../../jobs/utils/url'
import type {
    CompanyProfile,
    CompanyWithSummary,
} from '../types/company.types'

/**
 * Returns true if a job is currently discoverable/available on FirstApply
 * (not closed, not expired, and known application deadline has not passed).
 */
export function isAvailableCompanyJob(
    job: JobListing,
    now: Date = new Date(),
    includeDemo: boolean = import.meta.env.DEV,
): boolean {
    if (!includeDemo && job.isDemo) {
        return false
    }

    if (job.status === 'closed' || job.status === 'expired') {
        return false
    }

    if (isDeadlinePassed(job.applicationDeadline, now)) {
        return false
    }

    return true
}

/**
 * Deduplicates multiple source representations of the same canonical job.
 * Uses validated applyUrl when available, otherwise falls back to job.id.
 */
function getCanonicalJobKey(job: JobListing): string {
    if (isValidHttpUrl(job.applyUrl)) {
        return `${job.companyId ?? 'unknown'}::${job.applyUrl.trim().toLowerCase()}`
    }
    return `${job.companyId ?? 'unknown'}::${job.id}`
}

function deduplicateAvailableJobs(
    jobs: JobListing[],
    now: Date,
    includeDemo: boolean,
): JobListing[] {
    const byKey = new Map<string, JobListing>()

    for (const job of jobs) {
        if (!job.companyId || !isAvailableCompanyJob(job, now, includeDemo)) {
            continue
        }

        const key = getCanonicalJobKey(job)
        const existing = byKey.get(key)

        if (!existing) {
            byKey.set(key, job)
            continue
        }

        // Prefer verified active representation or most recently discovered representation
        const existingVerified =
            existing.status === 'active' && existing.lastVerifiedAt !== null
        const candidateVerified =
            job.status === 'active' && job.lastVerifiedAt !== null

        if (candidateVerified && !existingVerified) {
            byKey.set(key, job)
        } else if (candidateVerified === existingVerified) {
            const existingTs =
                parseIsoTimestamp(existing.discoveredAt)?.getTime() ?? 0
            const candidateTs =
                parseIsoTimestamp(job.discoveredAt)?.getTime() ?? 0
            if (candidateTs > existingTs) {
                byKey.set(key, job)
            }
        }
    }

    return Array.from(byKey.values())
}

/**
 * Efficiently derives opportunity summaries for all companies using a single pass
 * over the shared job collection, keyed strictly by `companyId`.
 */
export function buildCompanySummaries(
    companies: CompanyProfile[],
    jobs: JobListing[],
    options?: {
        now?: Date
        includeDemo?: boolean
    },
): CompanyWithSummary[] {
    const now = options?.now ?? new Date()
    const includeDemo = options?.includeDemo ?? import.meta.env.DEV

    const visibleCompanies = includeDemo
        ? companies
        : companies.filter((company) => !company.isDemo)

    const dedupedJobs = deduplicateAvailableJobs(jobs, now, includeDemo)

    const grouped = new Map<
        string,
        {
            availableCount: number
            verifiedActiveCount: number
            latestDiscoveredAt: string | null
            latestDiscoveredMs: number
        }
    >()

    for (const job of dedupedJobs) {
        if (!job.companyId) {
            continue
        }

        const current = grouped.get(job.companyId) ?? {
            availableCount: 0,
            verifiedActiveCount: 0,
            latestDiscoveredAt: null,
            latestDiscoveredMs: 0,
        }

        current.availableCount += 1

        if (job.status === 'active' && job.lastVerifiedAt !== null) {
            current.verifiedActiveCount += 1
        }

        const discoveredMs = parseIsoTimestamp(job.discoveredAt)?.getTime() ?? 0
        if (discoveredMs >= current.latestDiscoveredMs) {
            current.latestDiscoveredMs = discoveredMs
            current.latestDiscoveredAt = job.discoveredAt
        }

        grouped.set(job.companyId, current)
    }

    return visibleCompanies.map((company) => {
        const stats = grouped.get(company.id)
        return {
            company,
            availableListingsCount: stats?.availableCount ?? 0,
            verifiedActiveListingsCount: stats?.verifiedActiveCount ?? 0,
            latestDiscoveredAt: stats?.latestDiscoveredAt ?? null,
        }
    })
}

export function getCompanyAvailableJobs(
    jobs: JobListing[],
    companyId: string,
    options?: {
        now?: Date
        includeDemo?: boolean
    },
): JobListing[] {
    const now = options?.now ?? new Date()
    const includeDemo = options?.includeDemo ?? import.meta.env.DEV

    const deduped = deduplicateAvailableJobs(jobs, now, includeDemo).filter(
        (job) => job.companyId === companyId,
    )

    return sortJobsByLatestDiscovered(deduped)
}
