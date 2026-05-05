import { useState } from 'react'
import { useAuth } from './hooks/useAuth'
import { LandingPage } from './pages/LandingPage'
import { Dashboard } from './pages/Dashboard'
import { Spinner } from './components/ui/spinner'
import { Toaster } from './components/ui/sonner'

export default function App() {
  const { user, loading, isAuthenticated } = useAuth()
  const [currentPage, setCurrentPage] = useState<'landing' | 'store'>('landing')

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center bg-background">
        <Spinner className="w-8 h-8 text-primary" />
      </div>
    )
  }

  return (
    <>
      {isAuthenticated ? (
        <Dashboard />
      ) : (
        <LandingPage onLogin={() => {}} />
      )}
      <Toaster position="top-center" expand={true} richColors />
    </>
  )
}
