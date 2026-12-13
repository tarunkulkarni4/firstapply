import type { PaginatedResult } from '../types/admin.types'

const IST_TIME_ZONE = 'Asia/Kolkata'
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

export function isValidHttpUrl(url: string | null | undefined): url is string {
    if (!url) return false
    const trimmed = url.trim()
    if (!trimmed) return false
    try {
        const parsed = new URL(trimmed)
        return (
            (parsed.protocol === 'https:' || parsed.protocol === 'http:') &&
            Boolean(parsed.hostname)
        )
    } catch {
        return false
    }
}

export function parseIsoTimestamp(
    value: string | null | undefined,
): Date | null {
    if (!value) return null
    const trimmed = value.trim()
    if (!trimmed) return null
    const normalized = DATE_ONLY_REGEX.test(trimmed)
        ? `${trimmed}T00:00:00Z`
        : trimmed
    const parsed = new Date(normalized)
    return Number.isNaN(parsed.getTime()) ? null : parsed
}

export function formatIstTimestamp(value: string | null | undefined): string {
    if (!value) return 'Unavailable'
    const parsed = parseIsoTimestamp(value)
    if (!parsed) return 'Unavailable'
    if (DATE_ONLY_REGEX.test(value.trim())) {
        return istDateFormatter.format(parsed)
    }
    return `${istDateTimeFormatter.format(parsed)} IST`
}

export function formatRelativeTime(
    value: string | null | undefined,
    now: Date = new Date(),
): string {
    if (!value) return 'Unavailable'
    const parsed = parseIsoTimestamp(value)
    if (!parsed) return 'Unavailable'
    if (DATE_ONLY_REGEX.test(value.trim())) {
        return istDateFormatter.format(parsed)
    }

    const diffMs = parsed.getTime() - now.getTime()
    const absMs = Math.abs(diffMs)
    const isPast = diffMs <= 0

    const minuteMs = 60 * 1000
    const hourMs = 60 * minuteMs
    const dayMs = 24 * hourMs

    if (absMs < minuteMs) return isPast ? 'Just now' : 'In a moment'
    if (absMs < hourMs) {
        const mins = Math.floor(absMs / minuteMs)
        return isPast ? `${mins}m ago` : `in ${mins}m`
    }
    if (absMs < dayMs) {
        const hours = Math.floor(absMs / hourMs)
        return isPast ? `${hours}h ago` : `in ${hours}h`
    }
    const days = Math.floor(absMs / dayMs)
    return isPast ? `${days}d ago` : `in ${days}d`
}

export function formatDuration(seconds: number | null): string {
    if (seconds === null || seconds < 0) return 'Unavailable'
    if (seconds < 60) return `${seconds}s`
    const mins = Math.floor(seconds / 60)
    const rem = seconds % 60
    return rem > 0 ? `${mins}m ${rem}s` : `${mins}m`
}

export function paginateItems<T>(
    items: T[],
    requestedPage: number,
    pageSize: number = 15,
): PaginatedResult<T> {
    const safeSize = Math.max(1, Math.floor(pageSize))
    const totalCount = items.length
    const totalPages = Math.max(1, Math.ceil(totalCount / safeSize))
    const page = Math.min(
        Math.max(1, Number.isFinite(requestedPage) ? Math.floor(requestedPage) : 1),
        totalPages,
    )

    if (totalCount === 0) {
        return {
            items: [],
            totalCount: 0,
            page: 1,
            pageSize: safeSize,
            totalPages: 1,
            startIndex: 0,
            endIndex: 0,
        }
    }

    const offset = (page - 1) * safeSize
    const sliced = items.slice(offset, offset + safeSize)

    return {
        items: sliced,
        totalCount,
        page,
        pageSize: safeSize,
        totalPages,
        startIndex: offset + 1,
        endIndex: offset + sliced.length,
    }
}
