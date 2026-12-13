import { z } from 'zod'

/**
 * Centralized password policy for registration and password reset.
 * Kept in one place so it can align with future Supabase Auth configuration.
 */
export const PASSWORD_MIN_LENGTH = 12
export const PASSWORD_MAX_LENGTH = 128
export const FULL_NAME_MAX_LENGTH = 120

export const emailSchema = z
    .string()
    .trim()
    .min(1, 'Email address is required')
    .email('Enter a valid email address')

export const fullNameSchema = z
    .string()
    .trim()
    .min(1, 'Full name is required')
    .max(
        FULL_NAME_MAX_LENGTH,
        `Full name must be ${FULL_NAME_MAX_LENGTH} characters or fewer`,
    )

/**
 * Passwords are never trimmed or silently modified.
 */
export const newPasswordSchema = z
    .string()
    .min(1, 'Password is required')
    .min(
        PASSWORD_MIN_LENGTH,
        `Password must be at least ${PASSWORD_MIN_LENGTH} characters`,
    )
    .max(
        PASSWORD_MAX_LENGTH,
        `Password must be ${PASSWORD_MAX_LENGTH} characters or fewer`,
    )

/**
 * Login validation intentionally does not enforce registration password length
 * so existing accounts with older policies are not rejected client-side.
 */
export const loginSchema = z.object({
    email: emailSchema,
    password: z.string().min(1, 'Password is required'),
})

export const registerSchema = z.object({
    fullName: fullNameSchema,
    email: emailSchema,
    password: newPasswordSchema,
})

export const forgotPasswordSchema = z.object({
    email: emailSchema,
})

export const resetPasswordSchema = z
    .object({
        newPassword: newPasswordSchema,
        confirmPassword: z.string().min(1, 'Please confirm your password'),
    })
    .refine((data) => data.newPassword === data.confirmPassword, {
        message: 'Passwords do not match',
        path: ['confirmPassword'],
    })

export type LoginFormValues = z.infer<typeof loginSchema>
export type RegisterFormValues = z.infer<typeof registerSchema>
export type ForgotPasswordFormValues = z.infer<typeof forgotPasswordSchema>
export type ResetPasswordFormValues = z.infer<typeof resetPasswordSchema>
