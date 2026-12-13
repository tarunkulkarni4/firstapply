import { Suspense, lazy, useEffect } from 'react'
import {
    BrowserRouter,
    Outlet,
    Route,
    Routes,
    useLocation,
} from 'react-router-dom'
import Footer from '../components/layout/Footer'
import Header from '../components/layout/Header'
import Home from '../pages/Home'

const ExploreJobsPage = lazy(() => import('../pages/ExploreJobsPage'))
const JobDetailsPage = lazy(() => import('../pages/JobDetailsPage'))
const CompaniesPage = lazy(() => import('../pages/CompaniesPage'))
const CompanyDetailsPage = lazy(() => import('../pages/CompanyDetailsPage'))
const LoginPage = lazy(() => import('../pages/LoginPage'))
const RegisterPage = lazy(() => import('../pages/RegisterPage'))
const ForgotPasswordPage = lazy(() => import('../pages/ForgotPasswordPage'))
const ResetPasswordPage = lazy(() => import('../pages/ResetPasswordPage'))
const VerifyEmailPage = lazy(() => import('../pages/VerifyEmailPage'))
const AccountLayout = lazy(
    () => import('../features/profile/components/AccountLayout'),
)
const AccountOverviewPage = lazy(() => import('../pages/AccountOverviewPage'))
const SavedJobsPage = lazy(() => import('../pages/SavedJobsPage'))
const JobPreferencesPage = lazy(() => import('../pages/JobPreferencesPage'))
const NotificationsPage = lazy(() => import('../pages/NotificationsPage'))
const AccountSettingsPage = lazy(() => import('../pages/AccountSettingsPage'))
const NotFoundPage = lazy(() => import('../pages/NotFoundPage'))

function RouteLoadingFallback() {
    return (
        <div
            role="status"
            aria-live="polite"
            aria-label="Loading page"
            className="mx-auto max-w-7xl px-5 py-16 sm:px-8"
        >
            <div className="h-6 w-48 animate-pulse rounded bg-background-soft" />
            <div className="mt-6 h-56 animate-pulse rounded-2xl border border-border bg-background-soft" />
        </div>
    )
}

function ScrollManager() {
    const { pathname, hash } = useLocation()

    useEffect(() => {
        if (hash) {
            const targetId = hash.slice(1)
            const element = document.getElementById(targetId)
            if (element) {
                element.scrollIntoView()
                return
            }
        }

        window.scrollTo({ top: 0, left: 0, behavior: 'auto' })
    }, [pathname, hash])

    return null
}

function MainLayout() {
    return (
        <div className="flex min-h-screen flex-col">
            <a
                href="#main-content"
                className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-lg focus:bg-brand focus:px-4 focus:py-2 focus:text-xs focus:font-semibold focus:text-white"
            >
                Skip to main content
            </a>

            <Header />

            <div id="main-content" tabIndex={-1} className="flex-1 outline-none">
                <Outlet />
            </div>

            <Footer />
        </div>
    )
}

export default function AppRouter() {
    return (
        <BrowserRouter>
            <ScrollManager />
            <Suspense fallback={<RouteLoadingFallback />}>
                <Routes>
                    <Route element={<MainLayout />}>
                        <Route path="/" element={<Home />} />
                        <Route path="/jobs" element={<ExploreJobsPage />} />
                        <Route
                            path="/jobs/:jobId"
                            element={<JobDetailsPage />}
                        />
                        <Route path="/companies" element={<CompaniesPage />} />
                        <Route
                            path="/companies/:companySlug"
                            element={<CompanyDetailsPage />}
                        />
                        <Route path="/account" element={<AccountLayout />}>
                            <Route index element={<AccountOverviewPage />} />
                            <Route
                                path="saved-jobs"
                                element={<SavedJobsPage />}
                            />
                            <Route
                                path="preferences"
                                element={<JobPreferencesPage />}
                            />
                            <Route
                                path="notifications"
                                element={<NotificationsPage />}
                            />
                            <Route
                                path="settings"
                                element={<AccountSettingsPage />}
                            />
                        </Route>
                        <Route path="*" element={<NotFoundPage />} />
                    </Route>

                    <Route path="/login" element={<LoginPage />} />
                    <Route path="/register" element={<RegisterPage />} />
                    <Route
                        path="/forgot-password"
                        element={<ForgotPasswordPage />}
                    />
                    <Route
                        path="/reset-password"
                        element={<ResetPasswordPage />}
                    />
                    <Route path="/verify-email" element={<VerifyEmailPage />} />
                </Routes>
            </Suspense>
        </BrowserRouter>
    )
}
