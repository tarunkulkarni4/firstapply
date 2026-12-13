import { z } from 'zod'
import { isValidHttpUrl } from '../../../utils/formatters'

const optionalHttpUrl = z
    .string()
    .trim()
    .refine((val) => val === '' || isValidHttpUrl(val), {
        message: 'Enter a valid http:// or https:// URL',
    })

export const manualPublishSchema = z
    .object({
        title: z.string().trim().min(1, 'Job title is required').max(160),
        companyName: z
            .string()
            .trim()
            .min(1, 'Company name is required')
            .max(120),
        category: z.enum([
            'special_drive',
            'walk_in',
            'off_campus',
            'exceptional_opportunity',
            'verified_career_listing',
        ]),
        description: z.string().trim().max(8000),
        employmentType: z.enum([
            'full_time',
            'part_time',
            'internship',
            'contract',
            'freelance',
            'apprenticeship',
        ]),
        workMode: z.enum(['remote', 'hybrid', 'onsite']),
        location: z.string().trim().max(120),
        country: z.string().trim().max(80),
        experienceMinYears: z.number().min(0).max(50).nullable(),
        experienceMaxYears: z.number().min(0).max(50).nullable(),
        skillsText: z.string().trim().max(500),
        salaryMin: z.number().min(0).nullable(),
        salaryMax: z.number().min(0).nullable(),
        salaryCurrency: z.string().trim().max(10),
        salaryPeriod: z.enum(['hourly', 'monthly', 'yearly', 'stipend']),
        postedAt: z.string().trim(),
        applicationDeadline: z.string().trim(),
        sourceUrl: optionalHttpUrl,
        applyUrl: z
            .string()
            .trim()
            .min(1, 'Direct application URL is required')
            .refine((val) => isValidHttpUrl(val), {
                message: 'Application URL must use http:// or https://',
            }),
        sourceName: z.string().trim().min(1, 'Source attribution is required'),
        adminNotes: z.string().trim().max(1000),
    })
    .refine(
        (d) =>
            d.experienceMinYears === null ||
            d.experienceMaxYears === null ||
            d.experienceMinYears <= d.experienceMaxYears,
        {
            message: 'Minimum experience cannot exceed maximum experience',
            path: ['experienceMaxYears'],
        },
    )
    .refine(
        (d) =>
            d.salaryMin === null ||
            d.salaryMax === null ||
            d.salaryMin <= d.salaryMax,
        {
            message: 'Minimum salary cannot exceed maximum salary',
            path: ['salaryMax'],
        },
    )
    .refine(
        (d) => {
            if (!d.postedAt || !d.applicationDeadline) return true
            return (
                new Date(d.applicationDeadline).getTime() >=
                new Date(d.postedAt).getTime()
            )
        },
        {
            message: 'Deadline cannot be earlier than original posting date',
            path: ['applicationDeadline'],
        },
    )

export type ManualPublishFormValues = z.infer<typeof manualPublishSchema>
