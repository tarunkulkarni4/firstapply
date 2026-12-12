import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import LogoMarquee from './LogoMarquee'

import {
    primaryPlatforms,
    additionalPlatforms,
    featuredCompanies,
} from '../../config/sources'

export default function SourceShowcase() {
    return (
        <section
            id="sources"
            className="overflow-hidden border-y border-border bg-white py-16"
        >
            <div className="mx-auto max-w-7xl px-5 text-center">

                <p className="text-xs font-semibold uppercase tracking-widest text-muted">
                    Our planned source coverage
                </p>

                <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
                    Multiple platforms. One destination.
                </h2>

                <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-muted sm:text-base">
                    Our goal is to bring opportunities from job portals,
                    startups and leading companies into one place.
                </p>

                {/* Fixed primary platforms */}

                <div className="mx-auto mt-10 grid max-w-4xl grid-cols-2 gap-4 sm:grid-cols-4">

                    {primaryPlatforms.map((platform) => (
                        <div
                            key={platform.id}
                            className="flex h-24 items-center justify-center rounded-xl border border-border bg-white px-4 transition-colors hover:bg-background-soft"
                        >
                            {platform.logo ? (
                                <img
                                    src={platform.logo}
                                    alt={platform.name}
                                    className="h-9 w-auto max-w-full object-contain"
                                />
                            ) : (
                                <span className="text-xl font-bold tracking-tight sm:text-2xl">
                                    {platform.name}
                                </span>
                            )}
                        </div>
                    ))}

                </div>
            </div>

            {/* Additional job platforms */}

            <div className="mt-12">
                <p className="mb-5 text-center text-xs font-medium uppercase tracking-widest text-muted">
                    More job platforms
                </p>

                <LogoMarquee
                    items={additionalPlatforms}
                    direction="left"
                    label="Additional planned job platforms"
                />
            </div>

            {/* Companies */}

            <div className="mt-10">
                <p className="mb-5 text-center text-xs font-medium uppercase tracking-widest text-muted">
                    Startups and leading companies
                </p>

                <LogoMarquee
                    items={featuredCompanies}
                    direction="right"
                    label="Example companies for planned coverage"
                />
            </div>

            <p className="mx-auto mt-8 max-w-xl px-5 text-center text-xs leading-relaxed text-muted">
                Illustrative planned coverage. Integrations are being developed.
                FirstApply is not affiliated with these platforms or companies.
            </p>

            <div className="mt-6 text-center">
                <Link
                    to="/companies"
                    className="inline-flex items-center gap-2 rounded-xl border border-border bg-white px-5 py-2.5 text-sm font-medium text-brand transition-colors hover:border-neutral-400"
                >
                    <span>Discover companies</span>
                    <ArrowRight size={16} aria-hidden="true" />
                </Link>
            </div>

        </section>
    )
}