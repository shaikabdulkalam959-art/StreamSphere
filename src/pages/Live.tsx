import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Radio } from 'lucide-react'
import { StreamCard } from '@/components/cards/StreamCard'
import { streamService } from '@/services'
import type { Stream } from '@/types'

export default function Live() {
  const [streams, setStreams] = useState<Stream[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [hasLoadError, setHasLoadError] = useState(false)

  useEffect(() => {
    let active = true
    streamService.getLiveStreams()
      .then((results) => {
        if (active) setStreams(results.filter((stream) => !stream.isRecorded && stream.status === 'live'))
      })
      .catch((error) => {
        console.error('Failed to load live streams:', error)
        if (active) setHasLoadError(true)
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  return (
    <div className="min-h-screen bg-bg p-6">
      <header className="mb-8">
        <div className="mb-2 flex items-center gap-3">
          <Radio className="text-live-red" size={24} />
          <h1 className="text-2xl font-bold text-text-main">Live streams</h1>
        </div>
        <p className="text-text-secondary">Watch creators who are broadcasting right now.</p>
      </header>

      {isLoading ? (
        <p className="text-text-secondary">Checking for live streams...</p>
      ) : streams.length ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {streams.map((stream) => <StreamCard key={stream.$id} stream={stream} />)}
        </div>
      ) : (
        <section className="mx-auto flex max-w-xl flex-col items-center rounded-2xl border border-white/10 bg-card px-6 py-12 text-center">
          <Radio className="mb-4 text-text-secondary" size={36} />
          <h2 className="mb-2 text-xl font-semibold text-text-main">No live streams available right now</h2>
          <p className="mb-6 text-sm text-text-secondary">
            {hasLoadError
              ? 'We could not check broadcasts from Appwrite. Try again later, or enjoy recorded videos while you wait.'
              : 'No creators are broadcasting at the moment. Browse recorded videos or check back later.'}
          </p>
          <Link to="/browse" className="btn-primary">Browse videos</Link>
        </section>
      )}
    </div>
  )
}
