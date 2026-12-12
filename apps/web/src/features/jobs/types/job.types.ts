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

export type PostedWithinFilter = 'any' | '1h' | '24h' | '3d' | '7d' | '30d'

export type DiscoveredWithinFilter = 'any' | '1h' | '24h' | '7d'

export type ExperienceFilterOption =
    | 'freshers'
    | '0_1'
    | '1_3'
    | '3_5'
    | '5_plus'
    | 'not_mentioned'

export type WorkModeFilterOption = WorkMode | 'not_mentioned'

export type EmploymentTypeFilterOption = EmploymentType

export type CompanyTypeFilterOption =
    | 'startup'
    | 'mnc'
    | 'other'
    | 'not_mentioned'

export type SalaryFilterOption = 'any' | 'disclosed' | 'not_disclosed'

export type DeadlineFilterOption =
    | 'any'
    | '24h'
    | '72h'
    | '7d'
    | 'not_mentioned'

export type JobStatusFilterOption = 'active' | 'unverified'

export type JobSortOption =
    | 'discovered'
    | 'posted_desc'
    | 'posted_asc'
    | 'deadline_asc'

export interface ExploreJobsFilters {
    query: string
    companyId: string | null
    postedWithin: PostedWithinFilter
    discoveredWithin: DiscoveredWithinFilter
    experience: ExperienceFilterOption[]
    locations: string[]
    workModes: WorkModeFilterOption[]
    employmentTypes: EmploymentTypeFilterOption[]
    companyTypes: CompanyTypeFilterOption[]
    sources: string[]
    salary: SalaryFilterOption
    deadline: DeadlineFilterOption
    statuses: JobStatusFilterOption[]
    includeClosedOrExpired: boolean
    sort: JobSortOption
    page: number
}

export interface PaginatedJobsResult<T> {
    items: T[]
    totalCount: number
    page: number
    pageSize: number
    totalPages: number
    startIndex: number
    endIndex: number
}
