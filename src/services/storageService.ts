import { storage } from '@/lib/appwrite'
import { ID } from 'appwrite'

export const storageService = {
  async uploadFile(bucketId: string, file: File): Promise<{ $id: string; url: string }> {
    try {
      const uploadResponse = await storage.createFile(
        bucketId,
        ID.unique(),
        file
      )
      const viewUrl = storage.getFileView(bucketId, uploadResponse.$id)
      return {
        $id: uploadResponse.$id,
        url: viewUrl.href,
      }
    } catch (error: any) {
      throw new Error(error.message || 'Failed to upload file')
    }
  },

  async deleteFile(bucketId: string, fileId: string): Promise<void> {
    try {
      await storage.deleteFile(bucketId, fileId)
    } catch (error: any) {
      throw new Error(error.message || 'Failed to delete file')
    }
  },

  getFileUrl(bucketId: string, fileId: string): string {
    return storage.getFileView(bucketId, fileId).href
  },
}