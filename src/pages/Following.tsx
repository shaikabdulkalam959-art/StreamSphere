import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { User, Play } from 'lucide-react'
import { followService, channelService } from '@/services'
import { useAuth } from '@/contexts/AuthContext'

export default function Following() {
  const { user } = useAuth()
  const [channels, setChannels] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) {
      setLoading(false)
      return
    }
    loadFollowing(user.$id)
  }, [user])

  async function loadFollowing(userId: string) {
    try {
      setLoading(true)
      const follows = await followService.getFollowing(userId)
      // Load channel details for each follow
      const channelPromises = follows.map((f: any) =>
        channelService.getByOwnerId(f.creatorId)
      )
      const channelResults = await Promise.all(channelPromises)
      setChannels(channelResults.filter(Boolean))
    } catch (error) {
      console.error('Failed to load following:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-bg p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i}>
              <div className="stream-card flex flex-col gap-3">
                <div className="aspect-video bg-card/50 rounded-xl overflow-hidden">
                  <div className="w-full h-full animate-pulse bg-gradient-to-r from-white/10 via-white/20 to-white/10" />
                </div>
                <div className="p-3">
                  <div className="h-4 bg-white/10 rounded w-1/2 mb-2" />
                  <div className="h-4 bg-white/10 rounded w-3/4" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  if (channels.length === 0) {
    return (
      <div className="min-h-screen bg-bg p-6 flex flex-col items-center justify-center">
        <div className="text-center">
          <div className="w-24 h-24 bg-white/10 rounded-full flex items-center justify-center mb-6">
            <User size={32} className="text-text-secondary" />
          </div>
          <h2 className="text-xl font-bold text-text-main">You're not following anyone yet</h2>
          <p className="text-text-secondary">Browse channels and follow your favorite creators</p>
          <Link to="/browse" className="mt-4 inline-block px-6 py-2 bg-accent text-white rounded-lg font-medium hover:bg-accent-secondary transition-colors">
            Browse Channels
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-bg p-6">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-text-main">Following</h1>
        <p className="text-text-secondary">Streams from creators you follow</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {channels.map((channel: any) => (
          <div key={channel.$id} className="bg-card rounded-xl overflow-hidden border border-white/10 hover:border-accent/50 transition-colors group">
            <div className="relative aspect-video overflow-hidden bg-black">
              <div className="w-full h-full object-cover">
                <div className="w-full h-full bg-gray-900/50 flex items-center justify-center">
                  <Play size={32} className="text-white/50" />
                </div>
              </div>
              {channel.isLive && (
                <div className="absolute top-3 left-3 flex items-center gap-1">
                  <div className="w-2 h-2 bg-live-red rounded-full animate-pulse" />
                  <span className="text-xs font-bold text-white">LIVE</span>
                </div>
              )}
            </div>
            <div className="p-3">
              <div className="flex items-center gap-2 mb-1">
                <div className="w-6 h-6 rounded-full bg-white/10 flex items-center justify-center overflow-hidden">
                  <User size={14} className="text-text-secondary" />
                </div>
                <span className="text-xs font-medium text-text-main truncate">
                  {channel.username}
                </span>
              </div>
              <h3 className="font-medium text-text-main line-clamp-2 mb-1">{channel.title}</h3>
              <div className="flex items-center gap-2 text-xs text-text-secondary">
                <span>{channel.isLive ? 'Live' : 'Offline'}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}