import { useEffect, useMemo } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ExternalLink } from 'lucide-react'
import PageHeader from '../components/ui/PageHeader'
import { EmptyState, LoadingState } from '../components/ui/StatePanels'
import StatusBadge from '../components/ui/StatusBadge'
import TimestampDisplay from '../components/ui/TimestampDisplay'
import { useAdminState } from '../hooks/useAdminState'
import { isValidHttpUrl } from '../utils/formatters'
import {
    getAvailabilityTone,
    getPublicationTone,
} from '../utils/statusBadges'

export default function JobDetailsPage() {
    const { jobId } = useParams<{ jobId: string }>()
    const { jobs, auditLogs, isLoading } = useAdminState()

    const job = useMemo(
        () => jobs.find((item) => item.id === jobId) ?? null,
        [jobs, jobId],
    )

    const relatedAudit = useMemo(
        () =>
            auditLogs.filter(
                (log) =>
                    log.targetEntityType === 'job' &&
                    log.targetEntityId === jobId,
            ),
        [auditLogs, jobId],
    )

    useEffect(() => {
        document.title = job
            ? `${job.title} — Jobs — FirstApply Admin`
            : 'Job Not Found — FirstApply Admin'
    }, [job])

    if (isLoading) return <LoadingState label="Loading job details..." />

    if (!job) {
        return (
            <EmptyState
                title="Job record not found"
                description="This job identifier does not exist in the current dataset."
            />
        )
    }

    const safeApplyUrl = isValidHttpUrl(job.applyUrl) ? job.applyUrl : null
    const safeSourceUrl = isValidHttpUrl(job.sourceUrl) ? job.sourceUrl : null

    return (
        <div className="space-y-6">
            <PageHeader
                title={job.title}
                description={`${job.companyName} · Source: ${job.sourceName}`}
                breadcrumbs={[
                    { label: 'Overview', to: '/' },
                    { label: 'Jobs', to: '/jobs' },
                    { label: job.id },
                ]}
                actions={
                    <div className="flex flex-wrap gap-2">
                        <StatusBadge
                            label={`Publication: ${job.publicationStatus}`}
                            tone={getPublicationTone(job.publicationStatus)}
                        />
                        <StatusBadge
                            label={`Availability: ${job.availabilityStatus}`}
                            tone={getAvailabilityTone(job.availabilityStatus)}
                        />
                    </div>
                }
            />

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                {/* Normalized Job Information */}
                <div className="space-y-6 lg:col-span-2">
                    <section className="rounded-xl border border-border bg-white p-5 space-y-4">
                        <h2 className="text-sm font-bold text-brand">
                            Normalized job metadata
                        </h2>
                        <dl className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-2">
                            <div>
                                <dt className="text-muted">Company</dt>
                                <dd className="mt-0.5 font-medium text-brand">
                                    {job.companyName} (ID:{' '}
                                    {job.companyId ?? 'Unavailable'})
                                </dd>
                            </div>
                            <div>
                                <dt className="text-muted">
                                    Location &amp; work mode
                                </dt>
                                <dd className="mt-0.5 font-medium text-brand">
                                    {job.location ?? 'Unavailable'}
                                    {job.country ? `, ${job.country}` : ''}
                                    {job.workMode ? ` · ${job.workMode}` : ''}
                                </dd>
                            </div>
                            <div>
                                <dt className="text-muted">Employment type</dt>
                                <dd className="mt-0.5 font-medium text-brand">
                                    {job.employmentType ?? 'Unavailable'}
                                </dd>
                            </div>
                            <div>
                                <dt className="text-muted">Entry type</dt>
                                <dd className="mt-0.5 font-medium text-brand">
                                    {job.entryType}
                                </dd>
                            </div>
                            <div>
                                <dt className="text-muted">
                                    Direct application URL
                                </dt>
                                <dd className="mt-0.5 break-all font-medium text-brand">
                                    {safeApplyUrl ? (
                                        <a
                                            href={safeApplyUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center gap-1 underline"
                                        >
                                            <span>{safeApplyUrl}</span>
                                            <ExternalLink
                                                size={12}
                                                aria-hidden="true"
                                            />
                                        </a>
                                    ) : (
                                        'Unavailable or invalid URL'
                                    )}
                                </dd>
                            </div>
                            <div>
                                <dt className="text-muted">
                                    Original source URL
                                </dt>
                                <dd className="mt-0.5 break-all font-medium text-brand">
                                    {safeSourceUrl ? (
                                        <a
                                            href={safeSourceUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center gap-1 underline"
                                        >
                                            <span>{safeSourceUrl}</span>
                                            <ExternalLink
                                                size={12}
                                                aria-hidden="true"
                                            />
                                        </a>
                                    ) : (
                                        'Unavailable'
                                    )}
                                </dd>
                            </div>
                        </dl>
                    </section>

                    <section className="rounded-xl border border-border bg-white p-5">
                        <h2 className="text-sm font-bold text-brand">
                            Normalized description
                        </h2>
                        <p className="mt-3 whitespace-pre-line text-xs leading-relaxed text-neutral-700 sm:text-sm">
                            {job.description ?? 'Description unavailable.'}
                        </p>
                    </section>

                    {/* Sanitized Raw Source Payload Viewer */}
                    <section className="rounded-xl border border-border bg-white p-5">
                        <h2 className="text-sm font-bold text-brand">
                            Sanitized source payload summary
                        </h2>
                        <p className="mt-1 text-[11px] text-muted">
                            Credentials, headers, and private tokens are never
                            stored or displayed.
                        </p>
                        {job.rawPayloadSummary ? (
                            <pre className="mt-3 overflow-x-auto rounded-lg border border-border bg-background-soft p-3 text-xs text-brand">
                                {JSON.stringify(job.rawPayloadSummary, null, 2)}
                            </pre>
                        ) : (
                            <p className="mt-3 text-xs text-muted">
                                No raw payload summary available.
                            </p>
                        )}
                    </section>
                </div>

                {/* Right Operational Column */}
                <aside className="space-y-6">
                    <section className="rounded-xl border border-border bg-white p-5 space-y-3 text-xs">
                        <h2 className="text-sm font-bold text-brand">
                            Source &amp; deduplication
                        </h2>
                        <div>
                            <p className="text-muted">External job ID</p>
                            <p className="font-mono font-medium text-brand">
                                {job.externalJobId ?? 'Unavailable'}
                            </p>
                        </div>
                        <div>
                            <p className="text-muted">Duplicate outcome</p>
                            <p className="font-medium text-brand">
                                {job.duplicateStatus}
                            </p>
                            {job.canonicalJobId && (
                                <Link
                                    to={`/jobs/${job.canonicalJobId}`}
                                    className="mt-1 inline-block text-brand underline"
                                >
                                    Inspect canonical job ({job.canonicalJobId})
                                </Link>
                            )}
                        </div>
                        {job.manualOverrideReason && (
                            <div>
                                <p className="text-muted">
                                    Manual override reason
                                </p>
                                <p className="font-medium text-brand">
                                    {job.manualOverrideReason}
                                </p>
                            </div>
                        )}
                        {job.adminNotes && (
                            <div>
                                <p className="text-muted">Admin notes</p>
                                <p className="text-brand">{job.adminNotes}</p>
                            </div>
                        )}
                    </section>

                    <section className="rounded-xl border border-border bg-white p-5 space-y-3 text-xs">
                        <h2 className="text-sm font-bold text-brand">
                            Validation results
                        </h2>
                        {job.validationIssues.length === 0 ? (
                            <p className="text-muted">
                                No validation issues recorded.
                            </p>
                        ) : (
                            <ul className="space-y-2">
                                {job.validationIssues.map((issue, idx) => (
                                    <li
                                        key={idx}
                                        className="rounded-lg border border-border bg-background-soft p-2.5"
                                    >
                                        <p className="font-semibold text-brand">
                                            {issue.field} ({issue.severity})
                                        </p>
                                        <p className="mt-0.5 text-muted">
                                            {issue.message}
                                        </p>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </section>

                    <section className="rounded-xl border border-border bg-white p-5 space-y-2.5 text-xs">
                        <h2 className="text-sm font-bold text-brand">
                            Timestamps
                        </h2>
                        <div>
                            <p className="text-muted">Original posting</p>
                            <TimestampDisplay value={job.postedAt} />
                        </div>
                        <div>
                            <p className="text-muted">First discovered</p>
                            <TimestampDisplay value={job.discoveredAt} />
                        </div>
                        <div>
                            <p className="text-muted">Last fetched</p>
                            <TimestampDisplay value={job.lastFetchedAt} />
                        </div>
                        <div>
                            <p className="text-muted">Last verified</p>
                            <TimestampDisplay value={job.lastVerifiedAt} />
                        </div>
                        <div>
                            <p className="text-muted">Application deadline</p>
                            <TimestampDisplay value={job.applicationDeadline} />
                        </div>
                    </section>

                    <section className="rounded-xl border border-border bg-white p-5 space-y-2 text-xs">
                        <h2 className="text-sm font-bold text-brand">
                            Audit history
                        </h2>
                        {relatedAudit.length === 0 ? (
                            <p className="text-muted">
                                No audit records for this job.
                            </p>
                        ) : (
                            <ul className="space-y-2">
                                {relatedAudit.map((log) => (
                                    <li
                                        key={log.id}
                                        className="border-b border-border pb-2 last:border-none"
                                    >
                                        <p className="font-semibold text-brand">
                                            {log.action}
                                        </p>
                                        <p className="text-muted">
                                            {log.summary}
                                        </p>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </section>
                </aside>
            </div>
        </div>
    )
}
