import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Eye, Film, MessageCircle, Play, Users } from 'lucide-react'
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { StreamCard } from '@/components/cards/StreamCard'
import { useAuth } from '@/contexts/AuthContext'
import { channelService, followService, streamService } from '@/services'
import type { Channel, Stream } from '@/types'

interface DashboardStats {
  totalFollowers: number
  totalStreams: number
  totalViewers: number
}

export default function CreatorDashboard() {
  const { user } = useAuth()
  const [channel, setChannel] = useState<Channel | null>(null)
  const [streams, setStreams] = useState<Stream[]>([])
  const [stats, setStats] = useState<DashboardStats>({
    totalFollowers: 0,
    totalStreams: 0,
    totalViewers: 0,
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    if (!user) {
      setLoading(false)
      return
    }

    const loadDashboard = async () => {
      setLoading(true)
      try {
        const currentChannel = await channelService.getByOwnerId(user.$id)
        if (cancelled) return
        setChannel(currentChannel)
        if (!currentChannel) return

        const [followers, liveStreams] = await Promise.all([
          followService.getFollowers(user.$id),
          streamService.getLiveStreams(),
        ])
        if (cancelled) return

        const channelStreams = liveStreams.filter((stream) => stream.ownerId === user.$id)
        setStreams(channelStreams)
        setStats({
          totalFollowers: followers.length,
          totalStreams: channelStreams.length,
          totalViewers: channelStreams.reduce((total, stream) => total + (stream.viewerCount || 0), 0),
        })
      } catch (error) {
        console.error('Failed to load dashboard:', error)
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    void loadDashboard()
    return () => {
      cancelled = true
    }
  }, [user])

  const viewerData = streams.map((stream) => ({
    stream: stream.title,
    viewers: stream.viewerCount || 0,
  }))

  if (loading) {
    return (
      <div className="min-h-screen bg-bg p-6">
        <div className="animate-pulse bg-card/50 rounded-2xl h-96" />
      </div>
    )
  }

  if (!channel) {
    return (
      <div className="min-h-screen bg-bg p-6 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-bold text-text-main">No channel found</h2>
          <p className="text-text-secondary">Create a channel to access your dashboard</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-bg p-6">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-text-main">Creator Dashboard</h1>
          <p className="text-text-secondary">Manage your channel and view analytics</p>
        </div>
        <Link
          to={`/studio/${channel.$id}`}
          className="px-6 py-2 bg-accent text-white rounded-lg font-medium hover:bg-accent-secondary transition-colors flex items-center gap-2"
        >
          <Play size={18} /> Start Streaming
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-card rounded-2xl p-6 border border-white/10">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-text-secondary text-sm">Total Followers</p>
              <h3 className="text-2xl font-bold text-text-main">{stats.totalFollowers}</h3>
            </div>
            <Users size={20} className="text-accent" />
          </div>
        </div>
        <div className="bg-card rounded-2xl p-6 border border-white/10">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-text-secondary text-sm">Live Streams</p>
              <h3 className="text-2xl font-bold text-text-main">{stats.totalStreams}</h3>
            </div>
            <Play size={20} className="text-accent" />
          </div>
        </div>
        <div className="bg-card rounded-2xl p-6 border border-white/10">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-text-secondary text-sm">Current Viewers</p>
              <h3 className="text-2xl font-bold text-text-main">{stats.totalViewers}</h3>
            </div>
            <Eye size={20} className="text-accent" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <h2 className="text-xl font-bold text-text-main mb-6">Live Streams</h2>
          {streams.length === 0 ? (
            <div className="text-center py-10">
              <Film size={32} className="text-text-secondary mx-auto mb-4" />
              <p className="text-text-secondary">No live streams. Start your first stream!</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {streams.map((stream) => <StreamCard key={stream.$id} stream={stream} />)}
            </div>
          )}
        </div>

        <div className="bg-card rounded-2xl p-6 border border-white/10">
          <h3 className="font-bold text-text-main mb-4">Viewer Trends</h3>
          {viewerData.length === 0 ? (
            <p className="text-sm text-text-secondary">Viewer analytics will appear when you are live.</p>
          ) : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={viewerData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="white/5" />
                  <XAxis dataKey="stream" stroke="white/50" tick={{ fontSize: 12 }} />
                  <YAxis stroke="white/50" tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Line type="monotone" dataKey="viewers" stroke="#9147FF" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
          <div className="mt-6 flex items-center gap-2 text-sm text-text-secondary">
            <MessageCircle size={16} />
            Chat analytics require a configured analytics collection.
          </div>
        </div>
      </div>
    </div>
  )
}
