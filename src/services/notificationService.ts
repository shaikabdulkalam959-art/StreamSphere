import { databases, DATABASE_ID, COLLECTION_IDS, Permission, Role } from '@/lib/appwrite'
import { Notification } from '@/types'
import { ID, Query } from 'appwrite'

export const notificationService = {
  async create(data: {
    userId: string
    type: string
    message: string
  }): Promise<Notification> {
    try {
      const response = await databases.createDocument(
        DATABASE_ID,
        COLLECTION_IDS.NOTIFICATIONS,
        ID.unique(),
        {
          ...data,
          isRead: false,
        },
        [
          Permission.write(Role.user(data.userId)),
          Permission.read(Role.user(data.userId)),
        ]
      )
      return this.mapDocument(response)
    } catch (error: any) {
      throw new Error(error.message || 'Failed to create notification')
    }
  },

  async getByUserId(userId: string): Promise<Notification[]> {
    try {
      const response = await databases.listDocuments(
        DATABASE_ID,
        COLLECTION_IDS.NOTIFICATIONS,
        [
          Query.equal('userId', userId),
          Query.orderDesc('$createdAt'),
          Query.limit(50),
        ]
      )
      return response.documents.map((doc: any) => this.mapDocument(doc))
    } catch (error: any) {
      throw new Error(error.message || 'Failed to get notifications')
    }
  },

  async markAsRead(notificationId: string, userId: string): Promise<void> {
    try {
      await databases.updateDocument(
        DATABASE_ID,
        COLLECTION_IDS.NOTIFICATIONS,
        notificationId,
        { isRead: true },
        [Permission.write(Role.user(userId))]
      )
    } catch (error: any) {
      throw new Error(error.message || 'Failed to mark notification as read')
    }
  },

  async markAllAsRead(userId: string): Promise<void> {
    try {
      const notifications = await this.getByUserId(userId)
      for (const notification of notifications) {
        if (!notification.isRead) {
          await this.markAsRead(notification.$id, userId)
        }
      }
    } catch (error: any) {
      throw new Error(error.message || 'Failed to mark all notifications as read')
    }
  },

  mapDocument(doc: any): Notification {
    return {
      $id: doc.$id,
      userId: doc.userId,
      type: doc.type,
      message: doc.message,
      isRead: doc.isRead,
      createdAt: doc.$createdAt,
    }
  }
}