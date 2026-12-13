import type {
    AuthActionResult,
    ForgotPasswordPayload,
    RegisterPayload,
    ResetPasswordPayload,
    SignInPayload,
} from '../types/auth.types'

const SERVICE_UNAVAILABLE_MESSAGE =
    'Authentication is not yet enabled. You can continue browsing jobs and companies as a guest.'

/**
 * Frontend authentication service boundary.
 * Intentionally does not store credentials, create mock sessions, or transmit data
 * until Supabase Auth is manually integrated in a later phase.
 */
export const authService = {
    async signIn(payload: SignInPayload): Promise<AuthActionResult> {
        void payload
        return {
            status: 'unavailable',
            message: SERVICE_UNAVAILABLE_MESSAGE,
        }
    },

    async register(payload: RegisterPayload): Promise<AuthActionResult> {
        void payload
        return {
            status: 'unavailable',
            message:
                'Account registration is not yet enabled. You can continue browsing jobs and companies as a guest.',
        }
    },

    async signInWithGoogle(): Promise<AuthActionResult> {
        return {
            status: 'unavailable',
            message:
                'Google sign-in is not yet configured. It will be enabled when authentication is connected.',
        }
    },

    async requestPasswordReset(
        payload: ForgotPasswordPayload,
    ): Promise<AuthActionResult> {
        void payload
        return {
            status: 'unavailable',
            message:
                'Password recovery is not yet connected. No reset email was sent.',
        }
    },

    async updatePassword(
        payload: ResetPasswordPayload,
    ): Promise<AuthActionResult> {
        void payload
        return {
            status: 'unavailable',
            message:
                'Password updates require an active authentication provider session, which is not yet connected.',
        }
    },

    async resendVerificationEmail(): Promise<AuthActionResult> {
        return {
            status: 'unavailable',
            message:
                'Email verification is not yet connected. No verification email was sent.',
        }
    },
}
