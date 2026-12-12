import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Menu, X } from 'lucide-react'

export default function Header() {
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

    return (
        <header className="sticky top-0 z-50 border-b border-border bg-white/95 backdrop-blur-md">
            <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:px-8">
                <Link
                    to="/"
                    onClick={() => setMobileMenuOpen(false)}
                    className="text-2xl font-bold tracking-tighter"
                >
                    firstapply.
                </Link>

                <nav
                    aria-label="Primary navigation"
                    className="hidden items-center gap-8 text-sm font-medium md:flex"
                >
                    <Link to="/jobs" className="hover:text-muted">
                        Explore Jobs
                    </Link>

                    <Link to="/companies" className="hover:text-muted">
                        Companies
                    </Link>

                    <Link to="/#sources" className="hover:text-muted">
                        Sources
                    </Link>

                    <Link to="/#about" className="hover:text-muted">
                        About
                    </Link>
                </nav>

                <div className="flex items-center gap-3">
                    <button
                        disabled
                        title="Authentication coming soon"
                        className="rounded-lg bg-brand px-5 py-2.5 text-sm font-medium text-white"
                    >
                        Sign in
                    </button>

                    <button
                        type="button"
                        onClick={() => setMobileMenuOpen((prev) => !prev)}
                        aria-expanded={mobileMenuOpen}
                        aria-controls="mobile-primary-nav"
                        aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
                        className="inline-flex items-center justify-center rounded-lg border border-border p-2 text-brand md:hidden"
                    >
                        {mobileMenuOpen ? (
                            <X size={18} aria-hidden="true" />
                        ) : (
                            <Menu size={18} aria-hidden="true" />
                        )}
                    </button>
                </div>
            </div>

            {mobileMenuOpen && (
                <nav
                    id="mobile-primary-nav"
                    aria-label="Mobile navigation"
                    className="border-t border-border bg-white px-5 py-4 md:hidden"
                >
                    <div className="flex flex-col gap-3 text-sm font-medium">
                        <Link
                            to="/jobs"
                            onClick={() => setMobileMenuOpen(false)}
                            className="py-1.5 hover:text-muted"
                        >
                            Explore Jobs
                        </Link>
                        <Link
                            to="/companies"
                            onClick={() => setMobileMenuOpen(false)}
                            className="py-1.5 hover:text-muted"
                        >
                            Companies
                        </Link>
                        <Link
                            to="/#sources"
                            onClick={() => setMobileMenuOpen(false)}
                            className="py-1.5 hover:text-muted"
                        >
                            Sources
                        </Link>
                        <Link
                            to="/#about"
                            onClick={() => setMobileMenuOpen(false)}
                            className="py-1.5 hover:text-muted"
                        >
                            About
                        </Link>
                    </div>
                </nav>
            )}
        </header>
    )
}