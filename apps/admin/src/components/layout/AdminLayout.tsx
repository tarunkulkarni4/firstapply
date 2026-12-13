import { useState } from 'react'
import { Link, NavLink, Outlet } from 'react-router-dom'
import {
    Activity,
    AlertTriangle,
    BarChart3,
    Briefcase,
    Building2,
    FilePlus2,
    Flag,
    History,
    LayoutDashboard,
    Lock,
    Menu,
    PanelLeftClose,
    PanelLeftOpen,
    Radio,
    Settings,
    Users,
    X,
} from 'lucide-react'
import { useAdminState } from '../../hooks/useAdminState'
import StatusBadge from '../ui/StatusBadge'

interface NavGroup {
    label: string
    items: Array<{
        to: string
        label: string
        icon: typeof LayoutDashboard
        end?: boolean
    }>
}

const NAV_GROUPS: NavGroup[] = [
    {
        label: 'Overview',
        items: [
            {
                to: '/',
                label: 'Dashboard',
                icon: LayoutDashboard,
                end: true,
            },
        ],
    },
    {
        label: 'Content',
        items: [
            { to: '/jobs', label: 'Jobs', icon: Briefcase },
            { to: '/companies', label: 'Companies', icon: Building2 },
            { to: '/sources', label: 'Sources', icon: Radio },
            {
                to: '/manual-publishing',
                label: 'Manual publishing',
                icon: FilePlus2,
            },
        ],
    },
    {
        label: 'Operations',
        items: [
            {
                to: '/collection-runs',
                label: 'Collection runs',
                icon: Activity,
            },
            { to: '/errors', label: 'Error logs', icon: AlertTriangle },
            { to: '/reports', label: 'User reports', icon: Flag },
        ],
    },
    {
        label: 'Platform',
        items: [
            { to: '/users', label: 'Users', icon: Users },
            { to: '/analytics', label: 'Analytics', icon: BarChart3 },
            { to: '/audit-logs', label: 'Audit logs', icon: History },
            { to: '/settings', label: 'Settings', icon: Settings },
        ],
    },
]

export default function AdminLayout() {
    const { isAuthenticated, isPreviewMode } = useAdminState()
    const [collapsed, setCollapsed] = useState(false)
    const [mobileOpen, setMobileOpen] = useState(false)

    // Production must not expose administrative workspace or fixtures without real backend auth.
    if (!isAuthenticated && !isPreviewMode) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-background-soft px-5">
                <main className="w-full max-w-md rounded-xl border border-border bg-white p-8 text-center">
                    <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl border border-border bg-background-soft text-brand">
                        <Lock size={20} aria-hidden="true" />
                    </div>
                    <h1 className="mt-4 text-xl font-bold text-brand">
                        Administrator access required
                    </h1>
                    <p className="mt-2 text-xs leading-relaxed text-muted">
                        FirstApply Admin is an internal operations console. Sign
                        in with an authorized administrator account once backend
                        authentication is connected.
                    </p>
                    <Link
                        to="/login"
                        className="mt-6 inline-flex h-10 items-center justify-center rounded-lg bg-brand px-5 text-xs font-semibold text-white hover:bg-neutral-800"
                    >
                        Go to administrator sign in
                    </Link>
                </main>
            </div>
        )
    }

    function renderNav(onNavigate?: () => void, isCompact = false) {
        return (
            <nav aria-label="Admin sidebar navigation" className="space-y-5">
                {NAV_GROUPS.map((group) => (
                    <div key={group.label}>
                        {!isCompact && (
                            <p className="mb-1.5 px-3 text-[10px] font-semibold uppercase tracking-widest text-muted">
                                {group.label}
                            </p>
                        )}
                        <ul className="space-y-0.5">
                            {group.items.map((item) => {
                                const Icon = item.icon
                                return (
                                    <li key={item.to}>
                                        <NavLink
                                            to={item.to}
                                            end={item.end}
                                            onClick={onNavigate}
                                            title={
                                                isCompact
                                                    ? item.label
                                                    : undefined
                                            }
                                            className={({ isActive }) =>
                                                `flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium transition-colors ${
                                                    isActive
                                                        ? 'bg-brand text-white'
                                                        : 'text-neutral-700 hover:bg-background-soft hover:text-brand'
                                                } ${isCompact ? 'justify-center px-2' : ''}`
                                            }
                                        >
                                            <Icon
                                                size={16}
                                                className="shrink-0"
                                                aria-hidden="true"
                                            />
                                            {!isCompact && (
                                                <span className="truncate">
                                                    {item.label}
                                                </span>
                                            )}
                                        </NavLink>
                                    </li>
                                )
                            })}
                        </ul>
                    </div>
                ))}
            </nav>
        )
    }

    return (
        <div className="flex min-h-screen bg-background-soft text-brand">
            <a
                href="#admin-main-content"
                className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-lg focus:bg-brand focus:px-4 focus:py-2 focus:text-xs font-semibold focus:text-white"
            >
                Skip to main content
            </a>
            {/* Desktop collapsible sidebar */}
            <aside
                className={`hidden shrink-0 border-r border-border bg-white lg:flex lg:flex-col ${
                    collapsed ? 'w-16' : 'w-60'
                }`}
            >
                <div className="flex h-14 items-center justify-between border-b border-border px-3.5">
                    {!collapsed && (
                        <Link
                            to="/"
                            className="text-sm font-bold tracking-tight text-brand"
                        >
                            firstapply.{' '}
                            <span className="font-normal text-muted">
                                admin
                            </span>
                        </Link>
                    )}
                    <button
                        type="button"
                        onClick={() => setCollapsed((prev) => !prev)}
                        aria-label={
                            collapsed ? 'Expand sidebar' : 'Collapse sidebar'
                        }
                        className="rounded-lg p-1.5 text-muted hover:bg-background-soft hover:text-brand"
                    >
                        {collapsed ? (
                            <PanelLeftOpen size={16} aria-hidden="true" />
                        ) : (
                            <PanelLeftClose size={16} aria-hidden="true" />
                        )}
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto px-2.5 py-4">
                    {renderNav(undefined, collapsed)}
                </div>
            </aside>

            {/* Main area */}
            <div className="flex min-w-0 flex-1 flex-col">
                <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-border bg-white px-4 sm:px-6">
                    <div className="flex items-center gap-3">
                        <button
                            type="button"
                            onClick={() => setMobileOpen(true)}
                            aria-label="Open navigation menu"
                            className="rounded-lg border border-border p-1.5 text-brand lg:hidden"
                        >
                            <Menu size={18} aria-hidden="true" />
                        </button>

                        <Link
                            to="/"
                            className="text-sm font-bold tracking-tight text-brand lg:hidden"
                        >
                            firstapply.{' '}
                            <span className="font-normal text-muted">
                                admin
                            </span>
                        </Link>

                        {isPreviewMode && (
                            <StatusBadge
                                label="Development preview (fictional fixtures)"
                                tone="amber"
                            />
                        )}
                    </div>

                    <div className="flex items-center gap-3">
                        <Link
                            to="/login"
                            className="rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-brand hover:border-neutral-400"
                        >
                            Admin sign in
                        </Link>
                    </div>
                </header>

                <main
                    id="admin-main-content"
                    tabIndex={-1}
                    className="min-w-0 flex-1 p-4 outline-none sm:p-6 lg:p-8"
                >
                    <Outlet />
                </main>
            </div>

            {/* Mobile drawer */}
            {mobileOpen && (
                <div
                    role="dialog"
                    aria-modal="true"
                    aria-label="Mobile navigation"
                    className="fixed inset-0 z-50 flex bg-black/40 lg:hidden"
                    onClick={(e) => {
                        if (e.target === e.currentTarget) setMobileOpen(false)
                    }}
                >
                    <div className="flex h-full w-64 flex-col bg-white shadow-xl">
                        <div className="flex h-14 items-center justify-between border-b border-border px-4">
                            <span className="text-sm font-bold tracking-tight text-brand">
                                firstapply.{' '}
                                <span className="font-normal text-muted">
                                    admin
                                </span>
                            </span>
                            <button
                                type="button"
                                onClick={() => setMobileOpen(false)}
                                aria-label="Close navigation menu"
                                className="rounded-lg p-1 text-muted hover:text-brand"
                            >
                                <X size={18} aria-hidden="true" />
                            </button>
                        </div>
                        <div className="flex-1 overflow-y-auto p-3">
                            {renderNav(() => setMobileOpen(false), false)}
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
