import type {
    BookmarkActionResult,
    SavedJobRecord,
} from '../types/bookmarks.types'

/**
 * Frontend service boundary for saved jobs / bookmarks.
 * Production returns unavailable responses until authentication and Supabase
 * persistence are implemented. Does not use localStorage.
 */
export const bookmarksService = {
    async fetchSavedJobs(userId: string): Promise<SavedJobRecord[]> {
        void userId
        return []
    },

    async saveJob(
        userId: string,
        jobId: string,
    ): Promise<BookmarkActionResult> {
        void userId
        void jobId
        return {
            status: 'unavailable',
            message:
                'Sign in is required to save jobs. Bookmark persistence is not yet connected.',
        }
    },

    async removeSavedJob(
        userId: string,
        jobId: string,
    ): Promise<BookmarkActionResult> {
        void userId
        void jobId
        return {
            status: 'unavailable',
            message:
                'Sign in is required to manage saved jobs. Bookmark persistence is not yet connected.',
        }
    },
}
