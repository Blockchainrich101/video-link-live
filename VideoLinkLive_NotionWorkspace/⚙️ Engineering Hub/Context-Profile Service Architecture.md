# Context/Profile Service Architecture

## User Context & Personalization Engine

The Context/Profile service is the **personalization brain** of VideoLink Live. It aggregates user data (profile, preferences, behavior stats) into a single `ContextSnapshot` that BrightRoot uses to generate personalized experiences.

---

## Overview

### Purpose

This service provides a **unified view** of each user's context:
- Who they are (profile data)
- What they like (preferences)
- How they behave (engagement stats)
- How to classify them (viewer/creator/hybrid)

### Key Endpoints

```
GET  /internal/context/snapshot?userId=123  → Returns full ContextSnapshot
POST /internal/context/preferences          → Updates user preferences
```

---

## 1️⃣ ContextSnapshot Schema

### File: `services/context-profile/src/types/context.types.ts`

```typescript
// services/context-profile/src/types/context.types.ts

export type UserRole = 'viewer' | 'creator' | 'hybrid';

export interface User {
  id: string;
  username: string;
  displayName?: string;
  email?: string;
  avatarUrl?: string;
  role: UserRole;
  createdAt: string; // ISO
  country?: string;
  city?: string;
  language?: string; // e.g. 'en'
}

export interface UserPreferences {
  userId: string;
  topics: string[];              // e.g. ['student loans', 'housing', 'credit']
  languages: string[];           // e.g. ['en']
  contentLengthPreference?: 'short' | 'long' | 'mixed';
  interactionStyle?: 'passive' | 'active' | 'both'; // watches vs joins vs hosts
  notificationsEnabled?: boolean;
}

export interface UserStats {
  userId: string;

  // Overall lifetime stats
  totalWatchMinutes: number;
  totalLiveMinutes: number;
  totalVideosWatched: number;
  totalRoomsJoined: number;
  totalRoomsHosted: number;

  // Recent window (e.g. last 30 days)
  recentWatchMinutes: number;
  recentLiveMinutes: number;
  recentVideosWatched: number;
  recentRoomsJoined: number;
  recentRoomsHosted: number;
}

export interface ContextSnapshot {
  user: User;
  preferences: UserPreferences;
  stats: UserStats;

  // Precomputed classification (viewer/creator/hybrid)
  profileType: UserRole;

  // Convenience flags BrightRoot can use
  isViewerHeavy: boolean;
  isCreatorHeavy: boolean;

  // Time info (BrightRoot can use for "tonight", "now", etc.)
  localTime?: string;  // ISO
  timezone?: string;   // e.g. 'America/Chicago'
}
```

---

## 2️⃣ NestJS Module Structure

### File: `services/context-profile/src/context-profile.module.ts`

```typescript
import { Module } from '@nestjs/common';
import { ContextController } from './context/context.controller';
import { ContextService } from './context/context.service';

@Module({
  imports: [],
  controllers: [ContextController],
  providers: [ContextService],
})
export class ContextProfileModule {}
```

---

## 3️⃣ Context Controller

### File: `services/context-profile/src/context/context.controller.ts`

```typescript
// services/context-profile/src/context/context.controller.ts

import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { ContextService } from './context.service';
import { ContextSnapshot, UserPreferences } from '../types/context.types';

class UpdatePreferencesDto {
  userId: string;
  topics?: string[];
  languages?: string[];
  contentLengthPreference?: 'short' | 'long' | 'mixed';
  interactionStyle?: 'passive' | 'active' | 'both';
  notificationsEnabled?: boolean;
}

@ApiTags('context')
@Controller('internal/context')
export class ContextController {
  constructor(private readonly contextService: ContextService) {}

  @Get('snapshot')
  @ApiOperation({ summary: 'Get a full context snapshot for a user' })
  async getSnapshot(
    @Query('userId') userId: string,
  ): Promise<ContextSnapshot> {
    return this.contextService.getContextSnapshot(userId);
  }

  @Post('preferences')
  @ApiOperation({ summary: 'Update user preferences (basic stub)' })
  async updatePreferences(
    @Body() body: UpdatePreferencesDto,
  ): Promise<UserPreferences> {
    return this.contextService.updatePreferences(body);
  }
}
```

---

## 4️⃣ Context Service Implementation

### File: `services/context-profile/src/context/context.service.ts`

```typescript
// services/context-profile/src/context/context.service.ts

import { Injectable } from '@nestjs/common';
import {
  ContextSnapshot,
  User,
  UserPreferences,
  UserStats,
  UserRole,
} from '../types/context.types';

@Injectable()
export class ContextService {
  // TODO: replace with real DB calls. For now, keep an in-memory map.
  private prefsStore: Record<string, UserPreferences> = {};

  async getContextSnapshot(userId: string): Promise<ContextSnapshot> {
    // In a real system, you'd fetch from DB: User, UserPreferences, UserStats
    const user = await this.getUser(userId);
    const preferences = await this.getPreferences(userId);
    const stats = await this.getStats(userId);

    const { profileType, isViewerHeavy, isCreatorHeavy } = this.classifyProfile(
      user,
      stats,
    );

    const now = new Date();
    const localTimeIso = now.toISOString(); // you can adjust with timezone logic later

    return {
      user,
      preferences,
      stats,
      profileType,
      isViewerHeavy,
      isCreatorHeavy,
      localTime: localTimeIso,
      timezone: 'America/Chicago', // placeholder
    };
  }

  async updatePreferences(
    partial: Partial<UserPreferences> & { userId: string }
  ): Promise<UserPreferences> {
    const existing = this.prefsStore[partial.userId] || 
      (await this.getDefaultPreferences(partial.userId));
    const updated: UserPreferences = {
      ...existing,
      ...partial,
      topics: partial.topics ?? existing.topics,
      languages: partial.languages ?? existing.languages,
    };
    this.prefsStore[partial.userId] = updated;
    return updated;
  }

  // ------------------------------
  // Mocked fetchers
  // ------------------------------

  private async getUser(userId: string): Promise<User> {
    // TODO: real DB lookup
    return {
      id: userId,
      username: 'user_' + userId,
      displayName: 'Demo User ' + userId,
      email: `user_${userId}@example.com`,
      avatarUrl: 'https://cdn.videolink.live/avatars/default.png',
      role: 'hybrid',
      createdAt: '2025-01-01T00:00:00Z',
      country: 'US',
      city: 'Madison',
      language: 'en',
    };
  }

  private async getPreferences(userId: string): Promise<UserPreferences> {
    // In real life, fetch from DB. For now, check memory or fallback to default.
    if (this.prefsStore[userId]) {
      return this.prefsStore[userId];
    }
    const def = await this.getDefaultPreferences(userId);
    this.prefsStore[userId] = def;
    return def;
  }

  private async getDefaultPreferences(userId: string): Promise<UserPreferences> {
    return {
      userId,
      topics: ['student loans', 'housing', 'credit'],
      languages: ['en'],
      contentLengthPreference: 'mixed',
      interactionStyle: 'both',
      notificationsEnabled: true,
    };
  }

  private async getStats(userId: string): Promise<UserStats> {
    // TODO: query from Analytics / DB. For now, return mock stats.
    return {
      userId,
      totalWatchMinutes: 10400,
      totalLiveMinutes: 1800,
      totalVideosWatched: 620,
      totalRoomsJoined: 160,
      totalRoomsHosted: 24,
      recentWatchMinutes: 800,
      recentLiveMinutes: 300,
      recentVideosWatched: 54,
      recentRoomsJoined: 12,
      recentRoomsHosted: 3,
    };
  }

  // ------------------------------
  // Profile classification logic (viewer / creator / hybrid)
  // ------------------------------

  private classifyProfile(
    user: User,
    stats: UserStats,
  ): { 
    profileType: UserRole; 
    isViewerHeavy: boolean; 
    isCreatorHeavy: boolean 
  } {
    // Simple heuristic:
    // - if roomsHosted >> roomsJoined -> creator
    // - if watchMinutes >> liveMinutes && hosted is low -> viewer
    // - otherwise hybrid
    const hosted = stats.recentRoomsHosted;
    const joined = stats.recentRoomsJoined;
    const watch = stats.recentWatchMinutes;
    const live = stats.recentLiveMinutes;

    let profileType: UserRole = 'hybrid';

    if (hosted >= 3 && hosted > joined) {
      profileType = 'creator';
    } else if (watch > 3 * live && hosted === 0) {
      profileType = 'viewer';
    }

    const isViewerHeavy = profileType === 'viewer';
    const isCreatorHeavy = profileType === 'creator';

    return { profileType, isViewerHeavy, isCreatorHeavy };
  }
}
```

---

## 5️⃣ Example ContextSnapshot JSON

### Request

```http
GET /internal/context/snapshot?userId=123
```

### Response

```json
{
  "user": {
    "id": "123",
    "username": "user_123",
    "displayName": "Demo User 123",
    "email": "user_123@example.com",
    "avatarUrl": "https://cdn.videolink.live/avatars/default.png",
    "role": "hybrid",
    "createdAt": "2025-01-01T00:00:00Z",
    "country": "US",
    "city": "Madison",
    "language": "en"
  },
  "preferences": {
    "userId": "123",
    "topics": ["student loans", "housing", "credit"],
    "languages": ["en"],
    "contentLengthPreference": "mixed",
    "interactionStyle": "both",
    "notificationsEnabled": true
  },
  "stats": {
    "userId": "123",
    "totalWatchMinutes": 10400,
    "totalLiveMinutes": 1800,
    "totalVideosWatched": 620,
    "totalRoomsJoined": 160,
    "totalRoomsHosted": 24,
    "recentWatchMinutes": 800,
    "recentLiveMinutes": 300,
    "recentVideosWatched": 54,
    "recentRoomsJoined": 12,
    "recentRoomsHosted": 3
  },
  "profileType": "creator",
  "isViewerHeavy": false,
  "isCreatorHeavy": true,
  "localTime": "2025-12-08T18:30:00.000Z",
  "timezone": "America/Chicago"
}
```

### Key Insights BrightRoot Uses

- **Location:** User is in Madison (location-aware recommendations)
- **Topics:** Interested in housing, credit, student loans (topic matching)
- **Profile:** Creator type (prioritize opportunities to start rooms)
- **Activity:** High engagement (can suggest advanced features)

---

## 6️⃣ API Gateway Integration

### How Gateway Uses Context Service

```typescript
// apps/api-gateway/src/experience/experience.service.ts

import { Injectable } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import type { ContextSnapshot } from 'context-profile-types/context.types';

@Injectable()
export class ExperienceService {
  constructor(private readonly http: HttpService) {}

  async getHome(userId: string): Promise<ExperiencePlanDto> {
    // 1) Get context from Context/Profile
    const contextSnapshot = await this.fetchContextSnapshot(userId);

    // 2) Call BrightRoot home-plan
    const brightrootResponse = await this.httpService
      .post<BrightrootResponse>('http://brightroot:4100/internal/brightroot/home-plan', {
        contextSnapshot,
      })
      .then(res => res.data);

    return brightrootResponse.experiencePlan;
  }

  private async fetchContextSnapshot(userId: string): Promise<ContextSnapshot> {
    const res$ = this.http.get<ContextSnapshot>(
      'http://context_profile:4200/internal/context/snapshot',
      { params: { userId } }
    );
    const res = await firstValueFrom(res$);
    return res.data;
  }
}
```

---

## 7️⃣ Profile Classification Logic

### Algorithm

The service automatically classifies users into three types:

**🎬 Creator** (Content Producers)
- Condition: `recentRoomsHosted >= 3 && hosted > joined`
- Behavior: Actively hosts live rooms
- BrightRoot Strategy: Prioritize creator tools, analytics, audience growth

**👁️ Viewer** (Content Consumers)
- Condition: `watchMinutes > 3 * liveMinutes && hosted === 0`
- Behavior: Watches videos, rarely participates in live
- BrightRoot Strategy: Prioritize personalized feeds, discovery, passive content

**🔄 Hybrid** (Balanced Users)
- Condition: Doesn't fit creator or viewer criteria
- Behavior: Mix of watching and creating
- BrightRoot Strategy: Balanced experience, opportunities to transition

### Classification Example

```typescript
// User A: Heavy Creator
{
  recentRoomsHosted: 5,    // Hosted 5 rooms recently
  recentRoomsJoined: 2,    // Joined only 2
  recentWatchMinutes: 400,
  recentLiveMinutes: 800   // More live than watching
}
→ profileType: 'creator'
→ isCreatorHeavy: true

// User B: Heavy Viewer
{
  recentRoomsHosted: 0,    // Never hosted
  recentRoomsJoined: 8,
  recentWatchMinutes: 1200, // Watches 4x more than live
  recentLiveMinutes: 300
}
→ profileType: 'viewer'
→ isViewerHeavy: true

// User C: Hybrid
{
  recentRoomsHosted: 1,    // Some hosting
  recentRoomsJoined: 10,   // Mostly joining
  recentWatchMinutes: 600,
  recentLiveMinutes: 500   // Balanced
}
→ profileType: 'hybrid'
→ isViewerHeavy: false, isCreatorHeavy: false
```

---

## 8️⃣ Preference Updates

### Update User Topics

```http
POST /internal/context/preferences
Content-Type: application/json

{
  "userId": "123",
  "topics": ["housing", "credit", "investing", "retirement"]
}
```

### Response

```json
{
  "userId": "123",
  "topics": ["housing", "credit", "investing", "retirement"],
  "languages": ["en"],
  "contentLengthPreference": "mixed",
  "interactionStyle": "both",
  "notificationsEnabled": true
}
```

### Update Interaction Style

```http
POST /internal/context/preferences
Content-Type: application/json

{
  "userId": "123",
  "interactionStyle": "active",
  "contentLengthPreference": "short"
}
```

---

## 9️⃣ Database Schema (Future Implementation)

### Users Table

```sql
CREATE TABLE users (
  id VARCHAR(36) PRIMARY KEY,
  username VARCHAR(100) UNIQUE NOT NULL,
  display_name VARCHAR(200),
  email VARCHAR(255) UNIQUE,
  avatar_url TEXT,
  role ENUM('viewer', 'creator', 'hybrid') DEFAULT 'hybrid',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  country VARCHAR(2),
  city VARCHAR(100),
  language VARCHAR(10),
  INDEX idx_username (username),
  INDEX idx_email (email)
);
```

### UserPreferences Table

```sql
CREATE TABLE user_preferences (
  user_id VARCHAR(36) PRIMARY KEY,
  topics JSON,  -- Array of strings
  languages JSON,  -- Array of strings
  content_length_preference ENUM('short', 'long', 'mixed'),
  interaction_style ENUM('passive', 'active', 'both'),
  notifications_enabled BOOLEAN DEFAULT TRUE,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
```

### UserStats Table

```sql
CREATE TABLE user_stats (
  user_id VARCHAR(36) PRIMARY KEY,
  
  -- Lifetime stats
  total_watch_minutes INT DEFAULT 0,
  total_live_minutes INT DEFAULT 0,
  total_videos_watched INT DEFAULT 0,
  total_rooms_joined INT DEFAULT 0,
  total_rooms_hosted INT DEFAULT 0,
  
  -- Recent stats (last 30 days)
  recent_watch_minutes INT DEFAULT 0,
  recent_live_minutes INT DEFAULT 0,
  recent_videos_watched INT DEFAULT 0,
  recent_rooms_joined INT DEFAULT 0,
  recent_rooms_hosted INT DEFAULT 0,
  
  last_active_at TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_last_active (last_active_at)
);
```

---

## 🔟 Stats Computation Strategy

### Real-Time Updates

When user actions occur, update stats immediately:

```typescript
// After user watches a video
async recordVideoWatch(userId: string, durationMinutes: number) {
  await db.query(
    'UPDATE user_stats SET total_videos_watched = total_videos_watched + 1, total_watch_minutes = total_watch_minutes + ?, recent_videos_watched = recent_videos_watched + 1, recent_watch_minutes = recent_watch_minutes + ? WHERE user_id = ?',
    [durationMinutes, durationMinutes, userId]
  );
}

// After user hosts a room
async recordRoomHosted(userId: string, durationMinutes: number) {
  await db.query(
    'UPDATE user_stats SET total_rooms_hosted = total_rooms_hosted + 1, total_live_minutes = total_live_minutes + ?, recent_rooms_hosted = recent_rooms_hosted + 1, recent_live_minutes = recent_live_minutes + ? WHERE user_id = ?',
    [durationMinutes, durationMinutes, userId]
  );
}
```

### Periodic Reset (Recent Stats)

Run a daily cron job to reset "recent" stats for the rolling 30-day window:

```typescript
// Reset stats older than 30 days
async resetRecentStats() {
  // This is a simplified approach. Better: use event logs with timestamps
  // and compute recent stats on-demand from the last 30 days of events.
  await db.query(
    'UPDATE user_stats SET recent_watch_minutes = 0, recent_live_minutes = 0, recent_videos_watched = 0, recent_rooms_joined = 0, recent_rooms_hosted = 0 WHERE updated_at < DATE_SUB(NOW(), INTERVAL 30 DAY)'
  );
}
```

### Better Approach: Event-Based

Store user events in a separate table:

```sql
CREATE TABLE user_events (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  user_id VARCHAR(36) NOT NULL,
  event_type ENUM('video_watch', 'room_join', 'room_host'),
  duration_minutes INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_user_created (user_id, created_at)
);
```

Then compute stats on-demand:

```typescript
async getRecentStats(userId: string): Promise<Partial<UserStats>> {
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  
  const events = await db.query(
    'SELECT event_type, SUM(duration_minutes) as total_minutes, COUNT(*) as count FROM user_events WHERE user_id = ? AND created_at > ? GROUP BY event_type',
    [userId, thirtyDaysAgo]
  );
  
  // Parse and return stats
  return {
    recentWatchMinutes: events.video_watch?.total_minutes || 0,
    recentVideosWatched: events.video_watch?.count || 0,
    // ... etc
  };
}
```

---

## 1️⃣1️⃣ Timezone Handling

### Automatic Timezone Detection

1. **From Browser:** Frontend sends `Intl.DateTimeFormat().resolvedOptions().timeZone`
2. **From IP:** Use GeoIP lookup (e.g., MaxMind)
3. **From User Profile:** Allow manual timezone selection

### Usage in BrightRoot

```typescript
// BrightRoot can use localTime to generate time-aware prompts:
const { localTime, timezone } = contextSnapshot;
const hour = new Date(localTime).getHours();

if (hour >= 18 && hour <= 23) {
  // Generate "Tonight's live rooms" section
} else if (hour >= 6 && hour <= 12) {
  // Generate "Good morning" content
}
```

---

## 1️⃣2️⃣ Privacy & Security Considerations

### Data Minimization
- Only include necessary data in ContextSnapshot
- Don't expose sensitive fields (password hashes, payment info)
- Use separate endpoints for admin-only data

### Access Control
- All `/internal/*` endpoints should be accessible only within cluster
- Use Kubernetes network policies to restrict access
- Implement rate limiting for external-facing endpoints

### GDPR Compliance
- Provide endpoint to export user data: `GET /internal/context/export`
- Provide endpoint to delete user data: `DELETE /internal/context/user/:userId`
- Log all data access for audit trails

---

## 1️⃣3️⃣ Testing Strategy

### Unit Tests

```typescript
describe('ContextService', () => {
  it('classifies heavy creators correctly', () => {
    const stats: UserStats = {
      userId: '123',
      recentRoomsHosted: 5,
      recentRoomsJoined: 2,
      recentWatchMinutes: 400,
      recentLiveMinutes: 800,
      // ... other fields
    };
    
    const { profileType, isCreatorHeavy } = 
      service['classifyProfile']({} as User, stats);
    
    expect(profileType).toBe('creator');
    expect(isCreatorHeavy).toBe(true);
  });
  
  it('returns default preferences for new users', async () => {
    const prefs = await service.getPreferences('new_user_999');
    expect(prefs.topics).toEqual(['student loans', 'housing', 'credit']);
  });
});
```

### Integration Tests

```typescript
describe('ContextController (e2e)', () => {
  it('GET /internal/context/snapshot returns valid snapshot', async () => {
    const res = await request(app.getHttpServer())
      .get('/internal/context/snapshot?userId=123')
      .expect(200);
    
    expect(res.body).toHaveProperty('user');
    expect(res.body).toHaveProperty('preferences');
    expect(res.body).toHaveProperty('stats');
    expect(res.body.profileType).toMatch(/viewer|creator|hybrid/);
  });
});
```

---

## 1️⃣4️⃣ Performance Optimization

### Caching Strategy

```typescript
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Cache } from 'cache-manager';

@Injectable()
export class ContextService {
  constructor(@Inject(CACHE_MANAGER) private cacheManager: Cache) {}
  
  async getContextSnapshot(userId: string): Promise<ContextSnapshot> {
    const cacheKey = `context:${userId}`;
    const cached = await this.cacheManager.get<ContextSnapshot>(cacheKey);
    
    if (cached) return cached;
    
    const snapshot = await this.buildSnapshot(userId);
    await this.cacheManager.set(cacheKey, snapshot, { ttl: 300 }); // 5 min
    
    return snapshot;
  }
}
```

### Cache Invalidation

Invalidate cache when user preferences or stats change:

```typescript
async updatePreferences(update: Partial<UserPreferences>): Promise<UserPreferences> {
  const updated = await this.doUpdate(update);
  
  // Invalidate cache
  await this.cacheManager.del(`context:${update.userId}`);
  
  return updated;
}
```

---

## Related Documentation

- [BrightRoot AI System](../🧠%20BrightRoot%20AI%20System/BrightRoot%20Testing%20Strategy.md)
- [End-to-End Integration Guide](../🧠%20BrightRoot%20AI%20System/End-to-End%20Integration%20Guide.md)
- [API Gateway Design](./API%20Gateway%20Design.md)
- [Database Schema](./Database%20Schema.md)
