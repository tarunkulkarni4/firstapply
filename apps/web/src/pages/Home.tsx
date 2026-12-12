import { Search, ArrowRight, Zap } from 'lucide-react'
import SourceShowcase from '../components/shared/SourceShowcase'

export default function Home() {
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
                        document.getElementById('jobs')?.scrollIntoView()
                    }}
                    className="mx-auto mt-10 flex max-w-2xl flex-col gap-3 rounded-2xl border border-border p-3 shadow-sm sm:flex-row sm:items-center"
                >
                    <div className="flex flex-1 items-center gap-3 px-3">
                        <Search size={20} className="text-muted" />

                        <input
                            type="search"
                            aria-label="Search jobs"
                            placeholder="Job title, company or skill"
                            className="w-full bg-transparent py-3 outline-none"
                        />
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

                    {[
                        'Software Engineer',
                        'Freshers',
                        'Internships',
                        'Remote',
                    ].map((item) => (
                        <span
                            key={item}
                            className="rounded-full border border-border px-4 py-2"
                        >
                            {item}
                        </span>
                    ))}
                </div>

            </section>

            <SourceShowcase />

            <section
                id="jobs"
                className="mx-auto max-w-7xl px-5 py-20"
            >
                <h2 className="text-3xl font-bold tracking-tight">
                    Latest opportunities
                </h2>

                <p className="mt-3 text-muted">
                    Newly discovered jobs, all in one place.
                </p>

                <div className="mt-8 rounded-2xl border border-dashed border-border p-12 text-center text-muted">
                    Job listings will appear once our collection engine is connected.
                </div>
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