import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Search, ArrowRight, Zap, X } from 'lucide-react'
import SourceShowcase from '../components/shared/SourceShowcase'
import {
    JobFeed,
    buildExploreJobsUrlFromHome,
    type JobCategoryFilter,
} from '../features/jobs'

interface PopularSearchOption {
    label: string
    query?: string
    category?: JobCategoryFilter
}

const POPULAR_SEARCHES: PopularSearchOption[] = [
    { label: 'Software Engineer', query: 'Software Engineer' },
    { label: 'Freshers', category: 'freshers' },
    { label: 'Internships', category: 'internships' },
    { label: 'Remote', category: 'remote' },
]

export default function Home() {
    const [searchQuery, setSearchQuery] = useState('')
    const [selectedCategory, setSelectedCategory] =
        useState<JobCategoryFilter>('all')

    useEffect(() => {
        document.title = 'FirstApply — Discover Early. Apply Early.'
    }, [])

    function scrollToJobs() {
        document.getElementById('jobs')?.scrollIntoView()
    }

    function handlePopularClick(option: PopularSearchOption) {
        if (option.category) {
            setSelectedCategory(option.category)
            setSearchQuery('')
        } else if (option.query) {
            setSearchQuery(option.query)
            setSelectedCategory('all')
        }
        scrollToJobs()
    }

    function handleResetFilters() {
        setSearchQuery('')
        setSelectedCategory('all')
    }

    return (
        <main>
            <section className="mx-auto max-w-7xl px-5 py-24 text-center sm:py-32">

                <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-border px-4 py-2 text-xs font-medium">
                    <Zap size={14} />
                    Discover early. Apply early.
                </div>

                <h1 className="text-5xl font-bold leading-tight tracking-tighter sm:text-7xl lg:text-8xl">
                    Find your next job.
                    <br />
                    Before everyone else.
                </h1>

                <p className="mx-auto mt-7 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">
                    Our goal is simple — help you discover jobs sooner,
                    become an early applicant and improve your chances
                    of getting hired.
                </p>

                <form
                    onSubmit={(event) => {
                        event.preventDefault()
                        scrollToJobs()
                    }}
                    className="mx-auto mt-10 flex max-w-2xl flex-col gap-3 rounded-2xl border border-border p-3 shadow-sm sm:flex-row sm:items-center"
                >
                    <div className="flex flex-1 items-center gap-3 px-3">
                        <Search size={20} className="shrink-0 text-muted" />

                        <input
                            type="search"
                            aria-label="Search jobs"
                            value={searchQuery}
                            onChange={(event) => setSearchQuery(event.target.value)}
                            placeholder="Job title, company or skill"
                            className="w-full bg-transparent py-3 outline-none"
                        />

                        {searchQuery && (
                            <button
                                type="button"
                                aria-label="Clear search"
                                onClick={() => setSearchQuery('')}
                                className="rounded-full p-1 text-muted transition-colors hover:text-brand"
                            >
                                <X size={16} />
                            </button>
                        )}
                    </div>

                    <button
                        type="submit"
                        className="flex items-center justify-center gap-2 rounded-xl bg-brand px-7 py-4 font-medium text-white"
                    >
                        Search jobs
                        <ArrowRight size={18} />
                    </button>
                </form>

                <div className="mt-6 flex flex-wrap items-center justify-center gap-3 text-sm">
                    <span className="text-muted">Popular:</span>

                    {POPULAR_SEARCHES.map((item) => {
                        const isActive = item.category
                            ? selectedCategory === item.category && !searchQuery
                            : searchQuery.toLowerCase() ===
                              (item.query ?? '').toLowerCase()

                        return (
                            <button
                                key={item.label}
                                type="button"
                                onClick={() => handlePopularClick(item)}
                                aria-pressed={isActive}
                                className={`rounded-full border px-4 py-2 transition-colors ${
                                    isActive
                                        ? 'border-brand bg-brand text-white'
                                        : 'border-border bg-white text-brand hover:border-neutral-400'
                                }`}
                            >
                                {item.label}
                            </button>
                        )
                    })}
                </div>

            </section>

            <SourceShowcase />

            <section
                id="jobs"
                className="mx-auto max-w-7xl px-5 py-20"
            >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <h2 className="text-3xl font-bold tracking-tight">
                            Latest opportunities
                        </h2>

                        <p className="mt-3 text-muted">
                            Newly discovered jobs, all in one place.
                        </p>
                    </div>

                    <Link
                        to={buildExploreJobsUrlFromHome(
                            searchQuery,
                            selectedCategory,
                        )}
                        className="inline-flex items-center gap-2 self-start rounded-xl border border-border bg-white px-4 py-2.5 text-sm font-medium text-brand transition-colors hover:border-neutral-400 sm:self-auto"
                    >
                        <span>View all jobs</span>
                        <ArrowRight size={16} aria-hidden="true" />
                    </Link>
                </div>

                <JobFeed
                    searchQuery={searchQuery}
                    selectedCategory={selectedCategory}
                    onSelectCategory={setSelectedCategory}
                    onResetFilters={handleResetFilters}
                />
            </section>

            <section
                id="about"
                className="bg-background-soft px-5 py-24 text-center"
            >
                <h2 className="text-4xl font-bold tracking-tight sm:text-5xl">
                    Your job search deserves a head start.
                </h2>

                <p className="mx-auto mt-5 max-w-xl leading-relaxed text-muted">
                    Spend less time searching across different platforms
                    and more time applying to relevant opportunities.
                </p>
            </section>

            <section className="bg-brand px-5 py-24 text-center text-white">
                <span className="text-sm text-neutral-400">
                    Coming soon
                </span>

                <h2 className="mt-4 text-4xl font-bold tracking-tight sm:text-5xl">
                    New jobs. Straight to your phone.
                </h2>

                <p className="mx-auto mt-5 max-w-xl text-neutral-400">
                    Get relevant job opportunities directly through
                    WhatsApp and email, with original application links.
                </p>
            </section>

            <div className="border-t border-border bg-background-soft px-5 py-10 text-center">
                <p className="text-xl font-bold">firstapply.</p>

                <p className="mt-3 text-sm text-muted">
                    Discover early. Apply early. Stay ahead.
                </p>
            </div>
        </main>
    )
}