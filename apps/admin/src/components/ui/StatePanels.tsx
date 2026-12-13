import { AlertCircle, Info, SearchX } from 'lucide-react'

export function LoadingState({ label = 'Loading data...' }: { label?: string }) {
    return (
        <div
            aria-busy="true"
            aria-label={label}
            className="space-y-3 rounded-xl border border-border bg-white p-6"
        >
            <div className="h-5 w-48 animate-pulse rounded bg-background-soft" />
            <div className="h-32 animate-pulse rounded bg-background-soft" />
        </div>
    )
}

export function ErrorState({
    message = 'Unable to load operational data.',
    onRetry,
}: {
    message?: string
    onRetry?: () => void
}) {
    return (
        <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 p-6 text-center"
        >
            <AlertCircle
                size={24}
                className="mx-auto text-red-700"
                aria-hidden="true"
            />
            <p className="mt-2 text-sm font-semibold text-red-900">{message}</p>
            {onRetry && (
                <button
                    type="button"
                    onClick={onRetry}
                    className="mt-3 rounded-lg bg-brand px-4 py-2 text-xs font-semibold text-white hover:bg-neutral-800"
                >
                    Retry
                </button>
            )}
        </div>
    )
}

export function EmptyState({
    title,
    description,
}: {
    title: string
    description: string
}) {
    return (
        <div className="rounded-xl border border-dashed border-border bg-white p-10 text-center">
            <SearchX
                size={24}
                className="mx-auto text-muted"
                aria-hidden="true"
            />
            <h2 className="mt-3 text-sm font-semibold text-brand">{title}</h2>
            <p className="mt-1 text-xs text-muted">{description}</p>
        </div>
    )
}

export function UnavailableBanner({ message }: { message: string }) {
    return (
        <div
            role="status"
            className="flex items-start gap-2.5 rounded-xl border border-border bg-background-soft px-4 py-3 text-xs text-brand"
        >
            <Info
                size={15}
                className="mt-0.5 shrink-0 text-muted"
                aria-hidden="true"
            />
            <p>{message}</p>
        </div>
    )
}
