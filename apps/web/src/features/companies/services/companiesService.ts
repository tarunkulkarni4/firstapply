import type { CompanyProfile } from '../types/company.types'
import { getDemoCompanies } from '../data/demoCompanies'

export interface CompaniesQueryResult {
    companies: CompanyProfile[]
    isDemoMode: boolean
}

export interface CompanyDetailQueryResult {
    company: CompanyProfile | null
    isDemoMode: boolean
}

/**
 * Fetches company profiles from the active data provider.
 * Uses fictional demonstration data in development mode only.
 * Returns an empty list in production builds until Supabase is connected.
 */
export async function fetchCompanies(): Promise<CompaniesQueryResult> {
    if (import.meta.env.DEV) {
        return {
            companies: getDemoCompanies(),
            isDemoMode: true,
        }
    }

    return {
        companies: [],
        isDemoMode: false,
    }
}

export async function fetchCompanyBySlug(
    slug: string,
): Promise<CompanyDetailQueryResult> {
    if (!slug.trim()) {
        return {
            company: null,
            isDemoMode: import.meta.env.DEV,
        }
    }

    if (import.meta.env.DEV) {
        const match =
            getDemoCompanies().find((company) => company.slug === slug) ?? null
        return {
            company: match,
            isDemoMode: true,
        }
    }

    return {
        company: null,
        isDemoMode: false,
    }
}

export async function fetchCompanyById(
    companyId: string,
): Promise<CompanyDetailQueryResult> {
    if (!companyId.trim()) {
        return {
            company: null,
            isDemoMode: import.meta.env.DEV,
        }
    }

    if (import.meta.env.DEV) {
        const match =
            getDemoCompanies().find((company) => company.id === companyId) ??
            null
        return {
            company: match,
            isDemoMode: true,
        }
    }

    return {
        company: null,
        isDemoMode: false,
    }
}
