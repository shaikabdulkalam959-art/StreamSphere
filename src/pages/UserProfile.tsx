import { useState, type ChangeEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { Edit2, LogOut, Mail, Settings, User } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { useAuth } from '@/contexts/AuthContext'
import { storageService } from '@/services'
import { useToast } from '@/hooks/useToast'

const schema = z.object({
  displayName: z.string().min(2, 'Display name must be at least 2 characters'),
  bio: z.string().max(500, 'Bio must be less than 500 characters'),
})

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'An unexpected error occurred'
}

export default function UserProfile() {
  const { user, profile, updateProfile, logout } = useAuth()
  const navigate = useNavigate()
  const { showError, showSuccess } = useToast()
  const [isEditing, setIsEditing] = useState(false)
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null)
  const bucketId = import.meta.env.VITE_APPWRITE_STORAGE_BUCKET_ID || ''
  const avatarUrl = profile?.avatarId && bucketId
    ? storageService.getFileUrl(bucketId, profile.avatarId)
    : null

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: {
      displayName: profile?.displayName || '',
      bio: profile?.bio || '',
    },
  })

  const onSubmit = async (data: z.infer<typeof schema>) => {
    try {
      await updateProfile({
        displayName: data.displayName,
        bio: data.bio,
      })
      showSuccess('Profile updated')
      setIsEditing(false)
    } catch (error) {
      showError('Update failed', getErrorMessage(error))
    }
  }

  const handleAvatarChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return
    if (!bucketId) {
      showError('Avatar upload is not configured', 'Set VITE_APPWRITE_STORAGE_BUCKET_ID in your .env file')
      return
    }

    try {
      const uploaded = await storageService.uploadFile(bucketId, file)
      await updateProfile({ avatarId: uploaded.$id })
      setAvatarPreview(uploaded.url)
      showSuccess('Avatar updated')
    } catch (error) {
      showError('Upload failed', getErrorMessage(error))
    }
  }

  const handleLogout = async () => {
    try {
      await logout()
      navigate('/')
    } catch (error) {
      showError('Logout failed', getErrorMessage(error))
    }
  }

  return (
    <div className="min-h-screen bg-bg p-6">
      <div className="max-w-3xl mx-auto">
        <div className="flex flex-col lg:flex-row gap-8 items-start">
          <div className="flex-shrink-0">
            <div className="relative">
              <div className="w-32 h-32 rounded-full bg-white/10 overflow-hidden border-4 border-white/10 mb-4">
                {avatarPreview || avatarUrl ? (
                  <img src={avatarPreview || avatarUrl || ''} alt="Profile avatar" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <User size={48} className="text-text-secondary" />
                  </div>
                )}
              </div>
              {!isEditing && (
                <button
                  type="button"
                  aria-label="Edit profile"
                  onClick={() => {
                    reset({
                      displayName: profile?.displayName || '',
                      bio: profile?.bio || '',
                    })
                    setIsEditing(true)
                  }}
                  className="absolute bottom-0 right-0 bg-accent text-white p-2 rounded-full hover:bg-accent-secondary transition-colors"
                >
                  <Edit2 size={16} />
                </button>
              )}
            </div>
          </div>

          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-2xl font-bold text-text-main">
                {profile?.displayName || user?.name || 'User'}
              </h1>
              <span className="text-accent font-medium text-sm">@{profile?.username || user?.email}</span>
            </div>
            <p className="text-text-secondary mb-4">{profile?.bio || 'No bio yet'}</p>
            <div className="flex items-center gap-2 text-sm text-text-secondary mb-5">
              <Mail size={16} />
              <span>{user?.email}</span>
            </div>
            {!isEditing && (
              <button
                type="button"
                onClick={() => navigate('/settings')}
                className="px-4 py-2 bg-white/10 rounded-lg text-text-secondary hover:text-text-main hover:bg-white/20 transition-colors text-sm"
              >
                <Settings size={16} className="inline mr-2" />
                Settings
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="px-4 py-2 bg-white/10 text-live-red rounded-lg font-medium hover:bg-live-red/10 transition-colors text-sm"
          >
            <LogOut size={16} className="inline mr-2" />
            Log out
          </button>
        </div>

        {isEditing && (
          <div className="mt-8 bg-card rounded-2xl p-6 border border-white/10">
            <h2 className="text-lg font-bold text-text-main mb-4">Edit Profile</h2>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div>
                <label htmlFor="profile-display-name" className="block text-sm font-medium text-text-secondary mb-2">Display Name</label>
                <input id="profile-display-name" {...register('displayName')} type="text" className="input-field" />
                {errors.displayName && <p className="text-live-red text-sm mt-1">{errors.displayName.message}</p>}
              </div>
              <div>
                <label htmlFor="profile-bio" className="block text-sm font-medium text-text-secondary mb-2">Bio</label>
                <textarea id="profile-bio" {...register('bio')} rows={3} className="input-field" />
                {errors.bio && <p className="text-live-red text-sm mt-1">{errors.bio.message}</p>}
              </div>
              <div>
                <label htmlFor="profile-avatar" className="block text-sm font-medium text-text-secondary mb-2">Avatar</label>
                <input
                  id="profile-avatar"
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarChange}
                  className="block w-full text-sm text-text-secondary"
                />
              </div>
              <div className="flex gap-3">
                <button type="submit" disabled={isSubmitting} className="px-6 py-2 bg-accent text-white rounded-lg font-medium hover:bg-accent-secondary disabled:opacity-50">
                  {isSubmitting ? 'Saving...' : 'Save Changes'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    reset()
                    setAvatarPreview(null)
                    setIsEditing(false)
                  }}
                  className="px-6 py-2 bg-white/10 text-text-main rounded-lg font-medium hover:bg-white/20"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  )
}
