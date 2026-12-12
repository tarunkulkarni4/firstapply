import { parseIsoTimestamp } from '../../jobs/utils/date'
import { formatLocation } from '../../jobs/utils/formatters'
import type {
    CompaniesDirectoryFilters,
    CompanyCategoryFilter,
    CompanyProfile,
    CompanySortOption,
    CompanyWithSummary,
} from '../types/company.types'

export const DEFAULT_COMPANIES_PAGE_SIZE = 20

export function createDefaultCompaniesFilters(): CompaniesDirectoryFilters {
    return {
        query: '',
        category: 'all',
        industries: [],
        locations: [],
        hiring: 'all',
        sort: 'name_asc',
        page: 1,
    }
}

export function getNormalizedCompanyLocation(
    company: Pick<CompanyProfile, 'headquarters' | 'country'>,
): string | null {
    if (company.headquarters === null && company.country === null) {
        return null
    }
    return formatLocation(company.headquarters, company.country)
}

export function getAvailableIndustries(companies: CompanyProfile[]): string[] {
    const set = new Set<string>()
    for (const company of companies) {
        if (company.industry && company.industry.trim()) {
            set.add(company.industry.trim())
        }
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b))
}

export function getAvailableCompanyLocations(
    companies: CompanyProfile[],
): string[] {
    const set = new Set<string>()
    for (const company of companies) {
        const loc = getNormalizedCompanyLocation(company)
        if (loc && loc !== 'Not mentioned') {
            set.add(loc)
        }
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b))
}

export function matchesCompanyCategory(
    company: CompanyProfile,
    category: CompanyCategoryFilter,
): boolean {
    switch (category) {
        case 'all':
            return true
        case 'startup':
            return company.companyType === 'startup'
        case 'mnc':
            return company.companyType === 'mnc'
        case 'other':
            return (
                company.companyType !== 'startup' &&
                company.companyType !== 'mnc'
            )
    }
}

export function matchesCompanySearch(
    company: CompanyProfile,
    rawQuery: string,
): boolean {
    const query = rawQuery.trim().toLowerCase()
    if (!query) {
        return true
    }

    const fields: Array<string | null | undefined> = [
        company.name,
        company.industry,
        company.headquarters,
        company.country,
        company.description,
    ]

    return fields.some((field) =>
        Boolean(field && field.toLowerCase().includes(query)),
    )
}

export function filterCompanies(
    summaries: CompanyWithSummary[],
    filters: CompaniesDirectoryFilters,
    options?: {
        includeDemo?: boolean
    },
): CompanyWithSummary[] {
    const includeDemo = options?.includeDemo ?? import.meta.env.DEV

    return summaries.filter((item) => {
        const { company } = item

        if (!includeDemo && company.isDemo) {
            return false
        }

        if (!matchesCompanyCategory(company, filters.category)) {
            return false
        }

        if (!matchesCompanySearch(company, filters.query)) {
            return false
        }

        if (filters.industries.length > 0) {
            const industryLower = company.industry?.trim().toLowerCase() ?? ''
            const matched = filters.industries.some(
                (ind) => ind.toLowerCase() === industryLower,
            )
            if (!matched) {
                return false
            }
        }

        if (filters.locations.length > 0) {
            const locationLower =
                getNormalizedCompanyLocation(company)?.toLowerCase() ?? ''
            const matched = filters.locations.some(
                (loc) => loc.toLowerCase() === locationLower,
            )
            if (!matched) {
                return false
            }
        }

        if (
            filters.hiring === 'has_listings' &&
            item.availableListingsCount === 0
        ) {
            return false
        }

        if (
            filters.hiring === 'verified_active' &&
            item.verifiedActiveListingsCount === 0
        ) {
            return false
        }

        return true
    })
}

export function sortCompanies(
    summaries: CompanyWithSummary[],
    sort: CompanySortOption,
): CompanyWithSummary[] {
    return [...summaries].sort((a, b) => {
        if (sort === 'name_asc') {
            const cmp = a.company.name.localeCompare(b.company.name)
            return cmp !== 0 ? cmp : a.company.id.localeCompare(b.company.id)
        }

        if (sort === 'name_desc') {
            const cmp = b.company.name.localeCompare(a.company.name)
            return cmp !== 0 ? cmp : a.company.id.localeCompare(b.company.id)
        }

        if (sort === 'most_listings') {
            if (b.availableListingsCount !== a.availableListingsCount) {
                return b.availableListingsCount - a.availableListingsCount
            }
            const cmp = a.company.name.localeCompare(b.company.name)
            return cmp !== 0 ? cmp : a.company.id.localeCompare(b.company.id)
        }

        // recent_opportunities: companies with known latestDiscoveredAt first,
        // companies without available opportunities placed after.
        const tsA = a.latestDiscoveredAt
            ? (parseIsoTimestamp(a.latestDiscoveredAt)?.getTime() ?? null)
            : null
        const tsB = b.latestDiscoveredAt
            ? (parseIsoTimestamp(b.latestDiscoveredAt)?.getTime() ?? null)
            : null

        if (tsA === null && tsB === null) {
            const cmp = a.company.name.localeCompare(b.company.name)
            return cmp !== 0 ? cmp : a.company.id.localeCompare(b.company.id)
        }
        if (tsA === null) return 1
        if (tsB === null) return -1

        if (tsB !== tsA) {
            return tsB - tsA
        }

        const cmp = a.company.name.localeCompare(b.company.name)
        return cmp !== 0 ? cmp : a.company.id.localeCompare(b.company.id)
    })
}

export function countActiveCompanyFilters(
    filters: CompaniesDirectoryFilters,
): number {
    let count = 0
    if (filters.query.trim()) count += 1
    if (filters.category !== 'all') count += 1
    count += filters.industries.length
    count += filters.locations.length
    if (filters.hiring !== 'all') count += 1
    return count
}
