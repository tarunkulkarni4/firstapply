import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { AlertCircle, ArrowLeft } from 'lucide-react'
import {
    AuthFeedback,
    AuthFormHeader,
    AuthLayout,
    PasswordInput,
    PasswordRequirements,
    authService,
    resetPasswordSchema,
    type AuthActionResult,
    type RecoveryLinkState,
    type ResetPasswordFormValues,
} from '../features/auth'

const DEFAULT_DOCUMENT_TITLE = 'FirstApply — Discover Early. Apply Early.'

export default function ResetPasswordPage() {
    // Recovery sessions must be validated by the authentication provider in a later phase.
    const [recoveryState, setRecoveryState] =
        useState<RecoveryLinkState>('invalid')
    const [actionResult, setActionResult] = useState<AuthActionResult | null>(
        null,
    )

    useEffect(() => {
        document.title = 'Reset password — FirstApply'
        return () => {
            document.title = DEFAULT_DOCUMENT_TITLE
        }
    }, [])

    const {
        register,
        control,
        handleSubmit,
        formState: { errors, isSubmitting },
    } = useForm<ResetPasswordFormValues>({
        resolver: zodResolver(resetPasswordSchema),
        mode: 'onTouched',
        defaultValues: {
            newPassword: '',
            confirmPassword: '',
        },
    })

    const newPasswordValue = useWatch({
        control,
        name: 'newPassword',
        defaultValue: '',
    })

    async function onSubmit(values: ResetPasswordFormValues) {
        setActionResult(null)
        const result = await authService.updatePassword(values)
        setActionResult(result)
    }

    return (
        <AuthLayout>
            <AuthFormHeader
                title="Set a new password."
                subtitle="Choose a strong password to secure your FirstApply account."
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
                            {(['invalid', 'expired', 'valid'] as const).map(
                                (stateOption) => (
                                    <button
                                        key={stateOption}
                                        type="button"
                                        onClick={() => {
                                            setRecoveryState(stateOption)
                                            setActionResult(null)
                                        }}
                                        className={`rounded-lg border px-2.5 py-1 text-[11px] font-medium capitalize ${
                                            recoveryState === stateOption
                                                ? 'border-brand bg-brand text-white'
                                                : 'border-border bg-white text-brand'
                                        }`}
                                    >
                                        {stateOption} link
                                    </button>
                                ),
                            )}
                        </div>
                    </div>
                )}

                {recoveryState !== 'valid' ? (
                    <div className="space-y-4 rounded-xl border border-border bg-background-soft p-5">
                        <div className="flex items-start gap-2.5">
                            <AlertCircle
                                size={18}
                                className="mt-0.5 shrink-0 text-brand"
                                aria-hidden="true"
                            />
                            <div>
                                <p className="text-sm font-semibold text-brand">
                                    {recoveryState === 'expired'
                                        ? 'Recovery link has expired'
                                        : 'Valid recovery session required'}
                                </p>
                                <p className="mt-1 text-xs leading-relaxed text-muted">
                                    {recoveryState === 'expired'
                                        ? 'This password reset link is no longer valid. Request a new recovery link to continue.'
                                        : 'Password resets require a verified recovery link from the authentication provider, which is not yet connected.'}
                                </p>
                            </div>
                        </div>

                        <Link
                            to="/forgot-password"
                            className="inline-flex h-10 w-full items-center justify-center rounded-xl bg-brand px-4 text-xs font-semibold text-white transition-colors hover:bg-neutral-800"
                        >
                            Request a reset link
                        </Link>
                    </div>
                ) : (
                    <>
                        <AuthFeedback result={actionResult} />

                        <form
                            noValidate
                            onSubmit={(event) => {
                                void handleSubmit(onSubmit)(event)
                            }}
                            className="space-y-4"
                        >
                            <div>
                                <PasswordInput
                                    id="reset-new-password"
                                    label="New password"
                                    autoComplete="new-password"
                                    placeholder="Enter a new password"
                                    error={errors.newPassword?.message}
                                    {...register('newPassword')}
                                />
                                <PasswordRequirements
                                    password={newPasswordValue}
                                />
                            </div>

                            <PasswordInput
                                id="reset-confirm-password"
                                label="Confirm new password"
                                autoComplete="new-password"
                                placeholder="Re-enter your new password"
                                error={errors.confirmPassword?.message}
                                {...register('confirmPassword')}
                            />

                            <button
                                type="submit"
                                disabled={isSubmitting}
                                className="flex h-11 w-full items-center justify-center rounded-xl bg-brand px-5 text-sm font-semibold text-white transition-colors hover:bg-neutral-800 disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                            >
                                {isSubmitting
                                    ? 'Updating password...'
                                    : 'Reset password'}
                            </button>
                        </form>
                    </>
                )}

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
