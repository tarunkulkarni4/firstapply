import type {
    AdminErrorRecord,
    AdminJobRecord,
    AdminSourceRecord,
    CollectionRunRecord,
    PipelineStageResult,
    UserReportRecord,
} from '../../../types/admin.types'
import { parseIsoTimestamp } from '../../../utils/formatters'

export interface DerivedDashboardMetrics {
    publishedJobs: number
    activeJobs: number
    discoveredLast24h: number
    publishedLast24h: number
    expiredJobs: number
    jobsAwaitingReview: number
    enabledSources: number
    healthySources: number
    failedRuns: number
    unresolvedReports: number
}

const DAY_MS = 24 * 60 * 60 * 1000

export function deriveDashboardMetrics(
    input: {
        jobs: AdminJobRecord[]
        sources: AdminSourceRecord[]
        runs: CollectionRunRecord[]
        reports: UserReportRecord[]
    },
    now: Date = new Date(),
): DerivedDashboardMetrics {
    const nowMs = now.getTime()
    const cutoff24h = nowMs - DAY_MS

    let publishedJobs = 0
    let activeJobs = 0
    let discoveredLast24h = 0
    let publishedLast24h = 0
    let expiredJobs = 0
    let jobsAwaitingReview = 0

    for (const job of input.jobs) {
        if (job.publicationStatus === 'published') {
            publishedJobs += 1
        }
        if (job.availabilityStatus === 'active') {
            activeJobs += 1
        }
        if (job.availabilityStatus === 'expired') {
            expiredJobs += 1
        }
        if (job.publicationStatus === 'pending_review') {
            jobsAwaitingReview += 1
        }

        const discMs = parseIsoTimestamp(job.discoveredAt)?.getTime() ?? null
        if (discMs !== null && discMs >= cutoff24h && discMs <= nowMs) {
            discoveredLast24h += 1
            if (job.publicationStatus === 'published') {
                publishedLast24h += 1
            }
        }
    }

    const enabledSources = input.sources.filter(
        (source) => source.collectionEnabled,
    ).length
    const healthySources = input.sources.filter(
        (source) => source.healthStatus === 'healthy',
    ).length
    const failedRuns = input.runs.filter(
        (run) => run.status === 'failed',
    ).length
    const unresolvedReports = input.reports.filter(
        (report) =>
            report.status === 'open' || report.status === 'under_review',
    ).length

    return {
        publishedJobs,
        activeJobs,
        discoveredLast24h,
        publishedLast24h,
        expiredJobs,
        jobsAwaitingReview,
        enabledSources,
        healthySources,
        failedRuns,
        unresolvedReports,
    }
}

export function derivePipelineSummary(
    runs: CollectionRunRecord[],
    errors: AdminErrorRecord[],
): PipelineStageResult[] {
    const stages: PipelineStageResult['stage'][] = [
        'collection',
        'normalization',
        'validation',
        'deduplication',
        'publishing',
    ]

    if (runs.length === 0) {
        return stages.map((stage) => ({
            stage,
            status: 'planned',
            processed: 0,
            failed: 0,
            skipped: 0,
            lastExecutedAt: null,
        }))
    }

    return stages.map((stage) => {
        let processed = 0
        let failed = 0
        let skipped = 0
        let lastExecutedAt: string | null = null
        let lastMs = 0
        let hasFailure = false
        let hasDegraded = false

        for (const run of runs) {
            const match = run.stageBreakdown.find((s) => s.stage === stage)
            if (!match) continue
            processed += match.processed
            failed += match.failed
            skipped += match.skipped
            if (match.status === 'failed') hasFailure = true
            if (match.status === 'degraded') hasDegraded = true

            const ms = parseIsoTimestamp(match.lastExecutedAt)?.getTime() ?? 0
            if (ms > lastMs) {
                lastMs = ms
                lastExecutedAt = match.lastExecutedAt
            }
        }

        const openErrorsForStage = errors.filter(
            (e) =>
                e.resolutionStatus !== 'resolved' &&
                ((stage === 'validation' &&
                    e.category === 'validation_failure') ||
                    (stage === 'collection' &&
                        (e.category === 'rate_limit' ||
                            e.category === 'network_failure'))),
        ).length

        const status: PipelineStageResult['status'] =
            hasFailure || failed > 0
                ? hasDegraded || processed > 0
                    ? 'degraded'
                    : 'failed'
                : hasDegraded || openErrorsForStage > 0
                  ? 'degraded'
                  : 'healthy'

        return {
            stage,
            status,
            processed,
            failed,
            skipped,
            lastExecutedAt,
        }
    })
}
