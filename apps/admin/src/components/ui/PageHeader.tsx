import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'

export interface BreadcrumbItem {
    label: string
    to?: string
}

interface PageHeaderProps {
    title: string
    description?: string
    breadcrumbs?: BreadcrumbItem[]
    actions?: ReactNode
}

export default function PageHeader({
    title,
    description,
    breadcrumbs,
    actions,
}: PageHeaderProps) {
    return (
        <div className="mb-6 flex flex-col gap-4 border-b border-border pb-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
                {breadcrumbs && breadcrumbs.length > 0 && (
                    <nav
                        aria-label="Breadcrumb"
                        className="mb-2 flex flex-wrap items-center gap-1.5 text-xs text-muted"
                    >
                        {breadcrumbs.map((crumb, idx) => (
                            <span
                                key={`${crumb.label}-${idx}`}
                                className="inline-flex items-center gap-1.5"
                            >
                                {idx > 0 && (
                                    <ChevronRight
                                        size={12}
                                        aria-hidden="true"
                                    />
                                )}
                                {crumb.to ? (
                                    <Link
                                        to={crumb.to}
                                        className="hover:text-brand"
                                    >
                                        {crumb.label}
                                    </Link>
                                ) : (
                                    <span className="font-medium text-brand">
                                        {crumb.label}
                                    </span>
                                )}
                            </span>
                        ))}
                    </nav>
                )}

                <h1 className="text-xl font-bold tracking-tight text-brand sm:text-2xl">
                    {title}
                </h1>
                {description && (
                    <p className="mt-1 text-xs leading-relaxed text-muted sm:text-sm">
                        {description}
                    </p>
                )}
            </div>

            {actions && (
                <div className="flex flex-wrap items-center gap-2">
                    {actions}
                </div>
            )}
        </div>
    )
}
