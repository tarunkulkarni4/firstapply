import { AlertCircle, CheckCircle2, Info } from 'lucide-react'
import type { AuthActionResult } from '../types/auth.types'

interface AuthFeedbackProps {
    result: AuthActionResult | null
}

export default function AuthFeedback({ result }: AuthFeedbackProps) {
    if (!result) {
        return null
    }

    const Icon =
        result.status === 'error'
            ? AlertCircle
            : result.status === 'success'
              ? CheckCircle2
              : Info

    const containerStyles =
        result.status === 'error'
            ? 'border-red-200 bg-red-50 text-red-900'
            : 'border-border bg-background-soft text-brand'

    return (
        <div
            role={result.status === 'error' ? 'alert' : 'status'}
            aria-live="polite"
            className={`flex items-start gap-2.5 rounded-xl border px-3.5 py-3 text-xs leading-relaxed ${containerStyles}`}
        >
            <Icon size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
            <p>{result.message}</p>
        </div>
    )
}
