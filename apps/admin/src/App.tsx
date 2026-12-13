import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { AdminStateProvider } from './context/AdminStateContext'
import AppRouter from './routes/AppRouter'

const queryClient = new QueryClient()

export default function App() {
    return (
        <QueryClientProvider client={queryClient}>
            <AdminStateProvider>
                <AppRouter />
            </AdminStateProvider>
        </QueryClientProvider>
    )
}
