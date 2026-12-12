import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Compass } from 'lucide-react'

const DEFAULT_DOCUMENT_TITLE = 'FirstApply — Discover Early. Apply Early.'

export default function NotFoundPage() {
    useEffect(() => {
        document.title = 'Page not found — FirstApply'
        return () => {
            document.title = DEFAULT_DOCUMENT_TITLE
        }
    }, [])

    return (
        <main className="mx-auto max-w-7xl px-5 py-24 sm:px-8">
            <div className="mx-auto max-w-xl rounded-2xl border border-border bg-white p-10 text-center sm:p-12">
                <Compass
                    size={32}
                    className="mx-auto text-muted"
                    aria-hidden="true"
                />
                <p className="mt-4 text-xs font-semibold uppercase tracking-widest text-muted">
                    404
                </p>
                <h1 className="mt-2 text-2xl font-bold tracking-tight text-brand sm:text-3xl">
                    Page not found
                </h1>
                <p className="mt-3 text-sm leading-relaxed text-muted">
                    The page you are looking for does not exist or may have been
                    moved.
                </p>

                <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                    <Link
                        to="/"
                        className="inline-flex items-center gap-2 rounded-xl bg-brand px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-neutral-800"
                    >
                        <ArrowLeft size={15} aria-hidden="true" />
                        <span>Back to homepage</span>
                    </Link>
                    <Link
                        to="/#jobs"
                        className="inline-flex items-center gap-2 rounded-xl border border-border bg-white px-5 py-2.5 text-sm font-medium text-brand transition-colors hover:border-neutral-400"
                    >
                        <span>Explore jobs</span>
                    </Link>
                </div>
            </div>
        </main>
    )
}
