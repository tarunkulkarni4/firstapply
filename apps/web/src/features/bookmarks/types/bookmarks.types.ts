import type { JobListing } from '../../jobs/types/job.types'

export interface SavedJobRecord {
    id: string
    userId: string
    jobId: string
    savedAt: string
}

export interface SavedJobWithListing {
    record: SavedJobRecord
    job: JobListing | null
}

export type SavedJobsFilter =
    | 'all'
    | 'available'
    | 'closing_soon'
    | 'closed_or_expired'

export type SavedJobsSort =
    | 'saved_desc'
    | 'saved_asc'
    | 'deadline_asc'
    | 'discovered_desc'

export type BookmarkButtonState =
    | 'not_saved'
    | 'saved'
    | 'saving'
    | 'removing'
    | 'unavailable'
    | 'auth_required'

export interface BookmarkActionResult {
    status: 'unavailable' | 'preview_updated' | 'error'
    message: string
}
