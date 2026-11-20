import { useEffect, useState, type ChangeEvent } from 'react'
import { Room, RoomEvent } from 'livekit-client'
import { Upload } from 'lucide-react'
import { useToast } from '@/hooks/useToast'

interface StreamViewerProps {
  roomName: string
  token?: string
  recorded?: boolean
  streamStatus?: 'live' | 'offline'
  youtubeVideoId?: string
  width?: string
  height?: string
  onViewerJoin?: () => void
  onViewerLeave?: () => void
}

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Failed to connect to stream'
}

export function StreamViewer({
  roomName,
  token,
  recorded = false,
  streamStatus = 'live',
  youtubeVideoId,
  width = '100%',
  height = '100%',
  onViewerJoin,
  onViewerLeave,
}: StreamViewerProps) {
  const [isConnected, setIsConnected] = useState(false)
  const [participantCount, setParticipantCount] = useState(0)
  const [connectionError, setConnectionError] = useState<string | null>(null)
  const [localVideoUrl, setLocalVideoUrl] = useState<string | null>(null)
  const { showError } = useToast()

  useEffect(() => {
    return () => {
      if (localVideoUrl) URL.revokeObjectURL(localVideoUrl)
    }
  }, [localVideoUrl])

  const handleLocalVideo = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    if (!file.type.startsWith('video/')) {
      showError('Unsupported file', 'Choose a video file such as MP4 or WebM.')
      return
    }
    setLocalVideoUrl(URL.createObjectURL(file))
  }

  useEffect(() => {
    if (recorded) return

    let room: Room | null = null
    let cancelled = false
    setIsConnected(false)
    setConnectionError(null)
    setParticipantCount(0)

    const serverUrl = import.meta.env.VITE_LIVEKIT_WS_URL
    if (!roomName || !token || !serverUrl) {
      setConnectionError(
        !roomName
          ? 'No stream room was specified'
          : !token
            ? 'No streaming token is available'
            : 'LiveKit server URL is not configured'
      )
      return
    }

    const connect = async () => {
      try {
        room = new Room({ adaptiveStream: true, dynacast: true })
        room.on(RoomEvent.Connected, () => {
          setIsConnected(true)
          setConnectionError(null)
          setParticipantCount(room?.remoteParticipants.size || 0)
          onViewerJoin?.()
        })
        room.on(RoomEvent.Disconnected, () => {
          setIsConnected(false)
          onViewerLeave?.()
        })
        room.on(RoomEvent.ParticipantConnected, () => {
          setParticipantCount(room?.remoteParticipants.size || 0)
        })
        room.on(RoomEvent.ParticipantDisconnected, () => {
          setParticipantCount(room?.remoteParticipants.size || 0)
        })

        await room.connect(serverUrl, token, { autoSubscribe: true })
        if (cancelled) {
          await room.disconnect()
          return
        }
      } catch (error) {
        if (!cancelled) {
          const message = getErrorMessage(error)
          setConnectionError(message)
          showError('Stream connection failed', message)
        }
      }
    }

    void connect()
    return () => {
      cancelled = true
      if (room) void room.disconnect()
    }
  }, [recorded, roomName, token, onViewerJoin, onViewerLeave, showError])

  if (recorded) {
    return (
      <div className="relative h-full w-full bg-black">
        {localVideoUrl ? (
          <video
            src={localVideoUrl}
            className="h-full w-full object-contain"
            controls
            autoPlay
            playsInline
          >
            Your browser does not support this video format.
          </video>
        ) : youtubeVideoId ? (
          <iframe
            src={`https://www.youtube.com/embed/${encodeURIComponent(youtubeVideoId)}?rel=0`}
            title="Video playing in StreamSphere"
            className="h-full w-full border-0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            referrerPolicy="origin"
            allowFullScreen
          />
        ) : (
          <div className="flex h-full items-center justify-center text-text-secondary">
            Choose a video file from your device to play it here.
          </div>
        )}
        <label className="absolute right-4 top-4 z-10 inline-flex cursor-pointer items-center gap-2 rounded-lg border border-white/15 bg-black/75 px-3 py-2 text-sm font-medium text-white shadow-lg backdrop-blur transition-colors hover:bg-black">
          <Upload size={16} />
          {localVideoUrl ? 'Choose another video' : 'Play from this device'}
          <input
            type="file"
            accept="video/mp4,video/webm,video/ogg,video/quicktime"
            className="sr-only"
            onChange={handleLocalVideo}
          />
        </label>
        {!localVideoUrl && youtubeVideoId && (
          <span className="pointer-events-none absolute bottom-4 left-4 z-10 rounded bg-black/70 px-2 py-1 text-xs text-white/80">
            Online video · playing inside StreamSphere
          </span>
        )}
      </div>
    )
  }

  if (streamStatus !== 'live') {
    return (
      <div className="flex h-full flex-col items-center justify-center rounded-xl bg-card p-6 text-center">
        <div className="mb-4 rounded-full bg-white/10 p-4 text-text-secondary" aria-hidden="true">
          <span className="text-2xl">▶</span>
        </div>
        <h3 className="mb-2 font-semibold text-white">This stream is not live right now</h3>
        <p className="max-w-md text-sm text-text-secondary">
          The creator may be offline. Check back later or browse recorded videos.
        </p>
      </div>
    )
  }

  if (connectionError) {
    return (
      <div className="flex flex-col items-center justify-center h-full bg-card rounded-xl p-6 text-center">
        <div className="text-live-red mb-4" aria-hidden="true">!</div>
        <h3 className="text-white font-medium mb-2">Live stream unavailable</h3>
        <p className="text-text-secondary">
          This broadcast could not be connected. The creator may be offline or live streaming may not be configured.
        </p>
      </div>
    )
  }

  return (
    <div
      className={`relative w-full h-full bg-black rounded-xl overflow-hidden ${isConnected ? '' : 'flex items-center justify-center'}`}
      style={{ width, height }}
      aria-live="polite"
    >
      {!isConnected && (
        <div className="text-center">
          <div className="w-12 h-12 rounded-full border-4 border-white/20 border-t-live-red animate-spin mb-4" />
          <p className="text-text-secondary">Connecting to stream...</p>
        </div>
      )}
      <div className="absolute bottom-4 right-4 flex flex-col gap-2">
        <div className="bg-black/60 backdrop-blur px-3 py-1 rounded-full flex items-center gap-2">
          <div className="w-2 h-2 bg-live-red rounded-full animate-pulse" />
          <span className="text-sm font-medium text-white">
            {participantCount} viewer{participantCount !== 1 ? 's' : ''}
          </span>
        </div>
      </div>
    </div>
  )
}
