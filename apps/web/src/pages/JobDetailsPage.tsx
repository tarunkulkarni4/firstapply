import { useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import { AlertCircle, ArrowLeft, SearchX } from 'lucide-react'
import { useJobDetails } from '../features/jobs'
import JobDetailsView from '../features/jobs/components/JobDetailsView'

const DEFAULT_DOCUMENT_TITLE = 'FirstApply — Discover Early. Apply Early.'

export default function JobDetailsPage() {
    const { jobId } = useParams<{ jobId: string }>()
    const { data, isLoading, isError, refetch } = useJobDetails(jobId)

    const job = data?.job ?? null

    useEffect(() => {
        if (job) {
            document.title = `${job.title} at ${job.companyName} — FirstApply`
        } else if (!isLoading && !isError) {
            document.title = 'Job not found — FirstApply'
        } else {
            document.title = DEFAULT_DOCUMENT_TITLE
        }

        return () => {
            document.title = DEFAULT_DOCUMENT_TITLE
        }
    }, [job, isLoading, isError])

    return (
        <main className="mx-auto max-w-7xl px-5 py-12 sm:px-8 sm:py-16">
            {isLoading && (
                <div
                    aria-busy="true"
                    aria-label="Loading job details"
                    className="space-y-6"
                >
                    <div className="h-5 w-28 animate-pulse rounded bg-background-soft" />
                    <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
                        <div className="space-y-6 lg:col-span-2">
                            <div className="h-64 animate-pulse rounded-2xl border border-border bg-background-soft" />
                            <div className="h-56 animate-pulse rounded-2xl border border-border bg-background-soft" />
                        </div>
                        <div className="h-80 animate-pulse rounded-2xl border border-border bg-background-soft" />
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
                        Unable to load job details
                    </h1>
                    <p className="mt-2 text-sm text-muted">
                        Something went wrong while retrieving this job listing.
                        Please try again.
                    </p>
                    <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                        <button
                            type="button"
                            onClick={() => {
                                void refetch()
                            }}
                            className="rounded-xl bg-brand px-5 py-2.5 text-sm font-medium text-white hover:bg-neutral-800"
                        >
                            Retry
                        </button>
                        <Link
                            to="/#jobs"
                            className="inline-flex items-center gap-2 rounded-xl border border-border bg-white px-5 py-2.5 text-sm font-medium text-brand hover:border-neutral-400"
                        >
                            <ArrowLeft size={15} aria-hidden="true" />
                            <span>Back to jobs</span>
                        </Link>
                    </div>
                </div>
            )}

            {!isLoading && !isError && !job && (
                <div className="mx-auto max-w-xl rounded-2xl border border-dashed border-border p-12 text-center">
                    <SearchX
                        size={30}
                        className="mx-auto text-muted"
                        aria-hidden="true"
                    />
                    <h1 className="mt-4 text-xl font-bold text-brand">
                        Job listing not found
                    </h1>
                    <p className="mt-2 text-sm text-muted">
                        This job may have been removed, expired, or the link may
                        be invalid.
                    </p>
                    <Link
                        to="/#jobs"
                        className="mt-6 inline-flex items-center gap-2 rounded-xl bg-brand px-5 py-2.5 text-sm font-medium text-white hover:bg-neutral-800"
                    >
                        <ArrowLeft size={15} aria-hidden="true" />
                        <span>Back to jobs</span>
                    </Link>
                </div>
            )}

            {!isLoading && !isError && job && <JobDetailsView job={job} />}
        </main>
    )
}
