import { useEffect, useMemo, useState } from 'react'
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
import type { AuditLogRecord } from '../types/admin.types'
import { paginateItems } from '../utils/formatters'

export default function AuditLogsPage() {
    const { auditLogs, isLoading, isError, refetch } = useAdminState()
    const [query, setQuery] = useState('')
    const [page, setPage] = useState(1)

    useEffect(() => {
        document.title = 'Audit Logs — FirstApply Admin'
    }, [])

    const filtered = useMemo(() => {
        const q = query.trim().toLowerCase()
        if (!q) return auditLogs
        return auditLogs.filter((log) =>
            `${log.actorId} ${log.action} ${log.targetEntityId} ${log.summary}`
                .toLowerCase()
                .includes(q),
        )
    }, [auditLogs, query])

    const pagination = useMemo(() => paginateItems(filtered, page, 15), [filtered, page])

    const columns: DataTableColumn<AuditLogRecord>[] = [
        {
            key: 'action',
            header: 'Action',
            render: (log) => (
                <div>
                    <p className="font-semibold text-brand">{log.action}</p>
                    <p className="text-[11px] text-muted">{log.summary}</p>
                </div>
            ),
        },
        {
            key: 'actor',
            header: 'Actor',
            render: (log) => (
                <span className="font-mono text-xs text-brand">
                    {log.actorId}
                </span>
            ),
        },
        {
            key: 'target',
            header: 'Target entity',
            render: (log) => (
                <span className="font-mono text-xs text-muted">
                    {log.targetEntityType}:{log.targetEntityId}
                </span>
            ),
        },
        {
            key: 'outcome',
            header: 'Outcome',
            render: (log) => (
                <StatusBadge
                    label={log.outcome}
                    tone={
                        log.outcome === 'success'
                            ? 'green'
                            : log.outcome === 'rejected'
                              ? 'red'
                              : 'grey'
                    }
                />
            ),
        },
        {
            key: 'timestamp',
            header: 'Timestamp',
            render: (log) => (
                <div className="text-xs">
                    <TimestampDisplay value={log.timestamp} />
                </div>
            ),
        },
    ]

    if (isLoading) return <LoadingState label="Loading audit logs..." />
    if (isError) return <ErrorState onRetry={() => void refetch()} />

    return (
        <div className="space-y-5">
            <PageHeader
                title="Administrative audit logs"
                description="Read-only operational audit trail. Future audit events will be recorded by trusted backend operations."
                breadcrumbs={[
                    { label: 'Overview', to: '/' },
                    { label: 'Audit logs' },
                ]}
            />

            <UnavailableBanner message="Audit logs are strictly read-only. Frontend demonstration records are not real audit evidence." />

            <div className="max-w-sm">
                <SearchInput
                    value={query}
                    onChange={(v) => {
                        setQuery(v)
                        setPage(1)
                    }}
                    ariaLabel="Search audit logs"
                    placeholder="Search actor, action, target ID..."
                />
            </div>

            {pagination.items.length === 0 ? (
                <EmptyState
                    title="No audit records available"
                    description="No audit events match your search or backend auditing is not yet connected."
                />
            ) : (
                <>
                    <DataTable
                        columns={columns}
                        rows={pagination.items}
                        getRowKey={(l) => l.id}
                        caption="Read-only audit history"
                    />
                    <TablePagination
                        pagination={pagination}
                        onPageChange={setPage}
                        itemLabel="audit records"
                    />
                </>
            )}
        </div>
    )
}
