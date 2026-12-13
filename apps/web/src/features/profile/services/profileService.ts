import type { QueryClient } from '@tanstack/react-query'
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

export type PrivateAccountQueryScope =
    | 'profile'
    | 'preferences'
    | 'notifications'
    | 'saved-jobs'

/**
 * Private TanStack Query keys are strictly scoped to the authenticated user ID.
 */
export function getPrivateAccountQueryKey(
    userId: string,
    scope: PrivateAccountQueryScope,
) {
    return ['account', userId, scope] as const
}

/**
 * Clears all private cached account data on sign-out or user switch.
 */
export async function clearPrivateAccountCache(
    queryClient: QueryClient,
): Promise<void> {
    await queryClient.cancelQueries({ queryKey: ['account'] })
    queryClient.removeQueries({ queryKey: ['account'] })
}

/**
 * Frontend service boundary for user profile, job preferences, and notification settings.
 * Production returns honest unavailable responses until Supabase Auth & DB are connected.
 * Never persists private data to localStorage.
 */
export const profileService = {
    async fetchUserProfile(userId: string): Promise<UserProfile | null> {
        void userId
        return null
    },

    async updateUserProfile(
        userId: string,
        values: ProfileInfoFormValues,
    ): Promise<WorkspaceActionResult> {
        void userId
        void values
        return {
            status: 'unavailable',
            message:
                'Profile updates require an active authentication session and database connection, which are not yet enabled.',
        }
    },

    async fetchJobPreferences(userId: string): Promise<UserPreferences | null> {
        void userId
        return null
    },

    async updateJobPreferences(
        userId: string,
        values: JobPreferencesFormValues,
    ): Promise<WorkspaceActionResult> {
        void userId
        void values
        return {
            status: 'unavailable',
            message:
                'Saving job preferences requires an authenticated account, which is not yet enabled.',
        }
    },

    async fetchNotificationPreferences(
        userId: string,
    ): Promise<NotificationPreferences | null> {
        void userId
        return null
    },

    async updateNotificationPreferences(
        userId: string,
        values: NotificationPreferencesFormValues,
    ): Promise<WorkspaceActionResult> {
        void userId
        void values
        return {
            status: 'unavailable',
            message:
                'Notification preferences cannot be saved until notification services and authentication are connected.',
        }
    },
}
