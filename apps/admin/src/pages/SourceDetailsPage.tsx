import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import PageHeader from '../components/ui/PageHeader'
import {
    EmptyState,
    LoadingState,
    UnavailableBanner,
} from '../components/ui/StatePanels'
import StatusBadge from '../components/ui/StatusBadge'
import TimestampDisplay from '../components/ui/TimestampDisplay'
import { useAdminState } from '../hooks/useAdminState'
import { adminService } from '../services/adminService'
import {
    getErrorSeverityTone,
    getRunStatusTone,
    getSourceConfigTone,
    getSourceHealthTone,
} from '../utils/statusBadges'

export default function SourceDetailsPage() {
    const { sourceId } = useParams<{ sourceId: string }>()
    const { sources, runs, errors, isLoading, toggleSourceEnabled } =
        useAdminState()
    const [feedback, setFeedback] = useState<string | null>(null)

    const source = useMemo(
        () => sources.find((s) => s.id === sourceId) ?? null,
        [sources, sourceId],
    )

    const sourceRuns = useMemo(
        () => runs.filter((r) => r.sourceId === sourceId),
        [runs, sourceId],
    )

    const sourceErrors = useMemo(
        () => errors.filter((e) => e.sourceId === sourceId),
        [errors, sourceId],
    )

    useEffect(() => {
        document.title = source
            ? `${source.name} — Sources — FirstApply Admin`
            : 'Source Not Found — FirstApply Admin'
    }, [source])

    if (isLoading) return <LoadingState label="Loading source details..." />

    if (!source) {
        return (
            <EmptyState
                title="Source not found"
                description="This source identifier does not exist in the current dataset."
            />
        )
    }

    return (
        <div className="space-y-6">
            <PageHeader
                title={source.name}
                description={source.integrationNotes}
                breadcrumbs={[
                    { label: 'Overview', to: '/' },
                    { label: 'Sources', to: '/sources' },
                    { label: source.name },
                ]}
                actions={
                    <div className="flex flex-wrap gap-2">
                        <button
                            type="button"
                            onClick={() => {
                                void toggleSourceEnabled(source.id).then((r) =>
                                    setFeedback(r.message),
                                )
                            }}
                            className="rounded-lg border border-border bg-white px-3.5 py-2 text-xs font-medium text-brand hover:border-neutral-400"
                        >
                            {source.collectionEnabled
                                ? 'Disable collection'
                                : 'Enable collection'}
                        </button>
                        <button
                            type="button"
                            onClick={() => {
                                void adminService
                                    .requestCollectionRun()
                                    .then((r) => setFeedback(r.message))
                            }}
                            className="rounded-lg bg-brand px-3.5 py-2 text-xs font-semibold text-white hover:bg-neutral-800"
                        >
                            Request run
                        </button>
                    </div>
                }
            />

            {feedback && <UnavailableBanner message={feedback} />}

            <section className="rounded-xl border border-border bg-white p-5">
                <h2 className="text-sm font-bold text-brand">
                    Configuration &amp; health
                </h2>
                <dl className="mt-4 grid grid-cols-1 gap-4 text-xs sm:grid-cols-3">
                    <div>
                        <dt className="text-muted">Configuration status</dt>
                        <dd className="mt-1">
                            <StatusBadge
                                label={source.configStatus.replace('_', ' ')}
                                tone={getSourceConfigTone(source.configStatus)}
                            />
                        </dd>
                    </div>
                    <div>
                        <dt className="text-muted">Operational health</dt>
                        <dd className="mt-1">
                            <StatusBadge
                                label={source.healthStatus}
                                tone={getSourceHealthTone(source.healthStatus)}
                            />
                        </dd>
                    </div>
                    <div>
                        <dt className="text-muted">Collection schedule</dt>
                        <dd className="mt-1 font-medium text-brand">
                            {source.collectionFrequency}
                        </dd>
                    </div>
                    <div>
                        <dt className="text-muted">Last attempted run</dt>
                        <dd className="mt-1">
                            <TimestampDisplay value={source.lastAttemptedRunAt} />
                        </dd>
                    </div>
                    <div>
                        <dt className="text-muted">Last successful run</dt>
                        <dd className="mt-1">
                            <TimestampDisplay
                                value={source.lastSuccessfulRunAt}
                            />
                        </dd>
                    </div>
                    <div>
                        <dt className="text-muted">Quota &amp; notes</dt>
                        <dd className="mt-1 text-brand">
                            {source.quotaSummary ?? 'Unavailable'}
                        </dd>
                    </div>
                </dl>
            </section>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <section className="rounded-xl border border-border bg-white p-5">
                    <h2 className="text-sm font-bold text-brand">
                        Recent runs for {source.name}
                    </h2>
                    {sourceRuns.length === 0 ? (
                        <p className="mt-3 text-xs text-muted">
                            No runs recorded for this source.
                        </p>
                    ) : (
                        <ul className="mt-3 divide-y divide-border text-xs">
                            {sourceRuns.map((run) => (
                                <li
                                    key={run.id}
                                    className="flex items-center justify-between py-2.5"
                                >
                                    <Link
                                        to={`/collection-runs/${run.id}`}
                                        className="font-mono font-medium text-brand hover:underline"
                                    >
                                        {run.id}
                                    </Link>
                                    <StatusBadge
                                        label={run.status}
                                        tone={getRunStatusTone(run.status)}
                                    />
                                </li>
                            ))}
                        </ul>
                    )}
                </section>

                <section className="rounded-xl border border-border bg-white p-5">
                    <h2 className="text-sm font-bold text-brand">
                        Related error logs
                    </h2>
                    {sourceErrors.length === 0 ? (
                        <p className="mt-3 text-xs text-muted">
                            No errors recorded for this source.
                        </p>
                    ) : (
                        <ul className="mt-3 divide-y divide-border text-xs">
                            {sourceErrors.map((err) => (
                                <li
                                    key={err.id}
                                    className="flex items-start justify-between gap-2 py-2.5"
                                >
                                    <p className="text-brand">
                                        {err.sanitizedMessage}
                                    </p>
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
        </div>
    )
}
