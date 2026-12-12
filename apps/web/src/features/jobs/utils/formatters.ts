import type {
    CompanyType,
    EmploymentType,
    JobListing,
    JobStatus,
    SalaryPeriod,
    WorkMode,
} from '../types/job.types'

const WORK_MODE_LABELS: Record<WorkMode, string> = {
    remote: 'Remote',
    hybrid: 'Hybrid',
    onsite: 'Onsite',
}

const EMPLOYMENT_TYPE_LABELS: Record<EmploymentType, string> = {
    full_time: 'Full-time',
    part_time: 'Part-time',
    internship: 'Internship',
    contract: 'Contract',
    freelance: 'Freelance',
    apprenticeship: 'Apprenticeship',
}

const COMPANY_TYPE_LABELS: Record<CompanyType, string> = {
    startup: 'Startup',
    mnc: 'MNC',
    product: 'Product',
    service: 'Service',
    agency: 'Agency',
    nonprofit: 'Non-profit',
    government: 'Government',
    other: 'Company',
}

const SALARY_PERIOD_LABELS: Record<SalaryPeriod, string> = {
    hourly: 'hr',
    monthly: 'month',
    yearly: 'yr',
    stipend: 'stipend',
}

const JOB_STATUS_LABELS: Record<JobStatus, string> = {
    active: 'Active',
    closed: 'Closed',
    expired: 'Expired',
    unverified: 'Unverified',
}

export function formatWorkMode(mode: WorkMode | null): string {
    return mode ? WORK_MODE_LABELS[mode] : 'Not mentioned'
}

export function formatEmploymentType(type: EmploymentType | null): string {
    return type ? EMPLOYMENT_TYPE_LABELS[type] : 'Not mentioned'
}

export function formatCompanyType(type: CompanyType | null): string | null {
    return type ? COMPANY_TYPE_LABELS[type] : null
}

export function formatJobStatus(status: JobStatus): string {
    return JOB_STATUS_LABELS[status]
}

export function formatLocation(
    location: string | null,
    country: string | null,
): string {
    if (location && country) {
        return location.toLowerCase().includes(country.toLowerCase())
            ? location
            : `${location}, ${country}`
    }

    return location ?? country ?? 'Not mentioned'
}

export function formatExperience(
    minYears: number | null,
    maxYears: number | null,
): string {
    if (minYears === null && maxYears === null) {
        return 'Not mentioned'
    }

    if (minYears !== null && maxYears !== null) {
        if (minYears === maxYears) {
            return minYears === 0 ? '0 yrs (Fresher)' : `${minYears} yrs`
        }
        return `${minYears}–${maxYears} yrs`
    }

    if (minYears !== null) {
        return minYears === 0 ? '0+ yrs (Fresher)' : `${minYears}+ yrs`
    }

    return `Up to ${maxYears} yrs`
}

function formatCompactAmount(amount: number, currency: string): string {
    if (currency === 'INR') {
        if (amount >= 100000) {
            const lakhs = amount / 100000
            const formatted = Number.isInteger(lakhs)
                ? lakhs.toString()
                : lakhs.toFixed(1)
            return `₹${formatted}L`
        }
        return `₹${amount.toLocaleString('en-IN')}`
    }

    if (currency === 'USD') {
        if (amount >= 1000) {
            const k = amount / 1000
            const formatted = Number.isInteger(k) ? k.toString() : k.toFixed(1)
            return `$${formatted}k`
        }
        return `$${amount.toLocaleString('en-US')}`
    }

    return `${currency} ${amount.toLocaleString('en-US')}`
}

export function formatSalary(job: Pick<
    JobListing,
    'salaryMin' | 'salaryMax' | 'salaryCurrency' | 'salaryPeriod'
>): string {
    const { salaryMin, salaryMax, salaryCurrency, salaryPeriod } = job

    if (salaryMin === null && salaryMax === null) {
        return 'Not mentioned'
    }

    const currency = salaryCurrency ?? 'INR'
    const periodSuffix = salaryPeriod ? ` / ${SALARY_PERIOD_LABELS[salaryPeriod]}` : ''

    if (salaryMin !== null && salaryMax !== null) {
        if (salaryMin === salaryMax) {
            return `${formatCompactAmount(salaryMin, currency)}${periodSuffix}`
        }
        return `${formatCompactAmount(salaryMin, currency)} – ${formatCompactAmount(salaryMax, currency)}${periodSuffix}`
    }

    if (salaryMin !== null) {
        return `${formatCompactAmount(salaryMin, currency)}+${periodSuffix}`
    }

    return `Up to ${formatCompactAmount(salaryMax as number, currency)}${periodSuffix}`
}
