import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { AlertCircle, Bookmark, Search, Trash2, X } from 'lucide-react'
import { JobCard, useJobs } from '../features/jobs'
import {
    filterSavedJobs,
    isSavedJobUnavailable,
    joinSavedJobsWithListings,
    sortSavedJobs,
    type SavedJobsFilter,
    type SavedJobsSort,
} from '../features/bookmarks'
import { useWorkspace } from '../features/profile'

const DEFAULT_DOCUMENT_TITLE = 'FirstApply — Discover Early. Apply Early.'

const FILTER_OPTIONS: Array<{ value: SavedJobsFilter; label: string }> = [
    { value: 'all', label: 'All saved' },
    { value: 'available', label: 'Available' },
    { value: 'closing_soon', label: 'Closing soon' },
    { value: 'closed_or_expired', label: 'Closed or expired' },
]

const SORT_OPTIONS: Array<{ value: SavedJobsSort; label: string }> = [
    { value: 'saved_desc', label: 'Recently saved' },
    { value: 'saved_asc', label: 'Oldest saved' },
    { value: 'deadline_asc', label: 'Application deadline approaching' },
    { value: 'discovered_desc', label: 'Recently discovered' },
]

export default function SavedJobsPage() {
    const { savedJobs, removeBookmark } = useWorkspace()
    const { data, isLoading, isError, refetch } = useJobs()

    const [query, setQuery] = useState('')
    const [filter, setFilter] = useState<SavedJobsFilter>('all')
    const [sort, setSort] = useState<SavedJobsSort>('saved_desc')

    useEffect(() => {
        document.title = 'Saved Jobs — FirstApply'
        return () => {
            document.title = DEFAULT_DOCUMENT_TITLE
        }
    }, [])

    const allJobs = useMemo(() => data?.jobs ?? [], [data])

    const joined = useMemo(
        () => joinSavedJobsWithListings(savedJobs, allJobs),
        [savedJobs, allJobs],
    )

    const filteredAndSorted = useMemo(() => {
        const filtered = filterSavedJobs(joined, { query, filter })
        return sortSavedJobs(filtered, sort)
    }, [joined, query, filter, sort])

    return (
        <div className="space-y-6">
            <header>
                <h1 className="text-2xl font-bold tracking-tight text-brand sm:text-3xl">
                    Saved jobs
                </h1>
                <p className="mt-2 text-sm text-muted">
                    Keep track of opportunities you want to revisit. Expired or
                    closed listings remain visible so you never lose context.
                </p>
            </header>

            {/* Search & Sort controls */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-1 items-center gap-2.5 rounded-xl border border-border bg-white px-3.5 py-2 focus-within:border-brand">
                    <Search
                        size={16}
                        className="shrink-0 text-muted"
                        aria-hidden="true"
                    />
                    <input
                        type="search"
                        aria-label="Search saved jobs"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Search saved jobs..."
                        className="w-full bg-transparent text-sm outline-none"
                    />
                    {query && (
                        <button
                            type="button"
                            aria-label="Clear saved jobs search"
                            onClick={() => setQuery('')}
                            className="text-muted hover:text-brand"
                        >
                            <X size={14} aria-hidden="true" />
                        </button>
                    )}
                </div>

                <div className="flex items-center gap-2">
                    <label
                        htmlFor="saved-jobs-sort"
                        className="text-xs font-medium text-muted"
                    >
                        Sort by
                    </label>
                    <select
                        id="saved-jobs-sort"
                        value={sort}
                        onChange={(e) =>
                            setSort(e.target.value as SavedJobsSort)
                        }
                        className="rounded-xl border border-border bg-white px-3 py-2 text-xs font-medium text-brand outline-none focus:border-brand"
                    >
                        {SORT_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                                {opt.label}
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            {/* Filter pills */}
            <div
                role="group"
                aria-label="Filter saved jobs"
                className="flex flex-wrap gap-2"
            >
                {FILTER_OPTIONS.map((opt) => {
                    const isSelected = filter === opt.value
                    return (
                        <button
                            key={opt.value}
                            type="button"
                            aria-pressed={isSelected}
                            onClick={() => setFilter(opt.value)}
                            className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
                                isSelected
                                    ? 'border-brand bg-brand text-white'
                                    : 'border-border bg-white text-brand hover:border-neutral-400'
                            }`}
                        >
                            {opt.label}
                        </button>
                    )
                })}
            </div>

            <p className="text-xs text-muted">
                Showing{' '}
                <span className="font-semibold text-brand">
                    {filteredAndSorted.length}
                </span>{' '}
                of{' '}
                <span className="font-semibold text-brand">
                    {savedJobs.length}
                </span>{' '}
                saved {savedJobs.length === 1 ? 'job' : 'jobs'}
            </p>

            {isLoading && (
                <div
                    aria-busy="true"
                    className="h-48 animate-pulse rounded-2xl border border-border bg-background-soft"
                />
            )}

            {isError && (
                <div
                    role="alert"
                    className="rounded-2xl border border-border bg-background-soft p-8 text-center"
                >
                    <AlertCircle
                        size={24}
                        className="mx-auto text-brand"
                        aria-hidden="true"
                    />
                    <p className="mt-2 text-sm font-semibold text-brand">
                        Unable to load job details for saved items
                    </p>
                    <button
                        type="button"
                        onClick={() => {
                            void refetch()
                        }}
                        className="mt-4 rounded-xl bg-brand px-4 py-2 text-xs font-medium text-white"
                    >
                        Retry
                    </button>
                </div>
            )}

            {!isLoading && !isError && filteredAndSorted.length === 0 && (
                <div className="rounded-2xl border border-dashed border-border p-12 text-center">
                    <Bookmark
                        size={26}
                        className="mx-auto text-muted"
                        aria-hidden="true"
                    />
                    <h2 className="mt-3 text-base font-semibold text-brand">
                        {savedJobs.length === 0
                            ? 'No saved jobs yet'
                            : 'No saved jobs match your filters'}
                    </h2>
                    <p className="mt-1 text-xs text-muted">
                        {savedJobs.length === 0
                            ? 'Save opportunities while exploring jobs to keep them organized here.'
                            : 'Try clearing your search or switching the filter above.'}
                    </p>
                    {savedJobs.length === 0 ? (
                        <Link
                            to="/jobs"
                            className="mt-5 inline-flex items-center rounded-xl bg-brand px-5 py-2.5 text-xs font-semibold text-white hover:bg-neutral-800"
                        >
                            Explore jobs
                        </Link>
                    ) : (
                        <button
                            type="button"
                            onClick={() => {
                                setQuery('')
                                setFilter('all')
                            }}
                            className="mt-5 inline-flex items-center rounded-xl bg-brand px-5 py-2.5 text-xs font-semibold text-white hover:bg-neutral-800"
                        >
                            Reset filters
                        </button>
                    )}
                </div>
            )}

            {!isLoading && !isError && filteredAndSorted.length > 0 && (
                <div className="space-y-4">
                    {filteredAndSorted.map(({ record, job }) => {
                        if (!job) {
                            return (
                                <div
                                    key={record.id}
                                    className="flex items-center justify-between rounded-2xl border border-border bg-background-soft p-5"
                                >
                                    <div>
                                        <p className="text-sm font-semibold text-brand">
                                            Listing unavailable (ID: {record.jobId})
                                        </p>
                                        <p className="mt-1 text-xs text-muted">
                                            This job listing is no longer in the
                                            active dataset.
                                        </p>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            void removeBookmark(record.jobId)
                                        }}
                                        className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-white px-3 py-2 text-xs font-medium text-brand hover:border-neutral-400"
                                    >
                                        <Trash2 size={14} aria-hidden="true" />
                                        <span>Remove</span>
                                    </button>
                                </div>
                            )
                        }

                        const unavailable = isSavedJobUnavailable(job)

                        return (
                            <div key={record.id} className="space-y-2">
                                {unavailable && (
                                    <p className="text-xs font-medium text-muted">
                                        Status notice: This saved opportunity is{' '}
                                        {job.status === 'active'
                                            ? 'past its application deadline'
                                            : job.status}
                                        .
                                    </p>
                                )}
                                <JobCard job={job} />
                            </div>
                        )
                    })}
                </div>
            )}
        </div>
    )
}
