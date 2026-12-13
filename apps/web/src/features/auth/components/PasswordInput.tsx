import { forwardRef, useState, type InputHTMLAttributes, type ReactNode } from 'react'
import { Eye, EyeOff } from 'lucide-react'

interface PasswordInputProps
    extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
    id: string
    label: string
    error?: string
    labelAction?: ReactNode
}

const PasswordInput = forwardRef<HTMLInputElement, PasswordInputProps>(
    function PasswordInput(
        { id, label, error, labelAction, className = '', ...props },
        ref,
    ) {
        const [isVisible, setIsVisible] = useState(false)
        const errorId = `${id}-error`

        return (
            <div>
                <div className="flex items-center justify-between gap-2">
                    <label
                        htmlFor={id}
                        className="block text-xs font-semibold text-brand"
                    >
                        {label}
                    </label>
                    {labelAction}
                </div>

                <div className="relative mt-1.5">
                    <input
                        ref={ref}
                        id={id}
                        type={isVisible ? 'text' : 'password'}
                        aria-invalid={Boolean(error)}
                        aria-describedby={error ? errorId : undefined}
                        className={`h-11 w-full rounded-xl border bg-white pl-3.5 pr-11 text-sm text-brand placeholder:text-neutral-400 transition-colors focus:outline-none ${
                            error
                                ? 'border-red-600 focus:border-red-600'
                                : 'border-border focus:border-brand'
                        } ${className}`}
                        {...props}
                    />

                    <button
                        type="button"
                        onClick={() => setIsVisible((prev) => !prev)}
                        aria-label={isVisible ? 'Hide password' : 'Show password'}
                        aria-pressed={isVisible}
                        className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-r-xl text-muted transition-colors hover:text-brand focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-brand"
                    >
                        {isVisible ? (
                            <EyeOff size={17} aria-hidden="true" />
                        ) : (
                            <Eye size={17} aria-hidden="true" />
                        )}
                    </button>
                </div>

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

export default PasswordInput
