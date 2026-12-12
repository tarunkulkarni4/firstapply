export type CompanyType =
    | 'startup'
    | 'mnc'
    | 'product'
    | 'service'
    | 'agency'
    | 'nonprofit'
    | 'government'
    | 'other'

export type WorkMode = 'remote' | 'hybrid' | 'onsite'

export type EmploymentType =
    | 'full_time'
    | 'part_time'
    | 'internship'
    | 'contract'
    | 'freelance'
    | 'apprenticeship'

export type SalaryPeriod = 'hourly' | 'monthly' | 'yearly' | 'stipend'

export type JobEntryType = 'automatic' | 'manual'

export type JobStatus = 'active' | 'closed' | 'expired' | 'unverified'

export type JobCategoryFilter =
    | 'all'
    | 'freshers'
    | 'internships'
    | 'remote'
    | 'startups'
    | 'mncs'
    | 'closing_soon'

export interface JobListing {
    id: string
    title: string
    description: string | null

    companyId: string | null
    companyName: string
    companyLogoUrl: string | null
    companyType: CompanyType | null

    location: string | null
    country: string | null
    workMode: WorkMode | null
    employmentType: EmploymentType | null

    experienceMinYears: number | null
    experienceMaxYears: number | null
    skills: string[]

    salaryMin: number | null
    salaryMax: number | null
    salaryCurrency: string | null
    salaryPeriod: SalaryPeriod | null

    sourcePlatform: string
    externalJobId: string | null
    sourceUrl: string | null
    applyUrl: string | null

    /**
     * Original posting timestamp from the source platform.
     * Can be a UTC ISO 8601 datetime (e.g. "2026-12-12T08:30:00Z")
     * or a date-only ISO string (e.g. "2026-12-12") when the source does not provide a time.
     */
    postedAt: string | null
    /** UTC ISO 8601 timestamp when FirstApply first discovered the job. */
    discoveredAt: string
    /** UTC ISO 8601 timestamp of the latest fetch from the source. */
    lastFetchedAt: string | null
    /** UTC ISO 8601 timestamp of the latest link/status verification. */
    lastVerifiedAt: string | null
    /** UTC ISO 8601 timestamp or date-only ISO string for the application deadline. */
    applicationDeadline: string | null

    createdAt: string
    updatedAt: string

    entryType: JobEntryType
    status: JobStatus

    /** True only for local development demonstration records. Never shown in production. */
    isDemo: boolean
}

export interface JobSearchState {
    query: string
    category: JobCategoryFilter
}
