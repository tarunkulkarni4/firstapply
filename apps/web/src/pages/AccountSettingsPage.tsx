import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { LogOut, Shield, Trash2 } from 'lucide-react'
import { AuthFeedback, AuthInput } from '../features/auth'
import {
    profileInfoSchema,
    useWorkspace,
    type ProfileInfoFormValues,
    type WorkspaceActionResult,
} from '../features/profile'

const DEFAULT_DOCUMENT_TITLE = 'FirstApply — Discover Early. Apply Early.'

export default function AccountSettingsPage() {
    const { profile, updateProfile } = useWorkspace()
    const [actionResult, setActionResult] =
        useState<WorkspaceActionResult | null>(null)

    useEffect(() => {
        document.title = 'Account Settings — FirstApply'
        return () => {
            document.title = DEFAULT_DOCUMENT_TITLE
        }
    }, [])

    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
    } = useForm<ProfileInfoFormValues>({
        resolver: zodResolver(profileInfoSchema),
        values: {
            displayName: profile?.displayName ?? '',
            email: profile?.email ?? '',
        },
    })

    async function onSubmit(values: ProfileInfoFormValues) {
        setActionResult(null)
        const result = await updateProfile(values)
        setActionResult(result)
    }

    return (
        <div className="space-y-6">
            <header>
                <h1 className="text-2xl font-bold tracking-tight text-brand sm:text-3xl">
                    Account settings
                </h1>
                <p className="mt-2 text-sm text-muted">
                    Manage your personal details, security options, and account
                    lifecycle.
                </p>
            </header>

            {actionResult && (
                <AuthFeedback
                    result={{
                        status:
                            actionResult.status === 'error'
                                ? 'error'
                                : 'unavailable',
                        message: actionResult.message,
                    }}
                />
            )}

            {/* Personal information */}
            <section className="rounded-2xl border border-border bg-white p-6">
                <h2 className="text-base font-bold text-brand">
                    Personal information
                </h2>
                <p className="mt-1 text-xs text-muted">
                    Email address changes require confirmation from the
                    authentication provider once connected.
                </p>

                <form
                    noValidate
                    onSubmit={(event) => {
                        void handleSubmit(onSubmit)(event)
                    }}
                    className="mt-5 max-w-md space-y-4"
                >
                    <AuthInput
                        id="settings-display-name"
                        label="Display name"
                        type="text"
                        autoComplete="name"
                        error={errors.displayName?.message}
                        {...register('displayName')}
                    />

                    <AuthInput
                        id="settings-email"
                        label="Email address"
                        type="email"
                        autoComplete="email"
                        readOnly
                        hint="Email updates are disabled until authentication provider confirmation is connected."
                        error={errors.email?.message}
                        className="bg-background-soft text-muted"
                        {...register('email')}
                    />

                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className="inline-flex h-10 items-center justify-center rounded-xl bg-brand px-5 text-xs font-semibold text-white transition-colors hover:bg-neutral-800 disabled:opacity-60"
                    >
                        {isSubmitting ? 'Saving...' : 'Save profile'}
                    </button>
                </form>
            </section>

            {/* Account security */}
            <section className="rounded-2xl border border-border bg-white p-6 space-y-4">
                <div className="flex items-center gap-2">
                    <Shield size={17} className="text-brand" aria-hidden="true" />
                    <h2 className="text-base font-bold text-brand">
                        Account security
                    </h2>
                </div>

                <dl className="grid grid-cols-1 gap-4 text-xs sm:grid-cols-2">
                    <div className="rounded-xl border border-border bg-background-soft p-4">
                        <dt className="text-muted">Verification status</dt>
                        <dd className="mt-1 font-semibold text-brand">
                            {profile?.emailVerified
                                ? 'Verified'
                                : 'Not yet verified (provider not connected)'}
                        </dd>
                    </div>

                    <div className="rounded-xl border border-border bg-background-soft p-4">
                        <dt className="text-muted">Connected sign-in methods</dt>
                        <dd className="mt-1 font-semibold text-brand">
                            {profile?.authProvider === 'google'
                                ? 'Google'
                                : profile?.authProvider === 'email'
                                  ? 'Email & password'
                                  : 'None connected yet'}
                        </dd>
                    </div>
                </dl>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                    <Link
                        to="/reset-password"
                        className="inline-flex items-center rounded-xl border border-border bg-white px-4 py-2.5 text-xs font-medium text-brand hover:border-neutral-400"
                    >
                        Change password
                    </Link>

                    <button
                        type="button"
                        disabled
                        aria-disabled="true"
                        title="Sign out will be enabled once authentication is connected"
                        className="inline-flex items-center gap-1.5 rounded-xl border border-border px-4 py-2.5 text-xs font-medium text-muted opacity-70"
                    >
                        <LogOut size={14} aria-hidden="true" />
                        <span>Sign out</span>
                    </button>
                </div>
            </section>

            {/* Account management / deletion */}
            <section className="rounded-2xl border border-border bg-white p-6 space-y-3">
                <h2 className="text-base font-bold text-brand">
                    Account management
                </h2>
                <p className="text-xs leading-relaxed text-muted">
                    Permanent account deletion will remove your saved jobs,
                    preferences, and profile data once backend persistence is
                    connected. This destructive action requires active
                    authentication, confirmation, and server-side enforcement.
                </p>

                <button
                    type="button"
                    disabled
                    aria-disabled="true"
                    title="Account deletion requires active authentication and backend enforcement"
                    className="inline-flex items-center gap-2 rounded-xl border border-border bg-background-soft px-4 py-2.5 text-xs font-medium text-muted opacity-70"
                >
                    <Trash2 size={14} aria-hidden="true" />
                    <span>Delete account (unavailable)</span>
                </button>
            </section>
        </div>
    )
}
