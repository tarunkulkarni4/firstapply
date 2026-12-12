import { Link } from 'react-router-dom'

export default function Footer() {
    return (
        <footer className="border-t border-border bg-background-soft">
            <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8">
                <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <Link to="/" className="text-2xl font-bold tracking-tighter">
                            firstapply.
                        </Link>

                        <p className="mt-2 text-sm text-muted">
                            Discover early. Apply early. Stay ahead.
                        </p>
                    </div>

                    <p className="text-sm text-muted">
                        © {new Date().getFullYear()} FirstApply.
                        All rights reserved.
                    </p>
                </div>
            </div>
        </footer>
    )
}