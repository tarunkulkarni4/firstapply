import type {
    CompaniesDirectoryFilters,
    CompanyCategoryFilter,
    CompanyHiringFilter,
    CompanySortOption,
} from '../types/company.types'
import { createDefaultCompaniesFilters } from './filterCompanies'

const CATEGORY_SET = new Set<CompanyCategoryFilter>([
    'all',
    'startup',
    'mnc',
    'other',
])

const HIRING_SET = new Set<CompanyHiringFilter>([
    'all',
    'has_listings',
    'verified_active',
])

const SORT_SET = new Set<CompanySortOption>([
    'name_asc',
    'name_desc',
    'most_listings',
    'recent_opportunities',
])

function parseSingleEnum<T extends string>(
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

function parsePipeSeparated(params: URLSearchParams, key: string): string[] {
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

export function parseCompaniesSearchParams(
    params: URLSearchParams,
): CompaniesDirectoryFilters {
    const defaults = createDefaultCompaniesFilters()

    return {
        query: params.get('q') ?? defaults.query,
        category: parseSingleEnum(
            params.get('category'),
            CATEGORY_SET,
            defaults.category,
        ),
        industries: parsePipeSeparated(params, 'industry'),
        locations: parsePipeSeparated(params, 'location'),
        hiring: parseSingleEnum(
            params.get('hiring'),
            HIRING_SET,
            defaults.hiring,
        ),
        sort: parseSingleEnum(params.get('sort'), SORT_SET, defaults.sort),
        page: parsePositivePage(params.get('page')),
    }
}

export function serializeCompaniesSearchParams(
    filters: CompaniesDirectoryFilters,
): URLSearchParams {
    const params = new URLSearchParams()

    const trimmedQuery = filters.query.trim()
    if (trimmedQuery) {
        params.set('q', trimmedQuery)
    }

    if (filters.category !== 'all') {
        params.set('category', filters.category)
    }

    if (filters.industries.length > 0) {
        params.set('industry', filters.industries.join('|'))
    }

    if (filters.locations.length > 0) {
        params.set('location', filters.locations.join('|'))
    }

    if (filters.hiring !== 'all') {
        params.set('hiring', filters.hiring)
    }

    if (filters.sort !== 'name_asc') {
        params.set('sort', filters.sort)
    }

    if (filters.page > 1) {
        params.set('page', String(filters.page))
    }

    return params
}
