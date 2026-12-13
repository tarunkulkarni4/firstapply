import { Link } from 'react-router-dom'
import { Bookmark, SlidersHorizontal, Zap } from 'lucide-react'

const PRODUCT_BENEFITS = [
    {
        icon: Zap,
        text: 'Discover opportunities sooner.',
    },
    {
        icon: Bookmark,
        text: 'Save jobs that matter to you.',
    },
    {
        icon: SlidersHorizontal,
        text: 'Personalize your job discovery experience.',
    },
]

export default function AuthBrandPanel() {
    return (
        <aside
            aria-label="FirstApply overview"
            className="relative hidden overflow-hidden bg-brand text-white lg:flex lg:flex-col lg:justify-between lg:p-12 xl:p-14"
        >
            {/* Subtle monochrome architectural grid */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-[0.06]"
                style={{
                    backgroundImage:
                        'linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)',
                    backgroundSize: '48px 48px',
                }}
            />

            <div className="relative z-10">
                <Link
                    to="/"
                    className="inline-block text-2xl font-bold tracking-tighter text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
                >
                    firstapply.
                </Link>
            </div>

            <div className="relative z-10 my-auto max-w-md py-12">
                <h2 className="text-3xl font-bold leading-[1.14] tracking-tight text-white xl:text-4xl">
                    Your next opportunity starts here.
                </h2>

                <p className="mt-4 text-base leading-relaxed text-neutral-400">
                    Discover early. Apply early. Stay ahead.
                </p>

                <ul className="mt-10 space-y-4 border-t border-white/10 pt-8">
                    {PRODUCT_BENEFITS.map((benefit) => {
                        const Icon = benefit.icon
                        return (
                            <li
                                key={benefit.text}
                                className="flex items-center gap-3.5 text-sm text-neutral-300"
                            >
                                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-white">
                                    <Icon size={15} aria-hidden="true" />
                                </span>
                                <span>{benefit.text}</span>
                            </li>
                        )
                    })}
                </ul>
            </div>

            <div className="relative z-10 flex items-center justify-between border-t border-white/10 pt-6 text-xs text-neutral-400">
                <span>© {new Date().getFullYear()} FirstApply</span>
                <Link
                    to="/jobs"
                    className="font-medium text-neutral-300 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                    Browse as guest →
                </Link>
            </div>
        </aside>
    )
}
