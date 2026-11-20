# StreamSphere Database Setup Instructions

Use the exact API Endpoint shown in your Appwrite project's settings for
`VITE_APPWRITE_ENDPOINT`. Appwrite endpoints are region-specific; update `.env`
and restart Vite if signup reports that the project is not accessible.

## Appwrite Collections

Create the following collections in your Appwrite project:

### 1. profiles
| Attribute | Type | Required | Size | Permissions |
|-----------|------|----------|------|-------------|
| userId | string | Yes | - | role:all (read), user:ID (write) |
| username | string | Yes | 50 | role:all (read), user:ID (write) |
| displayName | string | Yes | 100 | role:all (read), user:ID (write) |
| bio | string | No | 500 | role:all (read), user:ID (write) |
| avatarId | string | No | - | role:all (read), user:ID (write) |
| createdAt | datetime | Yes | - | role:all (read) |
| updatedAt | datetime | Yes | - | role:all (read) |

**Indexes:** userId (unique)

### 2. channels
| Attribute | Type | Required | Size | Permissions |
|-----------|------|----------|------|-------------|
| ownerId | string | Yes | - | role:all (read), user:ID (write) |
| username | string | Yes | 50 | role:all (read), user:ID (write) |
| title | string | Yes | 200 | role:all (read), user:ID (write) |
| description | string | No | 500 | role:all (read), user:ID (write) |
| categoryId | string | No | - | role:all (read) |
| thumbnailId | string | No | - | role:all (read), user:ID (write) |
| isLive | boolean | Yes | - | role:all (read), user:ID (write) |
| createdAt | datetime | Yes | - | role:all (read) |
| updatedAt | datetime | Yes | - | role:all (read) |

**Indexes:** ownerId, username (unique), isLive

### 3. streams
| Attribute | Type | Required | Size | Permissions |
|-----------|------|----------|------|-------------|
| channelId | string | Yes | - | role:all (read), user:ID (write) |
| ownerId | string | Yes | - | role:all (read), user:ID (write) |
| title | string | Yes | 200 | role:all (read), user:ID (write) |
| category | string | Yes | 100 | role:all (read) |
| description | string | No | 500 | role:all (read) |
| thumbnailId | string | No | - | role:all (read) |
| status | string | Yes | 20 | role:all (read) |
| livekitRoomName | string | Yes | 100 | role:all (read) |
| startedAt | datetime | No | - | role:all (read) |
| endedAt | datetime | No | - | role:all (read) |

**Indexes:** channelId, ownerId, status, livekitRoomName

### 4. follows
| Attribute | Type | Required | Size | Permissions |
|-----------|------|----------|------|-------------|
| followerId | string | Yes | - | role:all (read), user:ID (write) |
| creatorId | string | Yes | - | role:all (read), user:ID (write) |
| createdAt | datetime | Yes | - | role:all (read) |

**Indexes:** followerId, creatorId, followerId+creatorId (unique)

### 5. chat_messages
| Attribute | Type | Required | Size | Permissions |
|-----------|------|----------|------|-------------|
| streamId | string | Yes | - | role:all (read), user:ID (write) |
| senderId | string | Yes | - | role:all (read), user:ID (write) |
| senderName | string | Yes | 100 | role:all (read) |
| message | string | Yes | 500 | role:all (read) |
| createdAt | datetime | Yes | - | role:all (read) |

**Indexes:** streamId, streamId+createdAt

### 6. categories
| Attribute | Type | Required | Size | Permissions |
|-----------|------|----------|------|-------------|
| name | string | Yes | 100 | role:all (read, write) |
| slug | string | Yes | 100 | role:all (read, write) |
| description | string | No | 500 | role:all (read, write) |
| thumbnailId | string | No | - | role:all (read, write) |

**Indexes:** slug (unique)

### 7. notifications
| Attribute | Type | Required | Size | Permissions |
|-----------|------|----------|------|-------------|
| userId | string | Yes | - | user:ID (read, write) |
| type | string | Yes | 50 | user:ID (read) |
| message | string | Yes | 500 | user:ID (read) |
| isRead | boolean | Yes | - | user:ID (read, write) |
| createdAt | datetime | Yes | - | user:ID (read) |

**Indexes:** userId, userId+createdAt

### 8. moderation_actions
| Attribute | Type | Required | Size | Permissions |
|-----------|------|----------|------|-------------|
| streamId | string | Yes | - | role:all (read), user:ID (write) |
| moderatorId | string | Yes | - | role:all (read), user:ID (write) |
| targetUserId | string | Yes | - | role:all (read) |
| action | string | Yes | 50 | role:all (read) |
| reason | string | No | 500 | role:all (read) |
| createdAt | datetime | Yes | - | role:all (read) |

**Indexes:** streamId, moderatorId

### 9. stream_analytics
| Attribute | Type | Required | Size | Permissions |
|-----------|------|----------|------|-------------|
| streamId | string | Yes | - | role:all (read), user:ID (write) |
| viewerCount | integer | Yes | - | role:all (read) |
| chatCount | integer | Yes | - | role:all (read) |
| timestamp | datetime | Yes | - | role:all (read) |

**Indexes:** streamId, streamId+timestamp

## Storage Bucket

Create a storage bucket named `stream-sphere-storage` with:
- Max file size: 10MB
- Allowed file extensions: jpg, jpeg, png, gif, webp, mp4, mov
- Permissions: role:all (read), user:ID (write)

## Authentication Settings

- Enable email/password authentication
- Enable session persistence
- Set account confirmation to optional (for MVP)

## Environment Variables

Create a `.env` file based on `.env.example`:

```
VITE_APPWRITE_ENDPOINT=https://cloud.appwrite.io/v1
VITE_APPWRITE_PROJECT_ID=your_project_id
VITE_APPWRITE_DATABASE_ID=your_database_id
VITE_APPWRITE_STORAGE_BUCKET_ID=your_bucket_id
VITE_LIVEKIT_TOKEN_FUNCTION_ID=your_function_id
```

## LiveKit Function

Deploy the `functions/livekit-token/` function to Appwrite Functions with:
- Environment variables: LIVEKIT_API_KEY, LIVEKIT_API_SECRET, LIVEKIT_WS_URL
- Runtime: Node.js 18+
- Entry point: `src/index.js`