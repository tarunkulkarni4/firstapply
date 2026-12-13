import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import DataTable, { type DataTableColumn } from '../components/ui/DataTable'
import PageHeader from '../components/ui/PageHeader'
import SearchInput from '../components/ui/SearchInput'
import {
    EmptyState,
    ErrorState,
    LoadingState,
    UnavailableBanner,
} from '../components/ui/StatePanels'
import StatusBadge from '../components/ui/StatusBadge'
import TablePagination from '../components/ui/TablePagination'
import TimestampDisplay from '../components/ui/TimestampDisplay'
import { useAdminState } from '../hooks/useAdminState'
import type {
    AdminJobRecord,
    AvailabilityStatus,
    EntryType,
    PublicationStatus,
} from '../types/admin.types'
import { paginateItems } from '../utils/formatters'
import {
    getAvailabilityTone,
    getPublicationTone,
} from '../utils/statusBadges'

export default function JobsPage() {
    const {
        jobs,
        isLoading,
        isError,
        refetch,
        updateJobPublication,
    } = useAdminState()

    const [query, setQuery] = useState('')
    const [pubFilter, setPubFilter] = useState<'all' | PublicationStatus>('all')
    const [availFilter, setAvailFilter] = useState<'all' | AvailabilityStatus>(
        'all',
    )
    const [entryFilter, setEntryFilter] = useState<'all' | EntryType>('all')
    const [sourceFilter, setSourceFilter] = useState('all')
    const [page, setPage] = useState(1)
    const [feedback, setFeedback] = useState<string | null>(null)
    const [pendingAction, setPendingAction] = useState<{
        job: AdminJobRecord
        nextStatus: PublicationStatus
        label: string
    } | null>(null)

    useEffect(() => {
        document.title = 'Jobs — FirstApply Admin'
    }, [])

    const availableSources = useMemo(() => {
        const set = new Set<string>()
        for (const job of jobs) set.add(job.sourceName)
        return Array.from(set).sort()
    }, [jobs])

    const filtered = useMemo(() => {
        const q = query.trim().toLowerCase()
        return jobs.filter((job) => {
            if (pubFilter !== 'all' && job.publicationStatus !== pubFilter) {
                return false
            }
            if (
                availFilter !== 'all' &&
                job.availabilityStatus !== availFilter
            ) {
                return false
            }
            if (entryFilter !== 'all' && job.entryType !== entryFilter) {
                return false
            }
            if (sourceFilter !== 'all' && job.sourceName !== sourceFilter) {
                return false
            }
            if (q) {
                const hay = [
                    job.title,
                    job.companyName,
                    job.sourceName,
                    job.location ?? '',
                ]
                    .join(' ')
                    .toLowerCase()
                if (!hay.includes(q)) return false
            }
            return true
        })
    }, [jobs, query, pubFilter, availFilter, entryFilter, sourceFilter])

    const pagination = useMemo(() => paginateItems(filtered, page, 15), [filtered, page])

    async function handleConfirmAction() {
        if (!pendingAction) return
        const res = await updateJobPublication(
            pendingAction.job.id,
            pendingAction.nextStatus,
        )
        setFeedback(res.message)
        setPendingAction(null)
    }

    const columns: DataTableColumn<AdminJobRecord>[] = [
        {
            key: 'title',
            header: 'Job',
            render: (job) => (
                <div className="min-w-[200px]">
                    <Link
                        to={`/jobs/${job.id}`}
                        className="font-semibold text-brand hover:underline"
                    >
                        {job.title}
                    </Link>
                    <p className="text-[11px] text-muted">
                        {job.companyName} · {job.entryType}
                    </p>
                    {job.duplicateStatus !== 'unique' && (
                        <p className="mt-0.5 text-[11px] font-medium text-amber-800">
                            Duplicate ({job.duplicateStatus})
                            {job.canonicalJobId
                                ? ` → ${job.canonicalJobId}`
                                : ''}
                        </p>
                    )}
                </div>
            ),
        },
        {
            key: 'source',
            header: 'Source & Location',
            render: (job) => (
                <div className="text-xs">
                    <p className="font-medium text-brand">{job.sourceName}</p>
                    <p className="text-[11px] text-muted">
                        {job.location ?? 'Unavailable'}
                        {job.workMode ? ` · ${job.workMode}` : ''}
                    </p>
                </div>
            ),
        },
        {
            key: 'publication',
            header: 'Publication',
            render: (job) => (
                <StatusBadge
                    label={job.publicationStatus.replace('_', ' ')}
                    tone={getPublicationTone(job.publicationStatus)}
                />
            ),
        },
        {
            key: 'availability',
            header: 'Availability',
            render: (job) => (
                <StatusBadge
                    label={job.availabilityStatus}
                    tone={getAvailabilityTone(job.availabilityStatus)}
                />
            ),
        },
        {
            key: 'discovered',
            header: 'Discovered',
            render: (job) => (
                <div className="text-xs">
                    <TimestampDisplay value={job.discoveredAt} />
                </div>
            ),
        },
        {
            key: 'actions',
            header: 'Actions',
            render: (job) => (
                <div className="flex flex-wrap gap-1.5">
                    <Link
                        to={`/jobs/${job.id}`}
                        className="rounded border border-border px-2 py-1 text-[11px] font-medium text-brand hover:border-neutral-400"
                    >
                        Details
                    </Link>
                    {job.publicationStatus !== 'published' && (
                        <button
                            type="button"
                            onClick={() =>
                                setPendingAction({
                                    job,
                                    nextStatus: 'published',
                                    label: 'Publish job',
                                })
                            }
                            className="rounded border border-border px-2 py-1 text-[11px] font-medium text-brand hover:border-neutral-400"
                        >
                            Publish
                        </button>
                    )}
                    {job.publicationStatus === 'published' && (
                        <button
                            type="button"
                            onClick={() =>
                                setPendingAction({
                                    job,
                                    nextStatus: 'unpublished',
                                    label: 'Unpublish job',
                                })
                            }
                            className="rounded border border-border px-2 py-1 text-[11px] font-medium text-brand hover:border-neutral-400"
                        >
                            Unpublish
                        </button>
                    )}
                    {job.publicationStatus !== 'archived' && (
                        <button
                            type="button"
                            onClick={() =>
                                setPendingAction({
                                    job,
                                    nextStatus: 'archived',
                                    label: 'Archive job',
                                })
                            }
                            className="rounded border border-border px-2 py-1 text-[11px] font-medium text-muted hover:text-brand"
                        >
                            Archive
                        </button>
                    )}
                </div>
            ),
        },
    ]

    if (isLoading) return <LoadingState label="Loading jobs..." />
    if (isError) return <ErrorState onRetry={() => void refetch()} />

    return (
        <div className="space-y-5">
            <PageHeader
                title="Job management"
                description="Monitor normalized job records, separate publication vs availability status, and inspect duplicates."
                breadcrumbs={[{ label: 'Overview', to: '/' }, { label: 'Jobs' }]}
                actions={
                    <Link
                        to="/manual-publishing"
                        className="rounded-lg bg-brand px-3.5 py-2 text-xs font-semibold text-white hover:bg-neutral-800"
                    >
                        Manual publish
                    </Link>
                }
            />

            {feedback && <UnavailableBanner message={feedback} />}

            {/* Filters */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
                <SearchInput
                    value={query}
                    onChange={(val) => {
                        setQuery(val)
                        setPage(1)
                    }}
                    ariaLabel="Search jobs"
                    placeholder="Search title, company, location..."
                />

                <select
                    aria-label="Filter by publication status"
                    value={pubFilter}
                    onChange={(e) => {
                        setPubFilter(
                            e.target.value as 'all' | PublicationStatus,
                        )
                        setPage(1)
                    }}
                    className="rounded-lg border border-border bg-white px-3 py-2 text-xs font-medium text-brand"
                >
                    <option value="all">All publication states</option>
                    <option value="draft">Draft</option>
                    <option value="pending_review">Pending review</option>
                    <option value="published">Published</option>
                    <option value="rejected">Rejected</option>
                    <option value="unpublished">Unpublished</option>
                    <option value="archived">Archived</option>
                </select>

                <select
                    aria-label="Filter by availability status"
                    value={availFilter}
                    onChange={(e) => {
                        setAvailFilter(
                            e.target.value as 'all' | AvailabilityStatus,
                        )
                        setPage(1)
                    }}
                    className="rounded-lg border border-border bg-white px-3 py-2 text-xs font-medium text-brand"
                >
                    <option value="all">All availability states</option>
                    <option value="active">Active</option>
                    <option value="closed">Closed</option>
                    <option value="expired">Expired</option>
                    <option value="unknown">Unknown</option>
                </select>

                <select
                    aria-label="Filter by entry type"
                    value={entryFilter}
                    onChange={(e) => {
                        setEntryFilter(e.target.value as 'all' | EntryType)
                        setPage(1)
                    }}
                    className="rounded-lg border border-border bg-white px-3 py-2 text-xs font-medium text-brand"
                >
                    <option value="all">All entry types</option>
                    <option value="automatic">Automatic</option>
                    <option value="manual">Manual</option>
                </select>

                <select
                    aria-label="Filter by source"
                    value={sourceFilter}
                    onChange={(e) => {
                        setSourceFilter(e.target.value)
                        setPage(1)
                    }}
                    className="rounded-lg border border-border bg-white px-3 py-2 text-xs font-medium text-brand"
                >
                    <option value="all">All sources</option>
                    {availableSources.map((src) => (
                        <option key={src} value={src}>
                            {src}
                        </option>
                    ))}
                </select>
            </div>

            {pagination.items.length === 0 ? (
                <EmptyState
                    title="No jobs match the current filters"
                    description="Adjust search or filter selections, or wait until the collection engine is connected."
                />
            ) : (
                <>
                    <DataTable
                        columns={columns}
                        rows={pagination.items}
                        getRowKey={(j) => j.id}
                        caption="Administrative job listings"
                    />
                    <TablePagination
                        pagination={pagination}
                        onPageChange={setPage}
                        itemLabel="jobs"
                    />
                </>
            )}

            <ConfirmDialog
                open={Boolean(pendingAction)}
                title={pendingAction?.label ?? 'Confirm action'}
                description={
                    pendingAction
                        ? `Change publication status of "${pendingAction.job.title}" to "${pendingAction.nextStatus}"?`
                        : ''
                }
                confirmLabel={pendingAction?.label ?? 'Confirm'}
                destructive={pendingAction?.nextStatus === 'archived'}
                onCancel={() => setPendingAction(null)}
                onConfirm={() => {
                    void handleConfirmAction()
                }}
            />
        </div>
    )
}
