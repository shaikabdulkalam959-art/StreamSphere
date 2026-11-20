import { useState, useEffect } from 'react'
import { StreamCard } from '@/components/cards/StreamCard'
import { streamService } from '@/services'
import { EmptyStreams } from '@/components/common/EmptyState'
import { RECORDED_VIDEOS } from '@/data/demoStreams'

export default function Browse() {
  const [streams, setStreams] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)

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
      setLoadError(error instanceof Error ? error.message : 'Could not load live streams.')
      setStreams(RECORDED_VIDEOS)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-bg p-6">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-text-main">
            {streams.length > 0 && streams.every((stream) => stream.isRecorded) ? 'Videos' : 'Browse'}
          </h1>
          <p className="text-text-secondary">
            {streams.length > 0 && streams.every((stream) => stream.isRecorded)
              ? 'Watch gaming, music and more from YouTube'
              : 'Discover recorded videos and live streams across all categories'}
          </p>
        </div>
      </div>
      {loadError && (
        <p role="alert" className="mb-6 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-sm text-amber-200">
          Live streams could not be loaded from Appwrite. Showing recorded videos instead: {loadError}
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
      ) : streams.length === 0 ? (
        <EmptyStreams />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {streams.map((stream) => (
            <StreamCard key={stream.$id} stream={stream} />
          ))}
        </div>
      )}
    </div>
  )
}