import { Link } from 'react-router-dom'
import { Play, User, Eye } from 'lucide-react'
import { Channel, Stream } from '@/types'

interface StreamCardProps {
  stream: Stream & { channel?: Channel; viewerCount?: number }
}

export function StreamCard({ stream }: StreamCardProps) {
  const thumbnailUrl = stream.thumbnailUrl || (stream.thumbnailId
    ? `https://placehold.co/400x225?text=Stream`
    : 'https://placehold.co/400x225?text=Stream')

  return (
    <Link to={`/watch/${stream.$id}`} className="group block">
      <div className="stream-card">
        <div className="relative aspect-video overflow-hidden bg-card">
          <img
            src={thumbnailUrl}
            alt={stream.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
          <div className="absolute inset-0 bg-black/40 group-hover:bg-black/0 transition-all duration-300 flex items-end p-3">
            <div className="flex items-center gap-1">
              {stream.isRecorded ? (
                <span className="rounded bg-black/75 px-2 py-1 text-[10px] font-bold tracking-wider text-white">
                  VIDEO
                </span>
              ) : (
                <>
                  <div className="w-2 h-2 bg-live-red rounded-full animate-pulse" />
                  <span className="text-xs font-bold text-white">LIVE</span>
                </>
              )}
            </div>
          </div>
          <span
            className="absolute bottom-3 right-3 bg-black/60 backdrop-blur p-2 rounded-lg opacity-0 group-hover:opacity-100"
            aria-hidden="true"
          >
            <Play size={16} className="text-white" />
          </span>
        </div>
        <div className="p-3">
          <div className="flex items-center gap-2 mb-1">
            <div className="w-6 h-6 rounded-full bg-white/10 flex items-center justify-center overflow-hidden">
              <User size={14} className="text-text-secondary" />
            </div>
            <span className="text-xs text-text-secondary truncate">
              {stream.channel?.username || 'streamer'}
            </span>
          </div>
          <h3 className="font-medium text-text-main line-clamp-2 mb-1">{stream.title}</h3>
          {stream.isRecorded ? (
            <span className="text-xs text-text-secondary">{stream.category} · Play in StreamSphere</span>
          ) : stream.viewerCount !== undefined ? (
            <div className="flex items-center gap-2 text-xs text-text-secondary">
              <Eye size={12} />
              <span>{stream.viewerCount.toLocaleString()} viewers</span>
            </div>
          ) : null}
        </div>
      </div>
    </Link>
  )
}