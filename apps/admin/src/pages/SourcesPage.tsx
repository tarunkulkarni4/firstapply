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
import TimestampDisplay from '../components/ui/TimestampDisplay'
import { useAdminState } from '../hooks/useAdminState'
import { adminService } from '../services/adminService'
import type { AdminSourceRecord, SourceCategory } from '../types/admin.types'
import {
    getSourceConfigTone,
    getSourceHealthTone,
} from '../utils/statusBadges'

export default function SourcesPage() {
    const { sources, isLoading, isError, refetch, toggleSourceEnabled } =
        useAdminState()

    const [query, setQuery] = useState('')
    const [categoryFilter, setCategoryFilter] = useState<'all' | SourceCategory>(
        'all',
    )
    const [feedback, setFeedback] = useState<string | null>(null)

    useEffect(() => {
        document.title = 'Sources — FirstApply Admin'
    }, [])

    const filtered = useMemo(() => {
        const q = query.trim().toLowerCase()
        return sources.filter((src) => {
            if (categoryFilter !== 'all' && src.category !== categoryFilter) {
                return false
            }
            if (q) {
                const hay = `${src.name} ${src.providerType} ${src.integrationNotes}`.toLowerCase()
                if (!hay.includes(q)) return false
            }
            return true
        })
    }, [sources, query, categoryFilter])

    const columns: DataTableColumn<AdminSourceRecord>[] = [
        {
            key: 'name',
            header: 'Source',
            render: (src) => (
                <div>
                    <Link
                        to={`/sources/${src.id}`}
                        className="font-semibold text-brand hover:underline"
                    >
                        {src.name}
                    </Link>
                    <p className="text-[11px] text-muted">
                        {src.category.replace(/_/g, ' ')} · {src.collectionFrequency}
                    </p>
                </div>
            ),
        },
        {
            key: 'config',
            header: 'Configuration',
            render: (src) => (
                <StatusBadge
                    label={src.configStatus.replace('_', ' ')}
                    tone={getSourceConfigTone(src.configStatus)}
                />
            ),
        },
        {
            key: 'health',
            header: 'Health',
            render: (src) => (
                <StatusBadge
                    label={src.healthStatus}
                    tone={getSourceHealthTone(src.healthStatus)}
                />
            ),
        },
        {
            key: 'errors',
            header: 'Recent errors',
            render: (src) => (
                <span className="font-medium text-brand">
                    {src.recentErrorCount}
                </span>
            ),
        },
        {
            key: 'lastRun',
            header: 'Last attempt',
            render: (src) => (
                <div className="text-xs">
                    <TimestampDisplay value={src.lastAttemptedRunAt} />
                </div>
            ),
        },
        {
            key: 'actions',
            header: 'Actions',
            render: (src) => (
                <div className="flex flex-wrap gap-1.5">
                    <Link
                        to={`/sources/${src.id}`}
                        className="rounded border border-border px-2 py-1 text-[11px] font-medium text-brand hover:border-neutral-400"
                    >
                        Details
                    </Link>
                    <button
                        type="button"
                        onClick={() => {
                            void toggleSourceEnabled(src.id).then((res) =>
                                setFeedback(res.message),
                            )
                        }}
                        className="rounded border border-border px-2 py-1 text-[11px] font-medium text-brand hover:border-neutral-400"
                    >
                        {src.collectionEnabled ? 'Disable' : 'Enable'}
                    </button>
                    <button
                        type="button"
                        onClick={() => {
                            void adminService
                                .requestCollectionRun()
                                .then((res) => setFeedback(res.message))
                        }}
                        className="rounded border border-border px-2 py-1 text-[11px] font-medium text-muted hover:text-brand"
                    >
                        Request run
                    </button>
                </div>
            ),
        },
    ]

    if (isLoading) return <LoadingState label="Loading sources..." />
    if (isError) return <ErrorState onRetry={() => void refetch()} />

    return (
        <div className="space-y-5">
            <PageHeader
                title="Source integrations"
                description="Monitor planned portals, public ATS adapters, configuration state, and operational health separately."
                breadcrumbs={[
                    { label: 'Overview', to: '/' },
                    { label: 'Sources' },
                ]}
            />

            {feedback && <UnavailableBanner message={feedback} />}

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <SearchInput
                    value={query}
                    onChange={setQuery}
                    ariaLabel="Search sources"
                    placeholder="Search source name or provider..."
                />

                <select
                    aria-label="Filter by source category"
                    value={categoryFilter}
                    onChange={(e) =>
                        setCategoryFilter(
                            e.target.value as 'all' | SourceCategory,
                        )
                    }
                    className="rounded-lg border border-border bg-white px-3 py-2 text-xs font-medium text-brand"
                >
                    <option value="all">All source categories</option>
                    <option value="job_portal">Job portal</option>
                    <option value="public_ats">Public ATS</option>
                    <option value="company_careers">Company careers</option>
                    <option value="approved_aggregator_api">
                        Approved aggregator API
                    </option>
                    <option value="manual_publishing">Manual publishing</option>
                </select>
            </div>

            {filtered.length === 0 ? (
                <EmptyState
                    title="No sources found"
                    description="No sources match your current filter or source registry is not yet connected."
                />
            ) : (
                <DataTable
                    columns={columns}
                    rows={filtered}
                    getRowKey={(s) => s.id}
                    caption="Source integration registry"
                />
            )}
        </div>
    )
}
