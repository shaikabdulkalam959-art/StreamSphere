import { databases, storage, DATABASE_ID, COLLECTION_IDS, Permission, Role } from '@/lib/appwrite'
import { Profile } from '@/types'
import { ID, Query } from 'appwrite'

export const profileService = {
  async create(userId: string, username: string, displayName: string): Promise<Profile> {
    try {
      const response = await databases.createDocument(
        DATABASE_ID,
        COLLECTION_IDS.PROFILES,
        ID.unique(),
        {
          userId,
          username,
          displayName,
          bio: '',
          avatarId: null,
        },
        [Permission.read(Role.any()), Permission.write(Role.user(userId))]
      )
      return this.mapDocument(response)
    } catch (error: any) {
      throw new Error(error.message || 'Failed to create profile')
    }
  },

  async getByUserId(userId: string): Promise<Profile | null> {
    try {
      const response = await databases.listDocuments(
        DATABASE_ID,
        COLLECTION_IDS.PROFILES,
        [Query.equal('userId', userId)]
      )
      if (response.documents.length === 0) return null
      return this.mapDocument(response.documents[0])
    } catch (error: any) {
      throw new Error(error.message || 'Failed to get profile')
    }
  },

  async update(userId: string, data: Partial<Profile>): Promise<Profile> {
    try {
      const profile = await this.getByUserId(userId)
      if (!profile) throw new Error('Profile not found')

      const response = await databases.updateDocument(
        DATABASE_ID,
        COLLECTION_IDS.PROFILES,
        profile.$id,
        {
          ...data,
          userId: undefined,
          $id: undefined,
          createdAt: undefined,
          updatedAt: undefined,
        },
        [Permission.write(Role.user(userId)), Permission.read(Role.any())]
      )
      return this.mapDocument(response)
    } catch (error: any) {
      throw new Error(error.message || 'Failed to update profile')
    }
  },

  async uploadAvatar(userId: string, file: File): Promise<Profile> {
    try {
      // Upload to storage
      const bucketId = import.meta.env.VITE_APPWRITE_STORAGE_BUCKET_ID || ''
      const uploadResponse = await storage.createFile(
        bucketId,
        ID.unique(),
        file
      )

      const profile = await this.getByUserId(userId)
      if (!profile) throw new Error('Profile not found')

      const response = await databases.updateDocument(
        DATABASE_ID,
        COLLECTION_IDS.PROFILES,
        profile.$id,
        {
          avatarId: uploadResponse.$id,
        },
        [Permission.write(Role.user(userId)), Permission.read(Role.any())]
      )
      return this.mapDocument(response)
    } catch (error: any) {
      throw new Error(error.message || 'Failed to upload avatar')
    }
  },

  async getAvatarUrl(fileId: string): Promise<string> {
    const bucketId = import.meta.env.VITE_APPWRITE_STORAGE_BUCKET_ID || ''
    return storage.getFileView(bucketId, fileId).href
  },

  mapDocument(doc: any): Profile {
    return {
      $id: doc.$id,
      userId: doc.userId,
      username: doc.username,
      displayName: doc.displayName,
      bio: doc.bio,
      avatarId: doc.avatarId,
      createdAt: doc.$createdAt,
      updatedAt: doc.$updatedAt,
    }
  }
}