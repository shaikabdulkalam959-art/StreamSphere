import { databases, DATABASE_ID, COLLECTION_IDS, Permission, Role, realtime } from '@/lib/appwrite'
import { ChatMessage } from '@/types'
import { ID, Query } from 'appwrite'

export const chatService = {
  async sendMessage(data: {
    streamId: string
    senderId: string
    senderName: string
    message: string
  }): Promise<ChatMessage> {
    try {
      // Basic spam prevention: check message length
      if (!data.message.trim()) throw new Error('Message cannot be empty')
      if (data.message.length > 500) throw new Error('Message too long')

      const response = await databases.createDocument(
        DATABASE_ID,
        COLLECTION_IDS.CHAT_MESSAGES,
        ID.unique(),
        {
          ...data,
        },
        [Permission.write(Role.user(data.senderId)), Permission.read(Role.any())]
      )
      return this.mapDocument(response)
    } catch (error: any) {
      throw new Error(error.message || 'Failed to send message')
    }
  },

  async getHistory(streamId: string, limit = 50): Promise<ChatMessage[]> {
    try {
      const response = await databases.listDocuments(
        DATABASE_ID,
        COLLECTION_IDS.CHAT_MESSAGES,
        [
          Query.equal('streamId', streamId),
          Query.orderDesc('$createdAt'),
          Query.limit(limit),
        ]
      )
      return response.documents
        .reverse()
        .map((doc: any) => this.mapDocument(doc))
    } catch (error: any) {
      throw new Error(error.message || 'Failed to get chat history')
    }
  },

  subscribeToStream(
    streamId: string,
    onMessage: (message: ChatMessage) => void
  ): () => void {
    const channel = realtime.subscribe(
      `databases.${DATABASE_ID}.collections.${COLLECTION_IDS.CHAT_MESSAGES}.documents`,
      (response: any) => {
        if (response.events.includes('databases.documents.collections.create')) {
          const payload = response.payload
          if (payload.streamId === streamId) {
            onMessage(this.mapDocument(payload))
          }
        }
      }
    )
    return channel
  },

  async deleteMessage(messageId: string, userId: string, isModerator = false): Promise<void> {
    try {
      const message = await databases.getDocument(
        DATABASE_ID,
        COLLECTION_IDS.CHAT_MESSAGES,
        messageId
      )

      if (!isModerator && message.senderId !== userId) {
        throw new Error('Unauthorized to delete this message')
      }

      await databases.deleteDocument(
        DATABASE_ID,
        COLLECTION_IDS.CHAT_MESSAGES,
        messageId
      )
    } catch (error: any) {
      throw new Error(error.message || 'Failed to delete message')
    }
  },

  mapDocument(doc: any): ChatMessage {
    return {
      $id: doc.$id,
      streamId: doc.streamId,
      senderId: doc.senderId,
      senderName: doc.senderName,
      message: doc.message,
      createdAt: doc.$createdAt,
    }
  }
}