export { default as TagInputField } from './components/TagInputField'
export { WorkspaceProvider } from './context/WorkspaceContext'
export { useWorkspace } from './hooks/useWorkspace'
export {
    COMPANY_TYPE_VALUES,
    DISPLAY_NAME_MAX_LENGTH,
    EMPLOYMENT_TYPE_VALUES,
    EXPERIENCE_LEVEL_VALUES,
    MAX_PREFERRED_LOCATIONS,
    MAX_PREFERRED_ROLES,
    MAX_PREFERRED_SKILLS,
    NOTIFICATION_FREQUENCY_VALUES,
    TAG_ITEM_MAX_LENGTH,
    WORK_MODE_VALUES,
    hasCaseInsensitiveDuplicates,
    jobPreferencesSchema,
    normalizeTagInput,
    notificationPreferencesSchema,
    profileInfoSchema,
    type JobPreferencesFormValues,
    type NotificationPreferencesFormValues,
    type ProfileInfoFormValues,
} from './schemas/profile.schemas'
export {
    clearPrivateAccountCache,
    getPrivateAccountQueryKey,
    profileService,
    type PrivateAccountQueryScope,
} from './services/profileService'
export type {
    ExperienceLevel,
    JobRecommendation,
    NotificationFrequency,
    NotificationPreferences,
    UserPreferences,
    UserProfile,
    WorkspaceActionResult,
} from './types/profile.types'
export {
    getRecommendedJobs,
    hasConfiguredPreferences,
} from './utils/recommendations'
