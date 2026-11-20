import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Play } from 'lucide-react'
import { StreamCard } from '@/components/cards/StreamCard'
import { streamService, channelService } from '@/services'
import { EmptySearch } from '@/components/common/EmptyState'
import { RECORDED_VIDEOS, VIDEO_CHANNELS } from '@/data/demoStreams'

export default function SearchResults() {
  const [searchParams] = useSearchParams()
  const query = searchParams.get('q') || ''
  const [streams, setStreams] = useState<any[]>([])
  const [channels, setChannels] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [loadError, setLoadError] = useState<string | null>(null)

  useEffect(() => {
    if (!query) return
    search()
  }, [query])

  async function search() {
    setLoading(true)
    setLoadError(null)
    try {
      const streamResults = await streamService.search(query)
      setStreams(streamResults)
    } catch (error) {
      console.error('Search failed:', error)
      setLoadError(error instanceof Error ? error.message : 'Could not load search results.')
      const normalizedQuery = query.toLowerCase()
      setStreams(RECORDED_VIDEOS.filter((stream) =>
        `${stream.title} ${stream.category} ${stream.channel?.username || ''}`
          .toLowerCase()
          .includes(normalizedQuery)
      ))
    } finally {
      try {
        const allChannels = await channelService.getAll()
        setChannels(allChannels.filter((channel) =>
          channel.username.toLowerCase().includes(query.toLowerCase())
        ))
      } catch (error) {
        console.error('Channel search failed:', error)
        const normalizedQuery = query.toLowerCase()
        setChannels(VIDEO_CHANNELS.filter((channel) =>
          channel.username.toLowerCase().includes(normalizedQuery)
        ))
        setLoadError((current) => current || (error instanceof Error ? error.message : 'Could not load channels.'))
      } finally {
        setLoading(false)
      }
    }
  }

  return (
    <div className="min-h-screen bg-bg p-6">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-text-main">
          Search results for "{query}"
        </h1>
      </div>
      {loadError && (
        <p role="alert" className="mb-6 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-sm text-amber-200">
          Appwrite search is unavailable. Showing matching recorded videos: {loadError}
        </p>
      )}

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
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
      ) : (
        <>
          <div className="mb-6">
            <h2 className="text-lg font-bold text-text-main mb-3">
              {streams.length > 0 && streams.every((stream) => stream.isRecorded) ? 'Videos' : 'Videos & Live Streams'}
            </h2>
            {streams.length === 0 ? (
              <p className="text-text-secondary">No matching videos or live streams found.</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {streams.map((stream) => (
                  <StreamCard key={stream.$id} stream={stream} />
                ))}
              </div>
            )}
          </div>

          {channels.length > 0 && (
            <div className="mb-6">
              <h2 className="text-lg font-bold text-text-main mb-3">Channels</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {channels.map((channel: any) => (
                  <div
                    key={channel.$id}
                    className="bg-card rounded-xl overflow-hidden border border-white/10 hover:border-accent/50 transition-colors group"
                  >
                    <div className="aspect-video bg-black/30 flex items-center justify-center">
                      <Play size={32} className="text-white/50 group-hover:text-accent transition-colors" />
                    </div>
                    <div className="p-3">
                      <h3 className="font-medium text-text-main">{channel.username}</h3>
                      <p className="text-xs text-text-secondary">{channel.title}</p>
                      <span className="mt-2 inline-block text-xs text-text-secondary">
                        {channel.isLocalSample ? 'YouTube channel' : channel.isLive ? 'Live' : 'Offline'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {streams.length === 0 && channels.length === 0 && (
            <EmptySearch />
          )}
        </>
      )}
    </div>
  )
}