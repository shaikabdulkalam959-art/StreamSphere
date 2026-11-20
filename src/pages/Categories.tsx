import { Link, useParams } from 'react-router-dom'
import { Gamepad2, Music, Headphones, Film, Layout, Zap } from 'lucide-react'
import { StreamCard } from '@/components/cards/StreamCard'
import { RECORDED_VIDEOS } from '@/data/demoStreams'
import type { Stream } from '@/types'

const CATEGORIES = [
  { name: 'Gaming', slug: 'gaming', icon: Gamepad2, description: 'GTA, Free Fire, PUBG and more' },
  { name: 'Music', slug: 'music', icon: Music, description: 'Hindi hits and South Asian music' },
  { name: 'Esports', slug: 'esports', icon: Zap, description: 'Competitive gaming highlights' },
  { name: 'Just Chatting', slug: 'just-chatting', icon: Headphones, description: 'Podcasts and creator conversations' },
  { name: 'IRL', slug: 'irl', icon: Film, description: 'Travel and real-world videos' },
  { name: 'Creative', slug: 'creative', icon: Layout, description: 'Art, painting and tutorials' },
]

const CATEGORY_MATCHERS: Record<string, (video: Stream) => boolean> = {
  gaming: (video) => ['GTA 6', 'Gaming', 'Free Fire', 'PUBG Mobile'].includes(video.category),
  music: (video) => ['Hindi Music', 'South Asian Music'].includes(video.category),
  esports: (video) => ['Free Fire', 'PUBG Mobile'].includes(video.category),
  'just-chatting': (video) => video.category === 'Just Chatting',
  irl: (video) => video.category === 'IRL',
  creative: (video) => video.category === 'Creative',
}

export default function Categories() {
  const { slug } = useParams()
  const category = CATEGORIES.find((item) => item.slug === slug)

  if (slug && category) {
    const matches = RECORDED_VIDEOS.filter(CATEGORY_MATCHERS[slug])
    return (
      <div className="min-h-screen bg-bg p-6">
        <Link to="/categories" className="mb-4 inline-block text-sm text-accent hover:underline">
          All categories
        </Link>
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-text-main">{category.name}</h1>
          <p className="text-text-secondary">{category.description} · recorded videos</p>
        </div>
        {matches.length ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {matches.map((video) => <StreamCard key={video.$id} stream={video} />)}
          </div>
        ) : (
          <p className="text-text-secondary">No videos in this category yet.</p>
        )}
      </div>
    )
  }

  if (slug) {
    return (
      <div className="min-h-screen bg-bg p-6">
        <h1 className="text-2xl font-bold text-text-main">Category not found</h1>
        <Link to="/categories" className="mt-4 inline-block text-accent hover:underline">
          Browse all categories
        </Link>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-bg p-6">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-text-main">Categories</h1>
        <p className="text-text-secondary">Browse videos by category</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {CATEGORIES.map((cat) => {
          const Icon = cat.icon
          const videos = RECORDED_VIDEOS.filter(CATEGORY_MATCHERS[cat.slug])
          const preview = videos[0]
          return (
            <Link
              key={cat.slug}
              to={`/categories/${cat.slug}`}
              className="overflow-hidden rounded-2xl border border-white/10 bg-card transition-all hover:border-accent/50 group"
            >
              {preview && (
                <img
                  src={preview.thumbnailUrl}
                  alt=""
                  className="aspect-video w-full object-cover"
                />
              )}
              <div className="p-6">
                <div className="mb-4 flex items-center justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-accent/10 group-hover:bg-accent/20">
                    <Icon size={24} className="text-accent" />
                  </div>
                  <span className="text-xs text-text-secondary">{videos.length} videos</span>
                </div>
                <h2 className="mb-2 text-lg font-bold text-text-main">{cat.name}</h2>
                <p className="text-sm text-text-secondary">{cat.description}</p>
              </div>
            </Link>
          )
        })}
      </div>
    </div>
  )
}
