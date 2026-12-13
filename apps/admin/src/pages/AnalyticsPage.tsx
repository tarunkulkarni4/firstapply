import { useEffect } from 'react'
import MetricCard from '../components/ui/MetricCard'
import PageHeader from '../components/ui/PageHeader'
import {
    EmptyState,
    ErrorState,
    LoadingState,
    UnavailableBanner,
} from '../components/ui/StatePanels'
import { useAdminState } from '../hooks/useAdminState'

export default function AnalyticsPage() {
    const { analytics, isPreviewMode, isLoading, isError, refetch } =
        useAdminState()

    useEffect(() => {
        document.title = 'Analytics — FirstApply Admin'
    }, [])

    if (isLoading) return <LoadingState label="Loading analytics..." />
    if (isError) return <ErrorState onRetry={() => void refetch()} />

    if (!analytics) {
        return (
            <div className="space-y-5">
                <PageHeader
                    title="Product analytics"
                    description="Genuine usage metrics distinguishing external application-link clicks from completed applications."
                    breadcrumbs={[
                        { label: 'Overview', to: '/' },
                        { label: 'Analytics' },
                    ]}
                />
                <EmptyState
                    title="Analytics tracking is not yet connected"
                    description="Usage metrics will appear once an analytics provider is configured."
                />
            </div>
        )
    }

    const maxRoleCount = Math.max(
        1,
        ...analytics.topSearchedRoles.map((r) => r.count),
    )

    return (
        <div className="space-y-6">
            <PageHeader
                title="Product analytics"
                description="Usage metrics distinguishing external application-link clicks from completed applications."
                breadcrumbs={[
                    { label: 'Overview', to: '/' },
                    { label: 'Analytics' },
                ]}
            />

            {isPreviewMode && (
                <UnavailableBanner message="Fictional demonstration analytics for development preview only. FirstApply cannot verify whether external applications were completed." />
            )}

            <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <MetricCard
                    label="Unique visitors"
                    value={analytics.uniqueVisitors}
                />
                <MetricCard
                    label="Returning visitors"
                    value={analytics.returningVisitors}
                />
                <MetricCard
                    label="Registered users"
                    value={analytics.registeredUsers}
                />
                <MetricCard
                    label="New registrations"
                    value={analytics.newRegistrations}
                />
                <MetricCard
                    label="Job detail views"
                    value={analytics.jobDetailViews}
                />
                <MetricCard
                    label="Search activity"
                    value={analytics.searchCount}
                />
                <MetricCard
                    label="Application-link clicks"
                    value={analytics.applicationLinkClicks}
                    hint="External clicks only"
                />
                <MetricCard
                    label="Saved-job actions"
                    value={analytics.savedJobActions}
                />
            </section>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <section className="rounded-xl border border-border bg-white p-5">
                    <h2 className="text-sm font-bold text-brand">
                        Most viewed opportunities
                    </h2>
                    <ul className="mt-4 divide-y divide-border text-xs">
                        {analytics.topViewedJobs.map((item) => (
                            <li
                                key={item.jobId}
                                className="flex items-center justify-between py-2.5"
                            >
                                <span className="font-medium text-brand">
                                    {item.title}
                                </span>
                                <span className="font-mono text-muted">
                                    {item.views} views
                                </span>
                            </li>
                        ))}
                    </ul>
                </section>

                <section className="rounded-xl border border-border bg-white p-5">
                    <h2 className="text-sm font-bold text-brand">
                        Most searched job roles
                    </h2>
                    <div className="mt-4 space-y-3 text-xs">
                        {analytics.topSearchedRoles.map((role) => (
                            <div key={role.term} className="space-y-1">
                                <div className="flex justify-between">
                                    <span className="font-medium text-brand">
                                        {role.term}
                                    </span>
                                    <span className="text-muted">
                                        {role.count}
                                    </span>
                                </div>
                                <div className="h-2 w-full overflow-hidden rounded-full bg-background-soft">
                                    <div
                                        className="h-full rounded-full bg-brand"
                                        style={{
                                            width: `${Math.round((role.count / maxRoleCount) * 100)}%`,
                                        }}
                                    />
                                </div>
                            </div>
                        ))}
                    </div>
                </section>
            </div>
        </div>
    )
}
