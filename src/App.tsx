import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import { AuthProvider } from '@/contexts/AuthContext'
import { Navbar, Sidebar } from '@/components/layout'
import { Toaster } from 'sonner'

// Pages
import Home from '@/pages/Home'
import Browse from '@/pages/Browse'
import Live from '@/pages/Live'
import Categories from '@/pages/Categories'
import SearchResults from '@/pages/SearchResults'
import WatchStream from '@/pages/WatchStream'
import CreatorChannel from '@/pages/CreatorChannel'
import Following from '@/pages/Following'
import Login from '@/pages/Login'
import Signup from '@/pages/Signup'
import UserProfile from '@/pages/UserProfile'
import CreatorDashboard from '@/pages/CreatorDashboard'
import StreamStudioPage from '@/pages/StreamStudioPage'
import Notifications from '@/pages/Notifications'
import Settings from '@/pages/Settings'
import AdminModeration from '@/pages/AdminModeration'

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth()
  if (isLoading) return null
  if (!isAuthenticated) return <Navigate to="/login" replace />
  return <>{children}</>
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <div className="min-h-screen bg-bg text-text-main">
          <Toaster position="top-right" richColors />
          <Navbar />
          <Sidebar />
          <main className="min-h-screen pt-16 lg:pl-64">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/browse" element={<Browse />} />
              <Route path="/live" element={<Live />} />
              <Route path="/categories" element={<Categories />} />
              <Route path="/categories/:slug" element={<Categories />} />
              <Route path="/search" element={<SearchResults />} />
              <Route path="/watch/:streamId" element={<WatchStream />} />
              <Route path="/channel/:username" element={<CreatorChannel />} />
              <Route path="/following" element={<ProtectedRoute><Following /></ProtectedRoute>} />
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<Signup />} />
              <Route path="/profile" element={<ProtectedRoute><UserProfile /></ProtectedRoute>} />
              <Route path="/dashboard" element={<ProtectedRoute><CreatorDashboard /></ProtectedRoute>} />
              <Route path="/studio/:channelId?" element={<ProtectedRoute><StreamStudioPage /></ProtectedRoute>} />
              <Route path="/notifications" element={<ProtectedRoute><Notifications /></ProtectedRoute>} />
              <Route path="/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
              <Route path="/admin" element={<ProtectedRoute><AdminModeration /></ProtectedRoute>} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
        </div>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App