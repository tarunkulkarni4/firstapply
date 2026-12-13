import { useEffect, useMemo } from 'react'
import { Link, useParams } from 'react-router-dom'
import PageHeader from '../components/ui/PageHeader'
import { EmptyState, LoadingState } from '../components/ui/StatePanels'
import StatusBadge from '../components/ui/StatusBadge'
import TimestampDisplay from '../components/ui/TimestampDisplay'
import { useAdminState } from '../hooks/useAdminState'
import { formatDuration } from '../utils/formatters'
import {
    getErrorSeverityTone,
    getRunStatusTone,
} from '../utils/statusBadges'

export default function CollectionRunDetailsPage() {
    const { runId } = useParams<{ runId: string }>()
    const { runs, errors, isLoading } = useAdminState()

    const run = useMemo(
        () => runs.find((r) => r.id === runId) ?? null,
        [runs, runId],
    )

    const relatedErrors = useMemo(
        () => errors.filter((e) => e.runId === runId),
        [errors, runId],
    )

    useEffect(() => {
        document.title = run
            ? `Run ${run.id} — Collection Runs — FirstApply Admin`
            : 'Run Not Found — FirstApply Admin'
    }, [run])

    if (isLoading) return <LoadingState label="Loading run details..." />

    if (!run) {
        return (
            <EmptyState
                title="Collection run not found"
                description="This run identifier does not exist in the current dataset."
            />
        )
    }

    return (
        <div className="space-y-6">
            <PageHeader
                title={`Collection run ${run.id}`}
                description={`Source: ${run.sourceName} · Trigger: ${run.triggerType}`}
                breadcrumbs={[
                    { label: 'Overview', to: '/' },
                    { label: 'Collection runs', to: '/collection-runs' },
                    { label: run.id },
                ]}
                actions={
                    <StatusBadge
                        label={run.status}
                        tone={getRunStatusTone(run.status)}
                    />
                }
            />

            <section className="rounded-xl border border-border bg-white p-5">
                <h2 className="text-sm font-bold text-brand">
                    Execution summary
                </h2>
                <dl className="mt-4 grid grid-cols-2 gap-4 text-xs sm:grid-cols-4">
                    <div>
                        <dt className="text-muted">Source</dt>
                        <dd className="mt-1 font-medium text-brand">
                            <Link
                                to={`/sources/${run.sourceId}`}
                                className="underline"
                            >
                                {run.sourceName}
                            </Link>
                        </dd>
                    </div>
                    <div>
                        <dt className="text-muted">Duration</dt>
                        <dd className="mt-1 font-medium text-brand">
                            {formatDuration(run.durationSeconds)}
                        </dd>
                    </div>
                    <div>
                        <dt className="text-muted">Started</dt>
                        <dd className="mt-1">
                            <TimestampDisplay value={run.startedAt} />
                        </dd>
                    </div>
                    <div>
                        <dt className="text-muted">Completed</dt>
                        <dd className="mt-1">
                            <TimestampDisplay value={run.completedAt} />
                        </dd>
                    </div>
                </dl>

                {run.failureReason && (
                    <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-900">
                        <span className="font-semibold">Failure reason:</span>{' '}
                        {run.failureReason}
                    </div>
                )}
            </section>

            {/* Stage breakdown */}
            <section className="rounded-xl border border-border bg-white p-5">
                <h2 className="text-sm font-bold text-brand">
                    Stage-by-stage breakdown
                </h2>
                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-5">
                    {run.stageBreakdown.map((stage) => (
                        <div
                            key={stage.stage}
                            className="rounded-lg border border-border bg-background-soft p-3 text-xs"
                        >
                            <p className="font-semibold capitalize text-brand">
                                {stage.stage}
                            </p>
                            <p className="mt-1 text-muted">
                                Processed: {stage.processed}
                            </p>
                            <p className="text-muted">Failed: {stage.failed}</p>
                            <p className="text-muted">
                                Skipped: {stage.skipped}
                            </p>
                        </div>
                    ))}
                </div>
            </section>

            {/* Sanitized Logs */}
            <section className="rounded-xl border border-border bg-white p-5">
                <h2 className="text-sm font-bold text-brand">Sanitized logs</h2>
                <pre className="mt-3 overflow-x-auto rounded-lg border border-border bg-background-soft p-3 text-xs leading-relaxed text-brand">
                    {run.sanitizedLogs.join('\n')}
                </pre>
            </section>

            {/* Related Errors */}
            <section className="rounded-xl border border-border bg-white p-5">
                <h2 className="text-sm font-bold text-brand">Related errors</h2>
                {relatedErrors.length === 0 ? (
                    <p className="mt-3 text-xs text-muted">
                        No errors linked to this run.
                    </p>
                ) : (
                    <ul className="mt-3 divide-y divide-border text-xs">
                        {relatedErrors.map((err) => (
                            <li
                                key={err.id}
                                className="flex items-start justify-between gap-2 py-2.5"
                            >
                                <div>
                                    <p className="font-semibold text-brand">
                                        {err.category}
                                    </p>
                                    <p className="text-muted">
                                        {err.sanitizedMessage}
                                    </p>
                                </div>
                                <StatusBadge
                                    label={err.severity}
                                    tone={getErrorSeverityTone(err.severity)}
                                />
                            </li>
                        ))}
                    </ul>
                )}
            </section>
        </div>
    )
}
