import { useMemo, useState, type ReactNode } from 'react'
import type {
    BookmarkActionResult,
    BookmarkButtonState,
    SavedJobRecord,
} from '../../bookmarks/types/bookmarks.types'
import { bookmarksService } from '../../bookmarks/services/bookmarksService'
import {
    getDevWorkspaceFixture,
    type DevWorkspaceScenario,
} from '../data/demoWorkspace'
import {
    WorkspaceContext,
    type WorkspaceContextValue,
} from '../hooks/useWorkspace'
import type {
    JobPreferencesFormValues,
    NotificationPreferencesFormValues,
    ProfileInfoFormValues,
} from '../schemas/profile.schemas'
import { profileService } from '../services/profileService'
import type {
    NotificationPreferences,
    UserPreferences,
    UserProfile,
    WorkspaceActionResult,
} from '../types/profile.types'

export function WorkspaceProvider({ children }: { children: ReactNode }) {
    const initialFixture = useMemo(
        () =>
            import.meta.env.DEV ? getDevWorkspaceFixture('populated') : null,
        [],
    )

    const [scenario, setScenarioState] =
        useState<DevWorkspaceScenario>('populated')
    const [profile, setProfile] = useState<UserProfile | null>(
        initialFixture?.profile ?? null,
    )
    const [preferences, setPreferences] = useState<UserPreferences | null>(
        initialFixture?.preferences ?? null,
    )
    const [savedJobs, setSavedJobs] = useState<SavedJobRecord[]>(
        initialFixture?.savedJobs ?? [],
    )
    const [notifications, setNotifications] =
        useState<NotificationPreferences | null>(
            initialFixture?.notifications ?? null,
        )

    const isPreviewMode = import.meta.env.DEV
    // No fake authenticated sessions are ever created.
    const isAuthenticated = false

    function handleSetScenario(nextScenario: DevWorkspaceScenario) {
        if (!import.meta.env.DEV) {
            return
        }
        const fixture = getDevWorkspaceFixture(nextScenario)
        setScenarioState(nextScenario)
        setProfile(fixture.profile)
        setPreferences(fixture.preferences)
        setSavedJobs(fixture.savedJobs)
        setNotifications(fixture.notifications)
    }

    function isJobSaved(jobId: string): boolean {
        if (!isPreviewMode) {
            return false
        }
        return savedJobs.some((item) => item.jobId === jobId)
    }

    function getBookmarkState(jobId: string): BookmarkButtonState {
        if (!isPreviewMode) {
            return 'auth_required'
        }
        return isJobSaved(jobId) ? 'saved' : 'not_saved'
    }

    async function toggleBookmark(jobId: string): Promise<BookmarkActionResult> {
        if (!isPreviewMode) {
            return bookmarksService.saveJob('', jobId)
        }

        const exists = savedJobs.some((item) => item.jobId === jobId)
        if (exists) {
            setSavedJobs((prev) => prev.filter((item) => item.jobId !== jobId))
            return {
                status: 'preview_updated',
                message:
                    'Removed from temporary development preview (not persisted).',
            }
        }

        const newRecord: SavedJobRecord = {
            id: `demo-saved-${Date.now()}`,
            userId: profile?.id ?? 'demo-user-preview-1',
            jobId,
            savedAt: new Date().toISOString(),
        }
        setSavedJobs((prev) => [newRecord, ...prev])
        return {
            status: 'preview_updated',
            message: 'Saved in temporary development preview (not persisted).',
        }
    }

    async function removeBookmark(jobId: string): Promise<BookmarkActionResult> {
        if (!isPreviewMode) {
            return bookmarksService.removeSavedJob('', jobId)
        }

        setSavedJobs((prev) => prev.filter((item) => item.jobId !== jobId))
        return {
            status: 'preview_updated',
            message:
                'Removed from temporary development preview (not persisted).',
        }
    }

    async function updateProfile(
        values: ProfileInfoFormValues,
    ): Promise<WorkspaceActionResult> {
        if (!isPreviewMode) {
            return profileService.updateUserProfile('', values)
        }

        setProfile((prev) =>
            prev
                ? {
                      ...prev,
                      displayName: values.displayName,
                      updatedAt: new Date().toISOString(),
                  }
                : prev,
        )
        return {
            status: 'preview_saved',
            message:
                'Updated display name in temporary development preview (not persisted). Email changes require authentication provider confirmation.',
        }
    }

    async function updatePreferences(
        values: JobPreferencesFormValues,
    ): Promise<WorkspaceActionResult> {
        if (!isPreviewMode) {
            return profileService.updateJobPreferences('', values)
        }

        setPreferences((prev) => ({
            userId: prev?.userId ?? 'demo-user-preview-1',
            ...values,
            updatedAt: new Date().toISOString(),
        }))

        return {
            status: 'preview_saved',
            message:
                'Preferences updated in temporary development preview (not persisted).',
        }
    }

    async function updateNotifications(
        values: NotificationPreferencesFormValues,
    ): Promise<WorkspaceActionResult> {
        if (!isPreviewMode) {
            return profileService.updateNotificationPreferences('', values)
        }

        setNotifications((prev) => ({
            userId: prev?.userId ?? 'demo-user-preview-1',
            ...values,
            updatedAt: new Date().toISOString(),
        }))

        return {
            status: 'preview_saved',
            message:
                'Notification preferences updated in temporary development preview (not persisted). Real alerts are not yet connected.',
        }
    }

    const value: WorkspaceContextValue = {
        isAuthenticated,
        isPreviewMode,
        scenario,
        setScenario: handleSetScenario,
        profile,
        preferences,
        savedJobs,
        notifications,
        isJobSaved,
        getBookmarkState,
        toggleBookmark,
        removeBookmark,
        updateProfile,
        updatePreferences,
        updateNotifications,
    }

    return (
        <WorkspaceContext.Provider value={value}>
            {children}
        </WorkspaceContext.Provider>
    )
}
