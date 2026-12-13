import { useEffect, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Bookmark, Compass, SlidersHorizontal } from 'lucide-react'
import { JobCard, useJobs } from '../features/jobs'
import {
    joinSavedJobsWithListings,
    sortSavedJobs,
} from '../features/bookmarks'
import {
    getRecommendedJobs,
    hasConfiguredPreferences,
    useWorkspace,
} from '../features/profile'

const DEFAULT_DOCUMENT_TITLE = 'FirstApply — Discover Early. Apply Early.'

export default function AccountOverviewPage() {
    const { profile, preferences, savedJobs } = useWorkspace()
    const { data: jobsData, isLoading } = useJobs()

    useEffect(() => {
        document.title = 'Account Overview — FirstApply'
        return () => {
            document.title = DEFAULT_DOCUMENT_TITLE
        }
    }, [])

    const allJobs = useMemo(() => jobsData?.jobs ?? [], [jobsData])
    const prefsConfigured = hasConfiguredPreferences(preferences)

    const recentlySaved = useMemo(() => {
        const joined = joinSavedJobsWithListings(savedJobs, allJobs)
        return sortSavedJobs(joined, 'saved_desc')
            .filter((item) => item.job !== null)
            .slice(0, 2)
    }, [savedJobs, allJobs])

    const recommendations = useMemo(
        () => getRecommendedJobs(allJobs, preferences, { limit: 3 }),
        [allJobs, preferences],
    )

    const greeting = profile?.displayName
        ? `Welcome back, ${profile.displayName}`
        : 'Your workspace'

    return (
        <div className="space-y-8">
            <header>
                <h1 className="text-2xl font-bold tracking-tight text-brand sm:text-3xl">
                    {greeting}
                </h1>
                <p className="mt-2 text-sm text-muted">
                    Manage your saved opportunities, job preferences, and
                    account settings in one place.
                </p>
            </header>

            {/* Quick summary & navigation */}
            <section
                aria-label="Workspace quick actions"
                className="grid grid-cols-1 gap-4 sm:grid-cols-3"
            >
                <Link
                    to="/account/saved-jobs"
                    className="rounded-2xl border border-border bg-white p-5 transition-colors hover:border-neutral-400"
                >
                    <div className="flex items-center justify-between">
                        <Bookmark
                            size={18}
                            className="text-brand"
                            aria-hidden="true"
                        />
                        <ArrowRight
                            size={15}
                            className="text-muted"
                            aria-hidden="true"
                        />
                    </div>
                    <p className="mt-4 text-2xl font-bold text-brand">
                        {savedJobs.length}
                    </p>
                    <p className="mt-1 text-xs text-muted">
                        Saved {savedJobs.length === 1 ? 'job' : 'jobs'}
                    </p>
                </Link>

                <Link
                    to="/account/preferences"
                    className="rounded-2xl border border-border bg-white p-5 transition-colors hover:border-neutral-400"
                >
                    <div className="flex items-center justify-between">
                        <SlidersHorizontal
                            size={18}
                            className="text-brand"
                            aria-hidden="true"
                        />
                        <ArrowRight
                            size={15}
                            className="text-muted"
                            aria-hidden="true"
                        />
                    </div>
                    <p className="mt-4 text-sm font-bold text-brand">
                        Job preferences
                    </p>
                    <p className="mt-1 text-xs text-muted">
                        {prefsConfigured
                            ? 'Preferences configured'
                            : 'Not yet configured'}
                    </p>
                </Link>

                <Link
                    to="/jobs"
                    className="rounded-2xl border border-border bg-white p-5 transition-colors hover:border-neutral-400"
                >
                    <div className="flex items-center justify-between">
                        <Compass
                            size={18}
                            className="text-brand"
                            aria-hidden="true"
                        />
                        <ArrowRight
                            size={15}
                            className="text-muted"
                            aria-hidden="true"
                        />
                    </div>
                    <p className="mt-4 text-sm font-bold text-brand">
                        Explore Jobs
                    </p>
                    <p className="mt-1 text-xs text-muted">
                        Browse newly discovered roles
                    </p>
                </Link>
            </section>

            {/* Preference completion guidance when not configured */}
            {!prefsConfigured && (
                <section className="rounded-2xl border border-border bg-background-soft p-6">
                    <h2 className="text-base font-bold text-brand">
                        Set your job preferences
                    </h2>
                    <p className="mt-1.5 text-sm text-muted">
                        Add your preferred roles, skills, work mode, and
                        locations so FirstApply can highlight matching
                        opportunities for you.
                    </p>
                    <Link
                        to="/account/preferences"
                        className="mt-4 inline-flex items-center gap-2 rounded-xl bg-brand px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-neutral-800"
                    >
                        <span>Configure preferences</span>
                        <ArrowRight size={14} aria-hidden="true" />
                    </Link>
                </section>
            )}

            {/* Recently saved jobs */}
            <section aria-labelledby="recent-saved-heading" className="space-y-4">
                <div className="flex items-center justify-between">
                    <h2
                        id="recent-saved-heading"
                        className="text-lg font-bold tracking-tight text-brand"
                    >
                        Recently saved jobs
                    </h2>
                    <Link
                        to="/account/saved-jobs"
                        className="text-xs font-medium text-muted hover:text-brand"
                    >
                        View all →
                    </Link>
                </div>

                {isLoading ? (
                    <div className="h-40 animate-pulse rounded-2xl border border-border bg-background-soft" />
                ) : recentlySaved.length > 0 ? (
                    <div className="grid grid-cols-1 gap-4">
                        {recentlySaved.map(
                            ({ record, job }) =>
                                job && <JobCard key={record.id} job={job} />,
                        )}
                    </div>
                ) : (
                    <div className="rounded-2xl border border-dashed border-border p-8 text-center">
                        <p className="text-sm font-medium text-brand">
                            No saved jobs yet
                        </p>
                        <p className="mt-1 text-xs text-muted">
                            Bookmark opportunities while browsing to revisit
                            them here.
                        </p>
                        <Link
                            to="/jobs"
                            className="mt-4 inline-flex items-center gap-2 rounded-xl border border-border bg-white px-4 py-2 text-xs font-medium text-brand hover:border-neutral-400"
                        >
                            <span>Explore jobs</span>
                        </Link>
                    </div>
                )}
            </section>

            {/* Matching opportunities based on preferences */}
            {prefsConfigured && (
                <section
                    aria-labelledby="recommended-jobs-heading"
                    className="space-y-4"
                >
                    <div>
                        <h2
                            id="recommended-jobs-heading"
                            className="text-lg font-bold tracking-tight text-brand"
                        >
                            Matching opportunities
                        </h2>
                        <p className="mt-1 text-xs text-muted">
                            Matched deterministically from your configured
                            preferences.
                        </p>
                    </div>

                    {recommendations.length > 0 ? (
                        <div className="space-y-4">
                            {recommendations.map(({ job, reasons }) => (
                                <div key={job.id} className="space-y-2">
                                    <div className="flex flex-wrap gap-1.5">
                                        {reasons.map((reason) => (
                                            <span
                                                key={reason}
                                                className="rounded-full border border-border bg-background-soft px-2.5 py-0.5 text-[11px] font-medium text-muted"
                                            >
                                                {reason}
                                            </span>
                                        ))}
                                    </div>
                                    <JobCard job={job} />
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="rounded-2xl border border-dashed border-border p-8 text-center">
                            <p className="text-sm font-medium text-brand">
                                No current opportunities match your preferences
                            </p>
                            <p className="mt-1 text-xs text-muted">
                                Try broadening your preferred roles or work
                                modes, or browse all jobs.
                            </p>
                        </div>
                    )}
                </section>
            )}
        </div>
    )
}
