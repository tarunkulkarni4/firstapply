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
import type { AdminCompanyRecord } from '../types/admin.types'
import { paginateItems } from '../utils/formatters'

export default function CompaniesPage() {
    const { companies, jobs, isLoading, isError, refetch } = useAdminState()

    const [query, setQuery] = useState('')
    const [typeFilter, setTypeFilter] = useState('all')
    const [industryFilter, setIndustryFilter] = useState('all')
    const [page, setPage] = useState(1)
    const [feedback, setFeedback] = useState<string | null>(null)

    useEffect(() => {
        document.title = 'Companies — FirstApply Admin'
    }, [])

    const jobCountsByCompany = useMemo(() => {
        const map = new Map<string, { published: number; available: number }>()
        for (const job of jobs) {
            if (!job.companyId) continue
            const cur = map.get(job.companyId) ?? { published: 0, available: 0 }
            if (job.publicationStatus === 'published') cur.published += 1
            if (job.availabilityStatus === 'active') cur.available += 1
            map.set(job.companyId, cur)
        }
        return map
    }, [jobs])

    const industries = useMemo(() => {
        const set = new Set<string>()
        for (const c of companies) {
            if (c.industry) set.add(c.industry)
        }
        return Array.from(set).sort()
    }, [companies])

    const filtered = useMemo(() => {
        const q = query.trim().toLowerCase()
        return companies.filter((c) => {
            if (typeFilter !== 'all' && c.companyType !== typeFilter) return false
            if (industryFilter !== 'all' && c.industry !== industryFilter)
                return false
            if (q) {
                const hay = [
                    c.name,
                    c.industry ?? '',
                    c.headquarters ?? '',
                    c.publicBoardId ?? '',
                ]
                    .join(' ')
                    .toLowerCase()
                if (!hay.includes(q)) return false
            }
            return true
        })
    }, [companies, query, typeFilter, industryFilter])

    const pagination = useMemo(() => paginateItems(filtered, page, 15), [filtered, page])

    const columns: DataTableColumn<AdminCompanyRecord>[] = [
        {
            key: 'name',
            header: 'Company',
            render: (c) => (
                <div>
                    <p className="font-semibold text-brand">{c.name}</p>
                    <p className="text-[11px] text-muted">
                        {c.companyType ?? 'Unknown'} ·{' '}
                        {c.industry ?? 'Industry unavailable'}
                    </p>
                </div>
            ),
        },
        {
            key: 'ats',
            header: 'ATS & Board',
            render: (c) => (
                <div className="text-xs">
                    <p className="font-medium text-brand">{c.providerType}</p>
                    <p className="font-mono text-[11px] text-muted">
                        {c.publicBoardId ?? 'No board ID'}
                    </p>
                </div>
            ),
        },
        {
            key: 'collection',
            header: 'Collection',
            render: (c) => (
                <StatusBadge
                    label={c.collectionEnabled ? 'Enabled' : 'Disabled'}
                    tone={c.collectionEnabled ? 'green' : 'grey'}
                />
            ),
        },
        {
            key: 'counts',
            header: 'Jobs (Pub / Active)',
            render: (c) => {
                const counts = jobCountsByCompany.get(c.id) ?? {
                    published: 0,
                    available: 0,
                }
                return (
                    <span className="font-medium text-brand">
                        {counts.published} / {counts.available}
                    </span>
                )
            },
        },
        {
            key: 'lastRun',
            header: 'Last collection',
            render: (c) => (
                <div className="text-xs">
                    <TimestampDisplay value={c.lastSuccessfulCollectionAt} />
                </div>
            ),
        },
        {
            key: 'actions',
            header: 'Actions',
            render: (c) => (
                <button
                    type="button"
                    onClick={() =>
                        setFeedback(
                            `Editing "${c.name}" is unavailable until backend persistence is connected.`,
                        )
                    }
                    className="rounded border border-border px-2.5 py-1 text-[11px] font-medium text-brand hover:border-neutral-400"
                >
                    Edit
                </button>
            ),
        },
    ]

    if (isLoading) return <LoadingState label="Loading companies..." />
    if (isError) return <ErrorState onRetry={() => void refetch()} />

    return (
        <div className="space-y-5">
            <PageHeader
                title="Company registry"
                description="Manage company profiles, public ATS board identifiers, and derived job counts."
                breadcrumbs={[
                    { label: 'Overview', to: '/' },
                    { label: 'Companies' },
                ]}
                actions={
                    <button
                        type="button"
                        onClick={() =>
                            setFeedback(
                                'Company creation is unavailable until backend persistence is connected.',
                            )
                        }
                        className="rounded-lg bg-brand px-3.5 py-2 text-xs font-semibold text-white hover:bg-neutral-800"
                    >
                        Add company
                    </button>
                }
            />

            {feedback && <UnavailableBanner message={feedback} />}

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <SearchInput
                    value={query}
                    onChange={(v) => {
                        setQuery(v)
                        setPage(1)
                    }}
                    ariaLabel="Search companies"
                    placeholder="Search company, industry, board ID..."
                />

                <select
                    aria-label="Filter by company type"
                    value={typeFilter}
                    onChange={(e) => {
                        setTypeFilter(e.target.value)
                        setPage(1)
                    }}
                    className="rounded-lg border border-border bg-white px-3 py-2 text-xs font-medium text-brand"
                >
                    <option value="all">All company types</option>
                    <option value="startup">Startup</option>
                    <option value="mnc">MNC</option>
                    <option value="product">Product</option>
                    <option value="other">Other</option>
                </select>

                <select
                    aria-label="Filter by industry"
                    value={industryFilter}
                    onChange={(e) => {
                        setIndustryFilter(e.target.value)
                        setPage(1)
                    }}
                    className="rounded-lg border border-border bg-white px-3 py-2 text-xs font-medium text-brand"
                >
                    <option value="all">All industries</option>
                    {industries.map((ind) => (
                        <option key={ind} value={ind}>
                            {ind}
                        </option>
                    ))}
                </select>
            </div>

            {pagination.items.length === 0 ? (
                <EmptyState
                    title="No companies available"
                    description="No companies match your filters or real company records are not yet connected."
                />
            ) : (
                <>
                    <DataTable
                        columns={columns}
                        rows={pagination.items}
                        getRowKey={(c) => c.id}
                        caption="Company registry table"
                    />
                    <TablePagination
                        pagination={pagination}
                        onPageChange={setPage}
                        itemLabel="companies"
                    />
                </>
            )}
        </div>
    )
}
