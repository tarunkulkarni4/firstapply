import type {
    CompanyType,
    EmploymentType,
    JobListing,
    WorkMode,
} from '../../jobs/types/job.types'

export type ExperienceLevel = 'fresher' | 'experienced' | 'unspecified'

export type NotificationFrequency = 'instant' | 'daily_digest' | 'weekly_digest'

export interface UserProfile {
    id: string
    displayName: string | null
    email: string | null
    emailVerified: boolean
    authProvider: 'email' | 'google' | null
    createdAt: string
    updatedAt: string
}

export interface UserPreferences {
    userId: string
    preferredRoles: string[]
    skills: string[]
    experienceLevel: ExperienceLevel
    yearsOfExperience: number | null
    preferredLocations: string[]
    preferredWorkModes: WorkMode[]
    preferredEmploymentTypes: EmploymentType[]
    preferredCompanyTypes: CompanyType[]
    preferredSourceIds: string[]
    updatedAt: string | null
}

export interface NotificationPreferences {
    userId: string
    emailMatchingJobs: boolean
    emailClosingSoon: boolean
    emailFrequency: NotificationFrequency
    whatsappMatchingAlerts: boolean
    whatsappEarlyAlerts: boolean
    whatsappIncludeDirectLinks: boolean
    updatedAt: string | null
}

export interface WorkspaceActionResult {
    status: 'unavailable' | 'preview_saved' | 'error'
    message: string
}

export interface JobRecommendation {
    job: JobListing
    reasons: string[]
    matchCount: number
}
