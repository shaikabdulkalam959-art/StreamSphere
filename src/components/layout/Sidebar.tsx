import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Home, Search, Play, UserCircle, LayoutGrid, LogOut } from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'

const SIDEBAR_ITEMS = [
  { name: 'Home', href: '/', icon: Home },
  { name: 'Browse', href: '/browse', icon: Search },
  { name: 'Live', href: '/live', icon: Play },
  { name: 'Following', href: '/following', icon: UserCircle },
  { name: 'Categories', href: '/categories', icon: LayoutGrid },
]

export function Sidebar() {
  const { user, logout } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()

  const handleLogout = async () => {
    await logout()
    navigate('/')
  }

  return (
    <div
      className="hidden lg:flex fixed top-16 bottom-0 left-0 z-40 w-64 bg-sidebar flex-col border-r border-white/10"
    >
      <div className="flex-1 flex flex-col">
        <div className="p-6 border-b border-white/10">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-accent to-accent-secondary rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-lg">S</span>
            </div>
            <span className="font-bold text-xl tracking-tighter">StreamSphere</span>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          {SIDEBAR_ITEMS.map((item) => {
            const Icon = item.icon
            const isActive = location.pathname === item.href
            return (
              <Link
                key={item.name}
                to={item.href}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-accent text-white'
                    : 'text-text-secondary hover:text-text-main hover:bg-white/5'
                }`}
              >
                <Icon size={20} />
                {item.name}
              </Link>
            )
          })}
        </nav>

        <div className="p-4 border-t border-white/10">
          {user ? (
            <>
              <Link
                to="/dashboard"
                className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-text-secondary hover:text-text-main hover:bg-white/5 transition-colors mb-2"
              >
                <UserCircle size={20} />
                Dashboard
              </Link>
              <Link
                to="/studio"
                className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-text-secondary hover:text-text-main hover:bg-white/5 transition-colors mb-4"
              >
                <Play size={20} className="text-live-red" />
                Stream Studio
              </Link>
              <button
                onClick={handleLogout}
                className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-live-red hover:bg-live-red/10 transition-colors"
              >
                <LogOut size={20} />
                Log out
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-text-secondary hover:text-text-main hover:bg-white/5 transition-colors mb-2"
              >
                <UserCircle size={20} />
                Log in
              </Link>
              <Link
                to="/signup"
                className="flex items-center gap-3 px-4 py-3 rounded-xl bg-accent text-white text-sm font-medium hover:bg-accent-secondary transition-colors"
              >
                <UserCircle size={20} className="text-white" />
                Sign up
              </Link>
            </>
          )}
        </div>
      </div>
    </div>
  )
}