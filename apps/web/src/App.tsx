import Header from './components/layout/Header'
import Footer from './components/layout/Footer'
import Home from './pages/Home'

export default function App() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />

      <div className="flex-1">
        <Home />
      </div>

      <Footer />
    </div>
  )
}