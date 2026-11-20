export interface User {
  $id: string
  name: string
  email: string
  username?: string
  avatar?: string
}

export interface Profile {
  $id: string
  userId: string
  username: string
  displayName: string
  bio: string
  avatarId: string | null
  createdAt: string
  updatedAt: string
}

export interface Channel {
  $id: string
  ownerId: string
  username: string
  title: string
  description: string
  categoryId: string | null
  thumbnailId: string | null
  isLive: boolean
  createdAt: string
  updatedAt: string
  isLocalSample?: boolean
}

export interface Stream {
  $id: string
  channelId: string
  ownerId: string
  title: string
  category: string
  description: string
  thumbnailId: string | null
  status: 'live' | 'offline'
  livekitRoomName: string
  startedAt: string | null
  endedAt: string | null
  viewerCount?: number
  channel?: Channel
  thumbnailUrl?: string
  youtubeVideoId?: string
  isRecorded?: boolean
  isLocalSample?: boolean
}

export interface Follow {
  $id: string
  followerId: string
  creatorId: string
  createdAt: string
}

export interface ChatMessage {
  $id: string
  streamId: string
  senderId: string
  senderName: string
  message: string
  createdAt: string
}

export interface Category {
  $id: string
  name: string
  slug: string
  description: string
  thumbnailId: string | null
}

export interface Notification {
  $id: string
  userId: string
  type: string
  message: string
  isRead: boolean
  createdAt: string
}

export interface ModerationAction {
  $id: string
  streamId: string
  moderatorId: string
  targetUserId: string
  action: string
  reason: string
  createdAt: string
}

export interface StreamAnalytics {
  $id: string
  streamId: string
  viewerCount: number
  chatCount: number
  timestamp: string
}

export interface AuthState {
  user: User | null
  profile: Profile | null
  isAuthenticated: boolean
  isLoading: boolean
  login: (email: string, password: string) => Promise<void>
  register: (name: string, email: string, password: string, username: string) => Promise<void>
  logout: () => Promise<void>
  updateProfile: (data: Partial<Profile>) => Promise<void>
  loadProfile: () => Promise<void>
}