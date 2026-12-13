import { ChevronLeft, ChevronRight } from 'lucide-react'
import type { PaginatedResult } from '../../types/admin.types'

interface TablePaginationProps<T> {
    pagination: PaginatedResult<T>
    onPageChange: (page: number) => void
    itemLabel?: string
}

export default function TablePagination<T>({
    pagination,
    onPageChange,
    itemLabel = 'records',
}: TablePaginationProps<T>) {
    if (pagination.totalCount === 0) {
        return null
    }

    return (
        <nav
            aria-label="Table pagination"
            className="mt-4 flex flex-col items-center justify-between gap-3 text-xs text-muted sm:flex-row"
        >
            <p>
                Showing{' '}
                <span className="font-semibold text-brand">
                    {pagination.startIndex}–{pagination.endIndex}
                </span>{' '}
                of{' '}
                <span className="font-semibold text-brand">
                    {pagination.totalCount}
                </span>{' '}
                {itemLabel}
            </p>

            <div className="flex items-center gap-2">
                <button
                    type="button"
                    disabled={pagination.page <= 1}
                    onClick={() => onPageChange(pagination.page - 1)}
                    className="inline-flex items-center gap-1 rounded-lg border border-border bg-white px-3 py-1.5 font-medium text-brand hover:border-neutral-400 disabled:opacity-50"
                >
                    <ChevronLeft size={14} aria-hidden="true" />
                    <span>Previous</span>
                </button>
                <span className="px-2 font-medium text-brand">
                    Page {pagination.page} of {pagination.totalPages}
                </span>
                <button
                    type="button"
                    disabled={pagination.page >= pagination.totalPages}
                    onClick={() => onPageChange(pagination.page + 1)}
                    className="inline-flex items-center gap-1 rounded-lg border border-border bg-white px-3 py-1.5 font-medium text-brand hover:border-neutral-400 disabled:opacity-50"
                >
                    <span>Next</span>
                    <ChevronRight size={14} aria-hidden="true" />
                </button>
            </div>
        </nav>
    )
}
