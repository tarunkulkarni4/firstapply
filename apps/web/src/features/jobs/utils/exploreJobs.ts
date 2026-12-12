import type {
    CompanyTypeFilterOption,
    DeadlineFilterOption,
    DiscoveredWithinFilter,
    ExploreJobsFilters,
    ExperienceFilterOption,
    JobListing,
    JobSortOption,
    PaginatedJobsResult,
    PostedWithinFilter,
    WorkModeFilterOption,
} from '../types/job.types'
import {
    isClosingSoon,
    isDateOnlyString,
    isDeadlinePassed,
    parseIsoTimestamp,
} from './date'
import { isFresherJob, matchesSearchQuery } from './filterJobs'
import { formatLocation } from './formatters'

export const DEFAULT_PAGE_SIZE = 20

const HOUR_MS = 60 * 60 * 1000
const DAY_MS = 24 * HOUR_MS

const POSTED_WINDOW_MS: Record<Exclude<PostedWithinFilter, 'any'>, number> = {
    '1h': HOUR_MS,
    '24h': DAY_MS,
    '3d': 3 * DAY_MS,
    '7d': 7 * DAY_MS,
    '30d': 30 * DAY_MS,
}

const DISCOVERED_WINDOW_MS: Record<
    Exclude<DiscoveredWithinFilter, 'any'>,
    number
> = {
    '1h': HOUR_MS,
    '24h': DAY_MS,
    '7d': 7 * DAY_MS,
}

export function createDefaultExploreFilters(): ExploreJobsFilters {
    return {
        query: '',
        companyId: null,
        postedWithin: 'any',
        discoveredWithin: 'any',
        experience: [],
        locations: [],
        workModes: [],
        employmentTypes: [],
        companyTypes: [],
        sources: [],
        salary: 'any',
        deadline: 'any',
        statuses: [],
        includeClosedOrExpired: false,
        sort: 'discovered',
        page: 1,
    }
}

/**
 * Matches original posting timestamp (`postedAt`), never substituting `discoveredAt`.
 * Unknown posting times are excluded from time-restricted filters.
 * Date-only values ("YYYY-MM-DD") are excluded from "1h" (insufficient precision)
 * and evaluated conservatively against UTC midnight for day-level windows.
 */
export function matchesPostedWithin(
    job: JobListing,
    filter: PostedWithinFilter,
    now: Date = new Date(),
): boolean {
    if (filter === 'any') {
        return true
    }

    if (!job.postedAt) {
        return false
    }

    if (filter === '1h' && isDateOnlyString(job.postedAt)) {
        return false
    }

    const parsed = parseIsoTimestamp(job.postedAt)
    if (!parsed) {
        return false
    }

    const diffMs = now.getTime() - parsed.getTime()
    return diffMs >= 0 && diffMs <= POSTED_WINDOW_MS[filter]
}

export function matchesDiscoveredWithin(
    job: JobListing,
    filter: DiscoveredWithinFilter,
    now: Date = new Date(),
): boolean {
    if (filter === 'any') {
        return true
    }

    const parsed = parseIsoTimestamp(job.discoveredAt)
    if (!parsed) {
        return false
    }

    const diffMs = now.getTime() - parsed.getTime()
    return diffMs >= 0 && diffMs <= DISCOVERED_WINDOW_MS[filter]
}

function matchesSingleExperienceOption(
    job: JobListing,
    option: ExperienceFilterOption,
): boolean {
    const min = job.experienceMinYears
    const max = job.experienceMaxYears

    if (option === 'not_mentioned') {
        return min === null && max === null
    }

    if (option === 'freshers') {
        return isFresherJob(job)
    }

    // Do not treat unknown experience as zero for numeric buckets.
    if (min === null && max === null) {
        return false
    }

    const jobMin = min ?? 0
    const jobMax = max ?? Number.POSITIVE_INFINITY

    switch (option) {
        case '0_1':
            return jobMin <= 1 && jobMax >= 0
        case '1_3':
            return jobMin <= 3 && jobMax >= 1
        case '3_5':
            return jobMin <= 5 && jobMax >= 3
        case '5_plus':
            return jobMax >= 5
    }
}

export function matchesExperienceFilters(
    job: JobListing,
    selected: ExperienceFilterOption[],
): boolean {
    if (selected.length === 0) {
        return true
    }

    return selected.some((option) => matchesSingleExperienceOption(job, option))
}

export function matchesWorkModeFilters(
    job: JobListing,
    selected: WorkModeFilterOption[],
): boolean {
    if (selected.length === 0) {
        return true
    }

    return selected.some((mode) =>
        mode === 'not_mentioned' ? job.workMode === null : job.workMode === mode,
    )
}

function matchesSingleCompanyType(
    job: JobListing,
    option: CompanyTypeFilterOption,
): boolean {
    switch (option) {
        case 'startup':
            return job.companyType === 'startup'
        case 'mnc':
            return job.companyType === 'mnc'
        case 'not_mentioned':
            return job.companyType === null
        case 'other':
            return (
                job.companyType !== null &&
                job.companyType !== 'startup' &&
                job.companyType !== 'mnc'
            )
    }
}

export function matchesCompanyTypeFilters(
    job: JobListing,
    selected: CompanyTypeFilterOption[],
): boolean {
    if (selected.length === 0) {
        return true
    }

    return selected.some((option) => matchesSingleCompanyType(job, option))
}

export function matchesDeadlineFilter(
    job: JobListing,
    filter: DeadlineFilterOption,
    now: Date = new Date(),
): boolean {
    if (filter === 'any') {
        return true
    }

    if (filter === 'not_mentioned') {
        return job.applicationDeadline === null
    }

    if (!job.applicationDeadline || isDeadlinePassed(job.applicationDeadline, now)) {
        return false
    }

    if (filter === '72h') {
        return isClosingSoon(job.applicationDeadline, now)
    }

    const parsed = parseIsoTimestamp(job.applicationDeadline)
    if (!parsed) {
        return false
    }

    const effectiveDeadlineMs = isDateOnlyString(job.applicationDeadline)
        ? parsed.getTime() + DAY_MS - 1
        : parsed.getTime()

    const diffMs = effectiveDeadlineMs - now.getTime()
    const windowMs = filter === '24h' ? DAY_MS : 7 * DAY_MS

    return diffMs > 0 && diffMs <= windowMs
}

export function matchesStatusFilters(
    job: JobListing,
    filters: Pick<ExploreJobsFilters, 'statuses' | 'includeClosedOrExpired'>,
    now: Date = new Date(),
    isDev: boolean = import.meta.env.DEV,
): boolean {
    const allowClosedExpired = isDev && filters.includeClosedOrExpired

    if (!allowClosedExpired) {
        if (job.status === 'closed' || job.status === 'expired') {
            return false
        }

        if (isDeadlinePassed(job.applicationDeadline, now)) {
            return false
        }
    }

    if (filters.statuses.length === 0) {
        return true
    }

    if (allowClosedExpired && (job.status === 'closed' || job.status === 'expired')) {
        return true
    }

    return filters.statuses.some((status) => job.status === status)
}

export function getNormalizedJobLocation(job: JobListing): string | null {
    if (job.location === null && job.country === null) {
        return null
    }

    return formatLocation(job.location, job.country)
}

export function getAvailableLocations(jobs: JobListing[]): string[] {
    const set = new Set<string>()
    for (const job of jobs) {
        const formatted = getNormalizedJobLocation(job)
        if (formatted && formatted !== 'Not mentioned') {
            set.add(formatted)
        }
    }

    return Array.from(set).sort((a, b) => a.localeCompare(b))
}

export function getAvailableSources(jobs: JobListing[]): string[] {
    const set = new Set<string>()
    for (const job of jobs) {
        if (job.sourcePlatform.trim()) {
            set.add(job.sourcePlatform.trim())
        }
    }

    return Array.from(set).sort((a, b) => a.localeCompare(b))
}

export function filterExploreJobs(
    jobs: JobListing[],
    filters: ExploreJobsFilters,
    options?: {
        now?: Date
        includeDemo?: boolean
        isDev?: boolean
    },
): JobListing[] {
    const now = options?.now ?? new Date()
    const includeDemo = options?.includeDemo ?? import.meta.env.DEV
    const isDev = options?.isDev ?? import.meta.env.DEV

    return jobs.filter((job) => {
        if (!includeDemo && job.isDemo) {
            return false
        }

        if (filters.companyId && job.companyId !== filters.companyId) {
            return false
        }

        if (!matchesStatusFilters(job, filters, now, isDev)) {
            return false
        }

        if (!matchesSearchQuery(job, filters.query)) {
            return false
        }

        if (!matchesPostedWithin(job, filters.postedWithin, now)) {
            return false
        }

        if (!matchesDiscoveredWithin(job, filters.discoveredWithin, now)) {
            return false
        }

        if (!matchesExperienceFilters(job, filters.experience)) {
            return false
        }

        if (filters.locations.length > 0) {
            const jobLocation = getNormalizedJobLocation(job)?.toLowerCase() ?? ''
            const matched = filters.locations.some(
                (loc) => loc.toLowerCase() === jobLocation,
            )
            if (!matched) {
                return false
            }
        }

        if (!matchesWorkModeFilters(job, filters.workModes)) {
            return false
        }

        if (
            filters.employmentTypes.length > 0 &&
            (!job.employmentType ||
                !filters.employmentTypes.includes(job.employmentType))
        ) {
            return false
        }

        if (!matchesCompanyTypeFilters(job, filters.companyTypes)) {
            return false
        }

        if (filters.sources.length > 0) {
            const sourceLower = job.sourcePlatform.toLowerCase()
            const matched = filters.sources.some(
                (source) => source.toLowerCase() === sourceLower,
            )
            if (!matched) {
                return false
            }
        }

        if (filters.salary === 'disclosed') {
            if (job.salaryMin === null && job.salaryMax === null) {
                return false
            }
        } else if (filters.salary === 'not_disclosed') {
            if (job.salaryMin !== null || job.salaryMax !== null) {
                return false
            }
        }

        if (!matchesDeadlineFilter(job, filters.deadline, now)) {
            return false
        }

        return true
    })
}

function getEffectiveTimestampMs(value: string | null): number | null {
    if (!value) {
        return null
    }

    const parsed = parseIsoTimestamp(value)
    return parsed ? parsed.getTime() : null
}

/**
 * Deterministic sorting with unique job ID tie-breaker.
 * Unknown posting dates or deadlines are always placed after known values.
 */
export function sortExploreJobs(
    jobs: JobListing[],
    sort: JobSortOption,
): JobListing[] {
    return [...jobs].sort((a, b) => {
        if (sort === 'discovered') {
            const timeA = getEffectiveTimestampMs(a.discoveredAt) ?? 0
            const timeB = getEffectiveTimestampMs(b.discoveredAt) ?? 0
            if (timeB !== timeA) {
                return timeB - timeA
            }
            return a.id.localeCompare(b.id)
        }

        if (sort === 'posted_desc' || sort === 'posted_asc') {
            const timeA = getEffectiveTimestampMs(a.postedAt)
            const timeB = getEffectiveTimestampMs(b.postedAt)

            if (timeA === null && timeB === null) {
                return a.id.localeCompare(b.id)
            }
            if (timeA === null) return 1
            if (timeB === null) return -1

            if (timeA !== timeB) {
                return sort === 'posted_desc' ? timeB - timeA : timeA - timeB
            }
            return a.id.localeCompare(b.id)
        }

        // deadline_asc: soonest deadline first, unknown deadlines after known values
        const deadlineA = getEffectiveTimestampMs(a.applicationDeadline)
        const deadlineB = getEffectiveTimestampMs(b.applicationDeadline)

        if (deadlineA === null && deadlineB === null) {
            return a.id.localeCompare(b.id)
        }
        if (deadlineA === null) return 1
        if (deadlineB === null) return -1

        if (deadlineA !== deadlineB) {
            return deadlineA - deadlineB
        }
        return a.id.localeCompare(b.id)
    })
}

export function paginateJobs<T>(
    items: T[],
    requestedPage: number,
    pageSize: number = DEFAULT_PAGE_SIZE,
): PaginatedJobsResult<T> {
    const safePageSize = Math.max(1, Math.floor(pageSize))
    const totalCount = items.length
    const totalPages = Math.max(1, Math.ceil(totalCount / safePageSize))
    const normalizedRequested = Number.isFinite(requestedPage)
        ? Math.floor(requestedPage)
        : 1
    const page = Math.min(Math.max(1, normalizedRequested), totalPages)

    if (totalCount === 0) {
        return {
            items: [],
            totalCount: 0,
            page: 1,
            pageSize: safePageSize,
            totalPages: 1,
            startIndex: 0,
            endIndex: 0,
        }
    }

    const offset = (page - 1) * safePageSize
    const sliced = items.slice(offset, offset + safePageSize)

    return {
        items: sliced,
        totalCount,
        page,
        pageSize: safePageSize,
        totalPages,
        startIndex: offset + 1,
        endIndex: offset + sliced.length,
    }
}

export function countActiveFilters(
    filters: ExploreJobsFilters,
    isDev: boolean = import.meta.env.DEV,
): number {
    let count = 0
    if (filters.query.trim()) count += 1
    if (filters.companyId) count += 1
    if (filters.postedWithin !== 'any') count += 1
    if (filters.discoveredWithin !== 'any') count += 1
    count += filters.experience.length
    count += filters.locations.length
    count += filters.workModes.length
    count += filters.employmentTypes.length
    count += filters.companyTypes.length
    count += filters.sources.length
    if (filters.salary !== 'any') count += 1
    if (filters.deadline !== 'any') count += 1
    count += filters.statuses.length
    if (isDev && filters.includeClosedOrExpired) count += 1
    return count
}
