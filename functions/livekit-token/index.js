import { Client, Account, Databases, ID, Permission, Role } from 'node-appwrite'

export default async function ({ req, res, log, error }) => {
  const client = new Client()
    .setEndpoint(process.env.APPWRITE_ENDPOINT || 'https://cloud.appwrite.io/v1')
    .setProject(process.env.APPWRITE_PROJECT_ID || '')
    .setKey(process.env.APPWRITE_API_KEY || '')

  const { PROJECT_ID, DATABASE_ID, BUCKET_ID } = process.env

  try {
    const { roomName } = req.body || {}

    if (!roomName) {
      return res.json({ error: 'roomName is required' }, 400)
    }

    const LIVEKIT_API_KEY = process.env.LIVEKIT_API_KEY
    const LIVEKIT_API_SECRET = process.env.LIVEKIT_API_SECRET
    const LIVEKIT_WS_URL = process.env.LIVEKIT_WS_URL

    if (!LIVEKIT_API_KEY || !LIVEKIT_API_SECRET || !LIVEKIT_WS_URL) {
      return res.json({ error: 'LiveKit credentials not configured' }, 500)
    }

    // Generate LiveKit access token
    const { AccessToken } = require('livekit-server-sdk')

    const at = new AccessToken(LIVEKIT_API_KEY, LIVEKIT_API_SECRET, {
      identity: `user-${Date.now()}`,
      name: 'StreamSphere User',
    })

    at.addGrant({
      room: roomName,
      roomJoin: true,
      canPublish: false, // Viewers can't publish
      canPublishData: true,
      canSubscribe: true,
    })

    const token = at.toJWT()

    return res.json({ token, roomName, wsUrl: LIVEKIT_WS_URL })
  } catch (err) {
    error('LiveKit token error:', err)
    return res.json({ error: err.message || 'Internal server error' }, 500)
  }
}