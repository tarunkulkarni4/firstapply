import { useMemo, useState } from 'react'
import { RotateCcw } from 'lucide-react'
import type {
    CompanyTypeFilterOption,
    DeadlineFilterOption,
    DiscoveredWithinFilter,
    EmploymentTypeFilterOption,
    ExploreJobsFilters,
    ExperienceFilterOption,
    JobStatusFilterOption,
    PostedWithinFilter,
    SalaryFilterOption,
    WorkModeFilterOption,
} from '../types/job.types'

interface ExploreFilterPanelProps {
    filters: ExploreJobsFilters
    availableLocations: string[]
    availableSources: string[]
    activeFilterCount: number
    onUpdateFilters: (
        updater: (prev: ExploreJobsFilters) => ExploreJobsFilters,
    ) => void
    onClearAll: () => void
}

const POSTED_WITHIN_OPTIONS: Array<{
    value: PostedWithinFilter
    label: string
}> = [
    { value: 'any', label: 'Any time' },
    { value: '1h', label: 'Past hour' },
    { value: '24h', label: 'Past 24 hours' },
    { value: '3d', label: 'Past 3 days' },
    { value: '7d', label: 'Past 7 days' },
    { value: '30d', label: 'Past 30 days' },
]

const DISCOVERED_WITHIN_OPTIONS: Array<{
    value: DiscoveredWithinFilter
    label: string
}> = [
    { value: 'any', label: 'Any time' },
    { value: '1h', label: 'Past hour' },
    { value: '24h', label: 'Past 24 hours' },
    { value: '7d', label: 'Past 7 days' },
]

const EXPERIENCE_OPTIONS: Array<{
    value: ExperienceFilterOption
    label: string
}> = [
    { value: 'freshers', label: 'Freshers' },
    { value: '0_1', label: '0–1 years' },
    { value: '1_3', label: '1–3 years' },
    { value: '3_5', label: '3–5 years' },
    { value: '5_plus', label: '5+ years' },
    { value: 'not_mentioned', label: 'Not mentioned' },
]

const WORK_MODE_OPTIONS: Array<{
    value: WorkModeFilterOption
    label: string
}> = [
    { value: 'remote', label: 'Remote' },
    { value: 'hybrid', label: 'Hybrid' },
    { value: 'onsite', label: 'Onsite' },
    { value: 'not_mentioned', label: 'Not mentioned' },
]

const EMPLOYMENT_TYPE_OPTIONS: Array<{
    value: EmploymentTypeFilterOption
    label: string
}> = [
    { value: 'full_time', label: 'Full-time' },
    { value: 'part_time', label: 'Part-time' },
    { value: 'internship', label: 'Internship' },
    { value: 'contract', label: 'Contract' },
    { value: 'freelance', label: 'Freelance' },
    { value: 'apprenticeship', label: 'Apprenticeship' },
]

const COMPANY_TYPE_OPTIONS: Array<{
    value: CompanyTypeFilterOption
    label: string
}> = [
    { value: 'startup', label: 'Startup' },
    { value: 'mnc', label: 'MNC' },
    { value: 'other', label: 'Other' },
    { value: 'not_mentioned', label: 'Not mentioned' },
]

const SALARY_OPTIONS: Array<{ value: SalaryFilterOption; label: string }> = [
    { value: 'any', label: 'Any salary' },
    { value: 'disclosed', label: 'Salary disclosed' },
    { value: 'not_disclosed', label: 'Salary not disclosed' },
]

const DEADLINE_OPTIONS: Array<{
    value: DeadlineFilterOption
    label: string
}> = [
    { value: 'any', label: 'Any deadline' },
    { value: '24h', label: 'Closing within 24 hours' },
    { value: '72h', label: 'Closing within 72 hours' },
    { value: '7d', label: 'Closing within 7 days' },
    { value: 'not_mentioned', label: 'Deadline not mentioned' },
]

const STATUS_OPTIONS: Array<{ value: JobStatusFilterOption; label: string }> = [
    { value: 'active', label: 'Active' },
    { value: 'unverified', label: 'Unverified' },
]

function toggleArrayItem<T extends string>(items: T[], value: T): T[] {
    return items.includes(value)
        ? items.filter((item) => item !== value)
        : [...items, value]
}

export default function ExploreFilterPanel({
    filters,
    availableLocations,
    availableSources,
    activeFilterCount,
    onUpdateFilters,
    onClearAll,
}: ExploreFilterPanelProps) {
    const [locationSearch, setLocationSearch] = useState('')

    const visibleLocations = useMemo(() => {
        const q = locationSearch.trim().toLowerCase()
        if (!q) {
            return availableLocations
        }
        return availableLocations.filter((loc) => loc.toLowerCase().includes(q))
    }, [availableLocations, locationSearch])

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between border-b border-border pb-4">
                <h2 className="text-sm font-bold uppercase tracking-wider text-brand">
                    Filters
                    {activeFilterCount > 0 && (
                        <span className="ml-2 rounded-full bg-brand px-2 py-0.5 text-[11px] font-semibold text-white">
                            {activeFilterCount}
                        </span>
                    )}
                </h2>

                {activeFilterCount > 0 && (
                    <button
                        type="button"
                        onClick={onClearAll}
                        className="inline-flex items-center gap-1 text-xs font-medium text-muted transition-colors hover:text-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                    >
                        <RotateCcw size={12} aria-hidden="true" />
                        <span>Clear all</span>
                    </button>
                )}
            </div>

            {/* Original posting date */}
            <fieldset className="space-y-2">
                <legend className="text-xs font-semibold text-brand">
                    Original posting date
                </legend>
                <div className="space-y-1.5">
                    {POSTED_WITHIN_OPTIONS.map((opt) => (
                        <label
                            key={opt.value}
                            className="flex cursor-pointer items-center gap-2.5 text-xs text-neutral-700"
                        >
                            <input
                                type="radio"
                                name="postedWithin"
                                value={opt.value}
                                checked={filters.postedWithin === opt.value}
                                onChange={() =>
                                    onUpdateFilters((prev) => ({
                                        ...prev,
                                        postedWithin: opt.value,
                                        page: 1,
                                    }))
                                }
                                className="accent-brand"
                            />
                            <span>{opt.label}</span>
                        </label>
                    ))}
                </div>
            </fieldset>

            {/* First discovered */}
            <fieldset className="space-y-2 border-t border-border pt-4">
                <legend className="text-xs font-semibold text-brand">
                    First discovered
                </legend>
                <div className="space-y-1.5">
                    {DISCOVERED_WITHIN_OPTIONS.map((opt) => (
                        <label
                            key={opt.value}
                            className="flex cursor-pointer items-center gap-2.5 text-xs text-neutral-700"
                        >
                            <input
                                type="radio"
                                name="discoveredWithin"
                                value={opt.value}
                                checked={filters.discoveredWithin === opt.value}
                                onChange={() =>
                                    onUpdateFilters((prev) => ({
                                        ...prev,
                                        discoveredWithin: opt.value,
                                        page: 1,
                                    }))
                                }
                                className="accent-brand"
                            />
                            <span>{opt.label}</span>
                        </label>
                    ))}
                </div>
            </fieldset>

            {/* Experience */}
            <fieldset className="space-y-2 border-t border-border pt-4">
                <legend className="text-xs font-semibold text-brand">
                    Experience
                </legend>
                <div className="space-y-1.5">
                    {EXPERIENCE_OPTIONS.map((opt) => (
                        <label
                            key={opt.value}
                            className="flex cursor-pointer items-center gap-2.5 text-xs text-neutral-700"
                        >
                            <input
                                type="checkbox"
                                checked={filters.experience.includes(opt.value)}
                                onChange={() =>
                                    onUpdateFilters((prev) => ({
                                        ...prev,
                                        experience: toggleArrayItem(
                                            prev.experience,
                                            opt.value,
                                        ),
                                        page: 1,
                                    }))
                                }
                                className="accent-brand"
                            />
                            <span>{opt.label}</span>
                        </label>
                    ))}
                </div>
            </fieldset>

            {/* Work mode */}
            <fieldset className="space-y-2 border-t border-border pt-4">
                <legend className="text-xs font-semibold text-brand">
                    Work mode
                </legend>
                <div className="space-y-1.5">
                    {WORK_MODE_OPTIONS.map((opt) => (
                        <label
                            key={opt.value}
                            className="flex cursor-pointer items-center gap-2.5 text-xs text-neutral-700"
                        >
                            <input
                                type="checkbox"
                                checked={filters.workModes.includes(opt.value)}
                                onChange={() =>
                                    onUpdateFilters((prev) => ({
                                        ...prev,
                                        workModes: toggleArrayItem(
                                            prev.workModes,
                                            opt.value,
                                        ),
                                        page: 1,
                                    }))
                                }
                                className="accent-brand"
                            />
                            <span>{opt.label}</span>
                        </label>
                    ))}
                </div>
            </fieldset>

            {/* Employment type */}
            <fieldset className="space-y-2 border-t border-border pt-4">
                <legend className="text-xs font-semibold text-brand">
                    Employment type
                </legend>
                <div className="space-y-1.5">
                    {EMPLOYMENT_TYPE_OPTIONS.map((opt) => (
                        <label
                            key={opt.value}
                            className="flex cursor-pointer items-center gap-2.5 text-xs text-neutral-700"
                        >
                            <input
                                type="checkbox"
                                checked={filters.employmentTypes.includes(
                                    opt.value,
                                )}
                                onChange={() =>
                                    onUpdateFilters((prev) => ({
                                        ...prev,
                                        employmentTypes: toggleArrayItem(
                                            prev.employmentTypes,
                                            opt.value,
                                        ),
                                        page: 1,
                                    }))
                                }
                                className="accent-brand"
                            />
                            <span>{opt.label}</span>
                        </label>
                    ))}
                </div>
            </fieldset>

            {/* Location */}
            <fieldset className="space-y-2 border-t border-border pt-4">
                <legend className="text-xs font-semibold text-brand">
                    Location
                </legend>
                {availableLocations.length > 0 ? (
                    <>
                        {availableLocations.length > 4 && (
                            <input
                                type="search"
                                aria-label="Filter available locations"
                                value={locationSearch}
                                onChange={(e) =>
                                    setLocationSearch(e.target.value)
                                }
                                placeholder="Filter locations..."
                                className="w-full rounded-lg border border-border bg-white px-2.5 py-1.5 text-xs outline-none focus:border-brand"
                            />
                        )}
                        <div className="max-h-40 space-y-1.5 overflow-y-auto pr-1">
                            {visibleLocations.length > 0 ? (
                                visibleLocations.map((loc) => (
                                    <label
                                        key={loc}
                                        className="flex cursor-pointer items-center gap-2.5 text-xs text-neutral-700"
                                    >
                                        <input
                                            type="checkbox"
                                            checked={filters.locations.includes(
                                                loc,
                                            )}
                                            onChange={() =>
                                                onUpdateFilters((prev) => ({
                                                    ...prev,
                                                    locations: toggleArrayItem(
                                                        prev.locations,
                                                        loc,
                                                    ),
                                                    page: 1,
                                                }))
                                            }
                                            className="accent-brand"
                                        />
                                        <span className="truncate">{loc}</span>
                                    </label>
                                ))
                            ) : (
                                <p className="text-xs text-muted">
                                    No matching locations.
                                </p>
                            )}
                        </div>
                    </>
                ) : (
                    <p className="text-xs text-muted">
                        No locations available yet.
                    </p>
                )}
            </fieldset>

            {/* Company type */}
            <fieldset className="space-y-2 border-t border-border pt-4">
                <legend className="text-xs font-semibold text-brand">
                    Company type
                </legend>
                <div className="space-y-1.5">
                    {COMPANY_TYPE_OPTIONS.map((opt) => (
                        <label
                            key={opt.value}
                            className="flex cursor-pointer items-center gap-2.5 text-xs text-neutral-700"
                        >
                            <input
                                type="checkbox"
                                checked={filters.companyTypes.includes(
                                    opt.value,
                                )}
                                onChange={() =>
                                    onUpdateFilters((prev) => ({
                                        ...prev,
                                        companyTypes: toggleArrayItem(
                                            prev.companyTypes,
                                            opt.value,
                                        ),
                                        page: 1,
                                    }))
                                }
                                className="accent-brand"
                            />
                            <span>{opt.label}</span>
                        </label>
                    ))}
                </div>
            </fieldset>

            {/* Job source */}
            <fieldset className="space-y-2 border-t border-border pt-4">
                <legend className="text-xs font-semibold text-brand">
                    Job source
                </legend>
                {availableSources.length > 0 ? (
                    <div className="space-y-1.5">
                        {availableSources.map((source) => (
                            <label
                                key={source}
                                className="flex cursor-pointer items-center gap-2.5 text-xs text-neutral-700"
                            >
                                <input
                                    type="checkbox"
                                    checked={filters.sources.includes(source)}
                                    onChange={() =>
                                        onUpdateFilters((prev) => ({
                                            ...prev,
                                            sources: toggleArrayItem(
                                                prev.sources,
                                                source,
                                            ),
                                            page: 1,
                                        }))
                                    }
                                    className="accent-brand"
                                />
                                <span>{source}</span>
                            </label>
                        ))}
                    </div>
                ) : (
                    <p className="text-xs text-muted">
                        No active sources yet.
                    </p>
                )}
            </fieldset>

            {/* Salary */}
            <fieldset className="space-y-2 border-t border-border pt-4">
                <legend className="text-xs font-semibold text-brand">
                    Salary
                </legend>
                <div className="space-y-1.5">
                    {SALARY_OPTIONS.map((opt) => (
                        <label
                            key={opt.value}
                            className="flex cursor-pointer items-center gap-2.5 text-xs text-neutral-700"
                        >
                            <input
                                type="radio"
                                name="salary"
                                value={opt.value}
                                checked={filters.salary === opt.value}
                                onChange={() =>
                                    onUpdateFilters((prev) => ({
                                        ...prev,
                                        salary: opt.value,
                                        page: 1,
                                    }))
                                }
                                className="accent-brand"
                            />
                            <span>{opt.label}</span>
                        </label>
                    ))}
                </div>
            </fieldset>

            {/* Application deadline */}
            <fieldset className="space-y-2 border-t border-border pt-4">
                <legend className="text-xs font-semibold text-brand">
                    Application deadline
                </legend>
                <div className="space-y-1.5">
                    {DEADLINE_OPTIONS.map((opt) => (
                        <label
                            key={opt.value}
                            className="flex cursor-pointer items-center gap-2.5 text-xs text-neutral-700"
                        >
                            <input
                                type="radio"
                                name="deadline"
                                value={opt.value}
                                checked={filters.deadline === opt.value}
                                onChange={() =>
                                    onUpdateFilters((prev) => ({
                                        ...prev,
                                        deadline: opt.value,
                                        page: 1,
                                    }))
                                }
                                className="accent-brand"
                            />
                            <span>{opt.label}</span>
                        </label>
                    ))}
                </div>
            </fieldset>

            {/* Job status */}
            <fieldset className="space-y-2 border-t border-border pt-4">
                <legend className="text-xs font-semibold text-brand">
                    Job status
                </legend>
                <div className="space-y-1.5">
                    {STATUS_OPTIONS.map((opt) => (
                        <label
                            key={opt.value}
                            className="flex cursor-pointer items-center gap-2.5 text-xs text-neutral-700"
                        >
                            <input
                                type="checkbox"
                                checked={filters.statuses.includes(opt.value)}
                                onChange={() =>
                                    onUpdateFilters((prev) => ({
                                        ...prev,
                                        statuses: toggleArrayItem(
                                            prev.statuses,
                                            opt.value,
                                        ),
                                        page: 1,
                                    }))
                                }
                                className="accent-brand"
                            />
                            <span>{opt.label}</span>
                        </label>
                    ))}

                    {import.meta.env.DEV && (
                        <label className="mt-2 flex cursor-pointer items-center gap-2.5 pt-1 text-xs text-muted">
                            <input
                                type="checkbox"
                                checked={filters.includeClosedOrExpired}
                                onChange={(e) =>
                                    onUpdateFilters((prev) => ({
                                        ...prev,
                                        includeClosedOrExpired: e.target.checked,
                                        page: 1,
                                    }))
                                }
                                className="accent-brand"
                            />
                            <span>Include closed/expired (Dev)</span>
                        </label>
                    )}
                </div>
            </fieldset>
        </div>
    )
}
