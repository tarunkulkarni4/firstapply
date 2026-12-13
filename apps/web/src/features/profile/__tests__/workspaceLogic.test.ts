import { describe, expect, it } from 'vitest'
import { bookmarksService } from '../../bookmarks/services/bookmarksService'
import {
    filterSavedJobs,
    isSavedJobUnavailable,
    joinSavedJobsWithListings,
    sortSavedJobs,
} from '../../bookmarks/utils/savedJobs'
import { getDemoJobs } from '../../jobs/data/demoJobs'
import { canApplyToJob } from '../../jobs/utils/url'
import { getDevWorkspaceFixture } from '../data/demoWorkspace'
import {
    jobPreferencesSchema,
    normalizeTagInput,
    profileInfoSchema,
} from '../schemas/profile.schemas'
import {
    getPrivateAccountQueryKey,
    profileService,
} from '../services/profileService'
import {
    getRecommendedJobs,
    hasConfiguredPreferences,
} from '../utils/recommendations'

describe('Saved jobs, user preferences, recommendations, and workspace service boundaries', () => {
    const fixedNow = new Date('2026-12-12T12:00:00Z')
    const demoJobs = getDemoJobs(fixedNow)
    const populated = getDevWorkspaceFixture('populated', fixedNow)
    const missingPrefs = getDevWorkspaceFixture('missing_preferences', fixedNow)

    it('validates Unicode profile names and prevents duplicate/empty preference tags', () => {
        const prof = profileInfoSchema.safeParse({
            displayName: '  आर्यन शर्मा  ',
            email: '  aryan@example.com  ',
        })
        expect(prof.success).toBe(true)

        expect(normalizeTagInput('   ', [], 15).ok).toBe(false)
        expect(normalizeTagInput('react', ['React'], 25).ok).toBe(false)
        expect(normalizeTagInput('TypeScript', ['React'], 25).ok).toBe(true)

        expect(
            jobPreferencesSchema.safeParse({
                ...populated.preferences,
                preferredRoles: ['Frontend Engineer', 'frontend engineer'],
            }).success,
        ).toBe(false)

        expect(
            jobPreferencesSchema.safeParse({
                ...populated.preferences,
                experienceLevel: 'fresher',
                yearsOfExperience: 4,
            }).success,
        ).toBe(false)
    })

    it('joins, filters, sorts saved jobs and preserves expired/missing records safely', () => {
        const joined = joinSavedJobsWithListings(
            [
                ...populated.savedJobs,
                {
                    id: 'saved-missing',
                    userId: populated.profile.id,
                    jobId: 'non-existent',
                    savedAt: '2026-12-12T01:00:00Z',
                },
            ],
            demoJobs,
        )

        expect(joined).toHaveLength(4)
        expect(joined[3].job).toBeNull()

        const expiredOrClosed = filterSavedJobs(joined, {
            query: '',
            filter: 'closed_or_expired',
            now: fixedNow,
            includeDemo: true,
        })
        expect(expiredOrClosed).toHaveLength(2)
        expect(isSavedJobUnavailable(demoJobs[5], fixedNow)).toBe(true)
        expect(canApplyToJob(demoJobs[5], fixedNow)).toBe(false)

        const available = filterSavedJobs(joined, {
            query: '',
            filter: 'available',
            now: fixedNow,
            includeDemo: true,
        })
        expect(sortSavedJobs(available, 'saved_asc')[0].record.jobId).toBe(
            'demo-job-3',
        )
    })

    it('computes deterministic recommendations excluding expired/closed jobs and missing metadata', () => {
        expect(hasConfiguredPreferences(missingPrefs.preferences)).toBe(false)
        expect(
            getRecommendedJobs(demoJobs, missingPrefs.preferences, {
                now: fixedNow,
                includeDemo: true,
            }),
        ).toHaveLength(0)

        const recs = getRecommendedJobs(demoJobs, populated.preferences, {
            now: fixedNow,
            includeDemo: true,
        })
        expect(
            recs.some(
                (r) => r.job.status === 'expired' || r.job.status === 'closed',
            ),
        ).toBe(false)
        expect(recs[0].job.id).toBe('demo-job-1')

        const rec4 = recs.find((r) => r.job.id === 'demo-job-4')
        if (rec4) {
            expect(rec4.reasons).not.toContain('Matches your experience level')
            expect(rec4.reasons).not.toContain(
                'Matches your preferred location',
            )
        }
    })

    it('scopes private query keys to userId and returns unavailable responses', async () => {
        expect(getPrivateAccountQueryKey('user-123', 'saved-jobs')).toEqual([
            'account',
            'user-123',
            'saved-jobs',
        ])
        expect((await bookmarksService.saveJob('user-123', 'job-1')).status).toBe(
            'unavailable',
        )
        expect(
            (
                await profileService.updateUserProfile('user-123', {
                    displayName: 'Test',
                    email: 'test@example.com',
                })
            ).status,
        ).toBe('unavailable')
    })
})
