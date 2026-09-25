# SCROLLA Backend API Specification

## Project Overview
- **Project Name**: SCROLLA Backend API
- **Project Type**: RESTful API with WebSocket support for real-time features
- **Core Functionality**: Social media platform backend with user authentication, posts, notifications, messages, and real-time updates
- **Target Users**: Mobile and web applications consuming the API

## Tech Stack Recommendation
- **Framework**: Node.js with Express or NestJS
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: JWT with refresh tokens
- **Real-time**: Socket.io or Supabase Realtime
- **File Storage**: Cloudinary or AWS S3
- **Validation**: Zod

## API Endpoints Required

### 1. Authentication
```
POST   /api/auth/register        - User registration
POST   /api/auth/login          - User login
POST   /api/auth/logout         - User logout
POST   /api/auth/refresh        - Refresh access token
POST   /api/auth/forgot-password - Password reset request
POST   /api/auth/reset-password  - Password reset
GET    /api/auth/me             - Get current user
```

### 2. Users
```
GET    /api/users               - Search users
GET    /api/users/:username     - Get user by username
GET    /api/users/:id           - Get user by ID
PUT    /api/users/:id           - Update user profile
PUT    /api/users/:id/avatar    - Upload avatar
PUT    /api/users/:id/cover     - Upload cover photo
POST   /api/users/:id/follow    - Follow user
DELETE /api/users/:id/follow    - Unfollow user
GET    /api/users/:id/followers - Get followers list
GET    /api/users/:id/following - Get following list
GET    /api/users/:id/posts     - Get user's posts
GET    /api/users/suggestions   - Get suggested users to follow
```

### 3. Posts
```
GET    /api/posts               - Get feed posts (paginated)
GET    /api/posts/:id           - Get single post
POST   /api/posts               - Create post
PUT    /api/posts/:id           - Update post
DELETE /api/posts/:id           - Delete post
POST   /api/posts/:id/like      - Like post
DELETE /api/posts/:id/like      - Unlike post
POST   /api/posts/:id/repost    - Repost
POST   /api/posts/:id/bookmark  - Bookmark post
DELETE /api/posts/:id/bookmark  - Remove bookmark
GET    /api/posts/:id/replies  - Get post replies
POST   /api/posts/:id/thread   - Add thread reply
```

### 4. Trending/Explore
```
GET    /api/trending            - Get trending hashtags
GET    /api/explore            - Explore posts, people, media
GET    /api/hashtags/:tag      - Get posts by hashtag
GET    /api/mentions/:username - Get posts mentioning user
```

### 5. Notifications
```
GET    /api/notifications       - Get user notifications
PUT    /api/notifications/:id  - Mark notification as read
PUT    /api/notifications/read - Mark all as read
DELETE /api/notifications/:id  - Delete notification
```

### 6. Messages
```
GET    /api/conversations       - Get all conversations
GET    /api/conversations/:id   - Get conversation by ID
GET    /api/conversations/:id/messages - Get messages in conversation
POST   /api/conversations/:id/messages - Send message
PUT    /api/messages/:id/read  - Mark message as read
DELETE /api/messages/:id        - Delete message
```

### 7. Settings
```
GET    /api/settings            - Get user settings
PUT    /api/settings            - Update user settings
PUT    /api/settings/privacy    - Update privacy settings
PUT    /api/settings/notifications - Update notification preferences
```

## Database Schema (Prisma)

### User Model
```prisma
model User {
  id            String    @id @default(cuid())
  email         String    @unique
  username      String    @unique
  displayName   String?
  bio           String?   @db.Text
  avatar        String?
  coverPhoto    String?
  pronouns      String?
  location      String?
  website       String?
  dateOfBirth   DateTime?
  theme         String    @default("system")
  accentColor   String    @default("#E8622A")
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt
  
  posts         Post[]
  likes         Like[]
  reposts       Repost[]
  bookmarks     Bookmark[]
  followers     Follow[]  @relation("following")
  following     Follow[]  @relation("followers")
  notifications Notification[]
  sentMessages  Message[] @relation("sender")
  conversations ConversationParticipant[]
}

model Post {
  id          String   @id @default(cuid())
  content     String   @db.Text
  media       Json?
  authorId    String
  parentId    String?
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
  
  author      User     @relation(fields: [authorId], references: [id])
  parent      Post?   @relation("thread", fields: [parentId], references: [id])
  replies     Post[]   @relation("thread")
  likes       Like[]
  reposts     Repost[]
  bookmarks   Bookmark[]
}

model Like {
  id        String   @id @default(cuid())
  userId    String
  postId    String
  createdAt DateTime @default(now())
  
  user      User     @relation(fields: [userId], references: [id])
  post      Post     @relation(fields: [postId], references: [id])
  
  @@unique([userId, postId])
}

model Follow {
  id          String   @id @default(cuid())
  followerId  String
  followingId String
  createdAt   DateTime @default(now())
  
  follower    User     @relation("followers", fields: [followerId], references: [id])
  following   User     @relation("following", fields: [followingId], references: [id])
  
  @@unique([followerId, followingId])
}

model Notification {
  id        String   @id @default(cuid())
  type      String
  userId    String
  actorId   String?
  postId    String?
  read      Boolean  @default(false)
  createdAt DateTime @default(now())
  
  user      User     @relation(fields: [userId], references: [id])
}

model Message {
  id             String   @id @default(cuid())
  conversationId String
  senderId       String
  content        String   @db.Text
  read           Boolean  @default(false)
  createdAt      DateTime @default(now())
  
  conversation   Conversation @relation(fields: [conversationId], references: [id])
  sender         User         @relation("sender", fields: [senderId], references: [id])
}

model Conversation {
  id           String    @id @default(cuid())
  createdAt    DateTime  @default(now())
  updatedAt    DateTime  @updatedAt
  
  participants ConversationParticipant[]
  messages     Message[]
}

model ConversationParticipant {
  conversationId String
  userId        String
  joinedAt      DateTime @default(now())
  
  conversation  Conversation @relation(fields: [conversationId], references: [id])
  user          User         @relation(fields: [userId], references: [id])
  
  @@id([conversationId, userId])
}

model Bookmark {
  id        String   @id @default(cuid())
  userId    String
  postId    String
  createdAt DateTime @default(now())
  
  user      User     @relation(fields: [userId], references: [id])
  post      Post     @relation(fields: [postId], references: [id])
  
  @@unique([userId, postId])
}
```

## Features to Implement

### Real-time Features (WebSocket)
- Live notifications
- New post updates in feed
- Typing indicators in messages
- Read receipts for messages
- Online/offline status for users

### Search & Discovery
- Full-text search for posts
- Search users by username/display name
- Trending hashtags algorithm
- Content recommendation based on interests

### Media Handling
- Image upload with Cloudinary
- Image cropping/resizing
- Multiple image support per post
- Video upload support (optional)

### Security
- Rate limiting
- Input sanitization
- CSRF protection
- Content moderation (basic)

## Frontend Integration Points

The frontend expects these API responses:

### Feed Response
```json
{
  "posts": [
    {
      "id": "string",
      "content": "string",
      "media": [],
      "author": {
        "id": "string",
        "username": "string",
        "displayName": "string",
        "avatar": "string"
      },
      "likesCount": 0,
      "repliesCount": 0,
      "repostsCount": 0,
      "bookmarked": false,
      "liked": false,
      "reposted": false,
      "createdAt": "ISO8601"
    }
  ],
  "nextCursor": "string"
}
```

### Notifications Response
```json
{
  "notifications": [
    {
      "id": "string",
      "type": "like|follow|mention|repost",
      "user": {
        "id": "string",
        "username": "string",
        "displayName": "string",
        "avatar": "string"
      },
      "post": {},
      "read": false,
      "createdAt": "ISO8601"
    }
  ]
}
```

## Environment Variables Required
```
DATABASE_URL=postgresql://...
JWT_SECRET=your-secret-key
JWT_REFRESH_SECRET=your-refresh-secret
CLOUDINARY_CLOUD_NAME=...
CLOUDINARY_API_KEY=...
CLOUDINARY_API_SECRET=...
```

## Acceptance Criteria
1. All CRUD operations work for posts, users, messages
2. Authentication flow complete (register, login, logout, refresh)
3. Real-time notifications work
4. File uploads work (avatar, cover, post media)
5. Search returns relevant results
6. Pagination works for all list endpoints
7. Proper error handling and validation
