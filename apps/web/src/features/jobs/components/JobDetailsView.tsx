import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
    ArrowLeft,
    Bookmark,
    Briefcase,
    Building2,
    Calendar,
    Check,
    Clock,
    Copy,
    ExternalLink,
    Globe,
    Hourglass,
    MapPin,
    RefreshCw,
    ShieldCheck,
    Wallet,
    Zap,
} from 'lucide-react'
import { useCompanyById } from '../../companies/hooks/useCompanies'
import type { JobListing } from '../types/job.types'
import {
    formatIstTimestamp,
    formatRelativeTime,
    isClosingSoon,
    isDateOnlyString,
    isDeadlinePassed,
} from '../utils/date'
import {
    formatCompanyType,
    formatEmploymentType,
    formatExperience,
    formatJobStatus,
    formatLocation,
    formatSalary,
    formatWorkMode,
} from '../utils/formatters'
import { canApplyToJob, getApplyDisabledReason } from '../utils/url'

interface JobDetailsViewProps {
    job: JobListing
}

interface TimelineRow {
    label: string
    exact: string
    relative: string | null
    icon: typeof Calendar
    highlight?: boolean
}

export default function JobDetailsView({ job }: JobDetailsViewProps) {
    const location = useLocation()
    const [copyState, setCopyState] = useState<'idle' | 'copied' | 'error'>('idle')
    const companyQuery = useCompanyById(job.companyId ?? undefined)
    const companyRecord = companyQuery.data?.company ?? null

    const backTarget =
        typeof (location.state as { from?: unknown } | null)?.from === 'string'
            ? ((location.state as { from: string }).from)
            : '/#jobs'

    const canApply = canApplyToJob(job)
    const applyDisabledReason = getApplyDisabledReason(job)
    const closingSoon = isClosingSoon(job.applicationDeadline)
    const deadlinePassed = isDeadlinePassed(job.applicationDeadline)
    const companyTypeLabel = formatCompanyType(job.companyType)
    const locationText = formatLocation(job.location, job.country)
    const workModeText = formatWorkMode(job.workMode)
    const employmentTypeText = formatEmploymentType(job.employmentType)
    const experienceText = formatExperience(
        job.experienceMinYears,
        job.experienceMaxYears,
    )
    const salaryText = formatSalary(job)

    const descriptionParagraphs = job.description
        ? job.description
              .split(/\n{2,}/)
              .map((part) => part.trim())
              .filter(Boolean)
        : []

    const timelineRows: TimelineRow[] = [
        {
            label: 'Original posting',
            exact: formatIstTimestamp(job.postedAt),
            relative: job.postedAt ? formatRelativeTime(job.postedAt) : null,
            icon: Calendar,
        },
        {
            label: 'First discovered by FirstApply',
            exact: formatIstTimestamp(job.discoveredAt),
            relative: formatRelativeTime(job.discoveredAt),
            icon: Zap,
            highlight: true,
        },
        {
            label: 'Last fetched',
            exact: formatIstTimestamp(job.lastFetchedAt),
            relative: job.lastFetchedAt
                ? formatRelativeTime(job.lastFetchedAt)
                : null,
            icon: RefreshCw,
        },
        {
            label: 'Last verified',
            exact: job.lastVerifiedAt
                ? formatIstTimestamp(job.lastVerifiedAt)
                : 'Not yet verified',
            relative: job.lastVerifiedAt
                ? formatRelativeTime(job.lastVerifiedAt)
                : null,
            icon: ShieldCheck,
        },
        {
            label: 'Application deadline',
            exact: formatIstTimestamp(job.applicationDeadline),
            relative: job.applicationDeadline
                ? isDateOnlyString(job.applicationDeadline)
                    ? formatRelativeTime(job.applicationDeadline)
                    : formatRelativeTime(job.applicationDeadline)
                : null,
            icon: Hourglass,
        },
    ]

    async function handleCopyLink() {
        try {
            if (!navigator.clipboard?.writeText) {
                throw new Error('Clipboard unavailable')
            }
            await navigator.clipboard.writeText(window.location.href)
            setCopyState('copied')
            window.setTimeout(() => setCopyState('idle'), 2500)
        } catch {
            setCopyState('error')
            window.setTimeout(() => setCopyState('idle'), 2500)
        }
    }

    return (
        <div className="space-y-6">
            {/* Back navigation */}
            <div>
                <Link
                    to={backTarget}
                    className="inline-flex items-center gap-2 rounded-lg text-sm font-medium text-muted transition-colors hover:text-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                >
                    <ArrowLeft size={16} aria-hidden="true" />
                    <span>Back to jobs</span>
                </Link>
            </div>

            {job.isDemo && (
                <div
                    role="note"
                    className="rounded-xl border border-border bg-background-soft px-4 py-3 text-xs text-muted"
                >
                    <span className="font-semibold text-brand">
                        Demonstration record:
                    </span>{' '}
                    This is a fictional job listing for local development only.
                    Direct application links are disabled and demonstration
                    records are excluded from production builds.
                </div>
            )}

            <div className="grid grid-cols-1 gap-8 lg:grid-cols-3 lg:items-start">
                {/* Main content area */}
                <div className="space-y-6 lg:col-span-2">
                    {/* Job overview card */}
                    <section
                        aria-labelledby="job-title"
                        className="rounded-2xl border border-border bg-white p-6 sm:p-8"
                    >
                        <div className="flex flex-wrap items-start justify-between gap-4">
                            <div className="flex items-center gap-4">
                                {job.companyLogoUrl ? (
                                    <img
                                        src={job.companyLogoUrl}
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
                                    <div className="flex flex-wrap items-center gap-2">
                                        {companyRecord ? (
                                            <Link
                                                to={`/companies/${companyRecord.slug}`}
                                                className="text-base font-semibold text-brand underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                                            >
                                                {job.companyName}
                                            </Link>
                                        ) : (
                                            <p className="text-base font-semibold text-brand">
                                                {job.companyName}
                                            </p>
                                        )}
                                        {companyTypeLabel && (
                                            <span className="rounded-full border border-border bg-background-soft px-2.5 py-0.5 text-xs font-medium text-muted">
                                                {companyTypeLabel}
                                            </span>
                                        )}
                                    </div>

                                    <div className="mt-1 flex items-center gap-1.5 text-xs text-muted">
                                        <Globe size={13} aria-hidden="true" />
                                        <span>Source: {job.sourcePlatform}</span>
                                    </div>
                                </div>
                            </div>

                            <div className="flex flex-wrap items-center gap-2">
                                {job.isDemo && (
                                    <span className="rounded-full border border-border bg-background-soft px-3 py-1 text-xs font-medium text-muted">
                                        Demo data
                                    </span>
                                )}

                                <span className="rounded-full border border-border bg-background-soft px-3 py-1 text-xs font-medium text-brand">
                                    Status: {formatJobStatus(job.status)}
                                </span>

                                {closingSoon && (
                                    <span className="rounded-full bg-brand px-3 py-1 text-xs font-medium text-white">
                                        Closing soon
                                    </span>
                                )}

                                {deadlinePassed && (
                                    <span className="rounded-full border border-border bg-background-soft px-3 py-1 text-xs font-medium text-muted">
                                        Deadline passed
                                    </span>
                                )}
                            </div>
                        </div>

                        <h1
                            id="job-title"
                            className="mt-6 text-2xl font-bold leading-tight tracking-tight text-brand sm:text-3xl"
                        >
                            {job.title}
                        </h1>

                        <dl className="mt-6 grid grid-cols-1 gap-4 border-t border-border pt-6 text-sm sm:grid-cols-2">
                            <div className="flex items-start gap-3">
                                <MapPin
                                    size={17}
                                    className="mt-0.5 shrink-0 text-muted"
                                    aria-hidden="true"
                                />
                                <div>
                                    <dt className="text-xs text-muted">
                                        Location &amp; work mode
                                    </dt>
                                    <dd className="mt-0.5 font-medium text-brand">
                                        {locationText}
                                        {job.workMode ? ` · ${workModeText}` : ''}
                                    </dd>
                                </div>
                            </div>

                            <div className="flex items-start gap-3">
                                <Clock
                                    size={17}
                                    className="mt-0.5 shrink-0 text-muted"
                                    aria-hidden="true"
                                />
                                <div>
                                    <dt className="text-xs text-muted">
                                        Employment type
                                    </dt>
                                    <dd className="mt-0.5 font-medium text-brand">
                                        {employmentTypeText}
                                    </dd>
                                </div>
                            </div>

                            <div className="flex items-start gap-3">
                                <Briefcase
                                    size={17}
                                    className="mt-0.5 shrink-0 text-muted"
                                    aria-hidden="true"
                                />
                                <div>
                                    <dt className="text-xs text-muted">
                                        Experience required
                                    </dt>
                                    <dd className="mt-0.5 font-medium text-brand">
                                        {experienceText}
                                    </dd>
                                </div>
                            </div>

                            <div className="flex items-start gap-3">
                                <Wallet
                                    size={17}
                                    className="mt-0.5 shrink-0 text-muted"
                                    aria-hidden="true"
                                />
                                <div>
                                    <dt className="text-xs text-muted">
                                        Compensation
                                    </dt>
                                    <dd className="mt-0.5 font-medium text-brand">
                                        {salaryText}
                                    </dd>
                                </div>
                            </div>
                        </dl>
                    </section>

                    {/* Job description */}
                    <section
                        aria-labelledby="job-description-heading"
                        className="rounded-2xl border border-border bg-white p-6 sm:p-8"
                    >
                        <h2
                            id="job-description-heading"
                            className="text-lg font-bold tracking-tight text-brand"
                        >
                            Job description
                        </h2>

                        {descriptionParagraphs.length > 0 ? (
                            <div className="mt-4 space-y-4 text-sm leading-relaxed text-neutral-700 sm:text-base">
                                {descriptionParagraphs.map((paragraph, index) => (
                                    <p
                                        key={index}
                                        className="whitespace-pre-line break-words"
                                    >
                                        {paragraph}
                                    </p>
                                ))}
                            </div>
                        ) : (
                            <p className="mt-4 text-sm text-muted">
                                No job description was provided by the source platform.
                            </p>
                        )}
                    </section>

                    {/* Required skills */}
                    <section
                        aria-labelledby="job-skills-heading"
                        className="rounded-2xl border border-border bg-white p-6 sm:p-8"
                    >
                        <h2
                            id="job-skills-heading"
                            className="text-lg font-bold tracking-tight text-brand"
                        >
                            Required skills
                        </h2>

                        {job.skills.length > 0 ? (
                            <ul className="mt-4 flex flex-wrap gap-2">
                                {job.skills.map((skill) => (
                                    <li
                                        key={skill}
                                        className="rounded-lg border border-border bg-background-soft px-3 py-1.5 text-xs font-medium text-brand sm:text-sm"
                                    >
                                        {skill}
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <p className="mt-4 text-sm text-muted">
                                No required skills were listed by the source.
                            </p>
                        )}
                    </section>
                </div>

                {/* Secondary sticky panel: Application & Listing Timeline */}
                <aside className="space-y-6 lg:sticky lg:top-24">
                    {/* Application card */}
                    <section
                        aria-labelledby="apply-section-heading"
                        className="rounded-2xl border border-border bg-white p-6"
                    >
                        <h2
                            id="apply-section-heading"
                            className="text-base font-bold tracking-tight text-brand"
                        >
                            Apply for this role
                        </h2>

                        <div className="mt-4 space-y-3">
                            {canApply && job.applyUrl ? (
                                <a
                                    href={job.applyUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand px-5 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-neutral-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                                >
                                    <span>Apply now</span>
                                    <ExternalLink size={16} aria-hidden="true" />
                                </a>
                            ) : (
                                <button
                                    type="button"
                                    disabled
                                    aria-disabled="true"
                                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-neutral-200 px-5 py-3.5 text-sm font-semibold text-neutral-500"
                                >
                                    <span>Apply now</span>
                                    <ExternalLink size={16} aria-hidden="true" />
                                </button>
                            )}

                            {!canApply && applyDisabledReason && (
                                <p className="text-xs leading-relaxed text-muted">
                                    {applyDisabledReason}.
                                </p>
                            )}

                            <p className="text-xs leading-relaxed text-muted">
                                Applications are completed directly on the original
                                website.
                            </p>
                        </div>

                        {/* Secondary actions: Copy link & Bookmark */}
                        <div className="mt-5 grid grid-cols-2 gap-2.5 border-t border-border pt-5">
                            <button
                                type="button"
                                onClick={() => {
                                    void handleCopyLink()
                                }}
                                className="inline-flex items-center justify-center gap-2 rounded-xl border border-border bg-white px-3.5 py-2.5 text-xs font-medium text-brand transition-colors hover:border-neutral-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                            >
                                {copyState === 'copied' ? (
                                    <>
                                        <Check size={14} aria-hidden="true" />
                                        <span>Copied</span>
                                    </>
                                ) : (
                                    <>
                                        <Copy size={14} aria-hidden="true" />
                                        <span>Copy link</span>
                                    </>
                                )}
                            </button>

                            <button
                                type="button"
                                disabled
                                aria-disabled="true"
                                title="Bookmarking will be available once sign-in is enabled"
                                aria-label={`Bookmark ${job.title} (coming soon)`}
                                className="inline-flex items-center justify-center gap-2 rounded-xl border border-border px-3.5 py-2.5 text-xs font-medium text-muted opacity-70"
                            >
                                <Bookmark size={14} aria-hidden="true" />
                                <span>Save</span>
                            </button>
                        </div>

                        <div
                            role="status"
                            aria-live="polite"
                            className="mt-2 min-h-4 text-xs text-muted"
                        >
                            {copyState === 'copied' &&
                                'FirstApply job link copied to clipboard.'}
                            {copyState === 'error' &&
                                'Unable to copy link. Please copy the URL from your browser address bar.'}
                        </div>
                    </section>

                    {/* Listing timeline */}
                    <section
                        aria-labelledby="listing-timeline-heading"
                        className="rounded-2xl border border-border bg-white p-6"
                    >
                        <h2
                            id="listing-timeline-heading"
                            className="text-base font-bold tracking-tight text-brand"
                        >
                            Listing information
                        </h2>

                        <dl className="mt-4 space-y-4">
                            {timelineRows.map((row) => {
                                const Icon = row.icon
                                return (
                                    <div
                                        key={row.label}
                                        className="flex items-start gap-3 text-xs"
                                    >
                                        <Icon
                                            size={15}
                                            aria-hidden="true"
                                            className={`mt-0.5 shrink-0 ${
                                                row.highlight
                                                    ? 'text-brand'
                                                    : 'text-muted'
                                            }`}
                                        />
                                        <div className="min-w-0 flex-1">
                                            <dt className="text-muted">
                                                {row.label}
                                            </dt>
                                            <dd className="mt-0.5 font-medium text-brand">
                                                {row.exact}
                                                {row.relative && (
                                                    <span className="ml-1.5 font-normal text-muted">
                                                        ({row.relative})
                                                    </span>
                                                )}
                                            </dd>
                                        </div>
                                    </div>
                                )
                            })}
                        </dl>
                    </section>
                </aside>
            </div>
        </div>
    )
}
