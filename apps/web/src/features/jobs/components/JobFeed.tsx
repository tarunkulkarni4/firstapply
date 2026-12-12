import { useMemo } from 'react'
import { AlertCircle, RotateCcw, SearchX } from 'lucide-react'
import { useJobs } from '../hooks/useJobs'
import type { JobCategoryFilter } from '../types/job.types'
import {
    JOB_CATEGORY_OPTIONS,
    filterAndSortJobs,
    matchesCategory,
    matchesSearchQuery,
} from '../utils/filterJobs'
import JobCard from './JobCard'
import JobFilters from './JobFilters'

interface JobFeedProps {
    searchQuery: string
    selectedCategory: JobCategoryFilter
    onSelectCategory: (category: JobCategoryFilter) => void
    onResetFilters: () => void
}

export default function JobFeed({
    searchQuery,
    selectedCategory,
    onSelectCategory,
    onResetFilters,
}: JobFeedProps) {
    const { data, isLoading, isError, refetch } = useJobs()

    const allJobs = useMemo(() => data?.jobs ?? [], [data])
    const isDemoMode = data?.isDemoMode ?? false
    const hasActiveFilters =
        searchQuery.trim().length > 0 || selectedCategory !== 'all'

    const filteredJobs = useMemo(
        () =>
            filterAndSortJobs(allJobs, {
                query: searchQuery,
                category: selectedCategory,
            }),
        [allJobs, searchQuery, selectedCategory],
    )

    const categoryCounts = useMemo(() => {
        const counts = {} as Record<JobCategoryFilter, number>
        const now = new Date()

        for (const option of JOB_CATEGORY_OPTIONS) {
            counts[option.id] = allJobs.filter(
                (job) =>
                    (import.meta.env.DEV || !job.isDemo) &&
                    matchesCategory(job, option.id, now) &&
                    matchesSearchQuery(job, searchQuery),
            ).length
        }

        return counts
    }, [allJobs, searchQuery])

    const genuineCount = useMemo(
        () => filteredJobs.filter((job) => !job.isDemo).length,
        [filteredJobs],
    )

    return (
        <div className="mt-6 space-y-6">
            {/* Demo data banner in development only */}
            {isDemoMode && allJobs.length > 0 && (
                <div
                    role="note"
                    className="rounded-xl border border-border bg-background-soft px-4 py-3 text-xs text-muted"
                >
                    <span className="font-semibold text-brand">
                        Development preview:
                    </span>{' '}
                    Showing fictional demonstration records for local testing.
                    Application links are disabled and demonstration jobs are
                    excluded from production builds.
                </div>
            )}

            {/* Category filter bar + Reset button */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <JobFilters
                    selectedCategory={selectedCategory}
                    onSelectCategory={onSelectCategory}
                    categoryCounts={allJobs.length > 0 ? categoryCounts : undefined}
                />

                {hasActiveFilters && (
                    <button
                        type="button"
                        onClick={onResetFilters}
                        className="inline-flex items-center gap-1.5 self-start rounded-full border border-border px-3.5 py-2 text-xs font-medium text-brand transition-colors hover:border-neutral-400 sm:self-auto"
                    >
                        <RotateCcw size={13} aria-hidden="true" />
                        <span>Reset filters</span>
                    </button>
                )}
            </div>

            {/* Result count summary */}
            {!isLoading && !isError && (
                <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-muted">
                    <p>
                        {isDemoMode && filteredJobs.length > 0 ? (
                            <>
                                Showing{' '}
                                <span className="font-semibold text-brand">
                                    {filteredJobs.length}
                                </span>{' '}
                                demo {filteredJobs.length === 1 ? 'listing' : 'listings'}{' '}
                                ({genuineCount} live opportunities)
                            </>
                        ) : (
                            <>
                                Showing{' '}
                                <span className="font-semibold text-brand">
                                    {filteredJobs.length}
                                </span>{' '}
                                {filteredJobs.length === 1 ? 'opportunity' : 'opportunities'}
                            </>
                        )}
                        {searchQuery.trim() && (
                            <>
                                {' '}
                                for{' '}
                                <span className="font-medium text-brand">
                                    &ldquo;{searchQuery.trim()}&rdquo;
                                </span>
                            </>
                        )}
                    </p>
                </div>
            )}

            {/* Loading state */}
            {isLoading && (
                <div
                    aria-busy="true"
                    aria-label="Loading job opportunities"
                    className="grid grid-cols-1 gap-5 lg:grid-cols-2"
                >
                    {[1, 2, 3, 4].map((item) => (
                        <div
                            key={item}
                            className="h-64 animate-pulse rounded-2xl border border-border bg-background-soft p-6"
                        />
                    ))}
                </div>
            )}

            {/* Error state */}
            {isError && (
                <div
                    role="alert"
                    className="rounded-2xl border border-border bg-background-soft p-10 text-center"
                >
                    <AlertCircle
                        size={28}
                        className="mx-auto text-brand"
                        aria-hidden="true"
                    />
                    <h3 className="mt-3 text-base font-semibold text-brand">
                        Unable to load job listings
                    </h3>
                    <p className="mt-1 text-sm text-muted">
                        Something went wrong while fetching opportunities. Please try again.
                    </p>
                    <button
                        type="button"
                        onClick={() => {
                            void refetch()
                        }}
                        className="mt-4 inline-flex items-center gap-2 rounded-xl bg-brand px-5 py-2.5 text-sm font-medium text-white hover:bg-neutral-800"
                    >
                        Retry
                    </button>
                </div>
            )}

            {/* Empty state */}
            {!isLoading && !isError && filteredJobs.length === 0 && (
                <div className="rounded-2xl border border-dashed border-border p-12 text-center">
                    <SearchX
                        size={28}
                        className="mx-auto text-muted"
                        aria-hidden="true"
                    />

                    {hasActiveFilters ? (
                        <>
                            <h3 className="mt-3 text-base font-semibold text-brand">
                                No matching jobs found
                            </h3>
                            <p className="mt-1 text-sm text-muted">
                                Try adjusting your search keywords or clearing your active filters.
                            </p>
                            <button
                                type="button"
                                onClick={onResetFilters}
                                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-brand px-5 py-2.5 text-sm font-medium text-white hover:bg-neutral-800"
                            >
                                <RotateCcw size={15} aria-hidden="true" />
                                Clear search &amp; filters
                            </button>
                        </>
                    ) : (
                        <>
                            <h3 className="mt-3 text-base font-semibold text-brand">
                                No live opportunities available yet
                            </h3>
                            <p className="mt-1 text-sm text-muted">
                                Job listings will appear here once our collection engine is connected.
                            </p>
                        </>
                    )}
                </div>
            )}

            {/* Job cards grid */}
            {!isLoading && !isError && filteredJobs.length > 0 && (
                <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                    {filteredJobs.map((job) => (
                        <JobCard key={job.id} job={job} />
                    ))}
                </div>
            )}
        </div>
    )
}
