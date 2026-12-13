import { describe, expect, it } from 'vitest'
import { getDemoJobs } from '../../jobs/data/demoJobs'
import { getDemoCompanies } from '../data/demoCompanies'
import { fetchCompanyBySlug } from '../services/companiesService'
import {
    buildCompanySummaries,
    getCompanyAvailableJobs,
} from '../utils/companyJobs'
import {
    parseCompaniesSearchParams,
    serializeCompaniesSearchParams,
} from '../utils/companyUrlParams'
import {
    createDefaultCompaniesFilters,
    filterCompanies,
    sortCompanies,
} from '../utils/filterCompanies'

describe('Companies directory, relationships, deduplication, and URL state', () => {
    const fixedNow = new Date('2026-12-12T12:00:00Z')
    const demoCompanies = getDemoCompanies()
    const demoJobs = getDemoJobs(fixedNow)

    it('derives available vs verified active counts and excludes expired/closed jobs', () => {
        const summaries = buildCompanySummaries(demoCompanies, demoJobs, {
            now: fixedNow,
            includeDemo: true,
        })
        expect(summaries).toHaveLength(8)

        const co1 = summaries.find((s) => s.company.id === 'demo-co-1')!
        expect(co1.availableListingsCount).toBe(1)
        expect(co1.verifiedActiveListingsCount).toBe(1)

        // demo-co-4 has 1 active unverified job (lastVerifiedAt: null)
        const co4 = summaries.find((s) => s.company.id === 'demo-co-4')!
        expect(co4.availableListingsCount).toBe(1)
        expect(co4.verifiedActiveListingsCount).toBe(0)

        // demo-co-6 (expired), demo-co-7 (closed), demo-co-8 (none)
        expect(
            summaries.find((s) => s.company.id === 'demo-co-6')!
                .availableListingsCount,
        ).toBe(0)
        expect(
            getCompanyAvailableJobs(demoJobs, 'demo-co-6', {
                now: fixedNow,
                includeDemo: true,
            }),
        ).toHaveLength(0)
    })

    it('deduplicates multiple source representations sharing canonical applyUrl', () => {
        const duplicateJob = {
            ...demoJobs[0],
            id: 'demo-job-1-dup',
            sourcePlatform: 'Naukri',
        }
        const summaries = buildCompanySummaries(
            demoCompanies,
            [...demoJobs, duplicateJob],
            { now: fixedNow, includeDemo: true },
        )
        const co1 = summaries.find((s) => s.company.id === 'demo-co-1')!
        expect(co1.availableListingsCount).toBe(1)
    })

    it('filters, sorts, and excludes demo companies in production', () => {
        const summaries = buildCompanySummaries(demoCompanies, demoJobs, {
            now: fixedNow,
            includeDemo: true,
        })

        expect(
            buildCompanySummaries(demoCompanies, demoJobs, {
                now: fixedNow,
                includeDemo: false,
            }),
        ).toHaveLength(0)

        const verifiedOnly = filterCompanies(
            summaries,
            { ...createDefaultCompaniesFilters(), hiring: 'verified_active' },
            { includeDemo: true },
        )
        expect(verifiedOnly.some((s) => s.company.id === 'demo-co-4')).toBe(false)
        expect(verifiedOnly).toHaveLength(4)

        const sortedRecent = sortCompanies(summaries, 'recent_opportunities')
        expect(sortedRecent[0].company.id).toBe('demo-co-1')
        expect(sortedRecent.slice(5).map((s) => s.company.id)).toEqual([
            'demo-co-7',
            'demo-co-8',
            'demo-co-6',
        ])
    })

    it('validates company URL params and handles invalid slugs safely', async () => {
        const invalidSlug = await fetchCompanyBySlug('unknown-company-slug')
        expect(invalidSlug.company).toBeNull()

        const parsed = parseCompaniesSearchParams(
            new URLSearchParams(
                'q=cloud&category=invalid&hiring=verified_active&sort=bad&page=-2',
            ),
        )
        expect(parsed.query).toBe('cloud')
        expect(parsed.category).toBe('all')
        expect(parsed.hiring).toBe('verified_active')
        expect(parsed.sort).toBe('name_asc')
        expect(parsed.page).toBe(1)
        expect(serializeCompaniesSearchParams(parsed).toString()).toBe(
            'q=cloud&hiring=verified_active',
        )
    })
})
