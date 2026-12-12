import { Link, useLocation } from 'react-router-dom'
import { ArrowRight, Briefcase, Building2, Layers, MapPin } from 'lucide-react'
import { formatCompanyType } from '../../jobs/utils/formatters'
import type { CompanyWithSummary } from '../types/company.types'
import { getNormalizedCompanyLocation } from '../utils/filterCompanies'

interface CompanyCardProps {
    summary: CompanyWithSummary
}

export default function CompanyCard({ summary }: CompanyCardProps) {
    const location = useLocation()
    const {
        company,
        availableListingsCount,
        verifiedActiveListingsCount,
    } = summary

    const detailLinkState =
        location.pathname === '/companies'
            ? { from: `${location.pathname}${location.search}` }
            : undefined

    const companyTypeLabel = formatCompanyType(company.companyType)
    const locationText = getNormalizedCompanyLocation(company)

    return (
        <article className="flex flex-col justify-between rounded-2xl border border-border bg-white p-6 transition-colors hover:border-neutral-400">
            <div>
                <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                        {company.logoUrl ? (
                            <img
                                src={company.logoUrl}
                                alt=""
                                className="h-11 w-11 rounded-xl border border-border object-contain p-1"
                            />
                        ) : (
                            <div
                                aria-hidden="true"
                                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-border bg-background-soft text-brand"
                            >
                                <Building2 size={20} />
                            </div>
                        )}

                        <div>
                            <h3 className="text-base font-bold leading-snug tracking-tight text-brand">
                                <Link
                                    to={`/companies/${company.slug}`}
                                    state={detailLinkState}
                                    className="rounded-sm transition-colors hover:text-neutral-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                                >
                                    {company.name}
                                </Link>
                            </h3>

                            {companyTypeLabel && (
                                <span className="mt-1 inline-block rounded-full border border-border bg-background-soft px-2.5 py-0.5 text-[11px] font-medium text-muted">
                                    {companyTypeLabel}
                                </span>
                            )}
                        </div>
                    </div>

                    {company.isDemo && (
                        <span className="rounded-full border border-border bg-background-soft px-2.5 py-1 text-[11px] font-medium text-muted">
                            Demo data
                        </span>
                    )}
                </div>

                {company.description && (
                    <p className="mt-4 line-clamp-2 text-sm leading-relaxed text-muted">
                        {company.description}
                    </p>
                )}

                <dl className="mt-4 space-y-2 text-xs text-neutral-700">
                    {company.industry && (
                        <div className="flex items-center gap-2">
                            <Layers
                                size={14}
                                className="shrink-0 text-muted"
                                aria-hidden="true"
                            />
                            <dt className="sr-only">Industry</dt>
                            <dd className="truncate">{company.industry}</dd>
                        </div>
                    )}

                    {locationText && (
                        <div className="flex items-center gap-2">
                            <MapPin
                                size={14}
                                className="shrink-0 text-muted"
                                aria-hidden="true"
                            />
                            <dt className="sr-only">Headquarters</dt>
                            <dd className="truncate">{locationText}</dd>
                        </div>
                    )}

                    <div className="flex items-center gap-2">
                        <Briefcase
                            size={14}
                            className="shrink-0 text-muted"
                            aria-hidden="true"
                        />
                        <dt className="sr-only">Available listings</dt>
                        <dd>
                            {availableListingsCount > 0 ? (
                                <span>
                                    <span className="font-semibold text-brand">
                                        {availableListingsCount}
                                    </span>{' '}
                                    available{' '}
                                    {availableListingsCount === 1
                                        ? 'listing'
                                        : 'listings'}{' '}
                                    on FirstApply
                                    {verifiedActiveListingsCount > 0
                                        ? ` · ${verifiedActiveListingsCount} verified`
                                        : ' · Unverified'}
                                </span>
                            ) : (
                                <span className="text-muted">
                                    No available listings on FirstApply
                                </span>
                            )}
                        </dd>
                    </div>
                </dl>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-2.5 border-t border-border pt-4">
                <Link
                    to={`/companies/${company.slug}`}
                    state={detailLinkState}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-white px-3.5 py-2 text-xs font-medium text-brand transition-colors hover:border-neutral-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                >
                    <span>View company</span>
                    <ArrowRight size={14} aria-hidden="true" />
                </Link>

                {availableListingsCount > 0 && (
                    <Link
                        to={`/jobs?companyId=${encodeURIComponent(company.id)}`}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-brand px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-neutral-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                    >
                        <span>View jobs ({availableListingsCount})</span>
                    </Link>
                )}
            </div>
        </article>
    )
}
