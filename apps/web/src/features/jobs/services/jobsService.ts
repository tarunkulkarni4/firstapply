import type { JobListing } from '../types/job.types'
import { getDemoJobs } from '../data/demoJobs'

export interface JobsQueryResult {
    jobs: JobListing[]
    isDemoMode: boolean
}

/**
 * Fetches job listings from the active data provider.
 * Currently uses fictional demonstration data in development mode only.
 * In production builds, returns an empty list until Supabase is connected.
 */
export async function fetchJobs(): Promise<JobsQueryResult> {
    if (import.meta.env.DEV) {
        return {
            jobs: getDemoJobs(),
            isDemoMode: true,
        }
    }

    return {
        jobs: [],
        isDemoMode: false,
    }
}
