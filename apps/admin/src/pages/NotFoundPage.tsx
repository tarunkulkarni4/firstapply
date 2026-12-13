import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { EmptyState } from '../components/ui/StatePanels'

export default function NotFoundPage() {
    useEffect(() => {
        document.title = 'Page Not Found — FirstApply Admin'
    }, [])

    return (
        <div className="mx-auto max-w-lg py-12 text-center">
            <EmptyState
                title="Page not found"
                description="The requested administrative route does not exist."
            />
            <Link
                to="/"
                className="mt-4 inline-flex rounded-lg bg-brand px-4 py-2 text-xs font-semibold text-white hover:bg-neutral-800"
            >
                Return to dashboard
            </Link>
        </div>
    )
}
