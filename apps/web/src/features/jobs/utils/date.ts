const IST_TIME_ZONE = 'Asia/Kolkata'
const CLOSING_SOON_WINDOW_MS = 72 * 60 * 60 * 1000
const DATE_ONLY_REGEX = /^\d{4}-\d{2}-\d{2}$/

const istDateFormatter = new Intl.DateTimeFormat('en-IN', {
    timeZone: IST_TIME_ZONE,
    day: 'numeric',
    month: 'short',
    year: 'numeric',
})

const istDateTimeFormatter = new Intl.DateTimeFormat('en-IN', {
    timeZone: IST_TIME_ZONE,
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
})

export function isDateOnlyString(value: string): boolean {
    return DATE_ONLY_REGEX.test(value.trim())
}

/**
 * Parses an ISO 8601 date or UTC timestamp safely.
 * Date-only strings ("YYYY-MM-DD") are parsed at UTC midnight so calendar day is preserved.
 */
export function parseIsoTimestamp(value: string | null | undefined): Date | null {
    if (!value) {
        return null
    }

    const trimmed = value.trim()
    if (!trimmed) {
        return null
    }

    const normalized = isDateOnlyString(trimmed) ? `${trimmed}T00:00:00Z` : trimmed
    const parsed = new Date(normalized)

    if (Number.isNaN(parsed.getTime())) {
        return null
    }

    return parsed
}

/**
 * Formats a timestamp in Indian Standard Time (IST).
 * If the source only provided a date ("YYYY-MM-DD"), no time is invented.
 * Unavailable values return "Not mentioned".
 */
export function formatIstTimestamp(value: string | null | undefined): string {
    if (!value) {
        return 'Not mentioned'
    }

    const parsed = parseIsoTimestamp(value)
    if (!parsed) {
        return 'Not mentioned'
    }

    if (isDateOnlyString(value)) {
        return istDateFormatter.format(parsed)
    }

    return `${istDateTimeFormatter.format(parsed)} IST`
}

/**
 * Formats a relative time string such as "25 min ago" or "in 18 hr".
 * If the source only provided a date ("YYYY-MM-DD"), returns a day-level label
 * or formatted date without inventing hours/minutes.
 * Unavailable values return "Not mentioned".
 */
export function formatRelativeTime(
    value: string | null | undefined,
    now: Date = new Date(),
): string {
    if (!value) {
        return 'Not mentioned'
    }

    const parsed = parseIsoTimestamp(value)
    if (!parsed) {
        return 'Not mentioned'
    }

    if (isDateOnlyString(value)) {
        const todayIst = istDateFormatter.format(now)
        const valueIst = istDateFormatter.format(parsed)
        if (todayIst === valueIst) {
            return 'Today'
        }

        const diffDays = Math.round(
            (parsed.getTime() - now.getTime()) / (24 * 60 * 60 * 1000),
        )
        if (diffDays === -1) return 'Yesterday'
        if (diffDays === 1) return 'Tomorrow'
        if (diffDays < 0) return `${Math.abs(diffDays)} days ago`
        return `in ${diffDays} days`
    }

    const diffMs = parsed.getTime() - now.getTime()
    const absMs = Math.abs(diffMs)
    const isPast = diffMs <= 0

    const minuteMs = 60 * 1000
    const hourMs = 60 * minuteMs
    const dayMs = 24 * hourMs

    if (absMs < minuteMs) {
        return isPast ? 'Just now' : 'In a moment'
    }

    if (absMs < hourMs) {
        const mins = Math.floor(absMs / minuteMs)
        return isPast ? `${mins} min ago` : `in ${mins} min`
    }

    if (absMs < dayMs) {
        const hours = Math.floor(absMs / hourMs)
        return isPast ? `${hours} hr ago` : `in ${hours} hr`
    }

    const days = Math.floor(absMs / dayMs)
    const unit = days === 1 ? 'day' : 'days'
    return isPast ? `${days} ${unit} ago` : `in ${days} ${unit}`
}

/**
 * Returns true only when the deadline is a known future timestamp within 72 hours.
 */
export function isClosingSoon(
    deadline: string | null | undefined,
    now: Date = new Date(),
): boolean {
    if (!deadline) {
        return false
    }

    const parsed = parseIsoTimestamp(deadline)
    if (!parsed) {
        return false
    }

    const effectiveDeadlineMs = isDateOnlyString(deadline)
        ? parsed.getTime() + 24 * 60 * 60 * 1000 - 1
        : parsed.getTime()

    const diffMs = effectiveDeadlineMs - now.getTime()
    return diffMs > 0 && diffMs <= CLOSING_SOON_WINDOW_MS
}

/**
 * Returns true when a known application deadline has already passed.
 * Date-only deadlines ("YYYY-MM-DD") are treated as valid through the end of that UTC day.
 */
export function isDeadlinePassed(
    deadline: string | null | undefined,
    now: Date = new Date(),
): boolean {
    if (!deadline) {
        return false
    }

    const parsed = parseIsoTimestamp(deadline)
    if (!parsed) {
        return false
    }

    const effectiveDeadlineMs = isDateOnlyString(deadline)
        ? parsed.getTime() + 24 * 60 * 60 * 1000 - 1
        : parsed.getTime()

    return effectiveDeadlineMs < now.getTime()
}
