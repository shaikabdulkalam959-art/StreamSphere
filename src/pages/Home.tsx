import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Play, User, Eye, Mic } from 'lucide-react'
import { StreamCard } from '@/components/cards/StreamCard'
import { StreamSkeleton } from '@/components/common/LoadingSkeleton'
import { EmptyStreams } from '@/components/common/EmptyState'
import { streamService } from '@/services'
import { RECORDED_VIDEOS } from '@/data/demoStreams'

export default function Home() {
  const [liveStreams, setLiveStreams] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [featured, setFeatured] = useState<any>(null)
  const [loadError, setLoadError] = useState<string | null>(null)

  useEffect(() => {
    loadData()
  }, [])

  async function loadData() {
    try {
      setLoading(true)
      const streams = await streamService.getLiveStreams()
      setLiveStreams(streams)
      if (streams.length > 0) {
        setFeatured(streams[0])
      }
    } catch (error) {
      console.error('Failed to load home data:', error)
      setLoadError(error instanceof Error ? error.message : 'Could not load live streams.')
      setLiveStreams(RECORDED_VIDEOS)
      setFeatured(RECORDED_VIDEOS[0] || null)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-bg p-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <StreamSkeleton key={i} />
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-bg">
      {loadError && (
        <p role="alert" className="mx-6 mt-6 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-sm text-amber-200">
          Live streams could not be loaded from Appwrite. Showing recorded videos instead: {loadError}
        </p>
      )}
      {/* Hero / Featured Section */}
      {featured && (
        <section className="relative bg-gradient-to-b from-black/40 to-black/80 rounded-2xl p-6 mb-8 overflow-hidden border border-white/10">
          <div className="absolute inset-0 z-0">
            <img
              src={featured.thumbnailUrl || 'https://placehold.co/1200x400?text=Featured+Video'}
              alt=""
              className="w-full h-full object-cover opacity-30"
            />
          </div>
          <div className="relative z-10 flex flex-col lg:flex-row gap-6">
            <Link to={`/watch/${featured.$id}`} className="w-full lg:w-2/3 aspect-video bg-black rounded-xl overflow-hidden relative group">
              <img
                src={featured.thumbnailUrl || 'https://placehold.co/1200x675?text=Watch+Video'}
                alt={featured.title}
                className="h-full w-full object-cover transition-transform group-hover:scale-105"
              />
              <div className="absolute inset-0 flex items-center justify-center bg-black/20">
                <div className="w-16 h-16 bg-accent rounded-full flex items-center justify-center text-white">
                  <Play size={32} fill="currentColor" />
                </div>
              </div>
              {featured.isRecorded && (
                <span className="absolute left-4 top-4 rounded bg-black/75 px-2 py-1 text-xs font-bold text-white">
                  RECORDED VIDEO
                </span>
              )}
            </Link>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center overflow-hidden">
                  <User size={16} className="text-text-secondary" />
                </div>
                <span className="text-sm font-medium text-text-main truncate">
                  {featured.channel?.username || 'streamer'}
                </span>
                {featured.isRecorded && (
                  <span className="rounded bg-white/10 px-2 py-1 text-xs font-bold text-white">VIDEO</span>
                )}
              </div>
              <h1 className="text-2xl font-bold text-text-main mb-4 line-clamp-2">
                {featured.title}
              </h1>
              <p className="text-text-secondary mb-6">{featured.description || 'No description available'}</p>
              <div className="flex items-center gap-4 text-sm text-text-secondary">
                {!featured.isRecorded && (
                  <div className="flex items-center gap-1">
                  <Eye size={14} />
                  <span>{(featured.viewerCount || 0).toLocaleString()} viewers</span>
                  </div>
                )}
                <div className="flex items-center gap-1">
                  <Mic size={14} />
                  <span>{featured.category}</span>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Live Now Section */}
      <section className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-text-main">
            {liveStreams.length > 0 && liveStreams.every((stream) => stream.isRecorded) ? 'Videos' : 'Live Now'}
          </h2>
          <Link to="/browse" className="text-accent text-sm font-medium hover:underline">
            View all
          </Link>
        </div>

        {liveStreams.length === 0 ? (
          <EmptyStreams />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {liveStreams.map((stream) => (
              <StreamCard key={stream.$id} stream={stream} />
            ))}
          </div>
        )}
      </section>

      {/* Recommended Section */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-text-main">More to Explore</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 pb-4">
          {liveStreams.slice(0, 4).map((stream) => (
            <StreamCard key={`recommend-${stream.$id}`} stream={stream} />
          ))}
        </div>
      </section>
    </div>
  )
}