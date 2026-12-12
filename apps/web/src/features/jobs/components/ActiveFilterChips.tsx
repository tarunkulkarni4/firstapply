import { X } from 'lucide-react'
import type { ExploreJobsFilters } from '../types/job.types'

interface ActiveFilterChipsProps {
    filters: ExploreJobsFilters
    companyName?: string | null
    onUpdateFilters: (
        updater: (prev: ExploreJobsFilters) => ExploreJobsFilters,
    ) => void
    onClearAll: () => void
}

interface FilterChip {
    key: string
    label: string
    onRemove: () => void
}

const POSTED_LABELS: Record<string, string> = {
    '1h': 'Posted: Past hour',
    '24h': 'Posted: Past 24 hours',
    '3d': 'Posted: Past 3 days',
    '7d': 'Posted: Past 7 days',
    '30d': 'Posted: Past 30 days',
}

const DISCOVERED_LABELS: Record<string, string> = {
    '1h': 'Discovered: Past hour',
    '24h': 'Discovered: Past 24 hours',
    '7d': 'Discovered: Past 7 days',
}

const EXPERIENCE_LABELS: Record<string, string> = {
    freshers: 'Experience: Freshers',
    '0_1': 'Experience: 0–1 yrs',
    '1_3': 'Experience: 1–3 yrs',
    '3_5': 'Experience: 3–5 yrs',
    '5_plus': 'Experience: 5+ yrs',
    not_mentioned: 'Experience: Not mentioned',
}

const WORK_MODE_LABELS: Record<string, string> = {
    remote: 'Work mode: Remote',
    hybrid: 'Work mode: Hybrid',
    onsite: 'Work mode: Onsite',
    not_mentioned: 'Work mode: Not mentioned',
}

const EMPLOYMENT_LABELS: Record<string, string> = {
    full_time: 'Type: Full-time',
    part_time: 'Type: Part-time',
    internship: 'Type: Internship',
    contract: 'Type: Contract',
    freelance: 'Type: Freelance',
    apprenticeship: 'Type: Apprenticeship',
}

const COMPANY_LABELS: Record<string, string> = {
    startup: 'Company: Startup',
    mnc: 'Company: MNC',
    other: 'Company: Other',
    not_mentioned: 'Company: Not mentioned',
}

const DEADLINE_LABELS: Record<string, string> = {
    '24h': 'Deadline: Within 24h',
    '72h': 'Deadline: Within 72h',
    '7d': 'Deadline: Within 7 days',
    not_mentioned: 'Deadline: Not mentioned',
}

export default function ActiveFilterChips({
    filters,
    companyName,
    onUpdateFilters,
    onClearAll,
}: ActiveFilterChipsProps) {
    const chips: FilterChip[] = []

    if (filters.query.trim()) {
        chips.push({
            key: 'query',
            label: `Search: "${filters.query.trim()}"`,
            onRemove: () =>
                onUpdateFilters((prev) => ({ ...prev, query: '', page: 1 })),
        })
    }

    if (filters.companyId) {
        chips.push({
            key: `company-${filters.companyId}`,
            label: `Company: ${companyName ?? filters.companyId}`,
            onRemove: () =>
                onUpdateFilters((prev) => ({
                    ...prev,
                    companyId: null,
                    page: 1,
                })),
        })
    }

    if (filters.postedWithin !== 'any') {
        chips.push({
            key: `posted-${filters.postedWithin}`,
            label: POSTED_LABELS[filters.postedWithin] ?? filters.postedWithin,
            onRemove: () =>
                onUpdateFilters((prev) => ({
                    ...prev,
                    postedWithin: 'any',
                    page: 1,
                })),
        })
    }

    if (filters.discoveredWithin !== 'any') {
        chips.push({
            key: `discovered-${filters.discoveredWithin}`,
            label:
                DISCOVERED_LABELS[filters.discoveredWithin] ??
                filters.discoveredWithin,
            onRemove: () =>
                onUpdateFilters((prev) => ({
                    ...prev,
                    discoveredWithin: 'any',
                    page: 1,
                })),
        })
    }

    for (const exp of filters.experience) {
        chips.push({
            key: `exp-${exp}`,
            label: EXPERIENCE_LABELS[exp] ?? exp,
            onRemove: () =>
                onUpdateFilters((prev) => ({
                    ...prev,
                    experience: prev.experience.filter((item) => item !== exp),
                    page: 1,
                })),
        })
    }

    for (const loc of filters.locations) {
        chips.push({
            key: `loc-${loc}`,
            label: `Location: ${loc}`,
            onRemove: () =>
                onUpdateFilters((prev) => ({
                    ...prev,
                    locations: prev.locations.filter((item) => item !== loc),
                    page: 1,
                })),
        })
    }

    for (const mode of filters.workModes) {
        chips.push({
            key: `mode-${mode}`,
            label: WORK_MODE_LABELS[mode] ?? mode,
            onRemove: () =>
                onUpdateFilters((prev) => ({
                    ...prev,
                    workModes: prev.workModes.filter((item) => item !== mode),
                    page: 1,
                })),
        })
    }

    for (const emp of filters.employmentTypes) {
        chips.push({
            key: `emp-${emp}`,
            label: EMPLOYMENT_LABELS[emp] ?? emp,
            onRemove: () =>
                onUpdateFilters((prev) => ({
                    ...prev,
                    employmentTypes: prev.employmentTypes.filter(
                        (item) => item !== emp,
                    ),
                    page: 1,
                })),
        })
    }

    for (const co of filters.companyTypes) {
        chips.push({
            key: `co-${co}`,
            label: COMPANY_LABELS[co] ?? co,
            onRemove: () =>
                onUpdateFilters((prev) => ({
                    ...prev,
                    companyTypes: prev.companyTypes.filter(
                        (item) => item !== co,
                    ),
                    page: 1,
                })),
        })
    }

    for (const source of filters.sources) {
        chips.push({
            key: `src-${source}`,
            label: `Source: ${source}`,
            onRemove: () =>
                onUpdateFilters((prev) => ({
                    ...prev,
                    sources: prev.sources.filter((item) => item !== source),
                    page: 1,
                })),
        })
    }

    if (filters.salary !== 'any') {
        chips.push({
            key: `salary-${filters.salary}`,
            label:
                filters.salary === 'disclosed'
                    ? 'Salary: Disclosed'
                    : 'Salary: Not disclosed',
            onRemove: () =>
                onUpdateFilters((prev) => ({
                    ...prev,
                    salary: 'any',
                    page: 1,
                })),
        })
    }

    if (filters.deadline !== 'any') {
        chips.push({
            key: `deadline-${filters.deadline}`,
            label: DEADLINE_LABELS[filters.deadline] ?? filters.deadline,
            onRemove: () =>
                onUpdateFilters((prev) => ({
                    ...prev,
                    deadline: 'any',
                    page: 1,
                })),
        })
    }

    for (const status of filters.statuses) {
        chips.push({
            key: `status-${status}`,
            label: `Status: ${status === 'active' ? 'Active' : 'Unverified'}`,
            onRemove: () =>
                onUpdateFilters((prev) => ({
                    ...prev,
                    statuses: prev.statuses.filter((item) => item !== status),
                    page: 1,
                })),
        })
    }

    if (import.meta.env.DEV && filters.includeClosedOrExpired) {
        chips.push({
            key: 'dev-closed',
            label: 'Include closed/expired (Dev)',
            onRemove: () =>
                onUpdateFilters((prev) => ({
                    ...prev,
                    includeClosedOrExpired: false,
                    page: 1,
                })),
        })
    }

    if (chips.length === 0) {
        return null
    }

    return (
        <div
            aria-label="Active filters"
            className="flex flex-wrap items-center gap-2"
        >
            {chips.map((chip) => (
                <button
                    key={chip.key}
                    type="button"
                    onClick={chip.onRemove}
                    aria-label={`Remove ${chip.label}`}
                    className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background-soft px-3 py-1 text-xs font-medium text-brand transition-colors hover:border-neutral-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                >
                    <span>{chip.label}</span>
                    <X size={12} aria-hidden="true" />
                </button>
            ))}

            <button
                type="button"
                onClick={onClearAll}
                className="px-2 py-1 text-xs font-medium text-muted underline-offset-2 hover:text-brand hover:underline"
            >
                Clear all
            </button>
        </div>
    )
}
