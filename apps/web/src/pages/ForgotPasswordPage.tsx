import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowLeft } from 'lucide-react'
import {
    AuthFeedback,
    AuthFormHeader,
    AuthInput,
    AuthLayout,
    authService,
    forgotPasswordSchema,
    type AuthActionResult,
    type ForgotPasswordFormValues,
} from '../features/auth'

const DEFAULT_DOCUMENT_TITLE = 'FirstApply — Discover Early. Apply Early.'

export default function ForgotPasswordPage() {
    const [actionResult, setActionResult] = useState<AuthActionResult | null>(
        null,
    )

    useEffect(() => {
        document.title = 'Forgot password — FirstApply'
        return () => {
            document.title = DEFAULT_DOCUMENT_TITLE
        }
    }, [])

    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
    } = useForm<ForgotPasswordFormValues>({
        resolver: zodResolver(forgotPasswordSchema),
        mode: 'onTouched',
        defaultValues: {
            email: '',
        },
    })

    async function onSubmit(values: ForgotPasswordFormValues) {
        setActionResult(null)
        const result = await authService.requestPasswordReset(values)
        setActionResult(result)
    }

    return (
        <AuthLayout>
            <AuthFormHeader
                title="Reset your password."
                subtitle="Enter your email address. Once password recovery is connected, instructions will be sent if an account matches."
            />

            <div className="space-y-5">
                <AuthFeedback result={actionResult} />

                <form
                    noValidate
                    onSubmit={(event) => {
                        void handleSubmit(onSubmit)(event)
                    }}
                    className="space-y-4"
                >
                    <AuthInput
                        id="forgot-email"
                        label="Email address"
                        type="email"
                        inputMode="email"
                        autoComplete="email"
                        placeholder="you@example.com"
                        error={errors.email?.message}
                        {...register('email')}
                    />

                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className="flex h-11 w-full items-center justify-center rounded-xl bg-brand px-5 text-sm font-semibold text-white transition-colors hover:bg-neutral-800 disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                    >
                        {isSubmitting ? 'Sending...' : 'Send reset link'}
                    </button>
                </form>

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
