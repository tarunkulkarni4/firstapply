import type { JobCategoryFilter, JobListing } from '../types/job.types'
import { isClosingSoon, parseIsoTimestamp } from './date'

export interface CategoryOption {
    id: JobCategoryFilter
    label: string
}

export const JOB_CATEGORY_OPTIONS: CategoryOption[] = [
    { id: 'all', label: 'All jobs' },
    { id: 'freshers', label: 'Freshers' },
    { id: 'internships', label: 'Internships' },
    { id: 'remote', label: 'Remote' },
    { id: 'startups', label: 'Startups' },
    { id: 'mncs', label: 'MNCs' },
    { id: 'closing_soon', label: 'Closing soon' },
]

/**
 * Checks whether a job qualifies as a fresher opportunity.
 * Unknown experience requirements (null) are never classified as fresher opportunities.
 */
export function isFresherJob(job: JobListing): boolean {
    if (job.experienceMinYears === null) {
        return false
    }

    return job.experienceMinYears <= 1
}

export function matchesCategory(
    job: JobListing,
    category: JobCategoryFilter,
    now: Date = new Date(),
): boolean {
    switch (category) {
        case 'all':
            return true
        case 'freshers':
            return isFresherJob(job)
        case 'internships':
            return job.employmentType === 'internship'
        case 'remote':
            return job.workMode === 'remote'
        case 'startups':
            return job.companyType === 'startup'
        case 'mncs':
            return job.companyType === 'mnc'
        case 'closing_soon':
            return isClosingSoon(job.applicationDeadline, now)
    }
}

export function matchesSearchQuery(job: JobListing, rawQuery: string): boolean {
    const query = rawQuery.trim().toLowerCase()
    if (!query) {
        return true
    }

    const searchableValues: Array<string | null | undefined> = [
        job.title,
        job.companyName,
        job.location,
        job.country,
        job.description,
        ...job.skills,
    ]

    return searchableValues.some(
        (value) => Boolean(value && value.toLowerCase().includes(query)),
    )
}

export function sortJobsByLatestDiscovered(jobs: JobListing[]): JobListing[] {
    return [...jobs].sort((a, b) => {
        const timeA = parseIsoTimestamp(a.discoveredAt)?.getTime() ?? 0
        const timeB = parseIsoTimestamp(b.discoveredAt)?.getTime() ?? 0
        return timeB - timeA
    })
}

export function filterAndSortJobs(
    jobs: JobListing[],
    options: {
        query: string
        category: JobCategoryFilter
        now?: Date
        includeDemo?: boolean
    },
): JobListing[] {
    const {
        query,
        category,
        now = new Date(),
        includeDemo = import.meta.env.DEV,
    } = options

    const filtered = jobs.filter((job) => {
        if (!includeDemo && job.isDemo) {
            return false
        }

        return (
            matchesCategory(job, category, now) &&
            matchesSearchQuery(job, query)
        )
    })

    return sortJobsByLatestDiscovered(filtered)
}
