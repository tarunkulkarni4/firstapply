import { useEffect } from 'react'
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom'
import Footer from '../components/layout/Footer'
import Header from '../components/layout/Header'
import CompaniesPage from '../pages/CompaniesPage'
import CompanyDetailsPage from '../pages/CompanyDetailsPage'
import ExploreJobsPage from '../pages/ExploreJobsPage'
import Home from '../pages/Home'
import JobDetailsPage from '../pages/JobDetailsPage'
import NotFoundPage from '../pages/NotFoundPage'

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
            <Header />

            <div className="flex-1">
                <Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/jobs" element={<ExploreJobsPage />} />
                    <Route path="/jobs/:jobId" element={<JobDetailsPage />} />
                    <Route path="/companies" element={<CompaniesPage />} />
                    <Route
                        path="/companies/:companySlug"
                        element={<CompanyDetailsPage />}
                    />
                    <Route path="*" element={<NotFoundPage />} />
                </Routes>
            </div>

            <Footer />
        </div>
    )
}

export default function AppRouter() {
    return (
        <BrowserRouter>
            <ScrollManager />
            <MainLayout />
        </BrowserRouter>
    )
}
