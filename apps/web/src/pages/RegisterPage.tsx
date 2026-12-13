import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import {
    AuthFeedback,
    AuthFormHeader,
    AuthInput,
    AuthLayout,
    PasswordInput,
    PasswordRequirements,
    SocialAuthButton,
    authService,
    buildAuthUrlWithRedirect,
    registerSchema,
    validateAuthRedirect,
    type AuthActionResult,
    type RegisterFormValues,
} from '../features/auth'

const DEFAULT_DOCUMENT_TITLE = 'FirstApply — Discover Early. Apply Early.'

export default function RegisterPage() {
    const [searchParams] = useSearchParams()
    const [actionResult, setActionResult] = useState<AuthActionResult | null>(
        null,
    )

    const redirectTarget = validateAuthRedirect(
        searchParams.get('redirect'),
        '/',
    )
    const guestDestination = redirectTarget !== '/' ? redirectTarget : '/jobs'

    useEffect(() => {
        document.title = 'Create account — FirstApply'
        return () => {
            document.title = DEFAULT_DOCUMENT_TITLE
        }
    }, [])

    const {
        register,
        control,
        handleSubmit,
        formState: { errors, isSubmitting },
    } = useForm<RegisterFormValues>({
        resolver: zodResolver(registerSchema),
        mode: 'onTouched',
        defaultValues: {
            fullName: '',
            email: '',
            password: '',
        },
    })

    const passwordValue = useWatch({
        control,
        name: 'password',
        defaultValue: '',
    })

    async function onSubmit(values: RegisterFormValues) {
        setActionResult(null)
        const result = await authService.register(values)
        setActionResult(result)
    }

    return (
        <AuthLayout guestHref={guestDestination}>
            <AuthFormHeader
                title="Your next opportunity starts here."
                subtitle="Create your free FirstApply account."
            />

            <div className="space-y-5">
                <SocialAuthButton label="Continue with Google" />

                <div className="relative flex items-center py-1">
                    <div className="w-full border-t border-border" />
                    <span className="shrink-0 bg-white px-3 text-xs text-muted">
                        or register with email
                    </span>
                    <div className="w-full border-t border-border" />
                </div>

                <AuthFeedback result={actionResult} />

                <form
                    noValidate
                    onSubmit={(event) => {
                        void handleSubmit(onSubmit)(event)
                    }}
                    className="space-y-4"
                >
                    <AuthInput
                        id="register-full-name"
                        label="Full name"
                        type="text"
                        autoComplete="name"
                        placeholder="Your full name"
                        error={errors.fullName?.message}
                        {...register('fullName')}
                    />

                    <AuthInput
                        id="register-email"
                        label="Email address"
                        type="email"
                        inputMode="email"
                        autoComplete="email"
                        placeholder="you@example.com"
                        error={errors.email?.message}
                        {...register('email')}
                    />

                    <div>
                        <PasswordInput
                            id="register-password"
                            label="Password"
                            autoComplete="new-password"
                            placeholder="Create a strong password or passphrase"
                            error={errors.password?.message}
                            {...register('password')}
                        />
                        <PasswordRequirements password={passwordValue} />
                    </div>

                    <p className="rounded-xl border border-border bg-background-soft px-3.5 py-2.5 text-[11px] leading-relaxed text-muted">
                        Terms of Service and Privacy Policy must be finalized
                        before account registration is enabled in production.
                    </p>

                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className="flex h-11 w-full items-center justify-center rounded-xl bg-brand px-5 text-sm font-semibold text-white transition-colors hover:bg-neutral-800 disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                    >
                        {isSubmitting ? 'Creating account...' : 'Create account'}
                    </button>
                </form>

                <div className="space-y-3 border-t border-border pt-5 text-center text-xs">
                    <p className="text-muted">
                        Already have an account?{' '}
                        <Link
                            to={buildAuthUrlWithRedirect(
                                '/login',
                                redirectTarget,
                            )}
                            className="font-semibold text-brand underline-offset-2 hover:underline"
                        >
                            Sign in
                        </Link>
                    </p>

                    <p>
                        <Link
                            to={guestDestination}
                            className="font-medium text-muted transition-colors hover:text-brand"
                        >
                            Continue browsing as a guest
                        </Link>
                    </p>
                </div>
            </div>
        </AuthLayout>
    )
}
