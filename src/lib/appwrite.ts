import { Account, Client, Databases, Permission, Role, Storage } from 'appwrite'

const client = new Client()

client
  .setEndpoint(import.meta.env.VITE_APPWRITE_ENDPOINT || 'https://cloud.appwrite.io/v1')
  .setProject(import.meta.env.VITE_APPWRITE_PROJECT_ID || '')

export const PROJECT_ID = import.meta.env.VITE_APPWRITE_PROJECT_ID || ''
const endpoint = import.meta.env.VITE_APPWRITE_ENDPOINT || ''
const configuredDatabaseId = import.meta.env.VITE_APPWRITE_DATABASE_ID || ''
export const isAppwriteConfigured = Boolean(
  endpoint &&
  PROJECT_ID &&
  configuredDatabaseId &&
  !/^your[_-]/i.test(endpoint) &&
  !/^your[_-]/i.test(PROJECT_ID) &&
  !/^your[_-]/i.test(configuredDatabaseId)
)
export const account = new Account(client)
export const databases = new Databases(client)
export const storage = new Storage(client)
export const realtime = {
  subscribe: client.subscribe.bind(client),
}
export { Permission, Role }

export const DATABASE_ID = configuredDatabaseId
export const BUCKET_ID = import.meta.env.VITE_APPWRITE_STORAGE_BUCKET_ID || ''

// Collection IDs
export const COLLECTION_IDS = {
  PROFILES: 'profiles',
  CHANNELS: 'channels',
  STREAMS: 'streams',
  FOLLOWS: 'follows',
  CHAT_MESSAGES: 'chat_messages',
  CATEGORIES: 'categories',
  NOTIFICATIONS: 'notifications',
  MODERATION_ACTIONS: 'moderation_actions',
  STREAM_ANALYTICS: 'stream_analytics',
} as const

export default client