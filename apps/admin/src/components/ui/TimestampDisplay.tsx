import {
    formatIstTimestamp,
    formatRelativeTime,
} from '../../utils/formatters'

export default function TimestampDisplay({
    value,
}: {
    value: string | null | undefined
}) {
    if (!value) {
        return <span className="text-muted">Unavailable</span>
    }

    const exact = formatIstTimestamp(value)
    const relative = formatRelativeTime(value)

    return (
        <span title={exact} className="whitespace-nowrap">
            <span className="text-brand">{relative}</span>
            <span className="ml-1 text-[11px] text-muted">({exact})</span>
        </span>
    )
}
