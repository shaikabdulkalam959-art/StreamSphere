import { databases, DATABASE_ID, COLLECTION_IDS, isAppwriteConfigured, Permission, Role } from '@/lib/appwrite'
import { Stream } from '@/types'
import { ID, Query } from 'appwrite'
import { getRecordedVideo, RECORDED_VIDEOS } from '@/data/demoStreams'

function isMissingStreamsCollection(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false
  const appwriteError = error as { code?: unknown; type?: unknown; message?: unknown }
  if (appwriteError.code !== 404) return false
  return appwriteError.type === 'collection_not_found' ||
    (typeof appwriteError.message === 'string' &&
      /collection with the requested id ['"]?streams['"]? could not be found/i.test(appwriteError.message))
}

export const streamService = {
  async create(data: {
    channelId: string
    ownerId: string
    title: string
    category: string
    description: string
    livekitRoomName: string
    thumbnailId: string | null
  }): Promise<Stream> {
    try {
      const response = await databases.createDocument(
        DATABASE_ID,
        COLLECTION_IDS.STREAMS,
        ID.unique(),
        {
          ...data,
          status: 'live',
          startedAt: new Date().toISOString(),
          endedAt: null,
        },
        [Permission.write(Role.user(data.ownerId)), Permission.read(Role.any())]
      )
      return this.mapDocument(response)
    } catch (error: any) {
      throw new Error(error.message || 'Failed to create stream')
    }
  },

  async getById(streamId: string): Promise<Stream | null> {
    const recordedVideo = getRecordedVideo(streamId)
    if (recordedVideo || !isAppwriteConfigured) return recordedVideo

    try {
      const response = await databases.getDocument(
        DATABASE_ID,
        COLLECTION_IDS.STREAMS,
        streamId
      )
      return this.mapDocument(response)
    } catch (error: any) {
      return null
    }
  },

  async getLiveStreams(): Promise<Stream[]> {
    if (!isAppwriteConfigured) return RECORDED_VIDEOS

    try {
      const response = await databases.listDocuments(
        DATABASE_ID,
        COLLECTION_IDS.STREAMS,
        [Query.equal('status', 'live'), Query.limit(100)]
      )
      return [
        ...RECORDED_VIDEOS,
        ...response.documents.map((doc: any) => this.mapDocument(doc)),
      ]
    } catch (error: any) {
      if (isMissingStreamsCollection(error)) {
        console.warn('Appwrite streams collection is not set up yet; showing recorded videos.')
        return RECORDED_VIDEOS
      }
      throw new Error(error.message || 'Failed to get live streams')
    }
  },

  async getByChannelId(channelId: string): Promise<Stream | null> {
    const recordedVideo = RECORDED_VIDEOS.find((stream) => stream.channelId === channelId)
    if (recordedVideo) return recordedVideo
    if (!isAppwriteConfigured) {
      return null
    }

    try {
      const response = await databases.listDocuments(
        DATABASE_ID,
        COLLECTION_IDS.STREAMS,
        [Query.equal('channelId', channelId), Query.limit(1)]
      )
      if (response.documents.length === 0) return null
      return this.mapDocument(response.documents[0])
    } catch (error: any) {
      return null
    }
  },

  async endStream(streamId: string): Promise<void> {
    try {
      await databases.updateDocument(
        DATABASE_ID,
        COLLECTION_IDS.STREAMS,
        streamId,
        {
          status: 'offline',
          endedAt: new Date().toISOString(),
        },
        [Permission.read(Role.any())]
      )
    } catch (error: any) {
      throw new Error(error.message || 'Failed to end stream')
    }
  },

  async search(query: string): Promise<Stream[]> {
    const normalizedQuery = query.trim().toLowerCase()
    const recordedMatches = RECORDED_VIDEOS.filter((stream) =>
      `${stream.title} ${stream.category} ${stream.channel?.username || ''}`
        .toLowerCase()
        .includes(normalizedQuery)
    )
    if (!isAppwriteConfigured) {
      return recordedMatches
    }

    try {
      const response = await databases.listDocuments(
        DATABASE_ID,
        COLLECTION_IDS.STREAMS,
        [
          Query.equal('status', 'live'),
          Query.search('title', query),
          Query.limit(50),
        ]
      )
      return [
        ...recordedMatches,
        ...response.documents.map((doc: any) => this.mapDocument(doc)),
      ]
    } catch (error: any) {
      if (isMissingStreamsCollection(error)) {
        console.warn('Appwrite streams collection is not set up yet; searching recorded videos only.')
        return recordedMatches
      }
      throw new Error(error.message || 'Failed to search streams')
    }
  },

  mapDocument(doc: any): Stream {
    return {
      $id: doc.$id,
      channelId: doc.channelId,
      ownerId: doc.ownerId,
      title: doc.title,
      category: doc.category,
      description: doc.description,
      thumbnailId: doc.thumbnailId,
      status: doc.status,
      livekitRoomName: doc.livekitRoomName,
      startedAt: doc.startedAt,
      endedAt: doc.endedAt,
    }
  }
}