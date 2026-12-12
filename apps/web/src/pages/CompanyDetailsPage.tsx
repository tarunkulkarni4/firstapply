import { useEffect, useMemo } from 'react'
import { Link, useParams } from 'react-router-dom'
import { AlertCircle, ArrowLeft, SearchX } from 'lucide-react'
import { useJobs } from '../features/jobs'
import {
    getCompanyAvailableJobs,
    useCompanyBySlug,
} from '../features/companies'
import CompanyDetailsView from '../features/companies/components/CompanyDetailsView'

const DEFAULT_DOCUMENT_TITLE = 'FirstApply — Discover Early. Apply Early.'

export default function CompanyDetailsPage() {
    const { companySlug } = useParams<{ companySlug: string }>()
    const companyQuery = useCompanyBySlug(companySlug)
    const jobsQuery = useJobs()

    const company = companyQuery.data?.company ?? null
    const isLoading = companyQuery.isLoading || jobsQuery.isLoading
    const isError = companyQuery.isError || jobsQuery.isError

    const availableJobs = useMemo(() => {
        if (!company) {
            return []
        }
        return getCompanyAvailableJobs(jobsQuery.data?.jobs ?? [], company.id)
    }, [company, jobsQuery.data])

    const verifiedActiveCount = useMemo(
        () =>
            availableJobs.filter(
                (job) => job.status === 'active' && job.lastVerifiedAt !== null,
            ).length,
        [availableJobs],
    )

    useEffect(() => {
        if (company) {
            document.title = `${company.name} — Companies — FirstApply`
        } else if (!isLoading && !isError) {
            document.title = 'Company not found — FirstApply'
        } else {
            document.title = DEFAULT_DOCUMENT_TITLE
        }

        return () => {
            document.title = DEFAULT_DOCUMENT_TITLE
        }
    }, [company, isLoading, isError])

    return (
        <main className="mx-auto max-w-7xl px-5 py-12 sm:px-8 sm:py-16">
            {isLoading && (
                <div
                    aria-busy="true"
                    aria-label="Loading company details"
                    className="space-y-6"
                >
                    <div className="h-5 w-32 animate-pulse rounded bg-background-soft" />
                    <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
                        <div className="space-y-6 lg:col-span-2">
                            <div className="h-56 animate-pulse rounded-2xl border border-border bg-background-soft" />
                            <div className="h-48 animate-pulse rounded-2xl border border-border bg-background-soft" />
                        </div>
                        <div className="h-64 animate-pulse rounded-2xl border border-border bg-background-soft" />
                    </div>
                </div>
            )}

            {isError && (
                <div
                    role="alert"
                    className="mx-auto max-w-xl rounded-2xl border border-border bg-background-soft p-10 text-center"
                >
                    <AlertCircle
                        size={28}
                        className="mx-auto text-brand"
                        aria-hidden="true"
                    />
                    <h1 className="mt-4 text-xl font-bold text-brand">
                        Unable to load company profile
                    </h1>
                    <p className="mt-2 text-sm text-muted">
                        Something went wrong while retrieving this company.
                        Please try again.
                    </p>
                    <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                        <button
                            type="button"
                            onClick={() => {
                                void Promise.all([
                                    companyQuery.refetch(),
                                    jobsQuery.refetch(),
                                ])
                            }}
                            className="rounded-xl bg-brand px-5 py-2.5 text-sm font-medium text-white hover:bg-neutral-800"
                        >
                            Retry
                        </button>
                        <Link
                            to="/companies"
                            className="inline-flex items-center gap-2 rounded-xl border border-border bg-white px-5 py-2.5 text-sm font-medium text-brand hover:border-neutral-400"
                        >
                            <ArrowLeft size={15} aria-hidden="true" />
                            <span>Back to companies</span>
                        </Link>
                    </div>
                </div>
            )}

            {!isLoading && !isError && !company && (
                <div className="mx-auto max-w-xl rounded-2xl border border-dashed border-border p-12 text-center">
                    <SearchX
                        size={30}
                        className="mx-auto text-muted"
                        aria-hidden="true"
                    />
                    <h1 className="mt-4 text-xl font-bold text-brand">
                        Company not found
                    </h1>
                    <p className="mt-2 text-sm text-muted">
                        This company profile may have been removed or the URL
                        may be invalid.
                    </p>
                    <Link
                        to="/companies"
                        className="mt-6 inline-flex items-center gap-2 rounded-xl bg-brand px-5 py-2.5 text-sm font-medium text-white hover:bg-neutral-800"
                    >
                        <ArrowLeft size={15} aria-hidden="true" />
                        <span>Back to companies</span>
                    </Link>
                </div>
            )}

            {!isLoading && !isError && company && (
                <CompanyDetailsView
                    company={company}
                    availableJobs={availableJobs}
                    verifiedActiveCount={verifiedActiveCount}
                />
            )}
        </main>
    )
}
