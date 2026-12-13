import { createContext, useContext } from 'react'
import type {
    BookmarkActionResult,
    BookmarkButtonState,
    SavedJobRecord,
} from '../../bookmarks/types/bookmarks.types'
import type { DevWorkspaceScenario } from '../data/demoWorkspace'
import type {
    JobPreferencesFormValues,
    NotificationPreferencesFormValues,
    ProfileInfoFormValues,
} from '../schemas/profile.schemas'
import type {
    NotificationPreferences,
    UserPreferences,
    UserProfile,
    WorkspaceActionResult,
} from '../types/profile.types'

export interface WorkspaceContextValue {
    isAuthenticated: boolean
    isPreviewMode: boolean
    scenario: DevWorkspaceScenario
    setScenario: (scenario: DevWorkspaceScenario) => void
    profile: UserProfile | null
    preferences: UserPreferences | null
    savedJobs: SavedJobRecord[]
    notifications: NotificationPreferences | null
    isJobSaved: (jobId: string) => boolean
    getBookmarkState: (jobId: string) => BookmarkButtonState
    toggleBookmark: (jobId: string) => Promise<BookmarkActionResult>
    removeBookmark: (jobId: string) => Promise<BookmarkActionResult>
    updateProfile: (
        values: ProfileInfoFormValues,
    ) => Promise<WorkspaceActionResult>
    updatePreferences: (
        values: JobPreferencesFormValues,
    ) => Promise<WorkspaceActionResult>
    updateNotifications: (
        values: NotificationPreferencesFormValues,
    ) => Promise<WorkspaceActionResult>
}

export const WorkspaceContext = createContext<WorkspaceContextValue | null>(
    null,
)

export function useWorkspace(): WorkspaceContextValue {
    const context = useContext(WorkspaceContext)
    if (!context) {
        throw new Error('useWorkspace must be used within a WorkspaceProvider')
    }
    return context
}
