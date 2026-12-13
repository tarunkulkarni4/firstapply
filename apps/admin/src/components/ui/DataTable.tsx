import type { ReactNode } from 'react'

export interface DataTableColumn<T> {
    key: string
    header: string
    render: (row: T) => ReactNode
    className?: string
}

interface DataTableProps<T> {
    columns: DataTableColumn<T>[]
    rows: T[]
    getRowKey: (row: T) => string
    caption?: string
}

export default function DataTable<T>({
    columns,
    rows,
    getRowKey,
    caption,
}: DataTableProps<T>) {
    return (
        <div className="overflow-x-auto rounded-xl border border-border bg-white">
            <table className="w-full border-collapse text-left text-xs sm:text-sm">
                {caption && <caption className="sr-only">{caption}</caption>}
                <thead className="border-b border-border bg-background-soft text-[11px] font-semibold uppercase tracking-wider text-muted">
                    <tr>
                        {columns.map((col) => (
                            <th
                                key={col.key}
                                scope="col"
                                className={`px-4 py-3 whitespace-nowrap ${col.className ?? ''}`}
                            >
                                {col.header}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody className="divide-y divide-border">
                    {rows.map((row) => (
                        <tr
                            key={getRowKey(row)}
                            className="transition-colors hover:bg-background-soft"
                        >
                            {columns.map((col) => (
                                <td
                                    key={col.key}
                                    className={`px-4 py-3 align-top ${col.className ?? ''}`}
                                >
                                    {col.render(row)}
                                </td>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    )
}
