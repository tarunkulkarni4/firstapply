import { useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useJobs } from '../../jobs'
import {
    fetchCompanies,
    fetchCompanyById,
    fetchCompanyBySlug,
} from '../services/companiesService'
import { buildCompanySummaries } from '../utils/companyJobs'

export const COMPANIES_QUERY_KEY = ['companies', 'list'] as const

export function getCompanyBySlugQueryKey(slug: string | undefined) {
    return ['companies', 'detail', 'slug', slug ?? ''] as const
}

export function getCompanyByIdQueryKey(companyId: string | undefined) {
    return ['companies', 'detail', 'id', companyId ?? ''] as const
}

export function useCompanies() {
    return useQuery({
        queryKey: COMPANIES_QUERY_KEY,
        queryFn: fetchCompanies,
        staleTime: 60 * 1000,
    })
}

export function useCompanyBySlug(slug: string | undefined) {
    return useQuery({
        queryKey: getCompanyBySlugQueryKey(slug),
        queryFn: () => fetchCompanyBySlug(slug ?? ''),
        enabled: Boolean(slug),
        staleTime: 60 * 1000,
    })
}

export function useCompanyById(companyId: string | undefined) {
    return useQuery({
        queryKey: getCompanyByIdQueryKey(companyId),
        queryFn: () => fetchCompanyById(companyId ?? ''),
        enabled: Boolean(companyId),
        staleTime: 60 * 1000,
    })
}

/**
 * Derives company opportunity summaries from the shared companies & jobs queries
 * without issuing per-card requests.
 */
export function useCompaniesWithSummaries() {
    const companiesQuery = useCompanies()
    const jobsQuery = useJobs()

    const summaries = useMemo(() => {
        const companies = companiesQuery.data?.companies ?? []
        const jobs = jobsQuery.data?.jobs ?? []
        return buildCompanySummaries(companies, jobs)
    }, [companiesQuery.data, jobsQuery.data])

    return {
        summaries,
        companies: companiesQuery.data?.companies ?? [],
        isDemoMode:
            (companiesQuery.data?.isDemoMode ?? false) ||
            (jobsQuery.data?.isDemoMode ?? false),
        isLoading: companiesQuery.isLoading || jobsQuery.isLoading,
        isError: companiesQuery.isError || jobsQuery.isError,
        refetch: async () => {
            await Promise.all([companiesQuery.refetch(), jobsQuery.refetch()])
        },
    }
}
