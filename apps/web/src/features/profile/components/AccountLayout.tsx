import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import {
    Bell,
    Bookmark,
    LayoutGrid,
    Lock,
    Settings,
    SlidersHorizontal,
} from 'lucide-react'
import { buildAuthUrlWithRedirect } from '../../auth/utils/authRedirect'
import { useWorkspace } from '../hooks/useWorkspace'
import type { DevWorkspaceScenario } from '../data/demoWorkspace'

const ACCOUNT_NAV_ITEMS = [
    { to: '/account', label: 'Overview', icon: LayoutGrid, end: true },
    {
        to: '/account/saved-jobs',
        label: 'Saved jobs',
        icon: Bookmark,
        end: false,
    },
    {
        to: '/account/preferences',
        label: 'Job preferences',
        icon: SlidersHorizontal,
        end: false,
    },
    {
        to: '/account/notifications',
        label: 'Notifications',
        icon: Bell,
        end: false,
    },
    {
        to: '/account/settings',
        label: 'Account settings',
        icon: Settings,
        end: false,
    },
]

const DEV_SCENARIOS: Array<{ id: DevWorkspaceScenario; label: string }> = [
    { id: 'populated', label: 'Populated' },
    { id: 'empty_saved', label: 'Empty saved' },
    { id: 'missing_preferences', label: 'Missing prefs' },
]

export default function AccountLayout() {
    const location = useLocation()
    const { isAuthenticated, isPreviewMode, scenario, setScenario } =
        useWorkspace()

    const currentPath = `${location.pathname}${location.search}`

    // Production visitors (and unauthenticated users) see an honest sign-in boundary.
    if (!isAuthenticated && !isPreviewMode) {
        return (
            <main className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-24">
                <div className="mx-auto max-w-lg rounded-2xl border border-border bg-white p-8 text-center sm:p-10">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-border bg-background-soft text-brand">
                        <Lock size={20} aria-hidden="true" />
                    </div>

                    <h1 className="mt-5 text-2xl font-bold tracking-tight text-brand">
                        Sign in to access your workspace
                    </h1>

                    <p className="mt-3 text-sm leading-relaxed text-muted">
                        Your personal overview, saved jobs, job preferences, and
                        account settings require authentication, which is not
                        yet enabled.
                    </p>

                    <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-center">
                        <Link
                            to={buildAuthUrlWithRedirect('/login', currentPath)}
                            className="inline-flex h-11 items-center justify-center rounded-xl bg-brand px-6 text-sm font-semibold text-white transition-colors hover:bg-neutral-800"
                        >
                            Sign in
                        </Link>
                        <Link
                            to="/jobs"
                            className="inline-flex h-11 items-center justify-center rounded-xl border border-border bg-white px-6 text-sm font-medium text-brand transition-colors hover:border-neutral-400"
                        >
                            Continue browsing jobs
                        </Link>
                    </div>
                </div>
            </main>
        )
    }

    return (
        <main className="mx-auto max-w-7xl px-5 py-10 sm:px-8 sm:py-12">
            {isPreviewMode && (
                <div
                    role="note"
                    className="mb-8 flex flex-col gap-3 rounded-2xl border border-border bg-background-soft px-4 py-3.5 text-xs sm:flex-row sm:items-center sm:justify-between"
                >
                    <p className="text-muted">
                        <span className="font-semibold text-brand">
                            Development preview:
                        </span>{' '}
                        Viewing fictional workspace data for UI testing. Changes
                        are temporary in-memory only and not persisted.
                    </p>

                    <div className="flex flex-wrap items-center gap-1.5">
                        {DEV_SCENARIOS.map((item) => (
                            <button
                                key={item.id}
                                type="button"
                                onClick={() => setScenario(item.id)}
                                className={`rounded-lg border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                                    scenario === item.id
                                        ? 'border-brand bg-brand text-white'
                                        : 'border-border bg-white text-brand hover:border-neutral-400'
                                }`}
                            >
                                {item.label}
                            </button>
                        ))}
                    </div>
                </div>
            )}

            {/* Mobile account navigation tabs */}
            <nav
                aria-label="Account navigation"
                className="mb-6 flex gap-2 overflow-x-auto pb-2 lg:hidden"
            >
                {ACCOUNT_NAV_ITEMS.map((item) => {
                    const Icon = item.icon
                    return (
                        <NavLink
                            key={item.to}
                            to={item.to}
                            end={item.end}
                            className={({ isActive }) =>
                                `inline-flex shrink-0 items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-medium transition-colors ${
                                    isActive
                                        ? 'border-brand bg-brand text-white'
                                        : 'border-border bg-white text-brand hover:border-neutral-400'
                                }`
                            }
                        >
                            <Icon size={14} aria-hidden="true" />
                            <span>{item.label}</span>
                        </NavLink>
                    )
                })}
            </nav>

            <div className="flex flex-col gap-8 lg:flex-row lg:items-start">
                {/* Desktop compact sidebar */}
                <aside
                    aria-label="Account navigation"
                    className="hidden w-60 shrink-0 lg:block"
                >
                    <nav className="space-y-1">
                        {ACCOUNT_NAV_ITEMS.map((item) => {
                            const Icon = item.icon
                            return (
                                <NavLink
                                    key={item.to}
                                    to={item.to}
                                    end={item.end}
                                    className={({ isActive }) =>
                                        `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                                            isActive
                                                ? 'bg-brand text-white'
                                                : 'text-neutral-700 hover:bg-background-soft hover:text-brand'
                                        }`
                                    }
                                >
                                    <Icon size={16} aria-hidden="true" />
                                    <span>{item.label}</span>
                                </NavLink>
                            )
                        })}
                    </nav>
                </aside>

                {/* Main workspace content */}
                <div className="min-w-0 flex-1">
                    <div className="max-w-4xl">
                        <Outlet />
                    </div>
                </div>
            </div>
        </main>
    )
}
