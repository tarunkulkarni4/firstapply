import type { JobListing } from '../types/job.types'

function minutesAgoIso(nowMs: number, minutes: number): string {
    return new Date(nowMs - minutes * 60 * 1000).toISOString()
}

function hoursAgoIso(nowMs: number, hours: number): string {
    return new Date(nowMs - hours * 60 * 60 * 1000).toISOString()
}

function hoursFromNowIso(nowMs: number, hours: number): string {
    return new Date(nowMs + hours * 60 * 60 * 1000).toISOString()
}

function daysAgoDateOnly(nowMs: number, days: number): string {
    const date = new Date(nowMs - days * 24 * 60 * 60 * 1000)
    return date.toISOString().slice(0, 10)
}

/**
 * Fictional demonstration job records for local development only.
 * These records are excluded from production builds.
 */
export function getDemoJobs(now: Date = new Date()): JobListing[] {
    const nowMs = now.getTime()

    return [
        {
            id: 'demo-job-1',
            title: 'Junior Frontend Engineer (React & TypeScript)',
            description:
                'Build responsive web interfaces for an early-stage developer analytics workspace.',
            companyId: 'demo-co-1',
            companyName: 'Kinetix Labs (Demo)',
            companyLogoUrl: null,
            companyType: 'startup',
            location: 'Bengaluru',
            country: 'India',
            workMode: 'hybrid',
            employmentType: 'full_time',
            experienceMinYears: 0,
            experienceMaxYears: 1,
            skills: ['React', 'TypeScript', 'Tailwind CSS', 'REST APIs'],
            salaryMin: 800000,
            salaryMax: 1200000,
            salaryCurrency: 'INR',
            salaryPeriod: 'yearly',
            sourcePlatform: 'Wellfound',
            externalJobId: 'wf-demo-101',
            sourceUrl: 'https://example.com/demo/jobs/101',
            applyUrl: 'https://example.com/demo/apply/101',
            postedAt: minutesAgoIso(nowMs, 42),
            discoveredAt: minutesAgoIso(nowMs, 18),
            lastFetchedAt: minutesAgoIso(nowMs, 10),
            lastVerifiedAt: minutesAgoIso(nowMs, 10),
            applicationDeadline: hoursFromNowIso(nowMs, 36),
            createdAt: minutesAgoIso(nowMs, 18),
            updatedAt: minutesAgoIso(nowMs, 10),
            entryType: 'automatic',
            status: 'active',
            isDemo: true,
        },
        {
            id: 'demo-job-2',
            title: 'Software Engineering Intern — Platform',
            description:
                'Six-month engineering internship working on distributed task queues and observability.',
            companyId: 'demo-co-2',
            companyName: 'Northstar Cloud (Demo)',
            companyLogoUrl: null,
            companyType: 'startup',
            location: 'Remote',
            country: 'India',
            workMode: 'remote',
            employmentType: 'internship',
            experienceMinYears: 0,
            experienceMaxYears: 0,
            skills: ['Python', 'PostgreSQL', 'Docker', 'Git'],
            salaryMin: 35000,
            salaryMax: 45000,
            salaryCurrency: 'INR',
            salaryPeriod: 'stipend',
            sourcePlatform: 'Internshala',
            externalJobId: 'is-demo-204',
            sourceUrl: 'https://example.com/demo/jobs/204',
            applyUrl: 'https://example.com/demo/apply/204',
            postedAt: hoursAgoIso(nowMs, 3),
            discoveredAt: minutesAgoIso(nowMs, 45),
            lastFetchedAt: minutesAgoIso(nowMs, 20),
            lastVerifiedAt: minutesAgoIso(nowMs, 20),
            applicationDeadline: hoursFromNowIso(nowMs, 60),
            createdAt: minutesAgoIso(nowMs, 45),
            updatedAt: minutesAgoIso(nowMs, 20),
            entryType: 'automatic',
            status: 'active',
            isDemo: true,
        },
        {
            id: 'demo-job-3',
            title: 'Associate Software Engineer',
            description:
                'Join the enterprise payments core services team building high-throughput APIs.',
            companyId: 'demo-co-3',
            companyName: 'Meridian Global Systems (Demo)',
            companyLogoUrl: null,
            companyType: 'mnc',
            location: 'Hyderabad',
            country: 'India',
            workMode: 'onsite',
            employmentType: 'full_time',
            experienceMinYears: 1,
            experienceMaxYears: 3,
            skills: ['Java', 'Spring Boot', 'Kafka', 'SQL'],
            salaryMin: 1200000,
            salaryMax: 1600000,
            salaryCurrency: 'INR',
            salaryPeriod: 'yearly',
            sourcePlatform: 'LinkedIn',
            externalJobId: 'li-demo-309',
            sourceUrl: 'https://example.com/demo/jobs/309',
            applyUrl: 'https://example.com/demo/apply/309',
            // Date-only source value to demonstrate no invented posting time
            postedAt: daysAgoDateOnly(nowMs, 1),
            discoveredAt: hoursAgoIso(nowMs, 2),
            lastFetchedAt: minutesAgoIso(nowMs, 30),
            lastVerifiedAt: minutesAgoIso(nowMs, 30),
            applicationDeadline: null,
            createdAt: hoursAgoIso(nowMs, 2),
            updatedAt: minutesAgoIso(nowMs, 30),
            entryType: 'automatic',
            status: 'active',
            isDemo: true,
        },
        {
            id: 'demo-job-4',
            title: 'Backend Engineer — Developer Tooling',
            description:
                'Design reliable data pipelines and APIs for automated job indexing.',
            companyId: 'demo-co-4',
            companyName: 'Vektor Works (Demo)',
            companyLogoUrl: null,
            companyType: 'product',
            location: null,
            country: 'India',
            workMode: 'remote',
            employmentType: 'full_time',
            // Unknown experience should NOT be classified as Fresher
            experienceMinYears: null,
            experienceMaxYears: null,
            skills: ['TypeScript', 'Node.js', 'PostgreSQL', 'Supabase'],
            salaryMin: null,
            salaryMax: null,
            salaryCurrency: null,
            salaryPeriod: null,
            sourcePlatform: 'Naukri',
            externalJobId: 'nk-demo-412',
            sourceUrl: 'https://example.com/demo/jobs/412',
            applyUrl: 'https://example.com/demo/apply/412',
            postedAt: null,
            discoveredAt: hoursAgoIso(nowMs, 5),
            lastFetchedAt: hoursAgoIso(nowMs, 1),
            lastVerifiedAt: null,
            applicationDeadline: null,
            createdAt: hoursAgoIso(nowMs, 5),
            updatedAt: hoursAgoIso(nowMs, 1),
            entryType: 'manual',
            status: 'active',
            isDemo: true,
        },
        {
            id: 'demo-job-5',
            title: 'Data Analyst — Growth & Operations',
            description:
                'Partner with product and marketing teams on funnel analytics and cohort reporting.',
            companyId: 'demo-co-5',
            companyName: 'Aurelia Commerce (Demo)',
            companyLogoUrl: null,
            companyType: 'mnc',
            location: 'Pune',
            country: 'India',
            workMode: 'hybrid',
            employmentType: 'full_time',
            experienceMinYears: 2,
            experienceMaxYears: 4,
            skills: ['SQL', 'Python', 'Looker', 'Excel'],
            salaryMin: 900000,
            salaryMax: 1400000,
            salaryCurrency: 'INR',
            salaryPeriod: 'yearly',
            sourcePlatform: 'Indeed',
            externalJobId: 'in-demo-518',
            sourceUrl: 'https://example.com/demo/jobs/518',
            applyUrl: 'https://example.com/demo/apply/518',
            postedAt: daysAgoDateOnly(nowMs, 3),
            discoveredAt: hoursAgoIso(nowMs, 8),
            lastFetchedAt: hoursAgoIso(nowMs, 2),
            lastVerifiedAt: hoursAgoIso(nowMs, 2),
            applicationDeadline: hoursFromNowIso(nowMs, 120),
            createdAt: hoursAgoIso(nowMs, 8),
            updatedAt: hoursAgoIso(nowMs, 2),
            entryType: 'automatic',
            status: 'active',
            isDemo: true,
        },
    ]
}
