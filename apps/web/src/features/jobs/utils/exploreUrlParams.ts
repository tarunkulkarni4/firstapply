import type {
    CompanyTypeFilterOption,
    DeadlineFilterOption,
    DiscoveredWithinFilter,
    EmploymentTypeFilterOption,
    ExploreJobsFilters,
    ExperienceFilterOption,
    JobCategoryFilter,
    JobSortOption,
    JobStatusFilterOption,
    PostedWithinFilter,
    SalaryFilterOption,
    WorkModeFilterOption,
} from '../types/job.types'
import { createDefaultExploreFilters } from './exploreJobs'

const POSTED_WITHIN_SET = new Set<PostedWithinFilter>([
    'any',
    '1h',
    '24h',
    '3d',
    '7d',
    '30d',
])

const DISCOVERED_WITHIN_SET = new Set<DiscoveredWithinFilter>([
    'any',
    '1h',
    '24h',
    '7d',
])

const EXPERIENCE_SET = new Set<ExperienceFilterOption>([
    'freshers',
    '0_1',
    '1_3',
    '3_5',
    '5_plus',
    'not_mentioned',
])

const WORK_MODE_SET = new Set<WorkModeFilterOption>([
    'remote',
    'hybrid',
    'onsite',
    'not_mentioned',
])

const EMPLOYMENT_TYPE_SET = new Set<EmploymentTypeFilterOption>([
    'full_time',
    'part_time',
    'internship',
    'contract',
    'freelance',
    'apprenticeship',
])

const COMPANY_TYPE_SET = new Set<CompanyTypeFilterOption>([
    'startup',
    'mnc',
    'other',
    'not_mentioned',
])

const SALARY_SET = new Set<SalaryFilterOption>([
    'any',
    'disclosed',
    'not_disclosed',
])

const DEADLINE_SET = new Set<DeadlineFilterOption>([
    'any',
    '24h',
    '72h',
    '7d',
    'not_mentioned',
])

const STATUS_SET = new Set<JobStatusFilterOption>(['active', 'unverified'])

const SORT_SET = new Set<JobSortOption>([
    'discovered',
    'posted_desc',
    'posted_asc',
    'deadline_asc',
])

function parseMultiEnumParam<T extends string>(
    params: URLSearchParams,
    key: string,
    allowed: Set<T>,
): T[] {
    const rawValues = params.getAll(key)
    if (rawValues.length === 0) {
        return []
    }

    const result: T[] = []
    const seen = new Set<T>()

    for (const raw of rawValues) {
        for (const token of raw.split(',')) {
            const trimmed = token.trim() as T
            if (allowed.has(trimmed) && !seen.has(trimmed)) {
                seen.add(trimmed)
                result.push(trimmed)
            }
        }
    }

    return result
}

function parseMultiStringParam(params: URLSearchParams, key: string): string[] {
    const rawValues = params.getAll(key)
    if (rawValues.length === 0) {
        return []
    }

    const result: string[] = []
    const seen = new Set<string>()

    for (const raw of rawValues) {
        for (const token of raw.split('|')) {
            const trimmed = token.trim()
            const lower = trimmed.toLowerCase()
            if (trimmed && !seen.has(lower)) {
                seen.add(lower)
                result.push(trimmed)
            }
        }
    }

    return result
}

function parseSingleEnumParam<T extends string>(
    value: string | null,
    allowed: Set<T>,
    fallback: T,
): T {
    if (!value) {
        return fallback
    }

    const trimmed = value.trim() as T
    return allowed.has(trimmed) ? trimmed : fallback
}

function parsePositivePage(value: string | null): number {
    if (!value) {
        return 1
    }

    const parsed = Number.parseInt(value, 10)
    if (!Number.isFinite(parsed) || parsed < 1) {
        return 1
    }

    return parsed
}

export function parseExploreSearchParams(
    params: URLSearchParams,
    isDev: boolean = import.meta.env.DEV,
): ExploreJobsFilters {
    const defaults = createDefaultExploreFilters()
    const rawCompanyId = params.get('companyId')?.trim()

    return {
        query: params.get('q') ?? defaults.query,
        companyId: rawCompanyId ? rawCompanyId : null,
        postedWithin: parseSingleEnumParam(
            params.get('posted'),
            POSTED_WITHIN_SET,
            defaults.postedWithin,
        ),
        discoveredWithin: parseSingleEnumParam(
            params.get('discovered'),
            DISCOVERED_WITHIN_SET,
            defaults.discoveredWithin,
        ),
        experience: parseMultiEnumParam(params, 'experience', EXPERIENCE_SET),
        locations: parseMultiStringParam(params, 'location'),
        workModes: parseMultiEnumParam(params, 'workMode', WORK_MODE_SET),
        employmentTypes: parseMultiEnumParam(
            params,
            'employmentType',
            EMPLOYMENT_TYPE_SET,
        ),
        companyTypes: parseMultiEnumParam(params, 'companyType', COMPANY_TYPE_SET),
        sources: parseMultiStringParam(params, 'source'),
        salary: parseSingleEnumParam(
            params.get('salary'),
            SALARY_SET,
            defaults.salary,
        ),
        deadline: parseSingleEnumParam(
            params.get('deadline'),
            DEADLINE_SET,
            defaults.deadline,
        ),
        statuses: parseMultiEnumParam(params, 'status', STATUS_SET),
        includeClosedOrExpired:
            isDev && params.get('includeClosed') === '1',
        sort: parseSingleEnumParam(
            params.get('sort'),
            SORT_SET,
            defaults.sort,
        ),
        page: parsePositivePage(params.get('page')),
    }
}

export function serializeExploreSearchParams(
    filters: ExploreJobsFilters,
    isDev: boolean = import.meta.env.DEV,
): URLSearchParams {
    const params = new URLSearchParams()

    const trimmedQuery = filters.query.trim()
    if (trimmedQuery) {
        params.set('q', trimmedQuery)
    }

    if (filters.companyId) {
        params.set('companyId', filters.companyId)
    }

    if (filters.postedWithin !== 'any') {
        params.set('posted', filters.postedWithin)
    }

    if (filters.discoveredWithin !== 'any') {
        params.set('discovered', filters.discoveredWithin)
    }

    if (filters.experience.length > 0) {
        params.set('experience', filters.experience.join(','))
    }

    if (filters.locations.length > 0) {
        params.set('location', filters.locations.join('|'))
    }

    if (filters.workModes.length > 0) {
        params.set('workMode', filters.workModes.join(','))
    }

    if (filters.employmentTypes.length > 0) {
        params.set('employmentType', filters.employmentTypes.join(','))
    }

    if (filters.companyTypes.length > 0) {
        params.set('companyType', filters.companyTypes.join(','))
    }

    if (filters.sources.length > 0) {
        params.set('source', filters.sources.join('|'))
    }

    if (filters.salary !== 'any') {
        params.set('salary', filters.salary)
    }

    if (filters.deadline !== 'any') {
        params.set('deadline', filters.deadline)
    }

    if (filters.statuses.length > 0) {
        params.set('status', filters.statuses.join(','))
    }

    if (isDev && filters.includeClosedOrExpired) {
        params.set('includeClosed', '1')
    }

    if (filters.sort !== 'discovered') {
        params.set('sort', filters.sort)
    }

    if (filters.page > 1) {
        params.set('page', String(filters.page))
    }

    return params
}

/**
 * Translates the homepage search query and category pill into an Explore Jobs URL.
 */
export function buildExploreJobsUrlFromHome(
    query: string,
    category: JobCategoryFilter,
): string {
    const filters = createDefaultExploreFilters()
    filters.query = query

    switch (category) {
        case 'freshers':
            filters.experience = ['freshers']
            break
        case 'internships':
            filters.employmentTypes = ['internship']
            break
        case 'remote':
            filters.workModes = ['remote']
            break
        case 'startups':
            filters.companyTypes = ['startup']
            break
        case 'mncs':
            filters.companyTypes = ['mnc']
            break
        case 'closing_soon':
            filters.deadline = '72h'
            break
        case 'all':
            break
    }

    const search = serializeExploreSearchParams(filters).toString()
    return search ? `/jobs?${search}` : '/jobs'
}
