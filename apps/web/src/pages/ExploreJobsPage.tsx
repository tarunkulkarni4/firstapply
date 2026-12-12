import { useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
    AlertCircle,
    RotateCcw,
    Search,
    SearchX,
    SlidersHorizontal,
    X,
} from 'lucide-react'
import {
    ActiveFilterChips,
    DEFAULT_PAGE_SIZE,
    ExploreFilterPanel,
    JobCard,
    JobsPagination,
    countActiveFilters,
    createDefaultExploreFilters,
    filterExploreJobs,
    getAvailableLocations,
    getAvailableSources,
    paginateJobs,
    parseExploreSearchParams,
    serializeExploreSearchParams,
    sortExploreJobs,
    useJobs,
    type ExploreJobsFilters,
    type JobSortOption,
} from '../features/jobs'
import { useCompanyById } from '../features/companies'

const DEFAULT_DOCUMENT_TITLE = 'FirstApply — Discover Early. Apply Early.'

const SORT_OPTIONS: Array<{ value: JobSortOption; label: string }> = [
    { value: 'discovered', label: 'Recently discovered' },
    { value: 'posted_desc', label: 'Recently posted' },
    { value: 'posted_asc', label: 'Oldest posted' },
    { value: 'deadline_asc', label: 'Application deadline approaching' },
]

export default function ExploreJobsPage() {
    const [searchParams, setSearchParams] = useSearchParams()
    const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState(false)
    const mobileFilterButtonRef = useRef<HTMLButtonElement | null>(null)
    const mobileDrawerCloseRef = useRef<HTMLButtonElement | null>(null)

    const { data, isLoading, isError, refetch } = useJobs()

    useEffect(() => {
        document.title = 'Explore Jobs — FirstApply'
        return () => {
            document.title = DEFAULT_DOCUMENT_TITLE
        }
    }, [])

    // Escape key & focus management for accessible mobile filter dialog
    useEffect(() => {
        if (!isMobileFiltersOpen) {
            return
        }

        mobileDrawerCloseRef.current?.focus()

        function handleKeyDown(event: KeyboardEvent) {
            if (event.key === 'Escape') {
                setIsMobileFiltersOpen(false)
                mobileFilterButtonRef.current?.focus()
            }
        }

        window.addEventListener('keydown', handleKeyDown)
        return () => {
            window.removeEventListener('keydown', handleKeyDown)
        }
    }, [isMobileFiltersOpen])

    const filters = useMemo(
        () => parseExploreSearchParams(searchParams),
        [searchParams],
    )

    const companyQuery = useCompanyById(filters.companyId ?? undefined)
    const selectedCompanyName = companyQuery.data?.company?.name ?? null

    const allJobs = useMemo(() => data?.jobs ?? [], [data])
    const isDemoMode = data?.isDemoMode ?? false

    const availableLocations = useMemo(
        () => getAvailableLocations(allJobs),
        [allJobs],
    )
    const availableSources = useMemo(
        () => getAvailableSources(allJobs),
        [allJobs],
    )

    const filteredAndSortedJobs = useMemo(() => {
        const filtered = filterExploreJobs(allJobs, filters)
        return sortExploreJobs(filtered, filters.sort)
    }, [allJobs, filters])

    const pagination = useMemo(
        () =>
            paginateJobs(
                filteredAndSortedJobs,
                filters.page,
                DEFAULT_PAGE_SIZE,
            ),
        [filteredAndSortedJobs, filters.page],
    )

    const activeFilterCount = useMemo(
        () => countActiveFilters(filters),
        [filters],
    )

    function updateFilters(
        updater: (prev: ExploreJobsFilters) => ExploreJobsFilters,
        options?: { replace?: boolean },
    ) {
        const next = updater(filters)
        const nextParams = serializeExploreSearchParams(next)
        setSearchParams(nextParams, { replace: options?.replace ?? true })
    }

    function handleClearAll() {
        const defaults = createDefaultExploreFilters()
        defaults.sort = filters.sort
        setSearchParams(serializeExploreSearchParams(defaults), {
            replace: true,
        })
    }

    function handlePageChange(nextPage: number) {
        updateFilters(
            (prev) => ({ ...prev, page: Math.max(1, nextPage) }),
            { replace: false },
        )
        window.scrollTo({ top: 0, behavior: 'smooth' })
    }

    function closeMobileDrawer() {
        setIsMobileFiltersOpen(false)
        mobileFilterButtonRef.current?.focus()
    }

    return (
        <main className="mx-auto max-w-7xl px-5 py-12 sm:px-8 sm:py-16">
            {/* Header */}
            <div className="max-w-2xl">
                <h1 className="text-3xl font-bold tracking-tight text-brand sm:text-4xl">
                    Explore opportunities
                </h1>
                <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
                    Search and filter newly discovered openings, compare posting
                    and discovery times, and apply directly through original
                    application links.
                </p>
            </div>

            {isDemoMode && allJobs.length > 0 && (
                <div
                    role="note"
                    className="mt-6 rounded-xl border border-border bg-background-soft px-4 py-3 text-xs text-muted"
                >
                    <span className="font-semibold text-brand">
                        Development preview:
                    </span>{' '}
                    Showing fictional demonstration records for local testing.
                    Application links are disabled and demonstration jobs are
                    excluded from production builds.
                </div>
            )}

            {/* Search bar + Mobile filter trigger */}
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                <div className="flex flex-1 items-center gap-3 rounded-xl border border-border bg-white px-4 py-2.5 focus-within:border-brand">
                    <Search
                        size={18}
                        className="shrink-0 text-muted"
                        aria-hidden="true"
                    />
                    <input
                        type="search"
                        aria-label="Search jobs by title, company, skill, location, or description"
                        value={filters.query}
                        onChange={(event) =>
                            updateFilters((prev) => ({
                                ...prev,
                                query: event.target.value,
                                page: 1,
                            }))
                        }
                        placeholder="Search job title, company, skill, or location"
                        className="w-full bg-transparent text-sm outline-none"
                    />
                    {filters.query && (
                        <button
                            type="button"
                            aria-label="Clear search query"
                            onClick={() =>
                                updateFilters((prev) => ({
                                    ...prev,
                                    query: '',
                                    page: 1,
                                }))
                            }
                            className="rounded-full p-1 text-muted transition-colors hover:text-brand"
                        >
                            <X size={15} aria-hidden="true" />
                        </button>
                    )}
                </div>

                <button
                    ref={mobileFilterButtonRef}
                    type="button"
                    onClick={() => setIsMobileFiltersOpen(true)}
                    aria-expanded={isMobileFiltersOpen}
                    aria-controls="mobile-filters-dialog"
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-border bg-white px-4 py-3 text-sm font-medium text-brand transition-colors hover:border-neutral-400 lg:hidden"
                >
                    <SlidersHorizontal size={16} aria-hidden="true" />
                    <span>Filters</span>
                    {activeFilterCount > 0 && (
                        <span className="rounded-full bg-brand px-2 py-0.5 text-xs font-semibold text-white">
                            {activeFilterCount}
                        </span>
                    )}
                </button>
            </div>

            {/* Desktop layout: Sidebar + Main results */}
            <div className="mt-8 flex flex-col gap-8 lg:flex-row lg:items-start">
                <aside
                    aria-label="Job filters"
                    className="hidden rounded-2xl border border-border bg-white p-6 lg:block lg:w-72 lg:shrink-0"
                >
                    <ExploreFilterPanel
                        filters={filters}
                        availableLocations={availableLocations}
                        availableSources={availableSources}
                        activeFilterCount={activeFilterCount}
                        onUpdateFilters={(updater) => updateFilters(updater)}
                        onClearAll={handleClearAll}
                    />
                </aside>

                <section
                    aria-label="Search results"
                    className="min-w-0 flex-1 space-y-5"
                >
                    {/* Active filter chips */}
                    <ActiveFilterChips
                        filters={filters}
                        companyName={selectedCompanyName}
                        onUpdateFilters={(updater) => updateFilters(updater)}
                        onClearAll={handleClearAll}
                    />

                    {/* Results count & Sort bar */}
                    <div className="flex flex-col gap-3 border-b border-border pb-4 sm:flex-row sm:items-center sm:justify-between">
                        <p
                            aria-live="polite"
                            className="text-sm text-muted"
                        >
                            {isLoading ? (
                                'Loading opportunities...'
                            ) : (
                                <>
                                    <span className="font-semibold text-brand">
                                        {pagination.totalCount}
                                    </span>{' '}
                                    {pagination.totalCount === 1
                                        ? 'opportunity'
                                        : 'opportunities'}{' '}
                                    found
                                </>
                            )}
                        </p>

                        <div className="flex items-center gap-2.5">
                            <label
                                htmlFor="explore-jobs-sort"
                                className="text-xs font-medium text-muted"
                            >
                                Sort by
                            </label>
                            <select
                                id="explore-jobs-sort"
                                value={filters.sort}
                                onChange={(event) =>
                                    updateFilters((prev) => ({
                                        ...prev,
                                        sort: event.target
                                            .value as JobSortOption,
                                        page: 1,
                                    }))
                                }
                                className="rounded-xl border border-border bg-white px-3 py-2 text-xs font-medium text-brand outline-none focus:border-brand sm:text-sm"
                            >
                                {SORT_OPTIONS.map((opt) => (
                                    <option key={opt.value} value={opt.value}>
                                        {opt.label}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    {/* Loading state */}
                    {isLoading && (
                        <div
                            aria-busy="true"
                            aria-label="Loading job opportunities"
                            className="grid grid-cols-1 gap-5"
                        >
                            {[1, 2, 3, 4].map((item) => (
                                <div
                                    key={item}
                                    className="h-56 animate-pulse rounded-2xl border border-border bg-background-soft p-6"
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
                            <h2 className="mt-3 text-base font-semibold text-brand">
                                Unable to load opportunities
                            </h2>
                            <p className="mt-1 text-sm text-muted">
                                Something went wrong while retrieving job
                                listings. Please try again.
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
                    {!isLoading &&
                        !isError &&
                        pagination.items.length === 0 && (
                            <div className="rounded-2xl border border-dashed border-border p-12 text-center">
                                <SearchX
                                    size={28}
                                    className="mx-auto text-muted"
                                    aria-hidden="true"
                                />

                                {activeFilterCount > 0 ? (
                                    <>
                                        <h2 className="mt-3 text-base font-semibold text-brand">
                                            No matching jobs found
                                        </h2>
                                        <p className="mt-1 text-sm text-muted">
                                            Try broadening your search keywords
                                            or clearing one or more filters.
                                        </p>
                                        <button
                                            type="button"
                                            onClick={handleClearAll}
                                            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-brand px-5 py-2.5 text-sm font-medium text-white hover:bg-neutral-800"
                                        >
                                            <RotateCcw
                                                size={15}
                                                aria-hidden="true"
                                            />
                                            <span>Clear all filters</span>
                                        </button>
                                    </>
                                ) : (
                                    <>
                                        <h2 className="mt-3 text-base font-semibold text-brand">
                                            No live opportunities available yet
                                        </h2>
                                        <p className="mt-1 text-sm text-muted">
                                            Job listings will appear here once
                                            the collection engine is connected.
                                        </p>
                                    </>
                                )}
                            </div>
                        )}

                    {/* Results list */}
                    {!isLoading &&
                        !isError &&
                        pagination.items.length > 0 && (
                            <>
                                <div className="grid grid-cols-1 gap-5">
                                    {pagination.items.map((job) => (
                                        <JobCard key={job.id} job={job} />
                                    ))}
                                </div>

                                <JobsPagination
                                    page={pagination.page}
                                    totalPages={pagination.totalPages}
                                    totalCount={pagination.totalCount}
                                    startIndex={pagination.startIndex}
                                    endIndex={pagination.endIndex}
                                    onPageChange={handlePageChange}
                                />
                            </>
                        )}
                </section>
            </div>

            {/* Mobile Filter Drawer / Dialog */}
            {isMobileFiltersOpen && (
                <div
                    id="mobile-filters-dialog"
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="mobile-filters-title"
                    className="fixed inset-0 z-50 flex justify-end bg-black/40 lg:hidden"
                    onClick={(event) => {
                        if (event.target === event.currentTarget) {
                            closeMobileDrawer()
                        }
                    }}
                >
                    <div className="flex h-full w-full max-w-sm flex-col bg-white shadow-xl">
                        <div className="flex items-center justify-between border-b border-border px-5 py-4">
                            <h2
                                id="mobile-filters-title"
                                className="text-base font-bold text-brand"
                            >
                                Filter opportunities
                            </h2>
                            <button
                                ref={mobileDrawerCloseRef}
                                type="button"
                                onClick={closeMobileDrawer}
                                aria-label="Close filters"
                                className="rounded-lg p-1.5 text-muted hover:text-brand"
                            >
                                <X size={20} aria-hidden="true" />
                            </button>
                        </div>

                        <div className="flex-1 overflow-y-auto px-5 py-5">
                            <ExploreFilterPanel
                                filters={filters}
                                availableLocations={availableLocations}
                                availableSources={availableSources}
                                activeFilterCount={activeFilterCount}
                                onUpdateFilters={(updater) =>
                                    updateFilters(updater)
                                }
                                onClearAll={handleClearAll}
                            />
                        </div>

                        <div className="flex items-center gap-3 border-t border-border bg-white px-5 py-4">
                            <button
                                type="button"
                                onClick={handleClearAll}
                                className="flex-1 rounded-xl border border-border px-4 py-2.5 text-sm font-medium text-brand hover:border-neutral-400"
                            >
                                Clear all
                            </button>
                            <button
                                type="button"
                                onClick={closeMobileDrawer}
                                className="flex-1 rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white hover:bg-neutral-800"
                            >
                                Apply filters ({pagination.totalCount})
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </main>
    )
}
