import { Link, useLocation } from 'react-router-dom'
import {
    ArrowLeft,
    ArrowRight,
    Briefcase,
    Building2,
    Calendar,
    ExternalLink,
    Globe,
    Layers,
    MapPin,
    ShieldCheck,
    Users,
} from 'lucide-react'
import { JobCard, type JobListing } from '../../jobs'
import { formatCompanyType } from '../../jobs/utils/formatters'
import { isValidHttpUrl } from '../../jobs/utils/url'
import type { CompanyProfile } from '../types/company.types'
import { getNormalizedCompanyLocation } from '../utils/filterCompanies'

interface CompanyDetailsViewProps {
    company: CompanyProfile
    availableJobs: JobListing[]
    verifiedActiveCount: number
}

export default function CompanyDetailsView({
    company,
    availableJobs,
    verifiedActiveCount,
}: CompanyDetailsViewProps) {
    const location = useLocation()
    const backTarget =
        typeof (location.state as { from?: unknown } | null)?.from === 'string'
            ? ((location.state as { from: string }).from)
            : '/companies'

    const companyTypeLabel = formatCompanyType(company.companyType)
    const locationText = getNormalizedCompanyLocation(company)
    const hasValidWebsite = isValidHttpUrl(company.websiteUrl)
    const hasValidCareers = isValidHttpUrl(company.careersUrl)

    const descriptionParagraphs = company.description
        ? company.description
              .split(/\n{2,}/)
              .map((part) => part.trim())
              .filter(Boolean)
        : []

    return (
        <div className="space-y-8">
            <div>
                <Link
                    to={backTarget}
                    className="inline-flex items-center gap-2 rounded-lg text-sm font-medium text-muted transition-colors hover:text-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                >
                    <ArrowLeft size={16} aria-hidden="true" />
                    <span>Back to companies</span>
                </Link>
            </div>

            {company.isDemo && (
                <div
                    role="note"
                    className="rounded-xl border border-border bg-background-soft px-4 py-3 text-xs text-muted"
                >
                    <span className="font-semibold text-brand">
                        Demonstration profile:
                    </span>{' '}
                    This is a fictional company profile for local development
                    only. Demonstration records are excluded from production
                    builds.
                </div>
            )}

            <div className="grid grid-cols-1 gap-8 lg:grid-cols-3 lg:items-start">
                {/* Main column: Overview & Description */}
                <div className="space-y-6 lg:col-span-2">
                    <section
                        aria-labelledby="company-name-heading"
                        className="rounded-2xl border border-border bg-white p-6 sm:p-8"
                    >
                        <div className="flex flex-wrap items-start justify-between gap-4">
                            <div className="flex items-center gap-4">
                                {company.logoUrl ? (
                                    <img
                                        src={company.logoUrl}
                                        alt=""
                                        className="h-14 w-14 rounded-xl border border-border object-contain p-1.5"
                                    />
                                ) : (
                                    <div
                                        aria-hidden="true"
                                        className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-border bg-background-soft text-brand"
                                    >
                                        <Building2 size={24} />
                                    </div>
                                )}

                                <div>
                                    <h1
                                        id="company-name-heading"
                                        className="text-2xl font-bold tracking-tight text-brand sm:text-3xl"
                                    >
                                        {company.name}
                                    </h1>

                                    <div className="mt-1.5 flex flex-wrap items-center gap-2">
                                        {companyTypeLabel && (
                                            <span className="rounded-full border border-border bg-background-soft px-2.5 py-0.5 text-xs font-medium text-muted">
                                                {companyTypeLabel}
                                            </span>
                                        )}
                                        {company.isDemo && (
                                            <span className="rounded-full border border-border bg-background-soft px-2.5 py-0.5 text-xs font-medium text-muted">
                                                Demo data
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>

                        <dl className="mt-6 grid grid-cols-1 gap-4 border-t border-border pt-6 text-sm sm:grid-cols-2">
                            <div className="flex items-start gap-3">
                                <Layers
                                    size={17}
                                    className="mt-0.5 shrink-0 text-muted"
                                    aria-hidden="true"
                                />
                                <div>
                                    <dt className="text-xs text-muted">
                                        Industry
                                    </dt>
                                    <dd className="mt-0.5 font-medium text-brand">
                                        {company.industry ?? 'Not mentioned'}
                                    </dd>
                                </div>
                            </div>

                            <div className="flex items-start gap-3">
                                <MapPin
                                    size={17}
                                    className="mt-0.5 shrink-0 text-muted"
                                    aria-hidden="true"
                                />
                                <div>
                                    <dt className="text-xs text-muted">
                                        Headquarters
                                    </dt>
                                    <dd className="mt-0.5 font-medium text-brand">
                                        {locationText ?? 'Not mentioned'}
                                    </dd>
                                </div>
                            </div>

                            <div className="flex items-start gap-3">
                                <Calendar
                                    size={17}
                                    className="mt-0.5 shrink-0 text-muted"
                                    aria-hidden="true"
                                />
                                <div>
                                    <dt className="text-xs text-muted">
                                        Founded
                                    </dt>
                                    <dd className="mt-0.5 font-medium text-brand">
                                        {company.foundedYear !== null
                                            ? company.foundedYear
                                            : 'Not mentioned'}
                                    </dd>
                                </div>
                            </div>

                            <div className="flex items-start gap-3">
                                <Users
                                    size={17}
                                    className="mt-0.5 shrink-0 text-muted"
                                    aria-hidden="true"
                                />
                                <div>
                                    <dt className="text-xs text-muted">
                                        Company size
                                    </dt>
                                    <dd className="mt-0.5 font-medium text-brand">
                                        {company.employeeSizeRange ??
                                            'Not mentioned'}
                                    </dd>
                                </div>
                            </div>
                        </dl>
                    </section>

                    <section
                        aria-labelledby="company-about-heading"
                        className="rounded-2xl border border-border bg-white p-6 sm:p-8"
                    >
                        <h2
                            id="company-about-heading"
                            className="text-lg font-bold tracking-tight text-brand"
                        >
                            About {company.name}
                        </h2>

                        {descriptionParagraphs.length > 0 ? (
                            <div className="mt-4 space-y-4 text-sm leading-relaxed text-neutral-700 sm:text-base">
                                {descriptionParagraphs.map((para, index) => (
                                    <p
                                        key={index}
                                        className="whitespace-pre-line break-words"
                                    >
                                        {para}
                                    </p>
                                ))}
                            </div>
                        ) : (
                            <p className="mt-4 text-sm text-muted">
                                Company description is not available yet.
                            </p>
                        )}
                    </section>

                    {/* Available opportunities */}
                    <section
                        aria-labelledby="company-jobs-heading"
                        className="space-y-4"
                    >
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                            <div>
                                <h2
                                    id="company-jobs-heading"
                                    className="text-xl font-bold tracking-tight text-brand"
                                >
                                    Available opportunities on FirstApply
                                </h2>
                                <p className="mt-1 text-xs text-muted sm:text-sm">
                                    {availableJobs.length}{' '}
                                    {availableJobs.length === 1
                                        ? 'listing'
                                        : 'listings'}{' '}
                                    ({verifiedActiveCount} verified active)
                                </p>
                            </div>

                            {availableJobs.length > 0 && (
                                <Link
                                    to={`/jobs?companyId=${encodeURIComponent(company.id)}`}
                                    className="inline-flex items-center gap-2 self-start rounded-xl border border-border bg-white px-4 py-2 text-xs font-medium text-brand transition-colors hover:border-neutral-400 sm:self-auto"
                                >
                                    <span>View all jobs from this company</span>
                                    <ArrowRight size={14} aria-hidden="true" />
                                </Link>
                            )}
                        </div>

                        {availableJobs.length > 0 ? (
                            <div className="grid grid-cols-1 gap-5">
                                {availableJobs.map((job) => (
                                    <JobCard key={job.id} job={job} />
                                ))}
                            </div>
                        ) : (
                            <div className="rounded-2xl border border-dashed border-border p-10 text-center">
                                <Briefcase
                                    size={26}
                                    className="mx-auto text-muted"
                                    aria-hidden="true"
                                />
                                <h3 className="mt-3 text-base font-semibold text-brand">
                                    No available listings on FirstApply
                                </h3>
                                <p className="mt-1 text-sm text-muted">
                                    This company may still have openings on its
                                    official website or other platforms.
                                </p>
                            </div>
                        )}
                    </section>
                </div>

                {/* Secondary info & official links panel */}
                <aside className="space-y-6 lg:sticky lg:top-24">
                    <section
                        aria-labelledby="company-links-heading"
                        className="rounded-2xl border border-border bg-white p-6"
                    >
                        <h2
                            id="company-links-heading"
                            className="text-base font-bold tracking-tight text-brand"
                        >
                            Official links
                        </h2>

                        <div className="mt-4 space-y-3">
                            {hasValidWebsite && company.websiteUrl ? (
                                <a
                                    href={company.websiteUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-border bg-white px-4 py-3 text-xs font-semibold text-brand transition-colors hover:border-neutral-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                                >
                                    <Globe size={15} aria-hidden="true" />
                                    <span>Visit official website</span>
                                    <ExternalLink size={13} aria-hidden="true" />
                                </a>
                            ) : (
                                <p className="rounded-xl border border-border bg-background-soft px-4 py-3 text-xs text-muted">
                                    Official website URL is not available.
                                </p>
                            )}

                            {hasValidCareers && company.careersUrl ? (
                                <a
                                    href={company.careersUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand px-4 py-3 text-xs font-semibold text-white transition-colors hover:bg-neutral-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                                >
                                    <span>Visit careers page</span>
                                    <ExternalLink size={13} aria-hidden="true" />
                                </a>
                            ) : (
                                <p className="rounded-xl border border-border bg-background-soft px-4 py-3 text-xs text-muted">
                                    Official careers page URL is not available.
                                </p>
                            )}
                        </div>
                    </section>

                    <section
                        aria-labelledby="company-summary-heading"
                        className="rounded-2xl border border-border bg-white p-6"
                    >
                        <h2
                            id="company-summary-heading"
                            className="text-base font-bold tracking-tight text-brand"
                        >
                            Opportunity summary
                        </h2>

                        <dl className="mt-4 space-y-3 text-xs">
                            <div className="flex items-center justify-between gap-2">
                                <dt className="flex items-center gap-2 text-muted">
                                    <Briefcase size={14} aria-hidden="true" />
                                    <span>Available on FirstApply</span>
                                </dt>
                                <dd className="font-semibold text-brand">
                                    {availableJobs.length}
                                </dd>
                            </div>

                            <div className="flex items-center justify-between gap-2">
                                <dt className="flex items-center gap-2 text-muted">
                                    <ShieldCheck size={14} aria-hidden="true" />
                                    <span>Verified active</span>
                                </dt>
                                <dd className="font-semibold text-brand">
                                    {verifiedActiveCount}
                                </dd>
                            </div>
                        </dl>
                    </section>
                </aside>
            </div>
        </div>
    )
}
