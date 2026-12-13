import type { JobListing } from '../../jobs/types/job.types'
import {
    isClosingSoon,
    isDeadlinePassed,
    parseIsoTimestamp,
} from '../../jobs/utils/date'
import { matchesSearchQuery } from '../../jobs/utils/filterJobs'
import type {
    SavedJobRecord,
    SavedJobWithListing,
    SavedJobsFilter,
    SavedJobsSort,
} from '../types/bookmarks.types'

/**
 * Joins lightweight saved-job records with job listings by stable `jobId`.
 * Missing/removed jobs are preserved with `job: null` so users can still see/remove them.
 */
export function joinSavedJobsWithListings(
    records: SavedJobRecord[],
    jobs: JobListing[],
): SavedJobWithListing[] {
    const byId = new Map<string, JobListing>()
    for (const job of jobs) {
        byId.set(job.id, job)
    }

    return records.map((record) => ({
        record,
        job: byId.get(record.jobId) ?? null,
    }))
}

export function isSavedJobUnavailable(
    job: JobListing | null,
    now: Date = new Date(),
): boolean {
    if (!job) {
        return true
    }

    if (job.status === 'closed' || job.status === 'expired') {
        return true
    }

    return isDeadlinePassed(job.applicationDeadline, now)
}

export function filterSavedJobs(
    items: SavedJobWithListing[],
    options: {
        query: string
        filter: SavedJobsFilter
        now?: Date
        includeDemo?: boolean
    },
): SavedJobWithListing[] {
    const {
        query,
        filter,
        now = new Date(),
        includeDemo = import.meta.env.DEV,
    } = options

    return items.filter(({ job }) => {
        if (!includeDemo && job?.isDemo) {
            return false
        }

        if (query.trim()) {
            if (!job || !matchesSearchQuery(job, query)) {
                return false
            }
        }

        switch (filter) {
            case 'all':
                return true
            case 'available':
                return !isSavedJobUnavailable(job, now)
            case 'closing_soon':
                return (
                    job !== null &&
                    !isSavedJobUnavailable(job, now) &&
                    isClosingSoon(job.applicationDeadline, now)
                )
            case 'closed_or_expired':
                return isSavedJobUnavailable(job, now)
        }
    })
}

export function sortSavedJobs(
    items: SavedJobWithListing[],
    sort: SavedJobsSort,
): SavedJobWithListing[] {
    return [...items].sort((a, b) => {
        if (sort === 'saved_desc' || sort === 'saved_asc') {
            const tsA = parseIsoTimestamp(a.record.savedAt)?.getTime() ?? 0
            const tsB = parseIsoTimestamp(b.record.savedAt)?.getTime() ?? 0
            if (tsA !== tsB) {
                return sort === 'saved_desc' ? tsB - tsA : tsA - tsB
            }
            return a.record.id.localeCompare(b.record.id)
        }

        if (sort === 'deadline_asc') {
            const dlA = a.job?.applicationDeadline
                ? (parseIsoTimestamp(a.job.applicationDeadline)?.getTime() ??
                  null)
                : null
            const dlB = b.job?.applicationDeadline
                ? (parseIsoTimestamp(b.job.applicationDeadline)?.getTime() ??
                  null)
                : null

            if (dlA === null && dlB === null) {
                return a.record.id.localeCompare(b.record.id)
            }
            if (dlA === null) return 1
            if (dlB === null) return -1
            if (dlA !== dlB) return dlA - dlB
            return a.record.id.localeCompare(b.record.id)
        }

        // discovered_desc
        const discA = a.job?.discoveredAt
            ? (parseIsoTimestamp(a.job.discoveredAt)?.getTime() ?? null)
            : null
        const discB = b.job?.discoveredAt
            ? (parseIsoTimestamp(b.job.discoveredAt)?.getTime() ?? null)
            : null

        if (discA === null && discB === null) {
            return a.record.id.localeCompare(b.record.id)
        }
        if (discA === null) return 1
        if (discB === null) return -1
        if (discB !== discA) return discB - discA
        return a.record.id.localeCompare(b.record.id)
    })
}
