import { ChevronLeft, ChevronRight } from 'lucide-react'

interface JobsPaginationProps {
    page: number
    totalPages: number
    totalCount: number
    startIndex: number
    endIndex: number
    onPageChange: (nextPage: number) => void
    itemLabelSingular?: string
    itemLabelPlural?: string
}

export default function JobsPagination({
    page,
    totalPages,
    totalCount,
    startIndex,
    endIndex,
    onPageChange,
    itemLabelSingular = 'opportunity',
    itemLabelPlural = 'opportunities',
}: JobsPaginationProps) {
    if (totalCount === 0) {
        return null
    }

    const canGoPrev = page > 1
    const canGoNext = page < totalPages

    return (
        <nav
            aria-label="Job results pagination"
            className="flex flex-col items-center justify-between gap-4 border-t border-border pt-6 sm:flex-row"
        >
            <p className="text-xs text-muted sm:text-sm">
                Showing{' '}
                <span className="font-semibold text-brand">
                    {startIndex}–{endIndex}
                </span>{' '}
                of <span className="font-semibold text-brand">{totalCount}</span>{' '}
                {totalCount === 1 ? itemLabelSingular : itemLabelPlural}
            </p>

            <div className="flex items-center gap-2">
                <button
                    type="button"
                    disabled={!canGoPrev}
                    onClick={() => onPageChange(page - 1)}
                    aria-label="Previous page"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-white px-3.5 py-2 text-xs font-medium text-brand transition-colors hover:border-neutral-400 disabled:opacity-50"
                >
                    <ChevronLeft size={14} aria-hidden="true" />
                    <span>Previous</span>
                </button>

                <span
                    aria-current="page"
                    className="px-3 text-xs font-medium text-brand sm:text-sm"
                >
                    Page {page} of {totalPages}
                </span>

                <button
                    type="button"
                    disabled={!canGoNext}
                    onClick={() => onPageChange(page + 1)}
                    aria-label="Next page"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-white px-3.5 py-2 text-xs font-medium text-brand transition-colors hover:border-neutral-400 disabled:opacity-50"
                >
                    <span>Next</span>
                    <ChevronRight size={14} aria-hidden="true" />
                </button>
            </div>
        </nav>
    )
}
