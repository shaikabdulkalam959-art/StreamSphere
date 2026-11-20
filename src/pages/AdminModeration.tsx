import { useState, useEffect } from 'react'
import { ShieldAlert, User, Bell, Ban } from 'lucide-react'
import { streamService } from '@/services'

export default function AdminModeration() {
  const [streams, setStreams] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadStreams()
  }, [])

  async function loadStreams() {
    try {
      setLoading(true)
      const data = await streamService.getLiveStreams()
      setStreams(data)
    } catch (error) {
      console.error('Failed to load streams:', error)
    } finally {
      setLoading(false)
    }
  }

  async function handleAction(streamId: string, action: string, reason: string) {
    console.log(`Moderation: ${action} on stream ${streamId} - ${reason}`)
    alert(`${action} applied to stream`)
  }

  const MODERATION_ACTIONS = [
    { action: 'Warning', description: 'Send a warning to the streamer' },
    { action: 'Mute Stream', description: 'Temporarily mute the stream' },
    { action: 'Ban Streamer', description: 'Ban the streamer from platform' },
    { action: 'Delete Stream', description: 'Remove the stream entirely' },
  ]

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
        <h1 className="text-2xl font-bold text-text-main">Admin Moderation</h1>
        <p className="text-text-secondary">Manage streams and moderation actions</p>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Moderation Actions Panel */}
        <div className="lg:w-72 flex-shrink-0">
          <div className="bg-card rounded-2xl p-6 border border-white/10">
            <h3 className="font-bold text-text-main mb-4">Quick Actions</h3>
            <div className="space-y-3">
              {MODERATION_ACTIONS.map((item) => (
                <button
                  key={item.action}
                  onClick={() => alert(`${item.action} selected`)}
                  className="w-full flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/5 hover:bg-white/10 transition-colors text-left"
                >
                  <div>
                    <h4 className="font-medium text-text-main">{item.action}</h4>
                    <p className="text-xs text-text-secondary">{item.description}</p>
                  </div>
                  <ShieldAlert size={16} className="text-text-secondary" />
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Active Streams for Moderation */}
        <div className="flex-1">
          <div className="bg-card rounded-2xl p-6 border border-white/10">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-text-main">Active Streams</h2>
              <span className="text-xs text-accent bg-accent/10 px-3 py-1 rounded-full">{streams.length} active</span>
            </div>

            {streams.length === 0 ? (
              <div className="text-center py-10">
                <ShieldAlert size={48} className="text-text-secondary mx-auto mb-4" />
                <h3 className="font-medium text-text-main mb-2">No active streams</h3>
                <p className="text-text-secondary">No streams to moderate at this time</p>
              </div>
            ) : (
              <div className="space-y-4">
                {streams.map((stream) => (
                  <div key={stream.$id} className="flex items-center justify-between p-4 bg-white/5 rounded-xl border border-white/10 hover:border-accent/50 transition-colors">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center overflow-hidden">
                        <User size={20} className="text-text-secondary" />
                      </div>
                      <div className="flex-1">
                        <h4 className="font-medium text-text-main">{stream.title}</h4>
                        <p className="text-xs text-text-secondary">
                          {stream.ownerId} • {stream.category}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-medium text-accent">LIVE</span>
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleAction(stream.$id, 'Warning', '')}
                          className="p-2 hover:bg-white/20 rounded-lg transition-colors text-text-secondary"
                        >
                          <Bell size={16} />
                        </button>
                        <button
                          onClick={() => handleAction(stream.$id, 'Mute', '')}
                          className="p-2 hover:bg-white/20 rounded-lg transition-colors text-text-secondary"
                        >
                          <Bell size={16} className="text-live-red" />
                        </button>
                        <button
                          onClick={() => handleAction(stream.$id, 'Ban', '')}
                          className="p-2 hover:bg-white/20 rounded-lg transition-colors text-text-secondary"
                        >
                          <Ban size={16} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}