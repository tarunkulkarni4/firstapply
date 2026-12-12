import type { JobListing } from '../types/job.types'

const ALLOWED_PROTOCOLS = new Set(['https:', 'http:'])

/**
 * Validates that a URL uses an explicit http: or https: protocol and has a valid host.
 * Rejects unsafe protocols such as javascript:, data:, vbscript:, file:, etc.
 */
export function isValidHttpUrl(url: string | null | undefined): url is string {
    if (!url) {
        return false
    }

    const trimmed = url.trim()
    if (!trimmed) {
        return false
    }

    try {
        const parsed = new URL(trimmed)
        return ALLOWED_PROTOCOLS.has(parsed.protocol) && Boolean(parsed.hostname)
    } catch {
        return false
    }
}

/**
 * Direct application links are enabled only for valid, active, non-demo jobs
 * with a validated http/https URL.
 */
export function canApplyToJob(job: JobListing): boolean {
    if (job.isDemo) {
        return false
    }

    if (job.status !== 'active') {
        return false
    }

    return isValidHttpUrl(job.applyUrl)
}

export function getApplyDisabledReason(job: JobListing): string | null {
    if (job.isDemo) {
        return 'Application links are disabled for demonstration jobs'
    }

    if (job.status !== 'active') {
        return `This job is currently ${job.status}`
    }

    if (!isValidHttpUrl(job.applyUrl)) {
        return 'Valid direct application link is unavailable'
    }

    return null
}
