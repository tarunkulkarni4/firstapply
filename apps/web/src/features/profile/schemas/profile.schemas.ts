import { z } from 'zod'
import { emailSchema } from '../../auth/schemas/auth.schemas'

export const DISPLAY_NAME_MAX_LENGTH = 100
export const MAX_PREFERRED_ROLES = 15
export const MAX_PREFERRED_SKILLS = 25
export const MAX_PREFERRED_LOCATIONS = 15
export const TAG_ITEM_MAX_LENGTH = 60

export const WORK_MODE_VALUES = ['remote', 'hybrid', 'onsite'] as const
export const EMPLOYMENT_TYPE_VALUES = [
    'full_time',
    'part_time',
    'internship',
    'contract',
    'freelance',
    'apprenticeship',
] as const
export const COMPANY_TYPE_VALUES = [
    'startup',
    'mnc',
    'product',
    'service',
    'agency',
    'nonprofit',
    'government',
    'other',
] as const

export const EXPERIENCE_LEVEL_VALUES = [
    'fresher',
    'experienced',
    'unspecified',
] as const

export const NOTIFICATION_FREQUENCY_VALUES = [
    'instant',
    'daily_digest',
    'weekly_digest',
] as const

export function hasCaseInsensitiveDuplicates(items: string[]): boolean {
    const seen = new Set<string>()
    for (const item of items) {
        const key = item.trim().toLowerCase()
        if (seen.has(key)) {
            return true
        }
        seen.add(key)
    }
    return false
}

export function normalizeTagInput(
    raw: string,
    existing: string[],
    maxCount: number,
    maxLength: number = TAG_ITEM_MAX_LENGTH,
): { ok: true; value: string } | { ok: false; error: string } {
    const trimmed = raw.trim()
    if (!trimmed) {
        return { ok: false, error: 'Entry cannot be empty.' }
    }
    if (trimmed.length > maxLength) {
        return {
            ok: false,
            error: `Must be ${maxLength} characters or fewer.`,
        }
    }
    if (existing.length >= maxCount) {
        return {
            ok: false,
            error: `You can add up to ${maxCount} items.`,
        }
    }
    const lower = trimmed.toLowerCase()
    if (existing.some((item) => item.trim().toLowerCase() === lower)) {
        return { ok: false, error: `"${trimmed}" is already added.` }
    }
    return { ok: true, value: trimmed }
}

const tagItemSchema = z
    .string()
    .trim()
    .min(1, 'Entry cannot be empty')
    .max(TAG_ITEM_MAX_LENGTH, `Must be ${TAG_ITEM_MAX_LENGTH} characters or fewer`)

export const profileInfoSchema = z.object({
    displayName: z
        .string()
        .trim()
        .min(1, 'Display name is required')
        .max(
            DISPLAY_NAME_MAX_LENGTH,
            `Display name must be ${DISPLAY_NAME_MAX_LENGTH} characters or fewer`,
        ),
    email: emailSchema,
})

export const jobPreferencesSchema = z
    .object({
        preferredRoles: z
            .array(tagItemSchema)
            .max(MAX_PREFERRED_ROLES, `Maximum ${MAX_PREFERRED_ROLES} roles allowed`)
            .refine((items) => !hasCaseInsensitiveDuplicates(items), {
                message: 'Duplicate roles are not allowed',
            }),
        skills: z
            .array(tagItemSchema)
            .max(
                MAX_PREFERRED_SKILLS,
                `Maximum ${MAX_PREFERRED_SKILLS} skills allowed`,
            )
            .refine((items) => !hasCaseInsensitiveDuplicates(items), {
                message: 'Duplicate skills are not allowed',
            }),
        experienceLevel: z.enum(EXPERIENCE_LEVEL_VALUES),
        yearsOfExperience: z
            .number()
            .min(0, 'Years of experience cannot be negative')
            .max(50, 'Years of experience must be 50 or less')
            .nullable(),
        preferredLocations: z
            .array(tagItemSchema)
            .max(
                MAX_PREFERRED_LOCATIONS,
                `Maximum ${MAX_PREFERRED_LOCATIONS} locations allowed`,
            )
            .refine((items) => !hasCaseInsensitiveDuplicates(items), {
                message: 'Duplicate locations are not allowed',
            }),
        preferredWorkModes: z.array(z.enum(WORK_MODE_VALUES)),
        preferredEmploymentTypes: z.array(z.enum(EMPLOYMENT_TYPE_VALUES)),
        preferredCompanyTypes: z.array(z.enum(COMPANY_TYPE_VALUES)),
        preferredSourceIds: z.array(z.string().trim().min(1)),
    })
    .refine(
        (data) =>
            data.experienceLevel !== 'fresher' ||
            data.yearsOfExperience === null ||
            data.yearsOfExperience <= 1,
        {
            message: 'Fresher experience should be 0–1 years or left unspecified',
            path: ['yearsOfExperience'],
        },
    )

export const notificationPreferencesSchema = z.object({
    emailMatchingJobs: z.boolean(),
    emailClosingSoon: z.boolean(),
    emailFrequency: z.enum(NOTIFICATION_FREQUENCY_VALUES),
    whatsappMatchingAlerts: z.boolean(),
    whatsappEarlyAlerts: z.boolean(),
    whatsappIncludeDirectLinks: z.boolean(),
})

export type ProfileInfoFormValues = z.infer<typeof profileInfoSchema>
export type JobPreferencesFormValues = z.infer<typeof jobPreferencesSchema>
export type NotificationPreferencesFormValues = z.infer<
    typeof notificationPreferencesSchema
>
