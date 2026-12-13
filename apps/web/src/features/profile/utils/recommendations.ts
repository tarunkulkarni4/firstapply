import type { JobListing } from '../../jobs/types/job.types'
import { isDeadlinePassed, parseIsoTimestamp } from '../../jobs/utils/date'
import { isFresherJob } from '../../jobs/utils/filterJobs'
import type {
    JobRecommendation,
    UserPreferences,
} from '../types/profile.types'

export function hasConfiguredPreferences(
    preferences: UserPreferences | null | undefined,
): boolean {
    if (!preferences) {
        return false
    }

    return (
        preferences.preferredRoles.length > 0 ||
        preferences.skills.length > 0 ||
        preferences.experienceLevel !== 'unspecified' ||
        preferences.yearsOfExperience !== null ||
        preferences.preferredLocations.length > 0 ||
        preferences.preferredWorkModes.length > 0 ||
        preferences.preferredEmploymentTypes.length > 0 ||
        preferences.preferredCompanyTypes.length > 0 ||
        preferences.preferredSourceIds.length > 0
    )
}

function matchesExperiencePreference(
    job: JobListing,
    preferences: UserPreferences,
): boolean {
    // Never treat missing job experience as a confirmed match.
    if (job.experienceMinYears === null && job.experienceMaxYears === null) {
        return false
    }

    if (preferences.experienceLevel === 'fresher') {
        return isFresherJob(job)
    }

    if (preferences.yearsOfExperience !== null) {
        const min = job.experienceMinYears ?? 0
        const max = job.experienceMaxYears ?? Number.POSITIVE_INFINITY
        return (
            preferences.yearsOfExperience >= min &&
            preferences.yearsOfExperience <= max
        )
    }

    if (preferences.experienceLevel === 'experienced') {
        return (job.experienceMinYears ?? 0) >= 1 || (job.experienceMaxYears ?? 0) >= 2
    }

    return false
}

/**
 * Deterministic, transparent job recommendation matcher.
 * Excludes closed, expired, and known past-deadline jobs.
 * Never treats missing metadata as a confirmed match or invents percentage scores.
 */
export function getRecommendedJobs(
    jobs: JobListing[],
    preferences: UserPreferences | null | undefined,
    options?: {
        now?: Date
        includeDemo?: boolean
        limit?: number
    },
): JobRecommendation[] {
    if (!preferences || !hasConfiguredPreferences(preferences)) {
        return []
    }

    const now = options?.now ?? new Date()
    const includeDemo = options?.includeDemo ?? import.meta.env.DEV
    const limit = options?.limit ?? 6

    const preferredSkillsLower = preferences.skills.map((s) =>
        s.trim().toLowerCase(),
    )

    const recommendations: JobRecommendation[] = []

    for (const job of jobs) {
        if (!includeDemo && job.isDemo) {
            continue
        }

        if (job.status === 'closed' || job.status === 'expired') {
            continue
        }

        if (isDeadlinePassed(job.applicationDeadline, now)) {
            continue
        }

        const reasons: string[] = []

        // 1. Preferred roles
        if (preferences.preferredRoles.length > 0) {
            const titleLower = job.title.toLowerCase()
            const roleMatched = preferences.preferredRoles.some((role) =>
                titleLower.includes(role.trim().toLowerCase()),
            )
            if (roleMatched) {
                reasons.push('Matches your preferred role')
            }
        }

        // 2. Skills
        if (preferredSkillsLower.length > 0 && job.skills.length > 0) {
            const jobSkillsLower = new Set(
                job.skills.map((s) => s.trim().toLowerCase()),
            )
            const matchedSkillsCount = preferredSkillsLower.filter((skill) =>
                jobSkillsLower.has(skill),
            ).length

            if (matchedSkillsCount === 1) {
                reasons.push('Matches 1 of your listed skills')
            } else if (matchedSkillsCount > 1) {
                reasons.push(`Matches ${matchedSkillsCount} of your listed skills`)
            }
        }

        // 3. Experience
        if (preferences.experienceLevel !== 'unspecified') {
            if (matchesExperiencePreference(job, preferences)) {
                reasons.push('Matches your experience level')
            }
        }

        // 4. Work mode (only when job specifies workMode)
        if (
            preferences.preferredWorkModes.length > 0 &&
            job.workMode !== null &&
            preferences.preferredWorkModes.includes(job.workMode)
        ) {
            reasons.push('Matches your preferred work mode')
        }

        // 5. Location (only when job specifies location or country)
        if (
            preferences.preferredLocations.length > 0 &&
            (job.location !== null || job.country !== null)
        ) {
            const jobLocText = `${job.location ?? ''} ${job.country ?? ''}`.toLowerCase()
            const locationMatched = preferences.preferredLocations.some((loc) =>
                jobLocText.includes(loc.trim().toLowerCase()),
            )
            if (locationMatched) {
                reasons.push('Matches your preferred location')
            }
        }

        // 6. Employment type
        if (
            preferences.preferredEmploymentTypes.length > 0 &&
            job.employmentType !== null &&
            preferences.preferredEmploymentTypes.includes(job.employmentType)
        ) {
            reasons.push('Matches your preferred employment type')
        }

        // 7. Company type
        if (
            preferences.preferredCompanyTypes.length > 0 &&
            job.companyType !== null &&
            preferences.preferredCompanyTypes.includes(job.companyType)
        ) {
            reasons.push('Matches your preferred company type')
        }

        if (reasons.length > 0) {
            recommendations.push({
                job,
                reasons,
                matchCount: reasons.length,
            })
        }
    }

    return recommendations
        .sort((a, b) => {
            if (b.matchCount !== a.matchCount) {
                return b.matchCount - a.matchCount
            }
            const tsA = parseIsoTimestamp(a.job.discoveredAt)?.getTime() ?? 0
            const tsB = parseIsoTimestamp(b.job.discoveredAt)?.getTime() ?? 0
            if (tsB !== tsA) {
                return tsB - tsA
            }
            return a.job.id.localeCompare(b.job.id)
        })
        .slice(0, limit)
}
