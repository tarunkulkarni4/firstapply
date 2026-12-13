import { describe, expect, it } from 'vitest'
import { getDevOperationalDataset } from '../data/devFixtures'
import {
    deriveDashboardMetrics,
    derivePipelineSummary,
} from '../features/dashboard/utils/deriveMetrics'
import { manualPublishSchema } from '../features/publishing/schemas/manualPublish.schema'
import { adminService } from '../services/adminService'
import {
    formatDuration,
    isValidHttpUrl,
    paginateItems,
} from '../utils/formatters'

describe('Admin operations logic, validation, and service boundaries', () => {
    const fixedNow = new Date('2026-12-13T12:00:00Z')
    const dev = getDevOperationalDataset(fixedNow)

    it('derives dashboard metrics and 5-stage pipeline summary from dataset', () => {
        const metrics = deriveDashboardMetrics(
            {
                jobs: dev.jobs,
                sources: dev.sources,
                runs: dev.runs,
                reports: dev.reports,
            },
            fixedNow,
        )

        expect(metrics.publishedJobs).toBe(2)
        expect(metrics.activeJobs).toBe(3)
        expect(metrics.expiredJobs).toBe(1)
        expect(metrics.jobsAwaitingReview).toBe(1)
        expect(metrics.enabledSources).toBe(4)
        expect(metrics.healthySources).toBe(2)
        expect(metrics.failedRuns).toBe(1)
        expect(metrics.unresolvedReports).toBe(2)

        const pipeline = derivePipelineSummary(dev.runs, dev.errors)
        expect(pipeline).toHaveLength(5)
        expect(pipeline[0].processed).toBe(20)
        expect(pipeline[0].failed).toBe(2)

        const planned = derivePipelineSummary([], [])
        expect(planned.every((s) => s.status === 'planned')).toBe(true)
    })

    it('keeps publication status separate from availability status and duplicate detection', () => {
        const dupJob = dev.jobs.find((j) => j.id === 'demo-job-dup-1')!
        expect(dupJob.publicationStatus).toBe('rejected')
        expect(dupJob.availabilityStatus).toBe('active')
        expect(dupJob.duplicateStatus).toBe('confirmed_duplicate')
        expect(dupJob.canonicalJobId).toBe('demo-job-1')
    })

    it('keeps source configuration separate from operational health', () => {
        const wellfound = dev.sources.find((s) => s.id === 'src-wellfound')!
        expect(wellfound.configStatus).toBe('planned')
        expect(wellfound.healthStatus).toBe('failed')
    })

    it('validates manual publishing URLs, experience ranges, salary ranges, and dates', () => {
        const validBase = {
            title: 'Off-Campus Graduate Engineer',
            companyName: 'Meridian Global Systems',
            category: 'off_campus' as const,
            description: '',
            employmentType: 'full_time' as const,
            workMode: 'onsite' as const,
            location: '',
            country: 'India',
            experienceMinYears: 0,
            experienceMaxYears: 1,
            skillsText: 'Java, SQL',
            salaryMin: 600000,
            salaryMax: 900000,
            salaryCurrency: 'INR',
            salaryPeriod: 'yearly' as const,
            postedAt: '2026-12-10',
            applicationDeadline: '2026-12-20',
            sourceUrl: '',
            applyUrl: 'https://careers.example.com/apply/1',
            sourceName: 'Manual Publishing',
            adminNotes: '',
        }

        expect(manualPublishSchema.safeParse(validBase).success).toBe(true)
        expect(
            manualPublishSchema.safeParse({
                ...validBase,
                applyUrl: 'javascript:alert(1)',
            }).success,
        ).toBe(false)
        expect(
            manualPublishSchema.safeParse({
                ...validBase,
                experienceMinYears: 4,
                experienceMaxYears: 1,
            }).success,
        ).toBe(false)
        expect(
            manualPublishSchema.safeParse({
                ...validBase,
                salaryMin: 900000,
                salaryMax: 500000,
            }).success,
        ).toBe(false)
        expect(
            manualPublishSchema.safeParse({
                ...validBase,
                postedAt: '2026-12-20',
                applicationDeadline: '2026-12-10',
            }).success,
        ).toBe(false)
    })

    it('handles pagination, duration formatting, URL validation, and unavailable services', async () => {
        expect(isValidHttpUrl('https://example.com')).toBe(true)
        expect(isValidHttpUrl('javascript:void(0)')).toBe(false)
        expect(formatDuration(125)).toBe('2m 5s')

        const page2 = paginateItems([1, 2, 3, 4, 5], 2, 2)
        expect(page2.items).toEqual([3, 4])
        expect(page2.totalPages).toBe(3)

        expect(
            (
                await adminService.signInAdmin({
                    email: 'admin@example.com',
                    password: 'secret',
                })
            ).status,
        ).toBe('unavailable')
        expect((await adminService.requestCollectionRun()).status).toBe(
            'unavailable',
        )
    })
})
