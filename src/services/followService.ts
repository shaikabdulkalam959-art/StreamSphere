import { databases, DATABASE_ID, COLLECTION_IDS, Permission, Role } from '@/lib/appwrite'
import { Follow } from '@/types'
import { ID, Query } from 'appwrite'

export const followService = {
  async follow(followerId: string, creatorId: string): Promise<Follow> {
    // Prevent duplicate follows
    const existing = await this.isFollowing(followerId, creatorId)
    if (existing) throw new Error('Already following this creator')

    try {
      const response = await databases.createDocument(
        DATABASE_ID,
        COLLECTION_IDS.FOLLOWS,
        ID.unique(),
        {
          followerId,
          creatorId,
        },
        [Permission.write(Role.user(followerId)), Permission.read(Role.any())]
      )
      return this.mapDocument(response)
    } catch (error: any) {
      throw new Error(error.message || 'Failed to follow creator')
    }
  },

  async unfollow(followerId: string, creatorId: string): Promise<void> {
    try {
      const follows = await databases.listDocuments(
        DATABASE_ID,
        COLLECTION_IDS.FOLLOWS,
        [
          Query.equal('followerId', followerId),
          Query.equal('creatorId', creatorId),
        ]
      )

      if (follows.documents.length > 0) {
        await databases.deleteDocument(
          DATABASE_ID,
          COLLECTION_IDS.FOLLOWS,
          follows.documents[0].$id
        )
      }
    } catch (error: any) {
      throw new Error(error.message || 'Failed to unfollow creator')
    }
  },

  async isFollowing(followerId: string, creatorId: string): Promise<boolean> {
    try {
      const response = await databases.listDocuments(
        DATABASE_ID,
        COLLECTION_IDS.FOLLOWS,
        [
          Query.equal('followerId', followerId),
          Query.equal('creatorId', creatorId),
        ]
      )
      return response.documents.length > 0
    } catch (error: any) {
      return false
    }
  },

  async getFollowers(creatorId: string): Promise<Follow[]> {
    try {
      const response = await databases.listDocuments(
        DATABASE_ID,
        COLLECTION_IDS.FOLLOWS,
        [Query.equal('creatorId', creatorId)]
      )
      return response.documents.map((doc: any) => this.mapDocument(doc))
    } catch (error: any) {
      throw new Error(error.message || 'Failed to get followers')
    }
  },

  async getFollowing(followerId: string): Promise<Follow[]> {
    try {
      const response = await databases.listDocuments(
        DATABASE_ID,
        COLLECTION_IDS.FOLLOWS,
        [Query.equal('followerId', followerId)]
      )
      return response.documents.map((doc: any) => this.mapDocument(doc))
    } catch (error: any) {
      throw new Error(error.message || 'Failed to get following')
    }
  },

  async getFollowerCount(creatorId: string): Promise<number> {
    try {
      const response = await databases.listDocuments(
        DATABASE_ID,
        COLLECTION_IDS.FOLLOWS,
        [Query.equal('creatorId', creatorId)]
      )
      return response.total
    } catch (error: any) {
      return 0
    }
  },

  mapDocument(doc: any): Follow {
    return {
      $id: doc.$id,
      followerId: doc.followerId,
      creatorId: doc.creatorId,
      createdAt: doc.$createdAt,
    }
  }
}