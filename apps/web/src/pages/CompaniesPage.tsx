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
import { JobsPagination, paginateJobs } from '../features/jobs'
import {
    CompanyCard,
    CompanyFilters,
    DEFAULT_COMPANIES_PAGE_SIZE,
    countActiveCompanyFilters,
    createDefaultCompaniesFilters,
    filterCompanies,
    getAvailableCompanyLocations,
    getAvailableIndustries,
    parseCompaniesSearchParams,
    serializeCompaniesSearchParams,
    sortCompanies,
    useCompaniesWithSummaries,
    type CompaniesDirectoryFilters,
    type CompanySortOption,
} from '../features/companies'

const DEFAULT_DOCUMENT_TITLE = 'FirstApply — Discover Early. Apply Early.'

const SORT_OPTIONS: Array<{ value: CompanySortOption; label: string }> = [
    { value: 'name_asc', label: 'Company name (A–Z)' },
    { value: 'name_desc', label: 'Company name (Z–A)' },
    { value: 'most_listings', label: 'Most available listings on FirstApply' },
    { value: 'recent_opportunities', label: 'Recently discovered opportunities' },
]

export default function CompaniesPage() {
    const [searchParams, setSearchParams] = useSearchParams()
    const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState(false)
    const mobileFilterButtonRef = useRef<HTMLButtonElement | null>(null)
    const mobileDrawerCloseRef = useRef<HTMLButtonElement | null>(null)

    const { summaries, companies, isDemoMode, isLoading, isError, refetch } =
        useCompaniesWithSummaries()

    useEffect(() => {
        document.title = 'Discover Companies — FirstApply'
        return () => {
            document.title = DEFAULT_DOCUMENT_TITLE
        }
    }, [])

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
        () => parseCompaniesSearchParams(searchParams),
        [searchParams],
    )

    const availableIndustries = useMemo(
        () => getAvailableIndustries(companies),
        [companies],
    )
    const availableLocations = useMemo(
        () => getAvailableCompanyLocations(companies),
        [companies],
    )

    const filteredAndSorted = useMemo(() => {
        const filtered = filterCompanies(summaries, filters)
        return sortCompanies(filtered, filters.sort)
    }, [summaries, filters])

    const pagination = useMemo(
        () =>
            paginateJobs(
                filteredAndSorted,
                filters.page,
                DEFAULT_COMPANIES_PAGE_SIZE,
            ),
        [filteredAndSorted, filters.page],
    )

    const activeFilterCount = useMemo(
        () => countActiveCompanyFilters(filters),
        [filters],
    )

    function updateFilters(
        updater: (prev: CompaniesDirectoryFilters) => CompaniesDirectoryFilters,
        options?: { replace?: boolean },
    ) {
        const next = updater(filters)
        setSearchParams(serializeCompaniesSearchParams(next), {
            replace: options?.replace ?? true,
        })
    }

    function handleClearAll() {
        const defaults = createDefaultCompaniesFilters()
        defaults.sort = filters.sort
        setSearchParams(serializeCompaniesSearchParams(defaults), {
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
            <div className="max-w-2xl">
                <h1 className="text-3xl font-bold tracking-tight text-brand sm:text-4xl">
                    Discover companies
                </h1>
                <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
                    Explore startups, global companies and their latest
                    available opportunities.
                </p>
            </div>

            {isDemoMode && companies.length > 0 && (
                <div
                    role="note"
                    className="mt-6 rounded-xl border border-border bg-background-soft px-4 py-3 text-xs text-muted"
                >
                    <span className="font-semibold text-brand">
                        Development preview:
                    </span>{' '}
                    Showing fictional demonstration company profiles and counts
                    for local testing. Demonstration records are excluded from
                    production builds.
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
                        aria-label="Search companies by name, industry, headquarters, country, or description"
                        value={filters.query}
                        onChange={(event) =>
                            updateFilters((prev) => ({
                                ...prev,
                                query: event.target.value,
                                page: 1,
                            }))
                        }
                        placeholder="Search company name, industry, or location"
                        className="w-full bg-transparent text-sm outline-none"
                    />
                    {filters.query && (
                        <button
                            type="button"
                            aria-label="Clear company search"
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
                    aria-controls="mobile-company-filters-dialog"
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

            <div className="mt-8 flex flex-col gap-8 lg:flex-row lg:items-start">
                <aside
                    aria-label="Company filters"
                    className="hidden rounded-2xl border border-border bg-white p-6 lg:block lg:w-72 lg:shrink-0"
                >
                    <CompanyFilters
                        filters={filters}
                        availableIndustries={availableIndustries}
                        availableLocations={availableLocations}
                        activeFilterCount={activeFilterCount}
                        onUpdateFilters={(updater) => updateFilters(updater)}
                        onClearAll={handleClearAll}
                    />
                </aside>

                <section
                    aria-label="Company directory results"
                    className="min-w-0 flex-1 space-y-5"
                >
                    <div className="flex flex-col gap-3 border-b border-border pb-4 sm:flex-row sm:items-center sm:justify-between">
                        <p aria-live="polite" className="text-sm text-muted">
                            {isLoading ? (
                                'Loading companies...'
                            ) : (
                                <>
                                    <span className="font-semibold text-brand">
                                        {pagination.totalCount}
                                    </span>{' '}
                                    {pagination.totalCount === 1
                                        ? 'company'
                                        : 'companies'}{' '}
                                    found
                                </>
                            )}
                        </p>

                        <div className="flex items-center gap-2.5">
                            <label
                                htmlFor="companies-sort"
                                className="text-xs font-medium text-muted"
                            >
                                Sort by
                            </label>
                            <select
                                id="companies-sort"
                                value={filters.sort}
                                onChange={(event) =>
                                    updateFilters((prev) => ({
                                        ...prev,
                                        sort: event.target
                                            .value as CompanySortOption,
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

                    {isLoading && (
                        <div
                            aria-busy="true"
                            aria-label="Loading companies"
                            className="grid grid-cols-1 gap-5 md:grid-cols-2"
                        >
                            {[1, 2, 3, 4].map((item) => (
                                <div
                                    key={item}
                                    className="h-56 animate-pulse rounded-2xl border border-border bg-background-soft p-6"
                                />
                            ))}
                        </div>
                    )}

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
                                Unable to load companies
                            </h2>
                            <p className="mt-1 text-sm text-muted">
                                Something went wrong while retrieving company
                                profiles. Please try again.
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
                                            No matching companies found
                                        </h2>
                                        <p className="mt-1 text-sm text-muted">
                                            Try adjusting your search keywords
                                            or clearing active filters.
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
                                            No company profiles available yet
                                        </h2>
                                        <p className="mt-1 text-sm text-muted">
                                            Company profiles will appear here
                                            once real company and job data are
                                            connected.
                                        </p>
                                    </>
                                )}
                            </div>
                        )}

                    {!isLoading &&
                        !isError &&
                        pagination.items.length > 0 && (
                            <>
                                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                                    {pagination.items.map((summary) => (
                                        <CompanyCard
                                            key={summary.company.id}
                                            summary={summary}
                                        />
                                    ))}
                                </div>

                                <JobsPagination
                                    page={pagination.page}
                                    totalPages={pagination.totalPages}
                                    totalCount={pagination.totalCount}
                                    startIndex={pagination.startIndex}
                                    endIndex={pagination.endIndex}
                                    onPageChange={handlePageChange}
                                    itemLabelSingular="company"
                                    itemLabelPlural="companies"
                                />
                            </>
                        )}
                </section>
            </div>

            {isMobileFiltersOpen && (
                <div
                    id="mobile-company-filters-dialog"
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="mobile-company-filters-title"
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
                                id="mobile-company-filters-title"
                                className="text-base font-bold text-brand"
                            >
                                Filter companies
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
                            <CompanyFilters
                                filters={filters}
                                availableIndustries={availableIndustries}
                                availableLocations={availableLocations}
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
