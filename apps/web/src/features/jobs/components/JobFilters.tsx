import type { JobCategoryFilter } from '../types/job.types'
import { JOB_CATEGORY_OPTIONS } from '../utils/filterJobs'

interface JobFiltersProps {
    selectedCategory: JobCategoryFilter
    onSelectCategory: (category: JobCategoryFilter) => void
    categoryCounts?: Record<JobCategoryFilter, number>
}

export default function JobFilters({
    selectedCategory,
    onSelectCategory,
    categoryCounts,
}: JobFiltersProps) {
    return (
        <div
            role="group"
            aria-label="Filter jobs by category"
            className="flex flex-wrap items-center gap-2"
        >
            {JOB_CATEGORY_OPTIONS.map((option) => {
                const isSelected = selectedCategory === option.id
                const count = categoryCounts?.[option.id]

                return (
                    <button
                        key={option.id}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => onSelectCategory(option.id)}
                        className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-medium transition-colors sm:text-sm ${
                            isSelected
                                ? 'border-brand bg-brand text-white'
                                : 'border-border bg-white text-brand hover:border-neutral-400'
                        }`}
                    >
                        <span>{option.label}</span>
                        {typeof count === 'number' && (
                            <span
                                className={`text-xs ${
                                    isSelected ? 'text-neutral-300' : 'text-muted'
                                }`}
                            >
                                ({count})
                            </span>
                        )}
                    </button>
                )
            })}
        </div>
    )
}
