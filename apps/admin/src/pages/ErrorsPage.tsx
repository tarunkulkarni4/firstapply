import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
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
    AdminErrorRecord,
    ErrorResolutionStatus,
    ErrorSeverity,
} from '../types/admin.types'
import { paginateItems } from '../utils/formatters'
import { getErrorSeverityTone } from '../utils/statusBadges'

export default function ErrorsPage() {
    const { errors, isLoading, isError, refetch, updateErrorStatus } =
        useAdminState()

    const [query, setQuery] = useState('')
    const [severityFilter, setSeverityFilter] = useState<'all' | ErrorSeverity>(
        'all',
    )
    const [statusFilter, setStatusFilter] = useState<
        'all' | ErrorResolutionStatus
    >('all')
    const [page, setPage] = useState(1)
    const [feedback, setFeedback] = useState<string | null>(null)

    useEffect(() => {
        document.title = 'Error Logs — FirstApply Admin'
    }, [])

    const filtered = useMemo(() => {
        const q = query.trim().toLowerCase()
        return errors.filter((err) => {
            if (severityFilter !== 'all' && err.severity !== severityFilter)
                return false
            if (statusFilter !== 'all' && err.resolutionStatus !== statusFilter)
                return false
            if (q) {
                const hay = `${err.category} ${err.sanitizedMessage} ${err.sourceName ?? ''}`.toLowerCase()
                if (!hay.includes(q)) return false
            }
            return true
        })
    }, [errors, query, severityFilter, statusFilter])

    const pagination = useMemo(() => paginateItems(filtered, page, 15), [filtered, page])

    const columns: DataTableColumn<AdminErrorRecord>[] = [
        {
            key: 'message',
            header: 'Sanitized error',
            render: (err) => (
                <div className="max-w-md">
                    <p className="font-semibold text-brand">
                        {err.category.replace(/_/g, ' ')}
                    </p>
                    <p className="mt-0.5 text-xs text-muted">
                        {err.sanitizedMessage}
                    </p>
                    {err.runId && (
                        <Link
                            to={`/collection-runs/${err.runId}`}
                            className="mt-1 inline-block text-[11px] text-brand underline"
                        >
                            Inspect run ({err.runId})
                        </Link>
                    )}
                </div>
            ),
        },
        {
            key: 'severity',
            header: 'Severity',
            render: (err) => (
                <StatusBadge
                    label={err.severity}
                    tone={getErrorSeverityTone(err.severity)}
                />
            ),
        },
        {
            key: 'occurrences',
            header: 'Occurrences',
            render: (err) => (
                <span className="font-medium text-brand">
                    {err.occurrenceCount}
                </span>
            ),
        },
        {
            key: 'lastOccurred',
            header: 'Last occurrence',
            render: (err) => (
                <div className="text-xs">
                    <TimestampDisplay value={err.lastOccurredAt} />
                </div>
            ),
        },
        {
            key: 'resolution',
            header: 'Status',
            render: (err) => (
                <StatusBadge
                    label={err.resolutionStatus}
                    tone={
                        err.resolutionStatus === 'resolved'
                            ? 'green'
                            : err.resolutionStatus === 'acknowledged'
                              ? 'blue'
                              : 'amber'
                    }
                />
            ),
        },
        {
            key: 'actions',
            header: 'Actions',
            render: (err) => (
                <div className="flex flex-wrap gap-1.5">
                    {err.resolutionStatus === 'open' && (
                        <button
                            type="button"
                            onClick={() => {
                                void updateErrorStatus(
                                    err.id,
                                    'acknowledged',
                                ).then((r) => setFeedback(r.message))
                            }}
                            className="rounded border border-border px-2 py-1 text-[11px] font-medium text-brand hover:border-neutral-400"
                        >
                            Acknowledge
                        </button>
                    )}
                    {err.resolutionStatus !== 'resolved' && (
                        <button
                            type="button"
                            onClick={() => {
                                void updateErrorStatus(err.id, 'resolved').then(
                                    (r) => setFeedback(r.message),
                                )
                            }}
                            className="rounded border border-border px-2 py-1 text-[11px] font-medium text-brand hover:border-neutral-400"
                        >
                            Mark resolved
                        </button>
                    )}
                </div>
            ),
        },
    ]

    if (isLoading) return <LoadingState label="Loading error logs..." />
    if (isError) return <ErrorState onRetry={() => void refetch()} />

    return (
        <div className="space-y-5">
            <PageHeader
                title="Operational error logs"
                description="Sanitized collection, validation, rate-limit, and publishing failures."
                breadcrumbs={[
                    { label: 'Overview', to: '/' },
                    { label: 'Error logs' },
                ]}
            />

            {feedback && <UnavailableBanner message={feedback} />}

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <SearchInput
                    value={query}
                    onChange={(v) => {
                        setQuery(v)
                        setPage(1)
                    }}
                    ariaLabel="Search errors"
                    placeholder="Search error message, category, source..."
                />

                <select
                    aria-label="Filter by severity"
                    value={severityFilter}
                    onChange={(e) => {
                        setSeverityFilter(
                            e.target.value as 'all' | ErrorSeverity,
                        )
                        setPage(1)
                    }}
                    className="rounded-lg border border-border bg-white px-3 py-2 text-xs font-medium text-brand"
                >
                    <option value="all">All severities</option>
                    <option value="info">Informational</option>
                    <option value="warning">Warning</option>
                    <option value="error">Error</option>
                    <option value="critical">Critical</option>
                </select>

                <select
                    aria-label="Filter by resolution status"
                    value={statusFilter}
                    onChange={(e) => {
                        setStatusFilter(
                            e.target.value as 'all' | ErrorResolutionStatus,
                        )
                        setPage(1)
                    }}
                    className="rounded-lg border border-border bg-white px-3 py-2 text-xs font-medium text-brand"
                >
                    <option value="all">All resolution states</option>
                    <option value="open">Open</option>
                    <option value="acknowledged">Acknowledged</option>
                    <option value="resolved">Resolved</option>
                </select>
            </div>

            {pagination.items.length === 0 ? (
                <EmptyState
                    title="No error logs found"
                    description="No errors match your current filters."
                />
            ) : (
                <>
                    <DataTable
                        columns={columns}
                        rows={pagination.items}
                        getRowKey={(e) => e.id}
                        caption="Operational error log table"
                    />
                    <TablePagination
                        pagination={pagination}
                        onPageChange={setPage}
                        itemLabel="errors"
                    />
                </>
            )}
        </div>
    )
}
