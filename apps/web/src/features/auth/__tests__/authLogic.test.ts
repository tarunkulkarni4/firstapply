import { describe, expect, it } from 'vitest'
import {
    PASSWORD_MIN_LENGTH,
    forgotPasswordSchema,
    loginSchema,
    registerSchema,
    resetPasswordSchema,
} from '../schemas/auth.schemas'
import { authService } from '../services/authService'
import {
    buildAuthUrlWithRedirect,
    validateAuthRedirect,
} from '../utils/authRedirect'

describe('Authentication schemas, redirect validation, and service boundary', () => {
    it('trims email and Unicode names while preserving passwords without trimming', () => {
        const spacedPassword = '  my passphrase with spaces  '
        const res = registerSchema.safeParse({
            fullName: '  आर्यन शर्मा  ',
            email: '  aryan@example.com  ',
            password: spacedPassword,
        })
        expect(res.success).toBe(true)
        if (res.success) {
            expect(res.data.fullName).toBe('आर्यन शर्मा')
            expect(res.data.email).toBe('aryan@example.com')
            expect(res.data.password).toBe(spacedPassword)
        }
    })

    it('enforces 12-char password on register/reset but allows existing shorter passwords on login', () => {
        expect(
            loginSchema.safeParse({
                email: 'user@example.com',
                password: 'short',
            }).success,
        ).toBe(true)

        expect(
            registerSchema.safeParse({
                fullName: 'José García',
                email: 'jose@example.com',
                password: '11character',
            }).success,
        ).toBe(false)

        expect(
            registerSchema.safeParse({
                fullName: 'José García',
                email: 'jose@example.com',
                password: 'a'.repeat(PASSWORD_MIN_LENGTH),
            }).success,
        ).toBe(true)

        expect(
            resetPasswordSchema.safeParse({
                newPassword: 'correcthorsebatterystaple',
                confirmPassword: 'differentpasswordvalue',
            }).success,
        ).toBe(false)

        expect(
            forgotPasswordSchema.safeParse({ email: 'not-an-email' }).success,
        ).toBe(false)
    })

    it('validates safe internal redirects and rejects external, malformed, or auth-loop URLs', () => {
        expect(validateAuthRedirect('/jobs/demo-job-1')).toBe('/jobs/demo-job-1')
        expect(validateAuthRedirect('/jobs?workMode=remote&page=2#top')).toBe(
            '/jobs?workMode=remote&page=2#top',
        )

        for (const unsafe of [
            'https://evil.com',
            'http://evil.com',
            '//evil.com',
            '/\\evil.com',
            'javascript:alert(1)',
            'data:text/html,<script>',
            '/login',
            '/register',
            '/forgot-password',
            '/reset-password',
            '/verify-email',
            '   ',
            null,
        ]) {
            expect(validateAuthRedirect(unsafe, '/')).toBe('/')
        }

        expect(buildAuthUrlWithRedirect('/register', '/jobs/demo-job-1')).toBe(
            '/register?redirect=%2Fjobs%2Fdemo-job-1',
        )
        expect(buildAuthUrlWithRedirect('/login', 'https://evil.com')).toBe(
            '/login',
        )
    })

    it('returns honest unavailable responses from authService', async () => {
        const res = await authService.signIn({
            email: 'user@example.com',
            password: 'password1234',
        })
        expect(res.status).toBe('unavailable')
        expect((await authService.signInWithGoogle()).status).toBe('unavailable')
    })
})
