import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import DataTable, { type DataTableColumn } from '../components/ui/DataTable'
import PageHeader from '../components/ui/PageHeader'
import SearchInput from '../components/ui/SearchInput'
import {
    EmptyState,
    ErrorState,
    LoadingState,
} from '../components/ui/StatePanels'
import StatusBadge from '../components/ui/StatusBadge'
import TablePagination from '../components/ui/TablePagination'
import TimestampDisplay from '../components/ui/TimestampDisplay'
import { useAdminState } from '../hooks/useAdminState'
import type {
    CollectionRunRecord,
    CollectionRunStatus,
} from '../types/admin.types'
import { formatDuration, paginateItems } from '../utils/formatters'
import { getRunStatusTone } from '../utils/statusBadges'

export default function CollectionRunsPage() {
    const { runs, isLoading, isError, refetch } = useAdminState()

    const [query, setQuery] = useState('')
    const [statusFilter, setStatusFilter] = useState<
        'all' | CollectionRunStatus
    >('all')
    const [sourceFilter, setSourceFilter] = useState('all')
    const [page, setPage] = useState(1)

    useEffect(() => {
        document.title = 'Collection Runs — FirstApply Admin'
    }, [])

    const sources = useMemo(() => {
        const set = new Set<string>()
        for (const r of runs) set.add(r.sourceName)
        return Array.from(set).sort()
    }, [runs])

    const filtered = useMemo(() => {
        const q = query.trim().toLowerCase()
        return runs.filter((run) => {
            if (statusFilter !== 'all' && run.status !== statusFilter)
                return false
            if (sourceFilter !== 'all' && run.sourceName !== sourceFilter)
                return false
            if (q) {
                const hay = `${run.id} ${run.sourceName} ${run.failureReason ?? ''}`.toLowerCase()
                if (!hay.includes(q)) return false
            }
            return true
        })
    }, [runs, query, statusFilter, sourceFilter])

    const pagination = useMemo(() => paginateItems(filtered, page, 15), [filtered, page])

    const columns: DataTableColumn<CollectionRunRecord>[] = [
        {
            key: 'id',
            header: 'Run ID',
            render: (run) => (
                <div>
                    <Link
                        to={`/collection-runs/${run.id}`}
                        className="font-mono text-xs font-semibold text-brand hover:underline"
                    >
                        {run.id}
                    </Link>
                    <p className="text-[11px] text-muted">
                        {run.sourceName} · {run.triggerType}
                    </p>
                </div>
            ),
        },
        {
            key: 'status',
            header: 'Status',
            render: (run) => (
                <StatusBadge
                    label={run.status}
                    tone={getRunStatusTone(run.status)}
                />
            ),
        },
        {
            key: 'records',
            header: 'Fetched / Valid / Pub / Dup',
            render: (run) => (
                <span className="font-mono text-xs text-brand">
                    {run.recordsFetched} / {run.recordsValidated} /{' '}
                    {run.newlyPublished} / {run.duplicateRecords}
                </span>
            ),
        },
        {
            key: 'duration',
            header: 'Duration',
            render: (run) => (
                <span className="text-xs text-brand">
                    {formatDuration(run.durationSeconds)}
                </span>
            ),
        },
        {
            key: 'scheduled',
            header: 'Scheduled',
            render: (run) => (
                <div className="text-xs">
                    <TimestampDisplay value={run.scheduledAt} />
                </div>
            ),
        },
    ]

    if (isLoading) return <LoadingState label="Loading collection runs..." />
    if (isError) return <ErrorState onRetry={() => void refetch()} />

    return (
        <div className="space-y-5">
            <PageHeader
                title="Collection runs"
                description="Inspect scheduled, manual, and retry workflow executions across sources."
                breadcrumbs={[
                    { label: 'Overview', to: '/' },
                    { label: 'Collection runs' },
                ]}
            />

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <SearchInput
                    value={query}
                    onChange={(v) => {
                        setQuery(v)
                        setPage(1)
                    }}
                    ariaLabel="Search collection runs"
                    placeholder="Search run ID, source, reason..."
                />

                <select
                    aria-label="Filter by run status"
                    value={statusFilter}
                    onChange={(e) => {
                        setStatusFilter(
                            e.target.value as 'all' | CollectionRunStatus,
                        )
                        setPage(1)
                    }}
                    className="rounded-lg border border-border bg-white px-3 py-2 text-xs font-medium text-brand"
                >
                    <option value="all">All run statuses</option>
                    <option value="queued">Queued</option>
                    <option value="running">Running</option>
                    <option value="successful">Successful</option>
                    <option value="partial">Partial</option>
                    <option value="failed">Failed</option>
                    <option value="cancelled">Cancelled</option>
                    <option value="skipped">Skipped</option>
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
                    {sources.map((src) => (
                        <option key={src} value={src}>
                            {src}
                        </option>
                    ))}
                </select>
            </div>

            {pagination.items.length === 0 ? (
                <EmptyState
                    title="No collection runs found"
                    description="No runs match your filter criteria or collection execution is not yet connected."
                />
            ) : (
                <>
                    <DataTable
                        columns={columns}
                        rows={pagination.items}
                        getRowKey={(r) => r.id}
                        caption="Collection run history"
                    />
                    <TablePagination
                        pagination={pagination}
                        onPageChange={setPage}
                        itemLabel="runs"
                    />
                </>
            )}
        </div>
    )
}
