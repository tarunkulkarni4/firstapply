import { forwardRef, type InputHTMLAttributes } from 'react'

interface AuthInputProps extends InputHTMLAttributes<HTMLInputElement> {
    id: string
    label: string
    error?: string
    hint?: string
}

const AuthInput = forwardRef<HTMLInputElement, AuthInputProps>(
    function AuthInput({ id, label, error, hint, className = '', ...props }, ref) {
        const errorId = `${id}-error`
        const hintId = `${id}-hint`
        const describedBy =
            [error ? errorId : null, hint ? hintId : null]
                .filter(Boolean)
                .join(' ') || undefined

        return (
            <div>
                <label
                    htmlFor={id}
                    className="block text-xs font-semibold text-brand"
                >
                    {label}
                </label>

                <input
                    ref={ref}
                    id={id}
                    aria-invalid={Boolean(error)}
                    aria-describedby={describedBy}
                    className={`mt-1.5 h-11 w-full rounded-xl border bg-white px-3.5 text-sm text-brand placeholder:text-neutral-400 transition-colors focus:outline-none ${
                        error
                            ? 'border-red-600 focus:border-red-600'
                            : 'border-border focus:border-brand'
                    } ${className}`}
                    {...props}
                />

                {hint && !error && (
                    <p id={hintId} className="mt-1.5 text-xs text-muted">
                        {hint}
                    </p>
                )}

                {error && (
                    <p
                        id={errorId}
                        role="alert"
                        className="mt-1.5 text-xs font-medium text-red-700"
                    >
                        {error}
                    </p>
                )}
            </div>
        )
    },
)

export default AuthInput
