import { useQuery } from '@tanstack/react-query'
import { fetchJobs } from '../services/jobsService'

export const JOBS_QUERY_KEY = ['jobs', 'listings'] as const

export function useJobs() {
    return useQuery({
        queryKey: JOBS_QUERY_KEY,
        queryFn: fetchJobs,
        staleTime: 60 * 1000,
    })
}
