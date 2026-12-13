import { Suspense, lazy } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import AdminLayout from '../components/layout/AdminLayout'
import { LoadingState } from '../components/ui/StatePanels'

const LoginPage = lazy(() => import('../pages/LoginPage'))
const DashboardPage = lazy(() => import('../pages/DashboardPage'))
const JobsPage = lazy(() => import('../pages/JobsPage'))
const JobDetailsPage = lazy(() => import('../pages/JobDetailsPage'))
const CompaniesPage = lazy(() => import('../pages/CompaniesPage'))
const SourcesPage = lazy(() => import('../pages/SourcesPage'))
const SourceDetailsPage = lazy(() => import('../pages/SourceDetailsPage'))
const CollectionRunsPage = lazy(() => import('../pages/CollectionRunsPage'))
const CollectionRunDetailsPage = lazy(
    () => import('../pages/CollectionRunDetailsPage'),
)
const ErrorsPage = lazy(() => import('../pages/ErrorsPage'))
const ManualPublishingPage = lazy(
    () => import('../pages/ManualPublishingPage'),
)
const ReportsPage = lazy(() => import('../pages/ReportsPage'))
const UsersPage = lazy(() => import('../pages/UsersPage'))
const AnalyticsPage = lazy(() => import('../pages/AnalyticsPage'))
const AuditLogsPage = lazy(() => import('../pages/AuditLogsPage'))
const SettingsPage = lazy(() => import('../pages/SettingsPage'))
const NotFoundPage = lazy(() => import('../pages/NotFoundPage'))

export default function AppRouter() {
    return (
        <BrowserRouter>
            <Suspense
                fallback={
                    <div className="p-6">
                        <LoadingState label="Loading page..." />
                    </div>
                }
            >
                <Routes>
                    <Route path="/login" element={<LoginPage />} />

                    <Route element={<AdminLayout />}>
                        <Route path="/" element={<DashboardPage />} />
                        <Route path="/jobs" element={<JobsPage />} />
                        <Route
                            path="/jobs/:jobId"
                            element={<JobDetailsPage />}
                        />
                        <Route path="/companies" element={<CompaniesPage />} />
                        <Route path="/sources" element={<SourcesPage />} />
                        <Route
                            path="/sources/:sourceId"
                            element={<SourceDetailsPage />}
                        />
                        <Route
                            path="/collection-runs"
                            element={<CollectionRunsPage />}
                        />
                        <Route
                            path="/collection-runs/:runId"
                            element={<CollectionRunDetailsPage />}
                        />
                        <Route path="/errors" element={<ErrorsPage />} />
                        <Route
                            path="/manual-publishing"
                            element={<ManualPublishingPage />}
                        />
                        <Route path="/reports" element={<ReportsPage />} />
                        <Route path="/users" element={<UsersPage />} />
                        <Route path="/analytics" element={<AnalyticsPage />} />
                        <Route path="/audit-logs" element={<AuditLogsPage />} />
                        <Route path="/settings" element={<SettingsPage />} />
                        <Route path="*" element={<NotFoundPage />} />
                    </Route>
                </Routes>
            </Suspense>
        </BrowserRouter>
    )
}
