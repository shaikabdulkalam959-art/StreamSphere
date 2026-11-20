import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
  Search,
  Menu,
  UserCircle,
  Bell,
  Play,
  Plus,
} from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import { useToast } from '@/hooks/useToast'

const NAV_ITEMS = [
  { name: 'Home', href: '/', icon: Play },
  { name: 'Browse', href: '/browse', icon: Search },
  { name: 'Following', href: '/following', icon: UserCircle },
  { name: 'Categories', href: '/categories', icon: Plus },
]

export function Navbar() {
  const [searchQuery, setSearchQuery] = useState('')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const location = useLocation()
  const { user, logout } = useAuth()
  const { showError } = useToast()

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      const searchParams = new URLSearchParams()
      searchParams.set('q', searchQuery)
      window.location.href = `/search?${searchParams.toString()}`
    }
  }

  const handleLogout = async () => {
    try {
      await logout()
    } catch (error: any) {
      showError('Logout failed', error.message)
    }
  }

  return (
    <nav className="fixed top-0 left-0 right-0 h-16 bg-sidebar border-b border-white/10 z-50 flex items-center justify-between px-4">
      {/* Left: Logo */}
      <div className="flex items-center gap-8">
        <Link to="/" className="flex items-center gap-2">
          <div className="w-8 h-8 bg-gradient-to-br from-accent to-accent-secondary rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-lg">S</span>
          </div>
          <span className="font-bold text-xl tracking-tighter">StreamSphere</span>
        </Link>

        <div className="hidden md:flex items-center gap-8">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon
            const isActive = location.pathname === item.href
            return (
              <Link
                key={item.name}
                to={item.href}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-accent text-white'
                    : 'text-text-secondary hover:text-text-main hover:bg-white/5'
                }`}
              >
                <Icon size={18} />
                {item.name}
              </Link>
            )
          })}
        </div>
      </div>

      {sidebarOpen && (
        <div className="lg:hidden absolute top-16 left-0 right-0 bg-sidebar border-b border-white/10 p-3">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon
            return (
              <Link
                key={item.name}
                to={item.href}
                onClick={() => setSidebarOpen(false)}
                className="flex items-center gap-3 px-4 py-3 rounded-lg text-sm text-text-secondary hover:bg-white/5"
              >
                <Icon size={18} />
                {item.name}
              </Link>
            )
          })}
        </div>
      )}

      {/* Center: Search */}
      <div className="hidden lg:flex lg:w-1/3">
        <form onSubmit={handleSearch} className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-text-secondary size-5" />
          <input
            type="text"
            placeholder="Search channels, games, and more"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-card border border-white/10 rounded-full px-4 py-2 pl-10 text-sm text-white focus:outline-none focus:border-accent"
          />
        </form>
      </div>

      {/* Right: User actions */}
      <div className="flex items-center gap-4">
        {user ? (
          <>
            <button
              className="p-2 text-text-secondary hover:text-text-main transition-colors relative"
              aria-label="Notifications"
            >
              <Bell size={20} />
              <span className="absolute top-1 right-1 w-2 h-2 bg-live-red rounded-full border-2 border-sidebar" />
            </button>
            <button
              onClick={() => setSidebarOpen(true)}
              className="p-2 text-text-secondary hover:text-text-main transition-colors"
              aria-label="User menu"
            >
              <UserCircle size={24} className="text-white" />
            </button>
            <button
              onClick={handleLogout}
              className="text-sm text-text-secondary hover:text-text-main transition-colors"
            >
              Log out
            </button>
          </>
        ) : (
          <>
            <Link
              to="/login"
              className="hidden sm:flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-text-secondary hover:text-text-main hover:bg-white/5 transition-colors"
            >
              Log in
            </Link>
            <Link
              to="/signup"
              className="flex items-center gap-2 px-5 py-2 rounded-lg bg-accent text-white text-sm font-medium hover:bg-accent-secondary transition-colors"
            >
              Sign up
            </Link>
          </>
        )}
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="lg:hidden p-2 text-text-secondary hover:text-text-main"
          aria-label="Toggle sidebar"
        >
          <Menu size={24} />
        </button>
      </div>
    </nav>
  )
}