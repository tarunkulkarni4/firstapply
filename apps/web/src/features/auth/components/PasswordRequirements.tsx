import { Check } from 'lucide-react'
import { PASSWORD_MIN_LENGTH } from '../schemas/auth.schemas'

interface PasswordRequirementsProps {
    password: string
}

export default function PasswordRequirements({
    password,
}: PasswordRequirementsProps) {
    const length = password.length
    const meetsMinimum = length >= PASSWORD_MIN_LENGTH
    const progressRatio = Math.min(1, length / PASSWORD_MIN_LENGTH)

    return (
        <div className="mt-2 space-y-2">
            <div
                aria-hidden="true"
                className="h-1 w-full overflow-hidden rounded-full bg-neutral-200"
            >
                <div
                    className={`h-full transition-all duration-150 ${
                        meetsMinimum ? 'bg-brand' : 'bg-neutral-500'
                    }`}
                    style={{ width: `${Math.round(progressRatio * 100)}%` }}
                />
            </div>

            <div className="flex items-center justify-between gap-2 text-xs">
                <span
                    className={`inline-flex items-center gap-1.5 ${
                        meetsMinimum ? 'font-medium text-brand' : 'text-muted'
                    }`}
                >
                    <Check
                        size={13}
                        aria-hidden="true"
                        className={meetsMinimum ? 'text-brand' : 'text-neutral-300'}
                    />
                    <span>At least {PASSWORD_MIN_LENGTH} characters</span>
                </span>

                <span className="text-muted">Passphrases supported</span>
            </div>
        </div>
    )
}
