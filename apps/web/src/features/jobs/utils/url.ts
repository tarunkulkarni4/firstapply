import type { JobListing } from '../types/job.types'
import { isDeadlinePassed } from './date'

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
 * whose known deadline has not passed and that have a validated http/https URL.
 */
export function canApplyToJob(
    job: JobListing,
    now: Date = new Date(),
): boolean {
    if (job.isDemo) {
        return false
    }

    if (job.status !== 'active') {
        return false
    }

    if (isDeadlinePassed(job.applicationDeadline, now)) {
        return false
    }

    return isValidHttpUrl(job.applyUrl)
}

export function getApplyDisabledReason(
    job: JobListing,
    now: Date = new Date(),
): string | null {
    if (job.isDemo) {
        return 'Application links are disabled for demonstration jobs'
    }

    if (job.status !== 'active') {
        return `Applications are closed because this job is ${job.status}`
    }

    if (isDeadlinePassed(job.applicationDeadline, now)) {
        return 'The application deadline for this job has passed'
    }

    if (!isValidHttpUrl(job.applyUrl)) {
        return 'Valid direct application link is unavailable'
    }

    return null
}
