import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import AppErrorBoundary from './components/shared/AppErrorBoundary'
import { AdminStateProvider } from './context/AdminStateContext'
import AppRouter from './routes/AppRouter'

function shouldRetryAdminQuery(failureCount: number, error: unknown): boolean {
    if (failureCount >= 2) return false
    if (
        typeof error === 'object' &&
        error !== null &&
        'status' in error &&
        typeof (error as { status: unknown }).status === 'number'
    ) {
        const status = (error as { status: number }).status
        if (status === 401 || status === 403 || status === 404) {
            return false
        }
    }
    return true
}

const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            staleTime: 60 * 1000,
            refetchOnWindowFocus: false,
            retry: shouldRetryAdminQuery,
        },
    },
})

export default function App() {
    return (
        <AppErrorBoundary>
            <QueryClientProvider client={queryClient}>
                <AdminStateProvider>
                    <AppRouter />
                </AdminStateProvider>
            </QueryClientProvider>
        </AppErrorBoundary>
    )
}
