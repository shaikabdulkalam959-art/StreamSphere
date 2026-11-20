import { useState, type FormEvent } from 'react'
import { Bell, CreditCard, Mail, Monitor, Palette, ShieldAlert, User } from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import { authService } from '@/services/authService'
import { useToast } from '@/hooks/useToast'

const SETTINGS_ITEMS = [
  { name: 'Account', icon: User, key: 'account' },
  { name: 'Email & Password', icon: Mail, key: 'email' },
  { name: 'Privacy', icon: ShieldAlert, key: 'privacy' },
  { name: 'Notifications', icon: Bell, key: 'notifications' },
  { name: 'Stream Settings', icon: Monitor, key: 'stream' },
  { name: 'Appearance', icon: Palette, key: 'appearance' },
  { name: 'Billing', icon: CreditCard, key: 'billing' },
]

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'An unexpected error occurred'
}

export default function Settings() {
  const { user } = useAuth()
  const [activeTab, setActiveTab] = useState('account')
  const { showError, showSuccess } = useToast()

  const handleUpdateName = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    const name = String(formData.get('name') || '').trim()
    if (!name) {
      showError('Please enter a display name')
      return
    }

    try {
      await authService.updateName(name)
      showSuccess('Name updated successfully')
    } catch (error) {
      showError('Update failed', getErrorMessage(error))
    }
  }

  const handleUpdateEmail = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    const email = String(formData.get('email') || '').trim()
    const password = String(formData.get('password') || '')
    try {
      await authService.updateEmail(email, password)
      showSuccess('Email updated successfully')
    } catch (error) {
      showError('Email update failed', getErrorMessage(error))
    }
  }

  const handleUpdatePassword = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    const newPassword = String(formData.get('newPassword') || '')
    const currentPassword = String(formData.get('currentPassword') || '')
    try {
      await authService.updatePassword(newPassword, currentPassword)
      event.currentTarget.reset()
      showSuccess('Password updated successfully')
    } catch (error) {
      showError('Password update failed', getErrorMessage(error))
    }
  }

  const activeSetting = SETTINGS_ITEMS.find((item) => item.key === activeTab)

  return (
    <div className="min-h-screen bg-bg p-6">
      <div className="max-w-5xl mx-auto">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-text-main">Settings</h1>
          <p className="text-text-secondary">Manage your StreamSphere account</p>
        </div>

        <div className="flex flex-col lg:flex-row gap-6">
          <nav aria-label="Settings sections" className="lg:w-72 flex-shrink-0">
            <div className="bg-card rounded-2xl p-1 border border-white/10">
              {SETTINGS_ITEMS.map((item) => {
                const Icon = item.icon
                const isActive = activeTab === item.key
                return (
                  <button
                    key={item.key}
                    type="button"
                    aria-current={isActive ? 'page' : undefined}
                    onClick={() => setActiveTab(item.key)}
                    className={`w-full flex items-center gap-4 px-6 py-4 text-sm font-medium transition-colors ${
                      isActive ? 'bg-accent text-white' : 'text-text-secondary hover:text-text-main hover:bg-white/5'
                    }`}
                  >
                    <Icon size={20} />
                    {item.name}
                  </button>
                )
              })}
            </div>
          </nav>

          <section className="flex-1 bg-card rounded-2xl p-6 border border-white/10">
            {activeTab === 'account' && (
              <>
                <h2 className="text-xl font-bold text-text-main mb-6">Account Settings</h2>
                <form onSubmit={handleUpdateName} className="space-y-6 max-w-md">
                  <div>
                    <label htmlFor="display-name" className="block text-sm font-medium text-text-secondary mb-2">
                      Display Name
                    </label>
                    <input id="display-name" name="name" type="text" defaultValue={user?.name} required className="input-field" />
                  </div>
                  <button type="submit" className="px-6 py-2 bg-accent text-white rounded-lg font-medium hover:bg-accent-secondary transition-colors">
                    Save Changes
                  </button>
                </form>
              </>
            )}

            {activeTab === 'email' && (
              <div className="space-y-8 max-w-md">
                <div>
                  <h2 className="text-xl font-bold text-text-main mb-6">Update Email</h2>
                  <form onSubmit={handleUpdateEmail} className="space-y-4">
                    <div>
                      <label htmlFor="new-email" className="block text-sm font-medium text-text-secondary mb-2">New Email</label>
                      <input id="new-email" name="email" type="email" required className="input-field" />
                    </div>
                    <div>
                      <label htmlFor="email-password" className="block text-sm font-medium text-text-secondary mb-2">Current Password</label>
                      <input id="email-password" name="password" type="password" required className="input-field" />
                    </div>
                    <button type="submit" className="px-6 py-2 bg-accent text-white rounded-lg font-medium hover:bg-accent-secondary transition-colors">
                      Update Email
                    </button>
                  </form>
                </div>
                <div className="border-t border-white/10 pt-6">
                  <h2 className="text-xl font-bold text-text-main mb-6">Update Password</h2>
                  <form onSubmit={handleUpdatePassword} className="space-y-4">
                    <div>
                      <label htmlFor="new-password" className="block text-sm font-medium text-text-secondary mb-2">New Password</label>
                      <input id="new-password" name="newPassword" type="password" minLength={8} required className="input-field" />
                    </div>
                    <div>
                      <label htmlFor="current-password" className="block text-sm font-medium text-text-secondary mb-2">Current Password</label>
                      <input id="current-password" name="currentPassword" type="password" required className="input-field" />
                    </div>
                    <button type="submit" className="px-6 py-2 bg-accent text-white rounded-lg font-medium hover:bg-accent-secondary transition-colors">
                      Update Password
                    </button>
                  </form>
                </div>
              </div>
            )}

            {activeTab !== 'account' && activeTab !== 'email' && (
              <>
                <h2 className="text-xl font-bold text-text-main mb-3">{activeSetting?.name}</h2>
                <p className="text-text-secondary">
                  These settings are not connected to a backend yet.
                </p>
              </>
            )}
          </section>
        </div>
      </div>
    </div>
  )
}
