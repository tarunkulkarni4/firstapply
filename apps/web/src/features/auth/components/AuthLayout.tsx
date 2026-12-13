import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import AuthBrandPanel from './AuthBrandPanel'

interface AuthLayoutProps {
    children: ReactNode
    guestHref?: string
}

export default function AuthLayout({
    children,
    guestHref = '/jobs',
}: AuthLayoutProps) {
    return (
        <div className="min-h-screen bg-white text-brand lg:grid lg:grid-cols-[40%_60%]">
            <AuthBrandPanel />

            <div className="flex min-h-screen flex-col">
                {/* Deliberate mobile-only header */}
                <header className="flex items-center justify-between border-b border-border px-5 py-4 lg:hidden">
                    <Link
                        to="/"
                        className="text-xl font-bold tracking-tighter text-brand"
                    >
                        firstapply.
                    </Link>

                    <Link
                        to={guestHref}
                        className="text-xs font-medium text-muted transition-colors hover:text-brand"
                    >
                        Continue browsing
                    </Link>
                </header>

                <main className="flex flex-1 items-center justify-center px-5 py-10 sm:px-8 sm:py-14">
                    <div className="w-full max-w-[420px]">{children}</div>
                </main>
            </div>
        </div>
    )
}
