import { databases, DATABASE_ID, COLLECTION_IDS, isAppwriteConfigured, Permission, Role } from '@/lib/appwrite'
import { Channel } from '@/types'
import { ID, Query } from 'appwrite'
import { VIDEO_CHANNELS, getVideoChannel } from '@/data/demoStreams'

export const channelService = {
  async create(data: {
    ownerId: string
    username: string
    title: string
    description: string
    categoryId: string | null
    thumbnailId: string | null
  }): Promise<Channel> {
    try {
      const response = await databases.createDocument(
        DATABASE_ID,
        COLLECTION_IDS.CHANNELS,
        ID.unique(),
        {
          ...data,
          isLive: false,
        },
        [Permission.write(Role.user(data.ownerId)), Permission.read(Role.any())]
      )
      return this.mapDocument(response)
    } catch (error: any) {
      throw new Error(error.message || 'Failed to create channel')
    }
  },

  async getById(channelId: string): Promise<Channel | null> {
    const videoChannel = getVideoChannel(channelId)
    if (videoChannel || !isAppwriteConfigured) return videoChannel

    try {
      const response = await databases.getDocument(
        DATABASE_ID,
        COLLECTION_IDS.CHANNELS,
        channelId
      )
      return this.mapDocument(response)
    } catch (error: any) {
      return null
    }
  },

  async getByOwnerId(ownerId: string): Promise<Channel | null> {
    const videoChannel = VIDEO_CHANNELS.find((channel) => channel.ownerId === ownerId)
    if (videoChannel) return videoChannel
    if (!isAppwriteConfigured) {
      return null
    }

    try {
      const response = await databases.listDocuments(
        DATABASE_ID,
        COLLECTION_IDS.CHANNELS,
        [Query.equal('ownerId', ownerId)]
      )
      if (response.documents.length === 0) return null
      return this.mapDocument(response.documents[0])
    } catch (error: any) {
      return null
    }
  },

  async getByUsername(username: string): Promise<Channel | null> {
    const videoChannel = VIDEO_CHANNELS.find(
      (channel) => channel.username.toLowerCase() === username.toLowerCase()
    )
    if (videoChannel) return videoChannel
    if (!isAppwriteConfigured) {
      return null
    }

    try {
      const response = await databases.listDocuments(
        DATABASE_ID,
        COLLECTION_IDS.CHANNELS,
        [Query.equal('username', username)]
      )
      if (response.documents.length === 0) return null
      return this.mapDocument(response.documents[0])
    } catch (error: any) {
      return null
    }
  },

  async getAll(): Promise<Channel[]> {
    if (!isAppwriteConfigured) return VIDEO_CHANNELS

    try {
      const response = await databases.listDocuments(
        DATABASE_ID,
        COLLECTION_IDS.CHANNELS,
        [Query.equal('isLive', true), Query.limit(50)]
      )
      return [
        ...VIDEO_CHANNELS,
        ...response.documents.map((doc: any) => this.mapDocument(doc)),
      ]
    } catch (error: any) {
      throw new Error(error.message || 'Failed to get channels')
    }
  },

  async updateStatus(channelId: string, isLive: boolean): Promise<void> {
    try {
      await databases.updateDocument(
        DATABASE_ID,
        COLLECTION_IDS.CHANNELS,
        channelId,
        { isLive },
        [Permission.read(Role.any())]
      )
    } catch (error: any) {
      throw new Error(error.message || 'Failed to update channel status')
    }
  },

  async updateThumbnail(channelId: string, thumbnailId: string): Promise<void> {
    try {
      const channel = await this.getById(channelId)
      if (!channel) throw new Error('Channel not found')

      await databases.updateDocument(
        DATABASE_ID,
        COLLECTION_IDS.CHANNELS,
        channelId,
        { thumbnailId },
        [Permission.write(Role.user(channel.ownerId)), Permission.read(Role.any())]
      )
    } catch (error: any) {
      throw new Error(error.message || 'Failed to update thumbnail')
    }
  },

  mapDocument(doc: any): Channel {
    return {
      $id: doc.$id,
      ownerId: doc.ownerId,
      username: doc.username,
      title: doc.title,
      description: doc.description,
      categoryId: doc.categoryId,
      thumbnailId: doc.thumbnailId,
      isLive: doc.isLive,
      createdAt: doc.$createdAt,
      updatedAt: doc.$updatedAt,
    }
  }
}