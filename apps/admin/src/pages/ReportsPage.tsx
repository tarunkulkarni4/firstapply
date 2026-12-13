import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import DataTable, { type DataTableColumn } from '../components/ui/DataTable'
import PageHeader from '../components/ui/PageHeader'
import {
    EmptyState,
    ErrorState,
    LoadingState,
    UnavailableBanner,
} from '../components/ui/StatePanels'
import StatusBadge from '../components/ui/StatusBadge'
import TimestampDisplay from '../components/ui/TimestampDisplay'
import { useAdminState } from '../hooks/useAdminState'
import type { UserReportRecord } from '../types/admin.types'
import { getReportStatusTone } from '../utils/statusBadges'

export default function ReportsPage() {
    const {
        reports,
        isLoading,
        isError,
        refetch,
        updateReportStatus,
        updateJobPublication,
    } = useAdminState()
    const [feedback, setFeedback] = useState<string | null>(null)

    useEffect(() => {
        document.title = 'User Reports — FirstApply Admin'
    }, [])

    const columns: DataTableColumn<UserReportRecord>[] = [
        {
            key: 'job',
            header: 'Reported job',
            render: (rep) => (
                <div>
                    <Link
                        to={`/jobs/${rep.jobId}`}
                        className="font-semibold text-brand hover:underline"
                    >
                        {rep.jobTitle}
                    </Link>
                    <p className="text-[11px] text-muted">{rep.companyName}</p>
                </div>
            ),
        },
        {
            key: 'category',
            header: 'Category & details',
            render: (rep) => (
                <div className="max-w-sm">
                    <p className="font-medium text-brand">
                        {rep.category.replace(/_/g, ' ')}
                    </p>
                    <p className="mt-0.5 text-xs text-muted">
                        {rep.description}
                    </p>
                </div>
            ),
        },
        {
            key: 'submitted',
            header: 'Submitted',
            render: (rep) => (
                <div className="text-xs">
                    <TimestampDisplay value={rep.submittedAt} />
                </div>
            ),
        },
        {
            key: 'status',
            header: 'Status',
            render: (rep) => (
                <StatusBadge
                    label={rep.status.replace('_', ' ')}
                    tone={getReportStatusTone(rep.status)}
                />
            ),
        },
        {
            key: 'actions',
            header: 'Actions',
            render: (rep) => (
                <div className="flex flex-wrap gap-1.5">
                    <button
                        type="button"
                        onClick={() => {
                            void updateReportStatus(rep.id, 'resolved').then(
                                (r) => setFeedback(r.message),
                            )
                        }}
                        className="rounded border border-border px-2 py-1 text-[11px] font-medium text-brand hover:border-neutral-400"
                    >
                        Resolve
                    </button>
                    <button
                        type="button"
                        onClick={() => {
                            void updateReportStatus(rep.id, 'dismissed').then(
                                (r) => setFeedback(r.message),
                            )
                        }}
                        className="rounded border border-border px-2 py-1 text-[11px] font-medium text-muted hover:text-brand"
                    >
                        Dismiss
                    </button>
                    <button
                        type="button"
                        onClick={() => {
                            void updateJobPublication(
                                rep.jobId,
                                'pending_review',
                            ).then((r) => setFeedback(r.message))
                        }}
                        className="rounded border border-border px-2 py-1 text-[11px] font-medium text-amber-800 hover:border-amber-400"
                    >
                        Flag job
                    </button>
                </div>
            ),
        },
    ]

    if (isLoading) return <LoadingState label="Loading reports..." />
    if (isError) return <ErrorState onRetry={() => void refetch()} />

    return (
        <div className="space-y-5">
            <PageHeader
                title="User reports moderation queue"
                description="Review job seeker reports without automatically unpublishing listings solely on submission."
                breadcrumbs={[
                    { label: 'Overview', to: '/' },
                    { label: 'User reports' },
                ]}
            />

            {feedback && <UnavailableBanner message={feedback} />}

            {reports.length === 0 ? (
                <EmptyState
                    title="No user reports"
                    description="No reports have been submitted yet."
                />
            ) : (
                <DataTable
                    columns={columns}
                    rows={reports}
                    getRowKey={(r) => r.id}
                    caption="User report moderation table"
                />
            )}
        </div>
    )
}
