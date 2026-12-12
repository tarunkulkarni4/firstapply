import { Link } from 'react-router-dom'

export default function Header() {
    return (
        <header className="sticky top-0 z-50 border-b border-border bg-white/95 backdrop-blur-md">
            <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:px-8">
                <Link
                    to="/"
                    className="text-2xl font-bold tracking-tighter"
                >
                    firstapply.
                </Link>

                <nav className="hidden items-center gap-8 text-sm font-medium md:flex">
                    <Link to="/#jobs" className="hover:text-muted">
                        Explore Jobs
                    </Link>

                    <Link to="/#sources" className="hover:text-muted">
                        Sources
                    </Link>

                    <Link to="/#about" className="hover:text-muted">
                        About
                    </Link>
                </nav>

                <button
                    disabled
                    title="Authentication coming soon"
                    className="rounded-lg bg-brand px-5 py-2.5 text-sm font-medium text-white"
                >
                    Sign in
                </button>
            </div>
        </header>
    )
}