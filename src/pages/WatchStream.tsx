import { useEffect, useState, type FormEvent } from 'react'
import { useParams } from 'react-router-dom'
import { Eye, MessageCircle, MoreHorizontal, Share2, ThumbsUp, User } from 'lucide-react'
import { StreamViewer } from '@/components/streaming/StreamViewer'
import { StreamStatusBadge } from '@/components/streaming/LiveIndicator'
import { useAuth } from '@/contexts/AuthContext'
import { useToast } from '@/hooks/useToast'
import { channelService, chatService, followService, streamService } from '@/services'
import type { Channel, ChatMessage, Stream } from '@/types'

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'An unexpected error occurred'
}

export default function WatchStream() {
  const { streamId } = useParams()
  const { user } = useAuth()
  const { showError, showSuccess } = useToast()
  const [stream, setStream] = useState<Stream | null>(null)
  const [channel, setChannel] = useState<Channel | null>(null)
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [newMessage, setNewMessage] = useState('')
  const [token, setToken] = useState<string | null>(null)
  const [isFollowing, setIsFollowing] = useState(false)
  const [viewerCount, setViewerCount] = useState(0)
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    setIsLoading(true)
    setLoadError(null)
    setStream(null)
    setChannel(null)
    setToken(null)
    setMessages([])

    const loadStream = async () => {
      if (!streamId) {
        setLoadError('Stream not found')
        setIsLoading(false)
        return
      }

      try {
        const streamData = await streamService.getById(streamId)
        if (!streamData) throw new Error('This stream could not be found')

        const channelData = await channelService.getById(streamData.channelId)
        const chatHistory = streamData.isLocalSample ? [] : await chatService.getHistory(streamData.$id)
        const isUserFollowing = user
          ? await followService.isFollowing(user.$id, streamData.ownerId)
          : false

        if (cancelled) return
        setStream(streamData)
        setChannel(channelData)
        setMessages(chatHistory)
        setIsFollowing(isUserFollowing)
        setViewerCount(streamData.viewerCount || 0)

        try {
          if (streamData.isRecorded || streamData.status !== 'live') return
          const endpoint = import.meta.env.VITE_APPWRITE_ENDPOINT || 'https://cloud.appwrite.io/v1'
          const response = await fetch(`${endpoint}/functions/livekit-token`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ roomName: streamData.livekitRoomName }),
          })
          if (!response.ok) throw new Error('Streaming token function is unavailable')

          const tokenData: { token?: unknown } = await response.json()
          if (typeof tokenData.token === 'string') setToken(tokenData.token)
        } catch (error) {
          console.error('Failed to get a stream token:', error)
        }
      } catch (error) {
        if (!cancelled) setLoadError(getErrorMessage(error))
      } finally {
        if (!cancelled) setIsLoading(false)
      }
    }

    void loadStream()
    return () => {
      cancelled = true
    }
  }, [streamId, user])

  useEffect(() => {
    if (!stream || stream.isLocalSample) return
    return chatService.subscribeToStream(stream.$id, (message) => {
      setMessages((currentMessages) => [...currentMessages, message])
    })
  }, [stream])

  const handleSendMessage = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!newMessage.trim() || !user || !stream) return

    try {
      const message = await chatService.sendMessage({
        streamId: stream.$id,
        senderId: user.$id,
        senderName: user.name || 'User',
        message: newMessage.trim(),
      })
      setMessages((currentMessages) => {
        if (currentMessages.some((currentMessage) => currentMessage.$id === message.$id)) {
          return currentMessages
        }
        return [...currentMessages, message]
      })
      setNewMessage('')
    } catch (error) {
      showError('Failed to send message', getErrorMessage(error))
    }
  }

  const handleFollow = async () => {
    if (!user || !stream) {
      showError('Sign in to follow this creator')
      return
    }

    try {
      if (isFollowing) {
        await followService.unfollow(user.$id, stream.ownerId)
        setIsFollowing(false)
      } else {
        await followService.follow(user.$id, stream.ownerId)
        setIsFollowing(true)
      }
    } catch (error) {
      showError('Follow update failed', getErrorMessage(error))
    }
  }

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
      showSuccess('Stream link copied')
    } catch (error) {
      showError('Could not copy stream link', getErrorMessage(error))
    }
  }

  if (isLoading || !stream) {
    return (
      <div className="min-h-screen bg-bg flex items-center justify-center p-6">
        <p className="text-text-secondary">{isLoading ? 'Loading stream...' : loadError}</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-bg">
      {loadError && <p role="alert" className="p-4 text-live-red">{loadError}</p>}
      <div className="flex flex-col lg:flex-row h-[calc(100vh-4rem)]">
        <div className="flex-1 lg:w-3/4 min-h-0 flex flex-col">
          <div className="w-full h-full min-h-[50vh] bg-black rounded-2xl overflow-hidden relative flex flex-col">
            <div className="absolute inset-0 z-10">
              <StreamViewer
                roomName={stream.livekitRoomName}
                token={token || undefined}
                width="100%"
                height="100%"
                recorded={stream.isRecorded}
                streamStatus={stream.status}
                youtubeVideoId={stream.youtubeVideoId}
              />
            </div>
            <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/80 to-transparent z-20">
              <div className="max-w-6xl mx-auto flex flex-col lg:flex-row lg:items-end justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center overflow-hidden">
                    <User size={18} className="text-text-secondary" />
                  </div>
                  <div>
                    <h3 className="font-bold text-text-main text-lg">{stream.title}</h3>
                    <div className="flex items-center gap-2 text-sm text-text-secondary">
                      <span className="font-medium">{channel?.username || 'streamer'}</span>
                      {stream.isRecorded ? (
                        <span className="rounded bg-white/10 px-2 py-1 text-xs">VIDEO</span>
                      ) : (
                        <StreamStatusBadge isLive={stream.status === 'live'} />
                      )}
                    </div>
                  </div>
                </div>
                {!stream.isRecorded && (
                  <div className="flex items-center gap-3 text-sm text-text-secondary">
                    <Eye size={16} />
                    <span>{viewerCount.toLocaleString()}</span>
                  </div>
                )}
                <div className="flex items-center gap-2">
                  {!stream.isRecorded && (
                    <>
                      <button type="button" className="flex items-center gap-2 px-4 py-2 bg-white/10 rounded-lg text-text-main">
                        <ThumbsUp size={18} />
                        <span>Like</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleFollow}
                        className={`flex items-center gap-2 px-4 py-2 rounded-lg text-text-main ${isFollowing ? 'bg-white/10' : 'bg-accent'}`}
                      >
                        {isFollowing ? 'Following' : 'Follow'}
                      </button>
                    </>
                  )}
                  <button type="button" onClick={handleShare} className="flex items-center gap-2 px-4 py-2 bg-white/10 rounded-lg text-text-main">
                    <Share2 size={18} />
                    <span>Share</span>
                  </button>
                  <button type="button" aria-label="More stream options" className="p-2 bg-white/10 rounded-lg text-text-main">
                    <MoreHorizontal size={18} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <aside className="lg:w-1/4 bg-sidebar border-l border-white/10 flex flex-col min-h-0">
          <div className="p-4 border-b border-white/10">
            <h3 className="font-bold text-text-main mb-4">{stream.isRecorded ? 'Video details' : 'About'}</h3>
            <div className="space-y-3">
              <p className="text-text-secondary text-sm">{stream.description || 'No description'}</p>
              <div className="flex items-center gap-2 text-xs text-text-secondary">
                <span>Category:</span>
                <span className="text-accent">{stream.category}</span>
              </div>
              {!stream.isRecorded && <div className="flex items-center gap-2 text-xs text-text-secondary">
                <span>Started:</span>
                <span>{stream.startedAt ? new Date(stream.startedAt).toLocaleTimeString() : 'Unknown'}</span>
              </div>}
            </div>
          </div>
          {!stream.isRecorded && <div className="flex-1 flex flex-col min-h-0">
            <div className="p-4 border-b border-white/10">
              <h3 className="font-bold text-text-main flex items-center gap-2">
                <MessageCircle size={18} />
                Chat
              </h3>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {messages.length === 0 ? (
                <p className="text-text-secondary text-center">No messages yet</p>
              ) : (
                messages.map((message) => (
                  <div key={message.$id} className="flex gap-3">
                    <div className="w-6 h-6 rounded-full bg-white/10 flex-shrink-0 flex items-center justify-center">
                      <User size={12} className="text-text-secondary" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-1 text-xs text-text-secondary mb-1">
                        <span className="font-medium text-text-main">{message.senderName}</span>
                        <span>{new Date(message.createdAt).toLocaleTimeString()}</span>
                      </div>
                      <p className="text-sm text-text-main">{message.message}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
            <form onSubmit={handleSendMessage} className="p-3 border-t border-white/10 bg-sidebar">
              <div className="relative">
                <input
                  type="text"
                  value={newMessage}
                  onChange={(event) => setNewMessage(event.target.value)}
                  placeholder={user ? 'Send a message...' : 'Sign in to chat'}
                  aria-label="Chat message"
                  className="w-full bg-card border border-white/10 rounded-lg px-4 py-2 text-sm text-white focus:outline-none focus:border-accent"
                />
                <button
                  type="submit"
                  disabled={!user || !newMessage.trim()}
                  className="absolute right-2 top-2 bg-accent text-white px-3 py-1.5 rounded disabled:opacity-50"
                >
                  Send
                </button>
              </div>
            </form>
          </div>}
        </aside>
      </div>
    </div>
  )
}
