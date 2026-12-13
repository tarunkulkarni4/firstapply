import type { SavedJobRecord } from '../../bookmarks/types/bookmarks.types'
import type {
    NotificationPreferences,
    UserPreferences,
    UserProfile,
} from '../types/profile.types'

export type DevWorkspaceScenario =
    | 'populated'
    | 'empty_saved'
    | 'missing_preferences'

export interface DevWorkspaceFixture {
    profile: UserProfile
    preferences: UserPreferences
    savedJobs: SavedJobRecord[]
    notifications: NotificationPreferences
}

const DEMO_USER_ID = 'demo-user-preview-1'

export function getDevWorkspaceFixture(
    scenario: DevWorkspaceScenario = 'populated',
    now: Date = new Date(),
): DevWorkspaceFixture {
    const nowIso = now.toISOString()
    const hoursAgo = (h: number) =>
        new Date(now.getTime() - h * 60 * 60 * 1000).toISOString()

    const profile: UserProfile = {
        id: DEMO_USER_ID,
        displayName: 'Aarav Mehta (Demo)',
        email: 'aarav.demo@example.com',
        emailVerified: false,
        authProvider: null,
        createdAt: '2026-12-01T09:00:00Z',
        updatedAt: nowIso,
    }

    const emptyPreferences: UserPreferences = {
        userId: DEMO_USER_ID,
        preferredRoles: [],
        skills: [],
        experienceLevel: 'unspecified',
        yearsOfExperience: null,
        preferredLocations: [],
        preferredWorkModes: [],
        preferredEmploymentTypes: [],
        preferredCompanyTypes: [],
        preferredSourceIds: [],
        updatedAt: null,
    }

    const populatedPreferences: UserPreferences = {
        userId: DEMO_USER_ID,
        preferredRoles: ['Frontend Engineer', 'Software Engineer'],
        skills: ['React', 'TypeScript', 'SQL'],
        experienceLevel: 'fresher',
        yearsOfExperience: 0,
        preferredLocations: ['Bengaluru', 'Remote'],
        preferredWorkModes: ['remote', 'hybrid'],
        preferredEmploymentTypes: ['full_time', 'internship'],
        preferredCompanyTypes: ['startup', 'mnc'],
        preferredSourceIds: ['wellfound', 'linkedin'],
        updatedAt: hoursAgo(12),
    }

    const populatedSavedJobs: SavedJobRecord[] = [
        {
            id: 'demo-saved-1',
            userId: DEMO_USER_ID,
            jobId: 'demo-job-1',
            savedAt: hoursAgo(1),
        },
        {
            id: 'demo-saved-2',
            userId: DEMO_USER_ID,
            jobId: 'demo-job-3',
            savedAt: hoursAgo(5),
        },
        {
            id: 'demo-saved-3',
            userId: DEMO_USER_ID,
            jobId: 'demo-job-6', // Expired saved-job scenario
            savedAt: hoursAgo(48),
        },
    ]

    const notifications: NotificationPreferences = {
        userId: DEMO_USER_ID,
        emailMatchingJobs: true,
        emailClosingSoon: true,
        emailFrequency: 'daily_digest',
        whatsappMatchingAlerts: false,
        whatsappEarlyAlerts: false,
        whatsappIncludeDirectLinks: true,
        updatedAt: null,
    }

    if (scenario === 'empty_saved') {
        return {
            profile,
            preferences: populatedPreferences,
            savedJobs: [],
            notifications,
        }
    }

    if (scenario === 'missing_preferences') {
        return {
            profile,
            preferences: emptyPreferences,
            savedJobs: populatedSavedJobs.slice(0, 1),
            notifications,
        }
    }

    return {
        profile,
        preferences: populatedPreferences,
        savedJobs: populatedSavedJobs,
        notifications,
    }
}
