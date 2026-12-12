import { Link, useLocation } from 'react-router-dom'
import {
    ArrowRight,
    Bookmark,
    Briefcase,
    Calendar,
    Clock,
    ExternalLink,
    Globe,
    Hourglass,
    MapPin,
    Wallet,
    Zap,
} from 'lucide-react'
import type { JobListing } from '../types/job.types'
import {
    formatIstTimestamp,
    formatRelativeTime,
    isClosingSoon,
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

interface JobCardProps {
    job: JobListing
}

const MAX_VISIBLE_SKILLS = 5

export default function JobCard({ job }: JobCardProps) {
    const location = useLocation()
    const detailLinkState =
        location.pathname === '/jobs'
            ? { from: `${location.pathname}${location.search}` }
            : undefined

    const canApply = canApplyToJob(job)
    const applyDisabledReason = getApplyDisabledReason(job)
    const closingSoon = isClosingSoon(job.applicationDeadline)
    const companyTypeLabel = formatCompanyType(job.companyType)
    const locationText = formatLocation(job.location, job.country)
    const workModeText = job.workMode ? formatWorkMode(job.workMode) : null

    const visibleSkills = job.skills.slice(0, MAX_VISIBLE_SKILLS)
    const extraSkillsCount = Math.max(0, job.skills.length - MAX_VISIBLE_SKILLS)

    const postedRelative = formatRelativeTime(job.postedAt)
    const postedExact = formatIstTimestamp(job.postedAt)
    const discoveredRelative = formatRelativeTime(job.discoveredAt)
    const discoveredExact = formatIstTimestamp(job.discoveredAt)
    const deadlineExact = formatIstTimestamp(job.applicationDeadline)

    return (
        <article className="flex flex-col justify-between rounded-2xl border border-border bg-white p-6 transition-colors hover:border-neutral-400">
            <div>
                {/* Top row: Company & status badges */}
                <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                        {job.companyLogoUrl ? (
                            <img
                                src={job.companyLogoUrl}
                                alt=""
                                className="h-10 w-10 rounded-xl border border-border object-contain p-1"
                            />
                        ) : (
                            <div
                                aria-hidden="true"
                                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border bg-background-soft text-sm font-bold text-brand"
                            >
                                {job.companyName.charAt(0).toUpperCase()}
                            </div>
                        )}

                        <div>
                            <div className="flex flex-wrap items-center gap-2">
                                <span className="text-sm font-semibold text-brand">
                                    {job.companyName}
                                </span>
                                {companyTypeLabel && (
                                    <span className="rounded-full border border-border bg-background-soft px-2 py-0.5 text-[11px] font-medium text-muted">
                                        {companyTypeLabel}
                                    </span>
                                )}
                            </div>

                            <div className="mt-0.5 flex items-center gap-1.5 text-xs text-muted">
                                <Globe size={12} aria-hidden="true" />
                                <span>Source: {job.sourcePlatform}</span>
                            </div>
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        {job.isDemo && (
                            <span className="rounded-full border border-border bg-background-soft px-2.5 py-1 text-[11px] font-medium text-muted">
                                Demo data
                            </span>
                        )}

                        {closingSoon && (
                            <span className="rounded-full bg-brand px-2.5 py-1 text-[11px] font-medium text-white">
                                Closing soon
                            </span>
                        )}

                        {job.status !== 'active' && (
                            <span className="rounded-full border border-border bg-background-soft px-2.5 py-1 text-[11px] font-medium text-muted">
                                {formatJobStatus(job.status)}
                            </span>
                        )}
                    </div>
                </div>

                {/* Job title & description */}
                <h3 className="mt-4 text-lg font-bold leading-snug tracking-tight text-brand">
                    <Link
                        to={`/jobs/${job.id}`}
                        state={detailLinkState}
                        className="rounded-sm transition-colors hover:text-neutral-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                    >
                        {job.title}
                    </Link>
                </h3>

                {job.description && (
                    <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted">
                        {job.description}
                    </p>
                )}

                {/* Key metadata grid */}
                <dl className="mt-4 grid grid-cols-1 gap-2.5 text-xs sm:grid-cols-2">
                    <div className="flex items-center gap-2 text-neutral-700">
                        <MapPin
                            size={14}
                            className="shrink-0 text-muted"
                            aria-hidden="true"
                        />
                        <dt className="sr-only">Location and work mode</dt>
                        <dd className="truncate">
                            {locationText}
                            {workModeText ? ` · ${workModeText}` : ''}
                        </dd>
                    </div>

                    <div className="flex items-center gap-2 text-neutral-700">
                        <Briefcase
                            size={14}
                            className="shrink-0 text-muted"
                            aria-hidden="true"
                        />
                        <dt className="sr-only">Experience</dt>
                        <dd>{formatExperience(job.experienceMinYears, job.experienceMaxYears)}</dd>
                    </div>

                    <div className="flex items-center gap-2 text-neutral-700">
                        <Clock
                            size={14}
                            className="shrink-0 text-muted"
                            aria-hidden="true"
                        />
                        <dt className="sr-only">Employment type</dt>
                        <dd>{formatEmploymentType(job.employmentType)}</dd>
                    </div>

                    <div className="flex items-center gap-2 text-neutral-700">
                        <Wallet
                            size={14}
                            className="shrink-0 text-muted"
                            aria-hidden="true"
                        />
                        <dt className="sr-only">Salary</dt>
                        <dd>{formatSalary(job)}</dd>
                    </div>
                </dl>

                {/* Skills */}
                {visibleSkills.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-1.5" aria-label="Required skills">
                        {visibleSkills.map((skill) => (
                            <span
                                key={skill}
                                className="rounded-lg border border-border bg-background-soft px-2.5 py-1 text-xs font-medium text-neutral-800"
                            >
                                {skill}
                            </span>
                        ))}

                        {extraSkillsCount > 0 && (
                            <span className="rounded-lg border border-border px-2.5 py-1 text-xs text-muted">
                                +{extraSkillsCount} more
                            </span>
                        )}
                    </div>
                )}
            </div>

            {/* Bottom section: Timestamps + Actions */}
            <div className="mt-5 border-t border-border pt-4">
                <div className="grid grid-cols-1 gap-1.5 text-xs text-muted sm:grid-cols-3">
                    <div className="flex items-center gap-1.5" title={`Posted: ${postedExact}`}>
                        <Calendar size={13} className="shrink-0" aria-hidden="true" />
                        <span className="truncate">
                            Posted:{' '}
                            <span className="font-medium text-neutral-700">
                                {job.postedAt ? postedRelative : 'Not mentioned'}
                            </span>
                        </span>
                    </div>

                    <div
                        className="flex items-center gap-1.5"
                        title={`Discovered: ${discoveredExact}`}
                    >
                        <Zap size={13} className="shrink-0 text-brand" aria-hidden="true" />
                        <span className="truncate">
                            Discovered:{' '}
                            <span className="font-medium text-brand">
                                {discoveredRelative}
                            </span>
                        </span>
                    </div>

                    <div className="flex items-center gap-1.5" title={`Deadline: ${deadlineExact}`}>
                        <Hourglass size={13} className="shrink-0" aria-hidden="true" />
                        <span className="truncate">
                            Deadline:{' '}
                            <span className="font-medium text-neutral-700">
                                {deadlineExact}
                            </span>
                        </span>
                    </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            disabled
                            aria-disabled="true"
                            title="Bookmarking will be available once sign-in is enabled"
                            aria-label={`Bookmark ${job.title} (coming soon)`}
                            className="inline-flex items-center gap-2 rounded-xl border border-border px-3.5 py-2.5 text-xs font-medium text-muted opacity-70"
                        >
                            <Bookmark size={15} aria-hidden="true" />
                            <span>Save</span>
                        </button>

                        <Link
                            to={`/jobs/${job.id}`}
                            state={detailLinkState}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-white px-3.5 py-2.5 text-xs font-medium text-brand transition-colors hover:border-neutral-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                        >
                            <span>View details</span>
                            <ArrowRight size={14} aria-hidden="true" />
                        </Link>
                    </div>

                    {canApply && job.applyUrl ? (
                        <a
                            href={job.applyUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-brand px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-neutral-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand sm:flex-none"
                        >
                            <span>Apply now</span>
                            <ExternalLink size={14} aria-hidden="true" />
                        </a>
                    ) : (
                        <button
                            type="button"
                            disabled
                            aria-disabled="true"
                            title={applyDisabledReason ?? 'Application link unavailable'}
                            className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-neutral-200 px-4 py-2.5 text-xs font-semibold text-neutral-500 sm:flex-none"
                        >
                            <span>
                                {job.isDemo ? 'Demo link disabled' : 'Apply unavailable'}
                            </span>
                            <ExternalLink size={14} aria-hidden="true" />
                        </button>
                    )}
                </div>
            </div>
        </article>
    )
}
