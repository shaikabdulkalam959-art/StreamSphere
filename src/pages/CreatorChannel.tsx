import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { User, Users } from 'lucide-react'
import { channelService, streamService, followService } from '@/services'
import { useAuth } from '@/contexts/AuthContext'
import { StreamCard } from '@/components/cards/StreamCard'
import { EmptyStreams } from '@/components/common/EmptyState'

export default function CreatorChannel() {
  const { username } = useParams()
  const { user } = useAuth()
  const [channel, setChannel] = useState<any>(null)
  const [streams, setStreams] = useState<any[]>([])
  const [isFollowing, setIsFollowing] = useState(false)
  const [followerCount, setFollowerCount] = useState(0)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!username) return
    loadChannel()
  }, [username])

  async function loadChannel() {
    try {
      setLoading(true)
      const ch = await channelService.getByUsername(username as string)
      setChannel(ch)
      if (ch) {
        const activeStream = await streamService.getByChannelId(ch.$id)
        const streams = activeStream ? [activeStream] : []
        setStreams(streams)

        const count = await followService.getFollowerCount(ch.ownerId)
        setFollowerCount(count)

        if (user) {
          const following = await followService.isFollowing(user.$id, ch.ownerId)
          setIsFollowing(following)
        }
      }
    } catch (error) {
      console.error('Failed to load channel:', error)
    } finally {
      setLoading(false)
    }
  }

  async function handleFollow() {
    if (!user || !channel) return
    try {
      if (isFollowing) {
        await followService.unfollow(user.$id, channel.ownerId)
        setIsFollowing(false)
        setFollowerCount((c) => Math.max(0, c - 1))
      } else {
        await followService.follow(user.$id, channel.ownerId)
        setIsFollowing(true)
        setFollowerCount((c) => c + 1)
      }
    } catch (error: any) {
      console.error('Follow error:', error.message)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-bg p-6">
        <div className="animate-pulse bg-card/50 rounded-2xl h-96" />
      </div>
    )
  }

  if (!channel) {
    return (
      <div className="min-h-screen bg-bg flex items-center justify-center p-6">
        <div className="text-center">
          <h2 className="text-text-main font-bold">Channel not found</h2>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-bg p-6">
      {/* Channel Header */}
      <div className="flex flex-col lg:flex-row gap-6 items-start lg:items-center mb-8">
        <div className="relative">
          <div className="w-24 h-24 rounded-full bg-white/10 overflow-hidden border-4 border-white/10">
            <div className="w-full h-full flex items-center justify-center">
              <User size={48} className="text-text-secondary" />
            </div>
          </div>
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-4 mb-2">
            <h1 className="text-2xl font-bold text-text-main">{channel.username}</h1>
            {channel.isLive && !channel.isLocalSample && (
              <span className="flex items-center gap-1 px-2 py-1 bg-live-red text-white rounded-full text-xs font-bold animate-pulse">
                LIVE
              </span>
            )}
          </div>
          <p className="text-text-secondary">{channel.title}</p>
          <div className="flex items-center gap-4 mt-4 text-sm">
            {!channel.isLocalSample && (
              <div className="flex items-center gap-1 text-text-secondary">
                <Users size={16} />
                <span>{followerCount.toLocaleString()} followers</span>
              </div>
            )}
          </div>

          {!channel.isLocalSample && user && user.$id !== channel.ownerId ? (
            <button
              onClick={handleFollow}
              className={`mt-4 px-6 py-2 rounded-lg font-medium transition-colors ${
                isFollowing
                  ? 'bg-white/10 text-text-main hover:bg-white/20'
                  : 'bg-accent text-white hover:bg-accent-secondary'
              }`}
            >
              {isFollowing ? 'Following' : 'Follow'}
            </button>
          ) : (
            !channel.isLocalSample && user && user.$id === channel.ownerId ? (
              <button className="mt-4 px-6 py-2 bg-accent text-white rounded-lg font-medium hover:bg-accent-secondary transition-colors">
                Go Live
              </button>
            ) : null
          )}
        </div>
      </div>

      {/* Recent Broadcasts */}
      <div className="mb-8">
        <h2 className="text-xl font-bold text-text-main mb-4">
          {channel.isLocalSample ? 'Videos' : 'Recent Broadcasts'}
        </h2>
        {streams.length === 0 ? (
          <EmptyStreams />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {streams.map((stream) => (
              <StreamCard key={stream.$id} stream={stream} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}