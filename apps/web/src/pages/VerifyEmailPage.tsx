import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { AlertCircle, ArrowLeft, CheckCircle2, Mail } from 'lucide-react'
import {
    AuthFeedback,
    AuthFormHeader,
    AuthLayout,
    authService,
    type AuthActionResult,
    type EmailVerificationState,
} from '../features/auth'

const DEFAULT_DOCUMENT_TITLE = 'FirstApply — Discover Early. Apply Early.'

export default function VerifyEmailPage() {
    const [verificationState, setVerificationState] =
        useState<EmailVerificationState>('pending')
    const [actionResult, setActionResult] = useState<AuthActionResult | null>(
        null,
    )
    const [isResending, setIsResending] = useState(false)

    useEffect(() => {
        document.title = 'Verify email — FirstApply'
        return () => {
            document.title = DEFAULT_DOCUMENT_TITLE
        }
    }, [])

    async function handleResend() {
        setIsResending(true)
        setActionResult(null)
        try {
            const result = await authService.resendVerificationEmail()
            setActionResult(result)
        } finally {
            setIsResending(false)
        }
    }

    return (
        <AuthLayout>
            <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl border border-border bg-background-soft text-brand">
                {verificationState === 'verified' ? (
                    <CheckCircle2 size={22} aria-hidden="true" />
                ) : verificationState === 'failed' ||
                  verificationState === 'expired' ? (
                    <AlertCircle size={22} aria-hidden="true" />
                ) : (
                    <Mail size={22} aria-hidden="true" />
                )}
            </div>

            <AuthFormHeader
                title="Check your email."
                subtitle="Once email verification is connected, a confirmation link will be sent to verify your account before signing in."
            />

            <div className="space-y-5">
                {import.meta.env.DEV && (
                    <div
                        role="note"
                        className="rounded-xl border border-border bg-background-soft p-3 text-xs"
                    >
                        <p className="font-semibold text-brand">
                            Development preview state:
                        </p>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                            {(
                                ['pending', 'verified', 'failed', 'expired'] as const
                            ).map((stateOption) => (
                                <button
                                    key={stateOption}
                                    type="button"
                                    onClick={() => {
                                        setVerificationState(stateOption)
                                        setActionResult(null)
                                    }}
                                    className={`rounded-lg border px-2.5 py-1 text-[11px] font-medium capitalize ${
                                        verificationState === stateOption
                                            ? 'border-brand bg-brand text-white'
                                            : 'border-border bg-white text-brand'
                                    }`}
                                >
                                    {stateOption}
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                <div className="rounded-xl border border-border bg-background-soft p-4 text-xs leading-relaxed text-neutral-700">
                    {verificationState === 'pending' && (
                        <p>
                            Email verification is not yet connected. No
                            verification email has been sent.
                        </p>
                    )}
                    {verificationState === 'verified' && (
                        <p>
                            Preview state: This view represents a confirmed
                            email verification callback.
                        </p>
                    )}
                    {verificationState === 'failed' && (
                        <p>
                            Preview state: Verification failed. The verification
                            token could not be validated.
                        </p>
                    )}
                    {verificationState === 'expired' && (
                        <p>
                            Preview state: This verification link has expired.
                            Request a new verification email to continue.
                        </p>
                    )}
                </div>

                <AuthFeedback result={actionResult} />

                <div className="space-y-3">
                    <button
                        type="button"
                        disabled={isResending}
                        onClick={() => {
                            void handleResend()
                        }}
                        className="flex h-11 w-full items-center justify-center rounded-xl bg-brand px-5 text-sm font-semibold text-white transition-colors hover:bg-neutral-800 disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                    >
                        {isResending
                            ? 'Sending...'
                            : 'Resend verification email'}
                    </button>

                    <Link
                        to="/register"
                        className="flex h-11 w-full items-center justify-center rounded-xl border border-border bg-white px-5 text-sm font-medium text-brand transition-colors hover:border-neutral-400"
                    >
                        Use a different email
                    </Link>
                </div>

                <div className="border-t border-border pt-5 text-center">
                    <Link
                        to="/login"
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-muted transition-colors hover:text-brand"
                    >
                        <ArrowLeft size={14} aria-hidden="true" />
                        <span>Back to sign in</span>
                    </Link>
                </div>
            </div>
        </AuthLayout>
    )
}
