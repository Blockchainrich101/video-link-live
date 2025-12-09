# Content & Live Service Architecture

## Content Delivery & Live Room Management

The Content & Live service is the **content backbone** of VideoLink Live. It manages live rooms, video feeds, and creator tools - providing the actual data that populates BrightRoot's AI-generated ExperiencePlans.

---

## Overview

### Purpose

This service provides:
- **Live Rooms:** Active video rooms (debates, Q&As, watch parties)
- **Video Feeds:** Short-form and long-form video content
- **Creator Tools:** Quick actions, analytics, and topic recommendations

### Key Endpoints

```
GET /internal/live/rooms                    → Room[]
GET /internal/videos/feed                   → Video[]
GET /internal/creator/actions               → CreatorAction[]
GET /internal/creator/stats/summary         → CreatorStatsSummary
GET /internal/creator/topics/recommended    → RecommendedTopic[]
```

---

## 0️⃣ File Structure

```
services/content-live/src/
├── content-live.module.ts
├── live/
│   ├── live.controller.ts
│   └── live.service.ts
├── videos/
│   ├── videos.controller.ts
│   └── videos.service.ts
├── creator/
│   ├── creator.controller.ts
│   └── creator.service.ts
└── types/
    ├── room.types.ts
    ├── video.types.ts
    └── creator.types.ts
```

---

## 1️⃣ Module Configuration

### File: `services/content-live/src/content-live.module.ts`

```typescript
// services/content-live/src/content-live.module.ts

import { Module } from '@nestjs/common';
import { LiveController } from './live/live.controller';
import { LiveService } from './live/live.service';
import { VideosController } from './videos/videos.controller';
import { VideosService } from './videos/videos.service';
import { CreatorController } from './creator/creator.controller';
import { CreatorService } from './creator/creator.service';

@Module({
  imports: [],
  controllers: [LiveController, VideosController, CreatorController],
  providers: [LiveService, VideosService, CreatorService],
})
export class ContentLiveModule {}
```

---

## 2️⃣ Live Rooms Service

### 2.1 Controller

**File:** `services/content-live/src/live/live.controller.ts`

```typescript
// services/content-live/src/live/live.controller.ts

import { Controller, Get, Query } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { LiveService } from './live.service';
import { Room } from '../types/room.types';

@ApiTags('live')
@Controller('internal/live')
export class LiveController {
  constructor(private readonly liveService: LiveService) {}

  @Get('rooms')
  @ApiOperation({
    summary: 'List live rooms based on filter (nearby, trending, forYou, friends)',
  })
  async getRooms(
    @Query('filter') filter: string,
    @Query('userId') userId?: string,
    @Query('limit') limit?: string,
    @Query('city') city?: string,
  ): Promise<Room[]> {
    return this.liveService.getRooms({
      filter: filter || 'trending',
      userId,
      limit: limit ? parseInt(limit, 10) : 10,
      city,
    });
  }
}
```

### 2.2 Service

**File:** `services/content-live/src/live/live.service.ts`

```typescript
// services/content-live/src/live/live.service.ts

import { Injectable } from '@nestjs/common';
import { Room } from '../types/room.types';

interface GetRoomsParams {
  filter: string;
  userId?: string;
  limit: number;
  city?: string;
}

@Injectable()
export class LiveService {
  // TODO: Replace with real DB / query logic
  async getRooms(params: GetRoomsParams): Promise<Room[]> {
    const { filter, limit, city } = params;

    // For now: return mock data that matches the Room schema
    const base: Room[] = [
      {
        id: 'room_abc123',
        hostId: 'user_001',
        hostName: 'Richard D.',
        type: 'debate',
        topic: 'Student Loans and Housing',
        status: 'live',
        visibility: 'public',
        startedAt: new Date().toISOString(),
        currentViewers: 87,
        maxParticipants: 6,
        tags: ['student loans', 'housing', 'debate'],
        city: city || 'Madison',
        country: 'US',
        thumbnailUrl: 'https://cdn.videolink.live/rooms/room_abc123/thumb.jpg',
        language: 'en',
      },
      {
        id: 'room_xyz789',
        hostId: 'user_002',
        hostName: 'Alex J.',
        type: 'qna',
        topic: 'Credit Scores Q&A',
        status: 'live',
        visibility: 'public',
        startedAt: new Date().toISOString(),
        currentViewers: 45,
        tags: ['credit', 'finance'],
        city: city || 'Madison',
        country: 'US',
        thumbnailUrl: 'https://cdn.videolink.live/rooms/room_xyz789/thumb.jpg',
        language: 'en',
      },
    ];

    // You can add simple filtering later based on `filter`
    return base.slice(0, limit);
  }
}
```

### 2.3 Room Types

**File:** `services/content-live/src/types/room.types.ts`

```typescript
// services/content-live/src/types/room.types.ts

export type RoomType = 'debate' | 'hangout' | 'watch_party' | 'qna' | 'generic';
export type RoomStatus = 'scheduled' | 'live' | 'ended';

export interface Room {
  id: string;
  hostId: string;
  hostName: string;
  type: RoomType;
  topic: string;
  status: RoomStatus;
  visibility: 'public' | 'private' | 'unlisted';
  scheduledAt?: string;
  startedAt?: string;
  endedAt?: string;
  currentViewers: number;
  maxParticipants?: number;
  tags?: string[];
  city?: string;
  country?: string;
  thumbnailUrl?: string;
  language?: string;
}
```

---

## 3️⃣ Video Feed Service

### 3.1 Controller

**File:** `services/content-live/src/videos/videos.controller.ts`

```typescript
// services/content-live/src/videos/videos.controller.ts

import { Controller, Get, Query } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { VideosService } from './videos.service';
import { Video } from '../types/video.types';

@ApiTags('videos')
@Controller('internal/videos')
export class VideosController {
  constructor(private readonly videosService: VideosService) {}

  @Get('feed')
  @ApiOperation({
    summary: 'Get a video feed (forYou, trending, topic) with optional topic filter',
  })
  async getFeed(
    @Query('type') type: string,
    @Query('userId') userId?: string,
    @Query('topic') topic?: string,
    @Query('limit') limit?: string,
  ): Promise<Video[]> {
    return this.videosService.getFeed({
      type: type || 'trending',
      userId,
      topic,
      limit: limit ? parseInt(limit, 10) : 10,
    });
  }
}
```

### 3.2 Service

**File:** `services/content-live/src/videos/videos.service.ts`

```typescript
// services/content-live/src/videos/videos.service.ts

import { Injectable } from '@nestjs/common';
import { Video } from '../types/video.types';

interface GetFeedParams {
  type: string;
  userId?: string;
  topic?: string;
  limit: number;
}

@Injectable()
export class VideosService {
  // TODO: Replace with real DB / recommendation logic
  async getFeed(params: GetFeedParams): Promise<Video[]> {
    const { type, topic, limit } = params;

    const now = new Date().toISOString();

    const base: Video[] = [
      {
        id: 'vid_456',
        uploaderId: 'user_002',
        uploaderName: 'Alex Johnson',
        title: 'Credit Scores 101 (For Beginners)',
        description: 'A quick breakdown of credit scores and how they affect your life.',
        durationSeconds: 185,
        createdAt: now,
        visibility: 'public',
        tags: ['credit', 'finance', 'beginner'],
        thumbnailUrl: 'https://cdn.videolink.live/videos/vid_456/thumb.jpg',
        views: 1320,
        likes: 214,
        commentsCount: 32,
        isShortForm: true,
        aspectRatio: '9:16',
      },
      {
        id: 'vid_789',
        uploaderId: 'user_003',
        uploaderName: 'R. Davis',
        title: 'Student Loans & Housing: The Real Problem',
        description: 'Live breakdown of how student loans impact housing access.',
        durationSeconds: 420,
        createdAt: now,
        visibility: 'public',
        tags: ['student loans', 'housing'],
        thumbnailUrl: 'https://cdn.videolink.live/videos/vid_789/thumb.jpg',
        views: 980,
        likes: 150,
        commentsCount: 20,
        isShortForm: false,
        aspectRatio: '16:9',
      },
    ];

    // Optional: simple filter by topic if provided
    const filtered = topic
      ? base.filter(v => v.tags?.includes(topic) || v.title.toLowerCase().includes(topic.toLowerCase()))
      : base;

    return filtered.slice(0, limit);
  }
}
```

### 3.3 Video Types

**File:** `services/content-live/src/types/video.types.ts`

```typescript
// services/content-live/src/types/video.types.ts

export interface Video {
  id: string;
  uploaderId: string;
  uploaderName: string;
  title: string;
  description?: string;
  durationSeconds: number;
  createdAt: string;
  visibility: 'public' | 'private' | 'unlisted';
  tags?: string[];
  thumbnailUrl?: string;
  views: number;
  likes: number;
  commentsCount: number;
  isShortForm: boolean;
  aspectRatio?: '16:9' | '9:16' | '1:1';
}
```

---

## 4️⃣ Creator Tools Service

### 4.1 Controller

**File:** `services/content-live/src/creator/creator.controller.ts`

```typescript
// services/content-live/src/creator/creator.controller.ts

import { Controller, Get, Query } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { CreatorService } from './creator.service';
import {
  CreatorAction,
  CreatorStatsSummary,
  RecommendedTopic,
} from '../types/creator.types';

@ApiTags('creator')
@Controller('internal/creator')
export class CreatorController {
  constructor(private readonly creatorService: CreatorService) {}

  @Get('actions')
  @ApiOperation({ summary: 'Get creator quick actions for a user' })
  async getActions(
    @Query('userId') userId: string,
  ): Promise<CreatorAction[]> {
    return this.creatorService.getQuickActions(userId);
  }

  @Get('stats/summary')
  @ApiOperation({ summary: 'Get creator stats summary for a user' })
  async getStatsSummary(
    @Query('userId') userId: string,
  ): Promise<CreatorStatsSummary> {
    return this.creatorService.getStatsSummary(userId);
  }

  @Get('topics/recommended')
  @ApiOperation({ summary: 'Get recommended topics for a creator' })
  async getRecommendedTopics(
    @Query('userId') userId: string,
  ): Promise<RecommendedTopic[]> {
    return this.creatorService.getRecommendedTopics(userId);
  }
}
```

### 4.2 Service

**File:** `services/content-live/src/creator/creator.service.ts`

```typescript
// services/content-live/src/creator/creator.service.ts

import { Injectable } from '@nestjs/common';
import {
  CreatorAction,
  CreatorStatsSummary,
  RecommendedTopic,
} from '../types/creator.types';

@Injectable()
export class CreatorService {
  // TODO: replace with real analytics / DB-driven logic
  async getQuickActions(userId: string): Promise<CreatorAction[]> {
    return [
      {
        id: 'act_go_live_now',
        type: 'go_live',
        label: 'Go live with a Q&A now',
        description: 'Your followers are most active right now. Start a Q&A on credit and housing.',
        icon: 'flash',
        params: {
          suggestedTopic: 'Credit & Housing Q&A',
        },
      },
      {
        id: 'act_schedule_live_tonight',
        type: 'schedule_live',
        label: 'Schedule a live for tonight',
        description: 'Peak audience: 7–9 PM local time.',
        icon: 'calendar',
        params: {
          suggestedTopic: 'Student Loans Deep Dive',
          suggestedTime: new Date().toISOString(),
        },
      },
    ];
  }

  async getStatsSummary(userId: string): Promise<CreatorStatsSummary> {
    // Mock: real implementation would query analytics events
    return {
      userId,
      username: 'VideoLinkCreator',
      followers: 5200,
      following: 123,
      period: '7d',
      totalViews: 48600,
      totalWatchMinutes: 18240,
      totalLiveMinutes: 960,
      newFollowers: 340,
      postsCount: 28,
      liveSessionsCount: 5,
      topVideoTitle: 'How Student Loans Trap You',
      topVideoId: 'vid_999',
      topVideoViews: 17200,
      topLiveTopic: 'Housing & Credit Q&A',
      topLiveViewers: 380,
    };
  }

  async getRecommendedTopics(userId: string): Promise<RecommendedTopic[]> {
    // Mock: in future, use analytics + LLM or rules
    return [
      {
        id: 'topic_student_loans',
        topic: 'Student Loan Forgiveness in 2025',
        reason: 'High engagement on your last 3 videos about loans.',
        estimatedInterestScore: 0.92,
        suggestedFormat: 'live',
      },
      {
        id: 'topic_credit_repair',
        topic: 'Credit Repair for First-Time Renters',
        reason: 'Trending with your followers aged 18–30.',
        estimatedInterestScore: 0.87,
        suggestedFormat: 'short',
      },
    ];
  }
}
```

### 4.3 Creator Types

**File:** `services/content-live/src/types/creator.types.ts`

```typescript
// services/content-live/src/types/creator.types.ts

export type CreatorActionType =
  | 'go_live'
  | 'schedule_live'
  | 'create_clip'
  | 'post_video'
  | 'view_analytics'
  | 'engage_followers';

export interface CreatorAction {
  id: string;
  type: CreatorActionType;
  label: string;
  description?: string;
  icon?: string;
  params?: {
    suggestedTopic?: string;
    suggestedTime?: string;
    draftVideoId?: string;
    [key: string]: any;
  };
}

export interface CreatorStatsSummary {
  userId: string;
  username: string;
  followers: number;
  following: number;
  period: '24h' | '7d' | '30d';
  totalViews: number;
  totalWatchMinutes: number;
  totalLiveMinutes: number;
  newFollowers: number;
  postsCount: number;
  liveSessionsCount: number;
  topVideoTitle?: string;
  topVideoId?: string;
  topVideoViews?: number;
  topLiveTopic?: string;
  topLiveViewers?: number;
}

export interface RecommendedTopic {
  id: string;
  topic: string;
  reason: string;
  estimatedInterestScore: number;
  suggestedFormat?: 'live' | 'short' | 'long' | 'series';
}
```

---

## 5️⃣ API Examples

### Get Live Rooms (Nearby)

**Request:**
```http
GET /internal/live/rooms?filter=nearby&userId=user_123&limit=10&city=Madison
```

**Response:**
```json
[
  {
    "id": "room_abc123",
    "hostId": "user_001",
    "hostName": "Richard D.",
    "type": "debate",
    "topic": "Student Loans and Housing",
    "status": "live",
    "visibility": "public",
    "startedAt": "2025-12-09T10:30:00.000Z",
    "currentViewers": 87,
    "maxParticipants": 6,
    "tags": ["student loans", "housing", "debate"],
    "city": "Madison",
    "country": "US",
    "thumbnailUrl": "https://cdn.videolink.live/rooms/room_abc123/thumb.jpg",
    "language": "en"
  },
  {
    "id": "room_xyz789",
    "hostId": "user_002",
    "hostName": "Alex J.",
    "type": "qna",
    "topic": "Credit Scores Q&A",
    "status": "live",
    "visibility": "public",
    "startedAt": "2025-12-09T10:15:00.000Z",
    "currentViewers": 45,
    "tags": ["credit", "finance"],
    "city": "Madison",
    "country": "US",
    "thumbnailUrl": "https://cdn.videolink.live/rooms/room_xyz789/thumb.jpg",
    "language": "en"
  }
]
```

---

### Get Video Feed (Topic-Based)

**Request:**
```http
GET /internal/videos/feed?type=topic&topic=credit&limit=5
```

**Response:**
```json
[
  {
    "id": "vid_456",
    "uploaderId": "user_002",
    "uploaderName": "Alex Johnson",
    "title": "Credit Scores 101 (For Beginners)",
    "description": "A quick breakdown of credit scores and how they affect your life.",
    "durationSeconds": 185,
    "createdAt": "2025-12-09T10:30:00.000Z",
    "visibility": "public",
    "tags": ["credit", "finance", "beginner"],
    "thumbnailUrl": "https://cdn.videolink.live/videos/vid_456/thumb.jpg",
    "views": 1320,
    "likes": 214,
    "commentsCount": 32,
    "isShortForm": true,
    "aspectRatio": "9:16"
  }
]
```

---

### Get Creator Quick Actions

**Request:**
```http
GET /internal/creator/actions?userId=user_123
```

**Response:**
```json
[
  {
    "id": "act_go_live_now",
    "type": "go_live",
    "label": "Go live with a Q&A now",
    "description": "Your followers are most active right now. Start a Q&A on credit and housing.",
    "icon": "flash",
    "params": {
      "suggestedTopic": "Credit & Housing Q&A"
    }
  },
  {
    "id": "act_schedule_live_tonight",
    "type": "schedule_live",
    "label": "Schedule a live for tonight",
    "description": "Peak audience: 7–9 PM local time.",
    "icon": "calendar",
    "params": {
      "suggestedTopic": "Student Loans Deep Dive",
      "suggestedTime": "2025-12-09T19:00:00.000Z"
    }
  }
]
```

---

### Get Creator Stats Summary

**Request:**
```http
GET /internal/creator/stats/summary?userId=user_123
```

**Response:**
```json
{
  "userId": "user_123",
  "username": "VideoLinkCreator",
  "followers": 5200,
  "following": 123,
  "period": "7d",
  "totalViews": 48600,
  "totalWatchMinutes": 18240,
  "totalLiveMinutes": 960,
  "newFollowers": 340,
  "postsCount": 28,
  "liveSessionsCount": 5,
  "topVideoTitle": "How Student Loans Trap You",
  "topVideoId": "vid_999",
  "topVideoViews": 17200,
  "topLiveTopic": "Housing & Credit Q&A",
  "topLiveViewers": 380
}
```

---

### Get Recommended Topics

**Request:**
```http
GET /internal/creator/topics/recommended?userId=user_123
```

**Response:**
```json
[
  {
    "id": "topic_student_loans",
    "topic": "Student Loan Forgiveness in 2025",
    "reason": "High engagement on your last 3 videos about loans.",
    "estimatedInterestScore": 0.92,
    "suggestedFormat": "live"
  },
  {
    "id": "topic_credit_repair",
    "topic": "Credit Repair for First-Time Renters",
    "reason": "Trending with your followers aged 18–30.",
    "estimatedInterestScore": 0.87,
    "suggestedFormat": "short"
  }
]
```

---

## 6️⃣ Database Schema (Future Implementation)

### Rooms Table

```sql
CREATE TABLE rooms (
  id VARCHAR(36) PRIMARY KEY,
  host_id VARCHAR(36) NOT NULL,
  host_name VARCHAR(200),
  type ENUM('debate', 'hangout', 'watch_party', 'qna', 'generic') NOT NULL,
  topic VARCHAR(500) NOT NULL,
  status ENUM('scheduled', 'live', 'ended') DEFAULT 'scheduled',
  visibility ENUM('public', 'private', 'unlisted') DEFAULT 'public',
  scheduled_at TIMESTAMP,
  started_at TIMESTAMP,
  ended_at TIMESTAMP,
  current_viewers INT DEFAULT 0,
  max_participants INT,
  tags JSON,
  city VARCHAR(100),
  country VARCHAR(2),
  thumbnail_url TEXT,
  language VARCHAR(10),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_status (status),
  INDEX idx_host (host_id),
  INDEX idx_started (started_at),
  INDEX idx_city (city),
  FULLTEXT idx_topic (topic)
);
```

### Videos Table

```sql
CREATE TABLE videos (
  id VARCHAR(36) PRIMARY KEY,
  uploader_id VARCHAR(36) NOT NULL,
  uploader_name VARCHAR(200),
  title VARCHAR(500) NOT NULL,
  description TEXT,
  duration_seconds INT NOT NULL,
  visibility ENUM('public', 'private', 'unlisted') DEFAULT 'public',
  tags JSON,
  thumbnail_url TEXT,
  video_url TEXT NOT NULL,
  views BIGINT DEFAULT 0,
  likes INT DEFAULT 0,
  comments_count INT DEFAULT 0,
  is_short_form BOOLEAN DEFAULT FALSE,
  aspect_ratio ENUM('16:9', '9:16', '1:1'),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_uploader (uploader_id),
  INDEX idx_created (created_at),
  INDEX idx_views (views),
  FULLTEXT idx_title_desc (title, description)
);
```

### Creator Analytics Table

```sql
CREATE TABLE creator_analytics (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  user_id VARCHAR(36) NOT NULL,
  date DATE NOT NULL,
  views INT DEFAULT 0,
  watch_minutes INT DEFAULT 0,
  live_minutes INT DEFAULT 0,
  new_followers INT DEFAULT 0,
  posts_count INT DEFAULT 0,
  live_sessions_count INT DEFAULT 0,
  UNIQUE KEY unique_user_date (user_id, date),
  INDEX idx_user (user_id),
  INDEX idx_date (date)
);
```

---

## 7️⃣ Filter Implementation Strategies

### Nearby Rooms Filter

```typescript
async getRoomsNearby(params: {
  userId: string;
  city?: string;
  radiusKm?: number;
  limit: number;
}): Promise<Room[]> {
  // Get user's location from Context/Profile service
  const userContext = await this.contextService.getSnapshot(params.userId);
  const userCity = params.city || userContext.user.city;
  
  // Query rooms within radius
  // (This is simplified - production would use geospatial queries)
  const rooms = await db.query(
    'SELECT * FROM rooms WHERE status = ? AND city = ? ORDER BY started_at DESC LIMIT ?',
    ['live', userCity, params.limit]
  );
  
  return rooms;
}
```

### Trending Rooms Filter

```typescript
async getRoomsTrending(params: { limit: number }): Promise<Room[]> {
  // Rooms with high velocity of new viewers
  const rooms = await db.query(
    `SELECT r.*, 
            (SELECT COUNT(*) FROM room_joins WHERE room_id = r.id AND joined_at > NOW() - INTERVAL 15 MINUTE) as recent_joins
     FROM rooms r
     WHERE r.status = 'live'
     ORDER BY recent_joins DESC, r.current_viewers DESC
     LIMIT ?`,
    [params.limit]
  );
  
  return rooms;
}
```

### For You Rooms Filter

```typescript
async getRoomsForYou(params: {
  userId: string;
  limit: number;
}): Promise<Room[]> {
  // Get user's topic preferences
  const context = await this.contextService.getSnapshot(params.userId);
  const topics = context.preferences.topics;
  
  // Match rooms to user's interests
  const rooms = await db.query(
    `SELECT r.* FROM rooms r
     WHERE r.status = 'live' 
     AND JSON_OVERLAPS(r.tags, ?)
     ORDER BY r.current_viewers DESC
     LIMIT ?`,
    [JSON.stringify(topics), params.limit]
  );
  
  return rooms;
}
```

---

## 8️⃣ Video Feed Algorithms

### For You Feed (Personalized)

```typescript
async getForYouFeed(params: {
  userId: string;
  limit: number;
}): Promise<Video[]> {
  // Hybrid approach: collaborative filtering + content-based
  const context = await this.contextService.getSnapshot(params.userId);
  
  // 1. Get videos from followed creators (30%)
  const followedVideos = await this.getFollowedCreatorVideos(params.userId, Math.floor(params.limit * 0.3));
  
  // 2. Get topic-matched videos (40%)
  const topicVideos = await this.getTopicMatchedVideos(context.preferences.topics, Math.floor(params.limit * 0.4));
  
  // 3. Get trending videos (30%)
  const trendingVideos = await this.getTrendingVideos(Math.floor(params.limit * 0.3));
  
  // Mix and deduplicate
  return this.mixAndDeduplicate([followedVideos, topicVideos, trendingVideos], params.limit);
}
```

### Trending Feed

```typescript
async getTrendingFeed(params: { limit: number }): Promise<Video[]> {
  // Videos with high engagement in last 24h
  const videos = await db.query(
    `SELECT v.*, 
            (v.views * 0.7 + v.likes * 2 + v.comments_count * 3) as engagement_score
     FROM videos v
     WHERE v.created_at > NOW() - INTERVAL 24 HOUR
     AND v.visibility = 'public'
     ORDER BY engagement_score DESC
     LIMIT ?`,
    [params.limit]
  );
  
  return videos;
}
```

---

## 9️⃣ Creator Analytics Implementation

### Real-Time Stats Update

```typescript
// After a video is watched
async recordVideoView(videoId: string, watchDurationSeconds: number) {
  // Update video stats
  await db.query(
    'UPDATE videos SET views = views + 1 WHERE id = ?',
    [videoId]
  );
  
  // Get video owner
  const video = await db.query('SELECT uploader_id FROM videos WHERE id = ?', [videoId]);
  
  // Update daily analytics
  const today = new Date().toISOString().split('T')[0];
  await db.query(
    `INSERT INTO creator_analytics (user_id, date, views, watch_minutes)
     VALUES (?, ?, 1, ?)
     ON DUPLICATE KEY UPDATE views = views + 1, watch_minutes = watch_minutes + ?`,
    [video.uploader_id, today, Math.ceil(watchDurationSeconds / 60), Math.ceil(watchDurationSeconds / 60)]
  );
}

// After a live session ends
async recordLiveSession(roomId: string, durationMinutes: number, peakViewers: number) {
  const room = await db.query('SELECT host_id FROM rooms WHERE id = ?', [roomId]);
  const today = new Date().toISOString().split('T')[0];
  
  await db.query(
    `INSERT INTO creator_analytics (user_id, date, live_minutes, live_sessions_count)
     VALUES (?, ?, ?, 1)
     ON DUPLICATE KEY UPDATE live_minutes = live_minutes + ?, live_sessions_count = live_sessions_count + 1`,
    [room.host_id, today, durationMinutes, durationMinutes]
  );
}
```

---

## 🔟 Testing Strategy

### Unit Tests

```typescript
describe('LiveService', () => {
  it('returns rooms filtered by city', async () => {
    const rooms = await service.getRooms({
      filter: 'nearby',
      city: 'Madison',
      limit: 10,
    });
    
    expect(rooms).toBeInstanceOf(Array);
    expect(rooms.every(r => r.city === 'Madison')).toBe(true);
  });
  
  it('limits results correctly', async () => {
    const rooms = await service.getRooms({
      filter: 'trending',
      limit: 5,
    });
    
    expect(rooms.length).toBeLessThanOrEqual(5);
  });
});
```

### Integration Tests

```typescript
describe('VideosController (e2e)', () => {
  it('GET /internal/videos/feed returns videos', async () => {
    const res = await request(app.getHttpServer())
      .get('/internal/videos/feed?type=trending&limit=10')
      .expect(200);
    
    expect(res.body).toBeInstanceOf(Array);
    expect(res.body[0]).toHaveProperty('id');
    expect(res.body[0]).toHaveProperty('title');
    expect(res.body[0]).toHaveProperty('views');
  });
});
```

---

## 1️⃣1️⃣ Performance Optimization

### Caching Strategy

```typescript
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Cache } from 'cache-manager';

@Injectable()
export class LiveService {
  constructor(@Inject(CACHE_MANAGER) private cacheManager: Cache) {}
  
  async getRoomsTrending(limit: number): Promise<Room[]> {
    const cacheKey = `rooms:trending:${limit}`;
    const cached = await this.cacheManager.get<Room[]>(cacheKey);
    
    if (cached) return cached;
    
    const rooms = await this.fetchTrendingRooms(limit);
    await this.cacheManager.set(cacheKey, rooms, { ttl: 60 }); // 1 min
    
    return rooms;
  }
}
```

### Query Optimization

```typescript
// Use database indexes
CREATE INDEX idx_status_viewers ON rooms(status, current_viewers);
CREATE INDEX idx_created_views ON videos(created_at, views);

// Paginate large result sets
async getVideosPaginated(params: {
  cursor?: string;
  limit: number;
}): Promise<{ videos: Video[]; nextCursor: string }> {
  const query = params.cursor
    ? 'SELECT * FROM videos WHERE id > ? ORDER BY id ASC LIMIT ?'
    : 'SELECT * FROM videos ORDER BY id ASC LIMIT ?';
  
  const videos = await db.query(query, params.cursor ? [params.cursor, params.limit] : [params.limit]);
  
  return {
    videos,
    nextCursor: videos[videos.length - 1]?.id,
  };
}
```

---

## 1️⃣2️⃣ WebSocket Integration (Future)

### Real-Time Room Updates

```typescript
import { WebSocketGateway, SubscribeMessage, MessageBody } from '@nestjs/websockets';

@WebSocketGateway({ namespace: 'rooms' })
export class RoomsGateway {
  @SubscribeMessage('join_room')
  async handleJoinRoom(
    @MessageBody() data: { roomId: string; userId: string }
  ) {
    // Increment viewer count
    await this.liveService.incrementViewers(data.roomId);
    
    // Broadcast updated viewer count to all clients
    this.server.to(data.roomId).emit('viewer_count_updated', {
      roomId: data.roomId,
      currentViewers: await this.liveService.getViewerCount(data.roomId),
    });
  }
}
```

---

## Related Documentation

- [Context-Profile Service Architecture](./Context-Profile%20Service%20Architecture.md)
- [BrightRoot AI System](../🧠%20BrightRoot%20AI%20System/End-to-End%20Integration%20Guide.md)
- [API Gateway Design](./API%20Gateway%20Design.md)
- [Database Schema](./Database%20Schema.md)
