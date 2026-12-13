export type StatusTone = 'green' | 'amber' | 'red' | 'blue' | 'grey'

interface StatusBadgeProps {
    label: string
    tone?: StatusTone
}

const TONE_CLASSES: Record<StatusTone, string> = {
    green: 'border-emerald-200 bg-emerald-50 text-emerald-800',
    amber: 'border-amber-200 bg-amber-50 text-amber-800',
    red: 'border-red-200 bg-red-50 text-red-800',
    blue: 'border-sky-200 bg-sky-50 text-sky-800',
    grey: 'border-neutral-200 bg-neutral-100 text-neutral-700',
}

const DOT_CLASSES: Record<StatusTone, string> = {
    green: 'bg-emerald-600',
    amber: 'bg-amber-600',
    red: 'bg-red-600',
    blue: 'bg-sky-600',
    grey: 'bg-neutral-500',
}

export default function StatusBadge({
    label,
    tone = 'grey',
}: StatusBadgeProps) {
    return (
        <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium whitespace-nowrap ${TONE_CLASSES[tone]}`}
        >
            <span
                aria-hidden="true"
                className={`h-1.5 w-1.5 rounded-full ${DOT_CLASSES[tone]}`}
            />
            <span>{label}</span>
        </span>
    )
}
