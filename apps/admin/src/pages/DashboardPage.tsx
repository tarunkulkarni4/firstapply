import { useEffect, useMemo } from 'react'
import { Link } from 'react-router-dom'
import MetricCard from '../components/ui/MetricCard'
import PageHeader from '../components/ui/PageHeader'
import {
    EmptyState,
    ErrorState,
    LoadingState,
} from '../components/ui/StatePanels'
import StatusBadge from '../components/ui/StatusBadge'
import TimestampDisplay from '../components/ui/TimestampDisplay'
import PipelineVisualization from '../features/dashboard/components/PipelineVisualization'
import {
    deriveDashboardMetrics,
    derivePipelineSummary,
} from '../features/dashboard/utils/deriveMetrics'
import { useAdminState } from '../hooks/useAdminState'
import {
    getErrorSeverityTone,
    getRunStatusTone,
    getSourceHealthTone,
} from '../utils/statusBadges'

export default function DashboardPage() {
    const {
        isPreviewMode,
        isLoading,
        isError,
        refetch,
        jobs,
        sources,
        runs,
        errors,
        reports,
        auditLogs,
    } = useAdminState()

    useEffect(() => {
        document.title = 'Dashboard — FirstApply Admin'
    }, [])

    const metrics = useMemo(
        () => deriveDashboardMetrics({ jobs, sources, runs, reports }),
        [jobs, sources, runs, reports],
    )

    const pipelineStages = useMemo(
        () => derivePipelineSummary(runs, errors),
        [runs, errors],
    )

    const attentionSources = useMemo(
        () =>
            sources.filter(
                (s) =>
                    s.healthStatus === 'degraded' ||
                    s.healthStatus === 'failed',
            ),
        [sources],
    )

    const validationFailures = useMemo(
        () => jobs.filter((j) => j.validationIssues.length > 0),
        [jobs],
    )

    const reviewJobs = useMemo(
        () => jobs.filter((j) => j.publicationStatus === 'pending_review'),
        [jobs],
    )

    if (isLoading) return <LoadingState label="Loading dashboard..." />
    if (isError) return <ErrorState onRetry={() => void refetch()} />

    return (
        <div className="space-y-6">
            <PageHeader
                title="Operations overview"
                description="Monitor automated job collection health, validation exceptions, and publication status."
                actions={
                    <Link
                        to="/manual-publishing"
                        className="rounded-lg bg-brand px-3.5 py-2 text-xs font-semibold text-white hover:bg-neutral-800"
                    >
                        Manual publish
                    </Link>
                }
            />

            {/* 10 Derived Summary Metrics */}
            <section
                aria-label="Operational summary metrics"
                className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5"
            >
                <MetricCard label="Published jobs" value={metrics.publishedJobs} />
                <MetricCard label="Active jobs" value={metrics.activeJobs} />
                <MetricCard
                    label="Discovered (24h)"
                    value={metrics.discoveredLast24h}
                />
                <MetricCard
                    label="Published (24h)"
                    value={metrics.publishedLast24h}
                />
                <MetricCard label="Expired jobs" value={metrics.expiredJobs} />
                <MetricCard
                    label="Awaiting review"
                    value={metrics.jobsAwaitingReview}
                />
                <MetricCard
                    label="Enabled sources"
                    value={metrics.enabledSources}
                />
                <MetricCard
                    label="Healthy sources"
                    value={metrics.healthySources}
                />
                <MetricCard label="Failed runs" value={metrics.failedRuns} />
                <MetricCard
                    label="Unresolved reports"
                    value={metrics.unresolvedReports}
                />
            </section>

            {/* Pipeline Visualization */}
            <PipelineVisualization
                stages={pipelineStages}
                isDemoMode={isPreviewMode}
            />

            {/* Operational Panels Grid */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                {/* Recent collection runs */}
                <section className="rounded-xl border border-border bg-white p-5">
                    <div className="flex items-center justify-between">
                        <h2 className="text-sm font-bold text-brand">
                            Recent collection runs
                        </h2>
                        <Link
                            to="/collection-runs"
                            className="text-xs font-medium text-muted hover:text-brand"
                        >
                            View all →
                        </Link>
                    </div>
                    {runs.length === 0 ? (
                        <div className="mt-4">
                            <EmptyState
                                title="No collection runs recorded"
                                description="Scheduled collection runs will appear here once the automation engine is connected."
                            />
                        </div>
                    ) : (
                        <ul className="mt-4 divide-y divide-border text-xs">
                            {runs.slice(0, 4).map((run) => (
                                <li
                                    key={run.id}
                                    className="flex items-center justify-between gap-3 py-2.5"
                                >
                                    <div>
                                        <Link
                                            to={`/collection-runs/${run.id}`}
                                            className="font-semibold text-brand hover:underline"
                                        >
                                            {run.sourceName}
                                        </Link>
                                        <p className="text-[11px] text-muted">
                                            {run.triggerType} ·{' '}
                                            {run.recordsFetched} fetched ·{' '}
                                            {run.newlyPublished} published
                                        </p>
                                    </div>
                                    <StatusBadge
                                        label={run.status}
                                        tone={getRunStatusTone(run.status)}
                                    />
                                </li>
                            ))}
                        </ul>
                    )}
                </section>

                {/* Sources requiring attention */}
                <section className="rounded-xl border border-border bg-white p-5">
                    <div className="flex items-center justify-between">
                        <h2 className="text-sm font-bold text-brand">
                            Sources requiring attention
                        </h2>
                        <Link
                            to="/sources"
                            className="text-xs font-medium text-muted hover:text-brand"
                        >
                            View sources →
                        </Link>
                    </div>
                    {attentionSources.length === 0 ? (
                        <p className="mt-4 text-xs text-muted">
                            No degraded or failed sources reported.
                        </p>
                    ) : (
                        <ul className="mt-4 divide-y divide-border text-xs">
                            {attentionSources.map((src) => (
                                <li
                                    key={src.id}
                                    className="flex items-center justify-between gap-3 py-2.5"
                                >
                                    <div>
                                        <Link
                                            to={`/sources/${src.id}`}
                                            className="font-semibold text-brand hover:underline"
                                        >
                                            {src.name}
                                        </Link>
                                        <p className="text-[11px] text-muted">
                                            {src.recentErrorCount} recent errors
                                        </p>
                                    </div>
                                    <StatusBadge
                                        label={src.healthStatus}
                                        tone={getSourceHealthTone(
                                            src.healthStatus,
                                        )}
                                    />
                                </li>
                            ))}
                        </ul>
                    )}
                </section>

                {/* Jobs requiring review & Validation failures */}
                <section className="rounded-xl border border-border bg-white p-5">
                    <div className="flex items-center justify-between">
                        <h2 className="text-sm font-bold text-brand">
                            Jobs awaiting review &amp; validation flags
                        </h2>
                        <Link
                            to="/jobs"
                            className="text-xs font-medium text-muted hover:text-brand"
                        >
                            Manage jobs →
                        </Link>
                    </div>
                    {reviewJobs.length === 0 && validationFailures.length === 0 ? (
                        <p className="mt-4 text-xs text-muted">
                            No jobs awaiting review or validation flags.
                        </p>
                    ) : (
                        <ul className="mt-4 divide-y divide-border text-xs">
                            {validationFailures.slice(0, 4).map((job) => (
                                <li
                                    key={job.id}
                                    className="flex items-center justify-between gap-3 py-2.5"
                                >
                                    <div className="min-w-0">
                                        <Link
                                            to={`/jobs/${job.id}`}
                                            className="block truncate font-semibold text-brand hover:underline"
                                        >
                                            {job.title}
                                        </Link>
                                        <p className="truncate text-[11px] text-muted">
                                            {job.validationIssues[0]?.message ??
                                                'Pending review'}
                                        </p>
                                    </div>
                                    <StatusBadge
                                        label={job.publicationStatus}
                                        tone={
                                            job.publicationStatus === 'rejected'
                                                ? 'red'
                                                : 'amber'
                                        }
                                    />
                                </li>
                            ))}
                        </ul>
                    )}
                </section>

                {/* Recent errors & admin activity */}
                <section className="rounded-xl border border-border bg-white p-5">
                    <div className="flex items-center justify-between">
                        <h2 className="text-sm font-bold text-brand">
                            Recent operational errors &amp; activity
                        </h2>
                        <Link
                            to="/audit-logs"
                            className="text-xs font-medium text-muted hover:text-brand"
                        >
                            Audit logs →
                        </Link>
                    </div>
                    {errors.length === 0 && auditLogs.length === 0 ? (
                        <p className="mt-4 text-xs text-muted">
                            No recent operational errors or audit records.
                        </p>
                    ) : (
                        <ul className="mt-4 divide-y divide-border text-xs">
                            {errors.slice(0, 2).map((err) => (
                                <li
                                    key={err.id}
                                    className="flex items-start justify-between gap-3 py-2.5"
                                >
                                    <div className="min-w-0">
                                        <p className="truncate font-semibold text-brand">
                                            {err.sourceName ?? 'System'} —{' '}
                                            {err.category}
                                        </p>
                                        <p className="truncate text-[11px] text-muted">
                                            {err.sanitizedMessage}
                                        </p>
                                    </div>
                                    <StatusBadge
                                        label={err.severity}
                                        tone={getErrorSeverityTone(err.severity)}
                                    />
                                </li>
                            ))}
                            {auditLogs.slice(0, 2).map((log) => (
                                <li
                                    key={log.id}
                                    className="flex items-center justify-between gap-3 py-2.5"
                                >
                                    <div className="min-w-0">
                                        <p className="truncate font-medium text-brand">
                                            {log.action} ({log.targetEntityId})
                                        </p>
                                        <p className="text-[11px] text-muted">
                                            <TimestampDisplay
                                                value={log.timestamp}
                                            />
                                        </p>
                                    </div>
                                    <StatusBadge
                                        label={log.outcome}
                                        tone="grey"
                                    />
                                </li>
                            ))}
                        </ul>
                    )}
                </section>
            </div>
        </div>
    )
}
