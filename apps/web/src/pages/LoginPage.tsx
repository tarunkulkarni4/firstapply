import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import {
    AuthFeedback,
    AuthFormHeader,
    AuthInput,
    AuthLayout,
    PasswordInput,
    SocialAuthButton,
    authService,
    buildAuthUrlWithRedirect,
    loginSchema,
    validateAuthRedirect,
    type AuthActionResult,
    type LoginFormValues,
} from '../features/auth'

const DEFAULT_DOCUMENT_TITLE = 'FirstApply — Discover Early. Apply Early.'

export default function LoginPage() {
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
        document.title = 'Sign in — FirstApply'
        return () => {
            document.title = DEFAULT_DOCUMENT_TITLE
        }
    }, [])

    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
    } = useForm<LoginFormValues>({
        resolver: zodResolver(loginSchema),
        mode: 'onTouched',
        defaultValues: {
            email: '',
            password: '',
        },
    })

    async function onSubmit(values: LoginFormValues) {
        setActionResult(null)
        const result = await authService.signIn(values)
        setActionResult(result)
    }

    return (
        <AuthLayout guestHref={guestDestination}>
            <AuthFormHeader
                title="Welcome back."
                subtitle="Sign in to continue your FirstApply journey."
            />

            <div className="space-y-5">
                <SocialAuthButton label="Continue with Google" />

                <div className="relative flex items-center py-1">
                    <div className="w-full border-t border-border" />
                    <span className="shrink-0 bg-white px-3 text-xs text-muted">
                        or continue with email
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
                        id="login-email"
                        label="Email address"
                        type="email"
                        inputMode="email"
                        autoComplete="email"
                        placeholder="you@example.com"
                        error={errors.email?.message}
                        {...register('email')}
                    />

                    <PasswordInput
                        id="login-password"
                        label="Password"
                        autoComplete="current-password"
                        placeholder="Enter your password"
                        error={errors.password?.message}
                        labelAction={
                            <Link
                                to="/forgot-password"
                                className="text-xs font-medium text-muted transition-colors hover:text-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                            >
                                Forgot password?
                            </Link>
                        }
                        {...register('password')}
                    />

                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className="mt-2 flex h-11 w-full items-center justify-center rounded-xl bg-brand px-5 text-sm font-semibold text-white transition-colors hover:bg-neutral-800 disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                    >
                        {isSubmitting ? 'Signing in...' : 'Sign in'}
                    </button>
                </form>

                <div className="space-y-3 border-t border-border pt-5 text-center text-xs">
                    <p className="text-muted">
                        New to FirstApply?{' '}
                        <Link
                            to={buildAuthUrlWithRedirect(
                                '/register',
                                redirectTarget,
                            )}
                            className="font-semibold text-brand underline-offset-2 hover:underline"
                        >
                            Create an account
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
