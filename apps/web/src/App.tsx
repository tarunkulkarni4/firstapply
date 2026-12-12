import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import Header from './components/layout/Header'
import Footer from './components/layout/Footer'
import Home from './pages/Home'

const queryClient = new QueryClient()

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <div className="flex min-h-screen flex-col">
        <Header />

        <div className="flex-1">
          <Home />
        </div>

        <Footer />
      </div>
    </QueryClientProvider>
  )
}