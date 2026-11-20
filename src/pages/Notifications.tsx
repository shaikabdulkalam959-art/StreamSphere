import { useEffect, useState } from 'react'
import { Bell } from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import { notificationService } from '@/services'
import type { Notification } from '@/types'

export default function Notifications() {
  const { user } = useAuth()
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    if (!user) {
      setLoading(false)
      return
    }

    const loadNotifications = async () => {
      setLoading(true)
      try {
        const result = await notificationService.getByUserId(user.$id)
        if (!cancelled) setNotifications(result)
      } catch (error) {
        console.error('Failed to load notifications:', error)
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    void loadNotifications()
    return () => {
      cancelled = true
    }
  }, [user])

  const markAsRead = async (notification: Notification) => {
    if (!user || notification.isRead) return
    try {
      await notificationService.markAsRead(notification.$id, user.$id)
      setNotifications((current) =>
        current.map((item) => item.$id === notification.$id ? { ...item, isRead: true } : item)
      )
    } catch (error) {
      console.error('Failed to mark notification as read:', error)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-bg p-6">
        <div className="animate-pulse bg-card/50 rounded-2xl h-96" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-bg p-6">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-text-main">Notifications</h1>
        <p className="text-text-secondary">Stay updated with your channel activity</p>
      </div>

      {notifications.length === 0 ? (
        <div className="text-center py-20">
          <div className="w-24 h-24 bg-white/10 rounded-full flex items-center justify-center mx-auto mb-6">
            <Bell size={32} className="text-text-secondary" />
          </div>
          <h2 className="text-xl font-bold text-text-main mb-2">No notifications</h2>
          <p className="text-text-secondary">You'll see notifications here when someone interacts with your content</p>
        </div>
      ) : (
        <div className="space-y-4">
          {notifications.map((notification) => (
            <button
              key={notification.$id}
              type="button"
              onClick={() => void markAsRead(notification)}
              className={`w-full text-left bg-card rounded-xl p-4 border border-white/10 hover:border-accent/50 transition-colors flex items-start gap-3 ${!notification.isRead ? 'border-l-2 border-l-accent' : ''}`}
            >
              <div className="w-10 h-10 rounded-full bg-accent/10 flex-shrink-0 flex items-center justify-center text-accent">
                <Bell size={20} />
              </div>
              <div className="flex-1">
                <p className="text-sm text-text-main">{notification.message}</p>
                <p className="text-xs text-text-secondary mt-1">
                  {new Date(notification.createdAt).toLocaleString()}
                </p>
              </div>
              {!notification.isRead && <span className="w-2 h-2 bg-accent rounded-full" aria-label="Unread" />}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
