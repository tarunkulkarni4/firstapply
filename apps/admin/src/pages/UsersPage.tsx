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
import type { AdminUserRecord } from '../types/admin.types'
import { paginateItems } from '../utils/formatters'

export default function UsersPage() {
    const { users, isLoading, isError, refetch } = useAdminState()
    const [query, setQuery] = useState('')
    const [page, setPage] = useState(1)

    useEffect(() => {
        document.title = 'Users — FirstApply Admin'
    }, [])

    const filtered = useMemo(() => {
        const q = query.trim().toLowerCase()
        if (!q) return users
        return users.filter((u) =>
            `${u.id} ${u.displayName ?? ''} ${u.email ?? ''}`
                .toLowerCase()
                .includes(q),
        )
    }, [users, query])

    const pagination = useMemo(() => paginateItems(filtered, page, 15), [filtered, page])

    const columns: DataTableColumn<AdminUserRecord>[] = [
        {
            key: 'user',
            header: 'User',
            render: (u) => (
                <div>
                    <p className="font-semibold text-brand">
                        {u.displayName ?? 'Unnamed user'}
                    </p>
                    <p className="font-mono text-[11px] text-muted">{u.id}</p>
                </div>
            ),
        },
        {
            key: 'email',
            header: 'Email',
            render: (u) => (
                <span className="text-xs text-brand">
                    {u.email ?? 'Restricted'}
                </span>
            ),
        },
        {
            key: 'status',
            header: 'Status',
            render: (u) => (
                <StatusBadge
                    label={u.accountStatus.replace('_', ' ')}
                    tone={
                        u.accountStatus === 'active'
                            ? 'green'
                            : u.accountStatus === 'pending_verification'
                              ? 'amber'
                              : 'red'
                    }
                />
            ),
        },
        {
            key: 'role',
            header: 'Role',
            render: (u) => (
                <StatusBadge label={u.role} tone="grey" />
            ),
        },
        {
            key: 'registered',
            header: 'Registered',
            render: (u) => (
                <div className="text-xs">
                    <TimestampDisplay value={u.registeredAt} />
                </div>
            ),
        },
    ]

    if (isLoading) return <LoadingState label="Loading users..." />
    if (isError) return <ErrorState onRetry={() => void refetch()} />

    return (
        <div className="space-y-5">
            <PageHeader
                title="User management"
                description="Restrained administrative user directory. Role assignment and account suspension require server-side enforcement."
                breadcrumbs={[
                    { label: 'Overview', to: '/' },
                    { label: 'Users' },
                ]}
            />

            <UnavailableBanner message="Client-side role assignment, password inspection, and account suspension are disabled by design." />

            <div className="max-w-sm">
                <SearchInput
                    value={query}
                    onChange={(v) => {
                        setQuery(v)
                        setPage(1)
                    }}
                    ariaLabel="Search users"
                    placeholder="Search user ID, name, or email..."
                />
            </div>

            {pagination.items.length === 0 ? (
                <EmptyState
                    title="No user accounts available"
                    description="No users match your search or authentication is not yet connected."
                />
            ) : (
                <>
                    <DataTable
                        columns={columns}
                        rows={pagination.items}
                        getRowKey={(u) => u.id}
                        caption="User directory table"
                    />
                    <TablePagination
                        pagination={pagination}
                        onPageChange={setPage}
                        itemLabel="users"
                    />
                </>
            )}
        </div>
    )
}
