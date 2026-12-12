import { useQuery } from '@tanstack/react-query'
import { fetchJobById, fetchJobs } from '../services/jobsService'

export const JOBS_QUERY_KEY = ['jobs', 'listings'] as const

export function getJobDetailQueryKey(jobId: string | undefined) {
    return ['jobs', 'detail', jobId ?? ''] as const
}

export function useJobs() {
    return useQuery({
        queryKey: JOBS_QUERY_KEY,
        queryFn: fetchJobs,
        staleTime: 60 * 1000,
    })
}

export function useJobDetails(jobId: string | undefined) {
    return useQuery({
        queryKey: getJobDetailQueryKey(jobId),
        queryFn: () => fetchJobById(jobId ?? ''),
        enabled: Boolean(jobId),
        staleTime: 60 * 1000,
    })
}
