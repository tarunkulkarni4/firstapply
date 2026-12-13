export type AuthServiceStatus =
    | 'idle'
    | 'loading'
    | 'unavailable'
    | 'error'
    | 'success'

export interface AuthActionResult {
    status: 'unavailable' | 'error' | 'success'
    message: string
}

export interface SignInPayload {
    email: string
    password: string
}

export interface RegisterPayload {
    fullName: string
    email: string
    password: string
}

export interface ForgotPasswordPayload {
    email: string
}

export interface ResetPasswordPayload {
    newPassword: string
    confirmPassword: string
}

export type RecoveryLinkState = 'valid' | 'invalid' | 'expired'

export type EmailVerificationState =
    | 'pending'
    | 'verified'
    | 'failed'
    | 'expired'
