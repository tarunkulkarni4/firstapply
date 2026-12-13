interface MetricCardProps {
    label: string
    value: number | string | null
    hint?: string
}

export default function MetricCard({ label, value, hint }: MetricCardProps) {
    return (
        <div className="rounded-xl border border-border bg-white p-4">
            <p className="text-xs font-medium text-muted">{label}</p>
            <p className="mt-2 text-2xl font-bold tracking-tight text-brand">
                {value !== null ? value : 'Unavailable'}
            </p>
            {hint && <p className="mt-1 text-[11px] text-muted">{hint}</p>}
        </div>
    )
}
