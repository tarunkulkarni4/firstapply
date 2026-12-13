import { describe, expect, it } from 'vitest'
import { getDemoJobs } from '../data/demoJobs'
import type { JobListing } from '../types/job.types'
import {
    formatIstTimestamp,
    formatRelativeTime,
    isClosingSoon,
    isDeadlinePassed,
} from '../utils/date'
import {
    createDefaultExploreFilters,
    filterExploreJobs,
    paginateJobs,
    sortExploreJobs,
} from '../utils/exploreJobs'
import {
    buildExploreJobsUrlFromHome,
    parseExploreSearchParams,
    serializeExploreSearchParams,
} from '../utils/exploreUrlParams'
import { filterAndSortJobs, isFresherJob } from '../utils/filterJobs'
import { buildJobPostingJsonLd } from '../utils/jobPostingSchema'
import { canApplyToJob, getApplyDisabledReason, isValidHttpUrl } from '../utils/url'

describe('Jobs date, eligibility, filtering, pagination, and structured data', () => {
    const fixedNow = new Date('2026-12-12T12:00:00Z')
    const demoJobs = getDemoJobs(fixedNow)

    it('formats IST timestamps, relative times, and date-only values without inventing times', () => {
        expect(formatIstTimestamp(null)).toBe('Not mentioned')
        expect(formatRelativeTime(null, fixedNow)).toBe('Not mentioned')
        expect(formatRelativeTime('2026-12-12T11:35:00Z', fixedNow)).toBe(
            '25 min ago',
        )

        const fullIst = formatIstTimestamp('2026-12-12T12:00:00Z')
        expect(fullIst).toContain('IST')

        const dateOnly = formatIstTimestamp('2026-12-11')
        expect(dateOnly).not.toContain('IST')
        expect(dateOnly).not.toContain('AM')
        expect(dateOnly).not.toContain('PM')
    })

    it('enforces 72-hour closing-soon and deadline-passed boundaries including date-only deadlines', () => {
        expect(isClosingSoon('2026-12-12T11:00:00Z', fixedNow)).toBe(false)
        expect(isClosingSoon('2026-12-15T12:00:00Z', fixedNow)).toBe(true)
        expect(isClosingSoon('2026-12-15T13:00:00Z', fixedNow)).toBe(false)
        expect(isDeadlinePassed('2026-12-12T11:00:00Z', fixedNow)).toBe(true)
        expect(isDeadlinePassed('2026-12-12T13:00:00Z', fixedNow)).toBe(false)
        // Date-only deadline on 2026-12-12 remains valid through end of UTC day
        expect(isDeadlinePassed('2026-12-12', fixedNow)).toBe(false)
        expect(isDeadlinePassed('2026-12-11', fixedNow)).toBe(true)
    })

    it('validates application URLs and enforces strict eligibility rules', () => {
        expect(isValidHttpUrl('https://careers.example.com/job/1')).toBe(true)
        expect(isValidHttpUrl('http://careers.example.com/job/1')).toBe(true)
        expect(isValidHttpUrl('javascript:alert(1)')).toBe(false)
        expect(isValidHttpUrl('data:text/html,<script>')).toBe(false)
        expect(isValidHttpUrl('ftp://example.com/file')).toBe(false)
        expect(isValidHttpUrl(null)).toBe(false)

        const baseJob: JobListing = {
            ...demoJobs[0],
            isDemo: false,
            status: 'active',
            applyUrl: 'https://careers.example.com/apply/1',
            applicationDeadline: '2026-12-15T12:00:00Z',
        }

        expect(canApplyToJob(baseJob, fixedNow)).toBe(true)
        expect(canApplyToJob({ ...baseJob, isDemo: true }, fixedNow)).toBe(false)
        expect(canApplyToJob({ ...baseJob, status: 'closed' }, fixedNow)).toBe(false)
        expect(canApplyToJob({ ...baseJob, status: 'expired' }, fixedNow)).toBe(false)
        expect(canApplyToJob({ ...baseJob, status: 'unverified' }, fixedNow)).toBe(false)
        expect(
            canApplyToJob(
                { ...baseJob, applicationDeadline: '2026-12-12T10:00:00Z' },
                fixedNow,
            ),
        ).toBe(false)
        expect(
            getApplyDisabledReason(
                { ...baseJob, applicationDeadline: '2026-12-12T10:00:00Z' },
                fixedNow,
            ),
        ).toBe('The application deadline for this job has passed')
        expect(
            canApplyToJob({ ...baseJob, applyUrl: 'javascript:alert(1)' }, fixedNow),
        ).toBe(false)
    })

    it('filters homepage categories without classifying unknown experience as fresher', () => {
        const freshers = filterAndSortJobs(demoJobs, {
            query: '',
            category: 'freshers',
            now: fixedNow,
            includeDemo: true,
        })
        expect(freshers.some((j) => j.id === 'demo-job-4')).toBe(false)
        expect(isFresherJob(demoJobs[3])).toBe(false)

        expect(
            filterAndSortJobs(demoJobs, {
                query: '',
                category: 'all',
                now: fixedNow,
                includeDemo: false,
            }),
        ).toHaveLength(0)
    })

    it('handles Explore Jobs filters, sorting, URL validation, and pagination boundaries', () => {
        const defaultFiltered = filterExploreJobs(
            demoJobs,
            createDefaultExploreFilters(),
            { now: fixedNow, includeDemo: true, isDev: true },
        )
        expect(defaultFiltered.map((j) => j.id)).toEqual([
            'demo-job-1',
            'demo-job-2',
            'demo-job-3',
            'demo-job-4',
            'demo-job-5',
        ])

        const posted1h = filterExploreJobs(
            demoJobs,
            { ...createDefaultExploreFilters(), postedWithin: '1h' },
            { now: fixedNow, includeDemo: true, isDev: true },
        )
        expect(posted1h.map((j) => j.id)).toEqual(['demo-job-1'])

        const sortedPosted = sortExploreJobs(defaultFiltered, 'posted_desc')
        expect(sortedPosted[sortedPosted.length - 1].id).toBe('demo-job-4')

        const parsed = parseExploreSearchParams(
            new URLSearchParams(
                'q=react&posted=invalid&workMode=remote,bogus&sort=hacked&page=-5&includeClosed=1',
            ),
            false,
        )
        expect(parsed.query).toBe('react')
        expect(parsed.postedWithin).toBe('any')
        expect(parsed.workModes).toEqual(['remote'])
        expect(parsed.sort).toBe('discovered')
        expect(parsed.page).toBe(1)
        expect(parsed.includeClosedOrExpired).toBe(false)
        expect(serializeExploreSearchParams(parsed, false).toString()).toBe(
            'q=react&workMode=remote',
        )
        expect(buildExploreJobsUrlFromHome('React', 'remote')).toBe(
            '/jobs?q=React&workMode=remote',
        )

        const fixture25 = Array.from({ length: 25 }, (_, i) => ({
            ...demoJobs[0],
            id: `fix-${i + 1}`,
        }))
        const page2 = paginateJobs(fixture25, 2, 20)
        expect(page2.items).toHaveLength(5)
        expect(page2.startIndex).toBe(21)
        expect(page2.endIndex).toBe(25)
        expect(paginateJobs(fixture25, 99, 20).page).toBe(2)
    })

    it('generates JobPosting JSON-LD only for valid, active, non-demo jobs with postedAt', () => {
        const validRealJob: JobListing = {
            ...demoJobs[0],
            isDemo: false,
            status: 'active',
            postedAt: '2026-12-12T08:00:00Z',
            applicationDeadline: '2026-12-20T00:00:00Z',
        }

        const jsonLd = buildJobPostingJsonLd(validRealJob, fixedNow)
        expect(jsonLd).not.toBeNull()
        expect(jsonLd?.hiringOrganization.name).toBe('Kinetix Labs (Demo)')
        expect(jsonLd?.datePosted).toBe('2026-12-12T08:00:00Z')
        expect(jsonLd?.baseSalary?.currency).toBe('INR')

        // Never generate for demo, expired, or missing postedAt
        expect(buildJobPostingJsonLd(demoJobs[0], fixedNow)).toBeNull()
        expect(
            buildJobPostingJsonLd({ ...validRealJob, postedAt: null }, fixedNow),
        ).toBeNull()
        expect(
            buildJobPostingJsonLd({ ...validRealJob, status: 'expired' }, fixedNow),
        ).toBeNull()
    })
})
