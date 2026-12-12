import type { CompanyType } from '../../jobs/types/job.types'

export type CompanyCategoryFilter = 'all' | 'startup' | 'mnc' | 'other'

export type CompanyHiringFilter = 'all' | 'has_listings' | 'verified_active'

export type CompanySortOption =
    | 'name_asc'
    | 'name_desc'
    | 'most_listings'
    | 'recent_opportunities'

export interface CompanyProfile {
    id: string
    name: string
    slug: string
    logoUrl: string | null
    companyType: CompanyType | null
    industry: string | null
    description: string | null
    headquarters: string | null
    country: string | null
    foundedYear: number | null
    employeeSizeRange: string | null
    websiteUrl: string | null
    careersUrl: string | null
    createdAt: string
    updatedAt: string
    /** True only for local development demonstration records. Never shown in production. */
    isDemo: boolean
}

export interface CompanyWithSummary {
    company: CompanyProfile
    availableListingsCount: number
    verifiedActiveListingsCount: number
    latestDiscoveredAt: string | null
}

export interface CompaniesDirectoryFilters {
    query: string
    category: CompanyCategoryFilter
    industries: string[]
    locations: string[]
    hiring: CompanyHiringFilter
    sort: CompanySortOption
    page: number
}
