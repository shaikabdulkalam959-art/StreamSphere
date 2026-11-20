import { useCallback, useEffect, useState } from 'react'
import { Mic, MicOff, Pause, Video, VideoOff } from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import { useToast } from '@/hooks/useToast'
import { channelService, streamService } from '@/services'

interface StreamStudioProps {
  channelId: string
}

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'An unexpected error occurred'
}

export function StreamStudio({ channelId }: StreamStudioProps) {
  const { user } = useAuth()
  const { showSuccess, showError } = useToast()
  const [isStreaming, setIsStreaming] = useState(false)
  const [streamTitle, setStreamTitle] = useState('')
  const [streamCategory, setStreamCategory] = useState('Just Chatting')
  const [streamDescription, setStreamDescription] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [viewerCount] = useState(0)
  const [isCameraEnabled, setIsCameraEnabled] = useState(true)
  const [isMicEnabled, setIsMicEnabled] = useState(true)

  const generateRoomName = useCallback(
    () => `stream-${user?.$id || 'user'}-${Date.now()}`,
    [user?.$id]
  )

  useEffect(() => {
    if (!channelId) return

    let cancelled = false
    channelService
      .getById(channelId)
      .then((channel) => {
        if (channel && !cancelled) setStreamTitle(channel.title)
      })
      .catch((error: unknown) => {
        console.error('Failed to load channel:', error)
      })

    return () => {
      cancelled = true
    }
  }, [channelId])

  const handleStartStream = async () => {
    if (!user || !channelId) {
      showError('A channel and signed-in account are required to start streaming')
      return
    }
    if (!streamTitle.trim()) {
      showError('Please enter a stream title')
      return
    }

    setIsLoading(true)
    try {
      const roomName = generateRoomName()
      const endpoint = import.meta.env.VITE_APPWRITE_ENDPOINT || 'https://cloud.appwrite.io/v1'
      const response = await fetch(`${endpoint}/functions/livekit-token`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ roomName }),
      })
      if (!response.ok) throw new Error('Failed to get a streaming token')

      const tokenData: { token?: unknown } = await response.json()
      if (typeof tokenData.token !== 'string' || !tokenData.token) {
        throw new Error('The streaming function returned an invalid token')
      }

      await streamService.create({
        channelId,
        ownerId: user.$id,
        title: streamTitle.trim(),
        category: streamCategory,
        description: streamDescription.trim(),
        livekitRoomName: roomName,
        thumbnailId: null,
      })
      await channelService.updateStatus(channelId, true)
      setIsStreaming(true)
      showSuccess('Stream started!', 'You are now live on StreamSphere')
    } catch (error) {
      showError('Failed to start stream', getErrorMessage(error))
    } finally {
      setIsLoading(false)
    }
  }

  const handleStopStream = async () => {
    setIsLoading(true)
    try {
      const streams = await streamService.getLiveStreams()
      const currentStream = streams.find((stream) => stream.channelId === channelId)
      if (currentStream) await streamService.endStream(currentStream.$id)
      await channelService.updateStatus(channelId, false)
      setIsStreaming(false)
      showSuccess('Stream ended', 'Thanks for streaming!')
    } catch (error) {
      showError('Failed to end stream', getErrorMessage(error))
    } finally {
      setIsLoading(false)
    }
  }

  if (!isStreaming) {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="bg-card rounded-2xl p-6 border border-white/10">
          <h2 className="text-2xl font-bold text-text-main mb-6">Stream Studio</h2>
          <div className="space-y-6">
            <div>
              <label htmlFor="stream-title" className="block text-sm font-medium text-text-secondary mb-2">
                Stream Title
              </label>
              <input
                id="stream-title"
                type="text"
                value={streamTitle}
                onChange={(event) => setStreamTitle(event.target.value)}
                placeholder="What are you streaming?"
                className="input-field"
              />
            </div>
            <div>
              <label htmlFor="stream-category" className="block text-sm font-medium text-text-secondary mb-2">
                Category
              </label>
              <select
                id="stream-category"
                value={streamCategory}
                onChange={(event) => setStreamCategory(event.target.value)}
                className="input-field"
              >
                <option>Just Chatting</option>
                <option>Gaming</option>
                <option>Music</option>
                <option>Esports</option>
                <option>IRL</option>
              </select>
            </div>
            <div>
              <label htmlFor="stream-description" className="block text-sm font-medium text-text-secondary mb-2">
                Description
              </label>
              <textarea
                id="stream-description"
                value={streamDescription}
                onChange={(event) => setStreamDescription(event.target.value)}
                placeholder="Tell viewers about your stream"
                rows={3}
                className="input-field"
              />
            </div>
            <div className="bg-white/5 rounded-xl p-4 border border-white/10 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-text-secondary">Camera</span>
                <button
                  type="button"
                  aria-label={isCameraEnabled ? 'Disable camera' : 'Enable camera'}
                  onClick={() => setIsCameraEnabled((enabled) => !enabled)}
                  className="p-2 rounded-lg bg-white/5 text-text-main"
                >
                  {isCameraEnabled ? <VideoOff size={18} /> : <Video size={18} />}
                </button>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-text-secondary">Microphone</span>
                <button
                  type="button"
                  aria-label={isMicEnabled ? 'Mute microphone' : 'Unmute microphone'}
                  onClick={() => setIsMicEnabled((enabled) => !enabled)}
                  className="p-2 rounded-lg bg-white/5 text-text-main"
                >
                  {isMicEnabled ? <MicOff size={18} /> : <Mic size={18} />}
                </button>
              </div>
            </div>
            <button
              type="button"
              onClick={handleStartStream}
              disabled={isLoading || !streamTitle.trim()}
              className="w-full btn-primary py-4 text-lg disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? 'Starting stream...' : 'Start Streaming'}
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex justify-between items-end mb-6">
        <div>
          <h2 className="text-2xl font-bold text-text-main">Live Studio</h2>
          <p className="text-text-secondary">{streamTitle}</p>
        </div>
        <button
          type="button"
          onClick={handleStopStream}
          disabled={isLoading}
          className="px-6 py-2 bg-live-red text-white rounded-lg font-medium hover:bg-live-red/90 transition-colors flex items-center gap-2 disabled:opacity-50"
        >
          <Pause size={20} /> {isLoading ? 'Ending...' : 'End Stream'}
        </button>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8">
          <div className="bg-card rounded-2xl p-1 border border-white/10 relative">
            <div className="absolute top-4 left-4 z-10 flex items-center gap-2">
              <div className="w-2 h-2 bg-live-red rounded-full animate-pulse" />
              <span className="text-sm font-bold text-live-red">LIVE</span>
            </div>
            <div className="aspect-video relative bg-gray-900 flex items-center justify-center">
              <div className="text-center">
                <Video size={48} className="mx-auto mb-4 text-white/50" />
                <p className="text-text-secondary">Camera preview</p>
              </div>
            </div>
          </div>
        </div>
        <div className="lg:col-span-4">
          <div className="bg-card rounded-2xl p-5 border border-white/10">
            <h3 className="font-semibold text-text-main mb-4">Stream Health</h3>
            <div className="space-y-4 mb-6">
              <div className="flex justify-between items-center">
                <span className="text-text-secondary">Viewers</span>
                <span className="font-medium text-text-main">{viewerCount}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-text-secondary">Connection</span>
                <span className="font-medium text-text-main">Connected</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-text-secondary">Category</span>
                <span className="font-medium text-text-main">{streamCategory}</span>
              </div>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setIsCameraEnabled((enabled) => !enabled)}
                className={`flex-1 px-3 py-2 rounded-lg text-sm font-medium text-white ${isCameraEnabled ? 'bg-live-red' : 'bg-accent'}`}
              >
                {isCameraEnabled ? <VideoOff size={16} className="inline mr-2" /> : <Video size={16} className="inline mr-2" />}
                {isCameraEnabled ? 'Disable Camera' : 'Enable Camera'}
              </button>
              <button
                type="button"
                onClick={() => setIsMicEnabled((enabled) => !enabled)}
                className={`flex-1 px-3 py-2 rounded-lg text-sm font-medium text-white ${isMicEnabled ? 'bg-live-red' : 'bg-accent'}`}
              >
                {isMicEnabled ? <MicOff size={16} className="inline mr-2" /> : <Mic size={16} className="inline mr-2" />}
                {isMicEnabled ? 'Mute Mic' : 'Unmute Mic'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
