import type { EmploymentType, JobListing } from '../types/job.types'
import { isDeadlinePassed } from './date'
import { isValidHttpUrl } from './url'

export interface JobPostingJsonLd {
    '@context': 'https://schema.org/'
    '@type': 'JobPosting'
    title: string
    description: string
    datePosted: string
    validThrough?: string
    employmentType?: string
    hiringOrganization: {
        '@type': 'Organization'
        name: string
    }
    jobLocation?: {
        '@type': 'Place'
        address: {
            '@type': 'PostalAddress'
            addressLocality?: string
            addressCountry?: string
        }
    }
    jobLocationType?: 'TELECOMMUTE'
    baseSalary?: {
        '@type': 'MonetaryAmount'
        currency: string
        value: {
            '@type': 'QuantitativeValue'
            minValue?: number
            maxValue?: number
            unitText: 'HOUR' | 'MONTH' | 'YEAR'
        }
    }
}

const SCHEMA_EMPLOYMENT_TYPES: Record<EmploymentType, string> = {
    full_time: 'FULL_TIME',
    part_time: 'PART_TIME',
    internship: 'INTERN',
    contract: 'CONTRACTOR',
    freelance: 'CONTRACTOR',
    apprenticeship: 'INTERN',
}

/**
 * Builds valid schema.org JobPosting JSON-LD only when strict eligibility
 * and metadata requirements are met.
 * Returns null for demo jobs, closed/expired/unverified/past-deadline jobs,
 * or jobs missing required fields (`postedAt`, `description`, `companyName`).
 */
export function buildJobPostingJsonLd(
    job: JobListing,
    now: Date = new Date(),
): JobPostingJsonLd | null {
    if (job.isDemo) {
        return null
    }

    if (job.status !== 'active') {
        return null
    }

    if (isDeadlinePassed(job.applicationDeadline, now)) {
        return null
    }

    if (!job.postedAt || !job.description?.trim() || !job.companyName.trim()) {
        return null
    }

    if (!isValidHttpUrl(job.applyUrl)) {
        return null
    }

    const schema: JobPostingJsonLd = {
        '@context': 'https://schema.org/',
        '@type': 'JobPosting',
        title: job.title,
        description: job.description.trim(),
        datePosted: job.postedAt,
        hiringOrganization: {
            '@type': 'Organization',
            name: job.companyName.trim(),
        },
    }

    if (job.applicationDeadline) {
        schema.validThrough = job.applicationDeadline
    }

    if (job.employmentType) {
        schema.employmentType = SCHEMA_EMPLOYMENT_TYPES[job.employmentType]
    }

    if (job.workMode === 'remote') {
        schema.jobLocationType = 'TELECOMMUTE'
    }

    if (job.location || job.country) {
        schema.jobLocation = {
            '@type': 'Place',
            address: {
                '@type': 'PostalAddress',
                ...(job.location ? { addressLocality: job.location } : {}),
                ...(job.country ? { addressCountry: job.country } : {}),
            },
        }
    }

    if (
        job.salaryCurrency &&
        job.salaryPeriod &&
        (job.salaryMin !== null || job.salaryMax !== null)
    ) {
        const unitText =
            job.salaryPeriod === 'hourly'
                ? 'HOUR'
                : job.salaryPeriod === 'yearly'
                  ? 'YEAR'
                  : 'MONTH'

        schema.baseSalary = {
            '@type': 'MonetaryAmount',
            currency: job.salaryCurrency,
            value: {
                '@type': 'QuantitativeValue',
                ...(job.salaryMin !== null ? { minValue: job.salaryMin } : {}),
                ...(job.salaryMax !== null ? { maxValue: job.salaryMax } : {}),
                unitText,
            },
        }
    }

    return schema
}
