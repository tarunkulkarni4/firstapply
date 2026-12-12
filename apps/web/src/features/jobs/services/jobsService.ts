import type { JobListing } from '../types/job.types'
import { getDemoJobs } from '../data/demoJobs'

export interface JobsQueryResult {
    jobs: JobListing[]
    isDemoMode: boolean
}

export interface JobDetailQueryResult {
    job: JobListing | null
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

/**
 * Retrieves a single job listing by its unique ID.
 * Returns null when the job does not exist or in production until Supabase is connected.
 */
export async function fetchJobById(jobId: string): Promise<JobDetailQueryResult> {
    if (!jobId.trim()) {
        return {
            job: null,
            isDemoMode: import.meta.env.DEV,
        }
    }

    if (import.meta.env.DEV) {
        const match = getDemoJobs().find((job) => job.id === jobId) ?? null
        return {
            job: match,
            isDemoMode: true,
        }
    }

    return {
        job: null,
        isDemoMode: false,
    }
}
