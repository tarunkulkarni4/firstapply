import { RotateCcw } from 'lucide-react'
import type {
    CompaniesDirectoryFilters,
    CompanyCategoryFilter,
    CompanyHiringFilter,
} from '../types/company.types'

interface CompanyFiltersProps {
    filters: CompaniesDirectoryFilters
    availableIndustries: string[]
    availableLocations: string[]
    activeFilterCount: number
    onUpdateFilters: (
        updater: (prev: CompaniesDirectoryFilters) => CompaniesDirectoryFilters,
    ) => void
    onClearAll: () => void
}

const CATEGORY_OPTIONS: Array<{
    value: CompanyCategoryFilter
    label: string
}> = [
    { value: 'all', label: 'All companies' },
    { value: 'startup', label: 'Startups' },
    { value: 'mnc', label: 'MNCs' },
    { value: 'other', label: 'Other companies' },
]

const HIRING_OPTIONS: Array<{ value: CompanyHiringFilter; label: string }> = [
    { value: 'all', label: 'All companies' },
    { value: 'has_listings', label: 'With available listings' },
    { value: 'verified_active', label: 'With verified active listings' },
]

function toggleString(items: string[], value: string): string[] {
    return items.includes(value)
        ? items.filter((item) => item !== value)
        : [...items, value]
}

export default function CompanyFilters({
    filters,
    availableIndustries,
    availableLocations,
    activeFilterCount,
    onUpdateFilters,
    onClearAll,
}: CompanyFiltersProps) {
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
                        className="inline-flex items-center gap-1 text-xs font-medium text-muted transition-colors hover:text-brand"
                    >
                        <RotateCcw size={12} aria-hidden="true" />
                        <span>Clear all</span>
                    </button>
                )}
            </div>

            {/* Category */}
            <fieldset className="space-y-2">
                <legend className="text-xs font-semibold text-brand">
                    Company category
                </legend>
                <div className="space-y-1.5">
                    {CATEGORY_OPTIONS.map((opt) => (
                        <label
                            key={opt.value}
                            className="flex cursor-pointer items-center gap-2.5 text-xs text-neutral-700"
                        >
                            <input
                                type="radio"
                                name="companyCategory"
                                value={opt.value}
                                checked={filters.category === opt.value}
                                onChange={() =>
                                    onUpdateFilters((prev) => ({
                                        ...prev,
                                        category: opt.value,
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

            {/* Hiring opportunities */}
            <fieldset className="space-y-2 border-t border-border pt-4">
                <legend className="text-xs font-semibold text-brand">
                    Hiring opportunities
                </legend>
                <div className="space-y-1.5">
                    {HIRING_OPTIONS.map((opt) => (
                        <label
                            key={opt.value}
                            className="flex cursor-pointer items-center gap-2.5 text-xs text-neutral-700"
                        >
                            <input
                                type="radio"
                                name="companyHiring"
                                value={opt.value}
                                checked={filters.hiring === opt.value}
                                onChange={() =>
                                    onUpdateFilters((prev) => ({
                                        ...prev,
                                        hiring: opt.value,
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

            {/* Industry */}
            <fieldset className="space-y-2 border-t border-border pt-4">
                <legend className="text-xs font-semibold text-brand">
                    Industry
                </legend>
                {availableIndustries.length > 0 ? (
                    <div className="space-y-1.5">
                        {availableIndustries.map((ind) => (
                            <label
                                key={ind}
                                className="flex cursor-pointer items-center gap-2.5 text-xs text-neutral-700"
                            >
                                <input
                                    type="checkbox"
                                    checked={filters.industries.includes(ind)}
                                    onChange={() =>
                                        onUpdateFilters((prev) => ({
                                            ...prev,
                                            industries: toggleString(
                                                prev.industries,
                                                ind,
                                            ),
                                            page: 1,
                                        }))
                                    }
                                    className="accent-brand"
                                />
                                <span className="truncate">{ind}</span>
                            </label>
                        ))}
                    </div>
                ) : (
                    <p className="text-xs text-muted">
                        No industries available yet.
                    </p>
                )}
            </fieldset>

            {/* Location */}
            <fieldset className="space-y-2 border-t border-border pt-4">
                <legend className="text-xs font-semibold text-brand">
                    Location
                </legend>
                {availableLocations.length > 0 ? (
                    <div className="space-y-1.5">
                        {availableLocations.map((loc) => (
                            <label
                                key={loc}
                                className="flex cursor-pointer items-center gap-2.5 text-xs text-neutral-700"
                            >
                                <input
                                    type="checkbox"
                                    checked={filters.locations.includes(loc)}
                                    onChange={() =>
                                        onUpdateFilters((prev) => ({
                                            ...prev,
                                            locations: toggleString(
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
                        ))}
                    </div>
                ) : (
                    <p className="text-xs text-muted">
                        No locations available yet.
                    </p>
                )}
            </fieldset>
        </div>
    )
}
