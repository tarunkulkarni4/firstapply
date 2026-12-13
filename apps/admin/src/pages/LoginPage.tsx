import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Eye, EyeOff, Lock } from 'lucide-react'
import { UnavailableBanner } from '../components/ui/StatePanels'
import { adminService } from '../services/adminService'

const adminLoginSchema = z.object({
    email: z
        .string()
        .trim()
        .min(1, 'Administrator email is required')
        .email('Enter a valid email address'),
    password: z.string().min(1, 'Password is required'),
})

type AdminLoginFormValues = z.infer<typeof adminLoginSchema>

export default function LoginPage() {
    const [showPassword, setShowPassword] = useState(false)
    const [feedback, setFeedback] = useState<string | null>(null)

    useEffect(() => {
        document.title = 'Admin Sign In — FirstApply Admin'
    }, [])

    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
    } = useForm<AdminLoginFormValues>({
        resolver: zodResolver(adminLoginSchema),
        mode: 'onTouched',
        defaultValues: { email: '', password: '' },
    })

    async function onSubmit(values: AdminLoginFormValues) {
        setFeedback(null)
        const res = await adminService.signInAdmin(values)
        setFeedback(res.message)
    }

    return (
        <div className="flex min-h-screen items-center justify-center bg-background-soft px-5 py-12">
            <main className="w-full max-w-md rounded-xl border border-border bg-white p-8">
                <div className="flex items-center gap-2.5">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-background-soft text-brand">
                        <Lock size={16} aria-hidden="true" />
                    </div>
                    <div>
                        <p className="text-sm font-bold tracking-tight text-brand">
                            firstapply.{' '}
                            <span className="font-normal text-muted">
                                admin
                            </span>
                        </p>
                        <p className="text-[11px] text-muted">
                            Internal Operations Console
                        </p>
                    </div>
                </div>

                <h1 className="mt-6 text-xl font-bold tracking-tight text-brand">
                    Administrator sign in
                </h1>
                <p className="mt-1.5 text-xs leading-relaxed text-muted">
                    Restricted internal access. Administrator permissions are
                    verified on the server once authentication is connected.
                </p>

                <div className="mt-5 space-y-4">
                    {feedback && <UnavailableBanner message={feedback} />}

                    <form
                        noValidate
                        onSubmit={(e) => {
                            void handleSubmit(onSubmit)(e)
                        }}
                        className="space-y-4"
                    >
                        <div>
                            <label
                                htmlFor="admin-email"
                                className="block text-xs font-semibold text-brand"
                            >
                                Administrator email
                            </label>
                            <input
                                id="admin-email"
                                type="email"
                                inputMode="email"
                                autoComplete="email"
                                placeholder="admin@firstapply.internal"
                                aria-invalid={Boolean(errors.email)}
                                className="mt-1.5 h-10 w-full rounded-lg border border-border bg-white px-3 text-sm text-brand outline-none focus:border-brand"
                                {...register('email')}
                            />
                            {errors.email && (
                                <p
                                    role="alert"
                                    className="mt-1 text-xs font-medium text-red-700"
                                >
                                    {errors.email.message}
                                </p>
                            )}
                        </div>

                        <div>
                            <label
                                htmlFor="admin-password"
                                className="block text-xs font-semibold text-brand"
                            >
                                Password
                            </label>
                            <div className="relative mt-1.5">
                                <input
                                    id="admin-password"
                                    type={showPassword ? 'text' : 'password'}
                                    autoComplete="current-password"
                                    placeholder="Enter administrator password"
                                    aria-invalid={Boolean(errors.password)}
                                    className="h-10 w-full rounded-lg border border-border bg-white pl-3 pr-10 text-sm text-brand outline-none focus:border-brand"
                                    {...register('password')}
                                />
                                <button
                                    type="button"
                                    onClick={() =>
                                        setShowPassword((prev) => !prev)
                                    }
                                    aria-label={
                                        showPassword
                                            ? 'Hide password'
                                            : 'Show password'
                                    }
                                    aria-pressed={showPassword}
                                    className="absolute inset-y-0 right-0 flex w-10 items-center justify-center text-muted hover:text-brand"
                                >
                                    {showPassword ? (
                                        <EyeOff size={16} aria-hidden="true" />
                                    ) : (
                                        <Eye size={16} aria-hidden="true" />
                                    )}
                                </button>
                            </div>
                            {errors.password && (
                                <p
                                    role="alert"
                                    className="mt-1 text-xs font-medium text-red-700"
                                >
                                    {errors.password.message}
                                </p>
                            )}
                        </div>

                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="flex h-10 w-full items-center justify-center rounded-lg bg-brand px-4 text-xs font-semibold text-white hover:bg-neutral-800 disabled:opacity-60"
                        >
                            {isSubmitting ? 'Signing in...' : 'Sign in'}
                        </button>
                    </form>
                </div>
            </main>
        </div>
    )
}
