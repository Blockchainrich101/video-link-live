# DataSource Resolution & API Gateway

## The Glue Between BrightRoot and Backend Services

This document defines the **contract system** that transforms BrightRoot's logical `dataSource.type` keys into actual backend API calls, making AI-generated ExperiencePlans come alive with real data.

---

## Overview

### The Problem

BrightRoot generates JSON with abstract data requirements like:
```json
{ "dataSource": { "type": "rooms_nearby", "limit": 10 } }
```

But the frontend needs actual Room objects. How do we bridge the gap?

### The Solution

A **standardized contract** where:
1. **BrightRoot** emits logical keys (`rooms_nearby`, `personalized_clips`)
2. **API Gateway** translates keys into internal service calls
3. **Frontend** calls one generic endpoint with the `dataSource.type`
4. **Backend services** return typed data (Room[], Video[], etc.)

---

## 1️⃣ DataSource Contract (What BrightRoot Emits)

### TypeScript Interface

**File:** `shared-types/experiencePlan.ts`

```typescript
// shared-types/experiencePlan.ts

export interface ExperienceDataSource {
  type: string;          // logical key (e.g., "rooms_nearby", "topic_clips")
  limit?: number;        // generic limit for results
  params?: Record<string, any>; // extra filters (topic, radiusKm, etc.)
}

export interface ExperienceSection {
  id: string;
  type: string;
  title: string;
  subtitle?: string;
  cta?: {
    label: string;
    action: ExperienceAction;
  };
  dataSource?: ExperienceDataSource;
}

export interface ExperiencePlan {
  layoutType: string;
  sections: ExperienceSection[];
}
```

### Example JSON from BrightRoot

```json
{
  "id": "nearby_rooms",
  "type": "room_list",
  "title": "Live rooms near you",
  "subtitle": "Based on your location in Madison",
  "dataSource": {
    "type": "rooms_nearby",
    "limit": 10,
    "params": {
      "radiusKm": 25
    }
  }
}
```

**Key Design Principle:**
- BrightRoot only knows **logical keys** (vocabulary)
- API Gateway knows how to **resolve** them (implementation)
- This decoupling allows BrightRoot to evolve without backend changes

---

## 2️⃣ Strategy: Single Generic Data Endpoint

### Frontend Request Pattern

All sections call the same endpoint:

```http
GET /api/experience/data?type=<dataSource.type>&limit=<limit>&param1=value1...
```

### Workflow

```
Frontend Component
    ↓ reads section.dataSource
    ↓ calls GET /api/experience/data?type=rooms_nearby&limit=10
API Gateway
    ↓ switches on type
    ↓ calls GET /internal/live/rooms?filter=nearby&limit=10
Content & Live Service
    ↓ queries database
    ↓ returns Room[]
API Gateway
    ↓ returns Room[] to frontend
Frontend Component
    ↓ renders rooms
```

---

## 3️⃣ Complete Mapping Table

### 3.1 Room-Related Data

| `dataSource.type` | Purpose | Frontend Call | Internal Service Call | Response |
|-------------------|---------|---------------|----------------------|----------|
| `rooms_nearby` | Rooms near user's city/region | `GET /api/experience/data?type=rooms_nearby&limit=10` | `GET /internal/live/rooms?filter=nearby&city=Madison&limit=10` | `Room[]` |
| `rooms_trending` | Globally trending rooms | `GET /api/experience/data?type=rooms_trending&limit=10` | `GET /internal/live/rooms?filter=trending&limit=10` | `Room[]` |
| `rooms_for_you` | Personalized room recommendations | `GET /api/experience/data?type=rooms_for_you&limit=10` | `GET /internal/live/rooms?filter=forYou&userId=user_123&limit=10` | `Room[]` |
| `friends_live` | Rooms hosted by friends/followed users | `GET /api/experience/data?type=friends_live&limit=10` | `GET /internal/live/rooms?filter=friends&userId=user_123&limit=10` | `Room[]` |

### 3.2 Video / Clips Data

| `dataSource.type` | Purpose | Frontend Call | Internal Service Call | Response |
|-------------------|---------|---------------|----------------------|----------|
| `personalized_clips` | Short-form "for you" video feed | `GET /api/experience/data?type=personalized_clips&limit=12` | `GET /internal/videos/feed?type=forYou&userId=user_123&limit=12` | `Video[]` |
| `trending_clips` | Top-performing short videos | `GET /api/experience/data?type=trending_clips&limit=12` | `GET /internal/videos/feed?type=trending&limit=12` | `Video[]` |
| `topic_clips` | Videos on a specific topic | `GET /api/experience/data?type=topic_clips&topic=credit&limit=12` | `GET /internal/videos/feed?type=topic&topic=credit&limit=12` | `Video[]` |

### 3.3 Creator / Tools Data

| `dataSource.type` | Purpose | Frontend Call | Internal Service Call | Response |
|-------------------|---------|---------------|----------------------|----------|
| `creator_quick_actions` | Suggested quick actions for creators | `GET /api/experience/data?type=creator_quick_actions` | `GET /internal/creator/actions?userId=user_123` | `CreatorAction[]` |
| `creator_stats_summary` | Summary metrics for creator home | `GET /api/experience/data?type=creator_stats_summary` | `GET /internal/creator/stats/summary?userId=user_123` | `CreatorStatsSummary` |
| `recommended_topics` | Topics to go live or post about | `GET /api/experience/data?type=recommended_topics` | `GET /internal/creator/topics/recommended?userId=user_123` | `RecommendedTopic[]` |

---

## 4️⃣ API Gateway Implementation (NestJS)

### 4.1 DTO for Data Request

**File:** `apps/api-gateway/src/experience/data.dto.ts`

```typescript
import { ApiProperty } from '@nestjs/swagger';

export class DataRequestQueryDto {
  @ApiProperty({ 
    example: 'rooms_nearby',
    description: 'The type of data to fetch (maps to backend services)'
  })
  type: string;

  @ApiProperty({ 
    required: false, 
    example: 10,
    description: 'Maximum number of items to return'
  })
  limit?: number;

  @ApiProperty({ 
    required: false, 
    description: 'Optional topic filter for content queries'
  })
  topic?: string;

  @ApiProperty({
    required: false,
    description: 'Optional radius in kilometers for location-based queries'
  })
  radiusKm?: number;
}
```

---

### 4.2 Controller: Generic Data Endpoint

**File:** `apps/api-gateway/src/experience/experience-data.controller.ts`

```typescript
import { Controller, Get, Query, Req } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { ExperienceDataService } from './experience-data.service';
import { DataRequestQueryDto } from './data.dto';

@ApiTags('experience-data')
@Controller('api/experience/data')
export class ExperienceDataController {
  constructor(private readonly experienceDataService: ExperienceDataService) {}

  @Get()
  @ApiOperation({ 
    summary: 'Resolve dataSource.type into backend data',
    description: 'Generic endpoint that routes to appropriate backend service based on type parameter'
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Returns typed data array (Room[], Video[], etc.) based on type'
  })
  @ApiResponse({ 
    status: 400, 
    description: 'Invalid or unsupported dataSource type'
  })
  async getData(
    @Query() query: DataRequestQueryDto,
    @Req() req: any,
  ): Promise<any> {
    // Extract userId from authentication (adjust based on your auth strategy)
    const userId = req.user?.id || 'user_123'; // fallback for development
    
    return this.experienceDataService.resolveDataSource(query, userId);
  }
}
```

---

### 4.3 Service: Type Resolution Logic

**File:** `apps/api-gateway/src/experience/experience-data.service.ts`

```typescript
import { Injectable, BadRequestException, Logger } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { DataRequestQueryDto } from './data.dto';

@Injectable()
export class ExperienceDataService {
  private readonly logger = new Logger(ExperienceDataService.name);

  constructor(private readonly http: HttpService) {}

  async resolveDataSource(
    query: DataRequestQueryDto, 
    userId: string
  ): Promise<any> {
    const { type, limit = 10, topic, radiusKm } = query;

    this.logger.log(`Resolving dataSource: type=${type}, userId=${userId}`);

    switch (type) {
      // ============================================
      // ROOMS
      // ============================================
      case 'rooms_nearby':
        return this.fetchRooms({
          filter: 'nearby',
          userId,
          limit,
          radiusKm,
        });

      case 'rooms_trending':
        return this.fetchRooms({
          filter: 'trending',
          limit,
        });

      case 'rooms_for_you':
        return this.fetchRooms({
          filter: 'forYou',
          userId,
          limit,
        });

      case 'friends_live':
        return this.fetchRooms({
          filter: 'friends',
          userId,
          limit,
        });

      // ============================================
      // CLIPS / VIDEOS
      // ============================================
      case 'personalized_clips':
        return this.fetchVideos({
          type: 'forYou',
          userId,
          limit,
        });

      case 'trending_clips':
        return this.fetchVideos({
          type: 'trending',
          limit,
        });

      case 'topic_clips':
        if (!topic) {
          throw new BadRequestException('topic parameter is required for topic_clips');
        }
        return this.fetchVideos({
          type: 'topic',
          topic,
          limit,
        });

      // ============================================
      // CREATOR / TOOLS
      // ============================================
      case 'creator_quick_actions':
        return this.fetchCreatorActions({ userId });

      case 'creator_stats_summary':
        return this.fetchCreatorStats({ userId });

      case 'recommended_topics':
        return this.fetchRecommendedTopics({ userId });

      // ============================================
      // ERROR HANDLING
      // ============================================
      default:
        this.logger.warn(`Unknown dataSource type requested: ${type}`);
        throw new BadRequestException(`Unknown dataSource type: ${type}`);
    }
  }

  // ============================================
  // PRIVATE HELPER METHODS
  // ============================================

  private async fetchRooms(params: {
    filter: string;
    userId?: string;
    limit: number;
    radiusKm?: number;
  }): Promise<any> {
    const { filter, userId, limit, radiusKm } = params;
    const url = new URL('http://content_live:4300/internal/live/rooms');
    
    url.searchParams.set('filter', filter);
    if (userId) url.searchParams.set('userId', userId);
    if (limit) url.searchParams.set('limit', String(limit));
    if (radiusKm) url.searchParams.set('radiusKm', String(radiusKm));

    try {
      const res$ = this.http.get(url.toString());
      const res = await firstValueFrom(res$);
      return res.data;
    } catch (error) {
      this.logger.error(`Failed to fetch rooms: ${error.message}`);
      throw new BadRequestException('Failed to fetch room data');
    }
  }

  private async fetchVideos(params: {
    type: string;
    topic?: string;
    userId?: string;
    limit: number;
  }): Promise<any> {
    const { type, topic, userId, limit } = params;
    const url = new URL('http://content_live:4300/internal/videos/feed');
    
    url.searchParams.set('type', type);
    if (topic) url.searchParams.set('topic', topic);
    if (userId) url.searchParams.set('userId', userId);
    if (limit) url.searchParams.set('limit', String(limit));

    try {
      const res$ = this.http.get(url.toString());
      const res = await firstValueFrom(res$);
      return res.data;
    } catch (error) {
      this.logger.error(`Failed to fetch videos: ${error.message}`);
      throw new BadRequestException('Failed to fetch video data');
    }
  }

  private async fetchCreatorActions(params: { userId: string }): Promise<any> {
    const url = new URL('http://content_live:4300/internal/creator/actions');
    url.searchParams.set('userId', params.userId);

    try {
      const res$ = this.http.get(url.toString());
      const res = await firstValueFrom(res$);
      return res.data;
    } catch (error) {
      this.logger.error(`Failed to fetch creator actions: ${error.message}`);
      throw new BadRequestException('Failed to fetch creator action data');
    }
  }

  private async fetchCreatorStats(params: { userId: string }): Promise<any> {
    const url = new URL('http://content_live:4300/internal/creator/stats/summary');
    url.searchParams.set('userId', params.userId);

    try {
      const res$ = this.http.get(url.toString());
      const res = await firstValueFrom(res$);
      return res.data;
    } catch (error) {
      this.logger.error(`Failed to fetch creator stats: ${error.message}`);
      throw new BadRequestException('Failed to fetch creator stats data');
    }
  }

  private async fetchRecommendedTopics(params: { userId: string }): Promise<any> {
    const url = new URL('http://content_live:4300/internal/creator/topics/recommended');
    url.searchParams.set('userId', params.userId);

    try {
      const res$ = this.http.get(url.toString());
      const res = await firstValueFrom(res$);
      return res.data;
    } catch (error) {
      this.logger.error(`Failed to fetch recommended topics: ${error.message}`);
      throw new BadRequestException('Failed to fetch recommended topics data');
    }
  }
}
```

---

## 5️⃣ Frontend Integration Pattern

### Generic Data Fetching Hook

**File:** `apps/frontend/src/hooks/useDataSource.ts`

```typescript
import { useState, useEffect } from 'react';
import type { ExperienceDataSource } from 'shared-types/experiencePlan';

export function useDataSource<T = any>(dataSource?: ExperienceDataSource) {
  const [data, setData] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!dataSource) {
      setLoading(false);
      return;
    }

    async function fetchData() {
      try {
        setLoading(true);
        setError(null);

        // Build query parameters
        const params = new URLSearchParams({
          type: dataSource.type,
        });

        if (dataSource.limit) {
          params.set('limit', String(dataSource.limit));
        }

        // Add any custom params
        if (dataSource.params) {
          Object.entries(dataSource.params).forEach(([key, value]) => {
            if (value !== undefined && value !== null) {
              params.set(key, String(value));
            }
          });
        }

        // Fetch data
        const response = await fetch(`/api/experience/data?${params.toString()}`);
        
        if (!response.ok) {
          throw new Error(`Failed to fetch: ${response.statusText}`);
        }

        const result = await response.json();
        setData(result);
      } catch (err) {
        setError(err instanceof Error ? err : new Error('Unknown error'));
        console.error('Failed to fetch dataSource:', err);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, [dataSource]);

  return { data, loading, error };
}
```

---

### Using the Hook in Section Components

**Example: RoomListSection**

```typescript
// apps/frontend/src/components/sections/RoomListSection.tsx

import React from 'react';
import type { ExperienceSection } from 'shared-types/experiencePlan';
import type { Room } from 'shared-types/room';
import { useDataSource } from '../../hooks/useDataSource';

interface Props {
  section: ExperienceSection;
  onAction?: (action: any) => void;
}

export const RoomListSection: React.FC<Props> = ({ section }) => {
  const { data: rooms, loading, error } = useDataSource<Room>(section.dataSource);

  if (loading) {
    return <div className="animate-pulse h-40 bg-gray-100 rounded-xl" />;
  }

  if (error) {
    return (
      <div className="border border-red-200 rounded-xl p-4 text-red-600">
        Failed to load rooms: {error.message}
      </div>
    );
  }

  if (rooms.length === 0) {
    return null;
  }

  return (
    <div className="border rounded-xl p-6">
      <h2 className="text-xl font-bold mb-2">{section.title}</h2>
      {section.subtitle && (
        <p className="text-gray-600 text-sm mb-4">{section.subtitle}</p>
      )}
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {rooms.map((room) => (
          <div key={room.id} className="border rounded-lg p-4 hover:shadow-md transition">
            <h3 className="font-semibold">{room.topic}</h3>
            <p className="text-sm text-gray-600">Hosted by {room.hostName}</p>
            <p className="text-xs text-gray-500 mt-1">
              {room.currentViewers} watching • {room.city}, {room.country}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};
```

**Example: VideoFeedSection**

```typescript
// apps/frontend/src/components/sections/VideoFeedSection.tsx

import React from 'react';
import type { ExperienceSection } from 'shared-types/experiencePlan';
import type { Video } from 'shared-types/video';
import { useDataSource } from '../../hooks/useDataSource';

interface Props {
  section: ExperienceSection;
}

export const VideoFeedSection: React.FC<Props> = ({ section }) => {
  const { data: videos, loading, error } = useDataSource<Video>(section.dataSource);

  if (loading) {
    return <div className="animate-pulse h-40 bg-gray-100 rounded-xl" />;
  }

  if (error || videos.length === 0) {
    return null;
  }

  return (
    <div className="border rounded-xl p-6">
      <h2 className="text-xl font-bold mb-4">{section.title}</h2>
      
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {videos.map((video) => (
          <div key={video.id} className="cursor-pointer">
            <div className="aspect-[9/16] bg-gray-200 rounded-lg mb-2 relative overflow-hidden">
              <img 
                src={video.thumbnailUrl} 
                alt={video.title} 
                className="w-full h-full object-cover" 
              />
              <div className="absolute bottom-1 right-1 bg-black/70 text-white text-xs px-1 rounded">
                {Math.floor(video.durationSeconds / 60)}:{String(video.durationSeconds % 60).padStart(2, '0')}
              </div>
            </div>
            <p className="text-sm font-medium line-clamp-2">{video.title}</p>
            <p className="text-xs text-gray-500">{video.uploaderName}</p>
          </div>
        ))}
      </div>
    </div>
  );
};
```

---

## 6️⃣ Adding New DataSource Types

### Steps to Add a New Type

1. **Define the type in BrightRoot prompts**
   ```typescript
   // In BrightRoot's system prompt examples
   "dataSource": {
     "type": "events_upcoming",  // NEW TYPE
     "limit": 5
   }
   ```

2. **Add case to API Gateway service**
   ```typescript
   case 'events_upcoming':
     return this.fetchEvents({
       filter: 'upcoming',
       userId,
       limit,
     });
   ```

3. **Implement backend service method**
   ```typescript
   private async fetchEvents(params: any): Promise<any> {
     const url = new URL('http://events_service:4400/internal/events');
     // ... build query and fetch
   }
   ```

4. **Create React section component**
   ```typescript
   export const EventListSection: React.FC<Props> = ({ section }) => {
     const { data: events } = useDataSource<Event>(section.dataSource);
     // ... render events
   };
   ```

5. **Update section renderer**
   ```typescript
   case 'event_list':
     return <EventListSection section={section} />;
   ```

---

## 7️⃣ Error Handling & Fallbacks

### Backend Error Handling

```typescript
private async fetchRooms(params: any): Promise<any> {
  try {
    const res$ = this.http.get(url.toString(), {
      timeout: 5000, // 5 second timeout
    });
    const res = await firstValueFrom(res$);
    return res.data;
  } catch (error) {
    this.logger.error(`Failed to fetch rooms: ${error.message}`);
    
    // Return empty array instead of throwing
    // (allows page to render with other sections)
    return [];
    
    // OR throw error if you want frontend to handle
    // throw new BadRequestException('Failed to fetch room data');
  }
}
```

### Frontend Error Display

```typescript
export const RoomListSection: React.FC<Props> = ({ section }) => {
  const { data: rooms, loading, error } = useDataSource<Room>(section.dataSource);

  if (error) {
    // Option 1: Show error message
    return (
      <div className="border border-red-200 rounded-xl p-4">
        <p className="text-red-600">Unable to load rooms</p>
        <button onClick={() => window.location.reload()}>Retry</button>
      </div>
    );
    
    // Option 2: Silently fail (return null)
    return null;
    
    // Option 3: Show placeholder content
    return <EmptyRoomListPlaceholder />;
  }
  
  // ... rest of component
};
```

---

## 8️⃣ Performance Optimization

### Caching Strategy

```typescript
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Cache } from 'cache-manager';

@Injectable()
export class ExperienceDataService {
  constructor(
    private readonly http: HttpService,
    @Inject(CACHE_MANAGER) private cacheManager: Cache,
  ) {}

  async resolveDataSource(query: DataRequestQueryDto, userId: string): Promise<any> {
    const cacheKey = this.buildCacheKey(query, userId);
    const cached = await this.cacheManager.get(cacheKey);
    
    if (cached) {
      this.logger.log(`Cache hit: ${cacheKey}`);
      return cached;
    }

    const result = await this.fetchDataInternal(query, userId);
    
    // Cache based on data type
    const ttl = this.getTTL(query.type);
    await this.cacheManager.set(cacheKey, result, { ttl });
    
    return result;
  }

  private getTTL(type: string): number {
    switch (type) {
      case 'rooms_trending':
      case 'trending_clips':
        return 60; // 1 minute for trending content
      
      case 'rooms_nearby':
      case 'rooms_for_you':
        return 300; // 5 minutes for personalized content
      
      case 'creator_stats_summary':
        return 600; // 10 minutes for analytics
      
      default:
        return 180; // 3 minutes default
    }
  }

  private buildCacheKey(query: DataRequestQueryDto, userId: string): string {
    const parts = [query.type, userId, query.limit || '10'];
    if (query.topic) parts.push(query.topic);
    if (query.radiusKm) parts.push(String(query.radiusKm));
    return `datasource:${parts.join(':')}`;
  }
}
```

---

## 9️⃣ Testing Strategy

### Unit Tests for API Gateway Service

```typescript
describe('ExperienceDataService', () => {
  let service: ExperienceDataService;
  let httpService: HttpService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ExperienceDataService,
        {
          provide: HttpService,
          useValue: {
            get: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<ExperienceDataService>(ExperienceDataService);
    httpService = module.get<HttpService>(HttpService);
  });

  it('resolves rooms_nearby to correct internal endpoint', async () => {
    const mockRooms = [{ id: 'room_123', topic: 'Test' }];
    jest.spyOn(httpService, 'get').mockReturnValue(
      of({ data: mockRooms } as any)
    );

    const result = await service.resolveDataSource(
      { type: 'rooms_nearby', limit: 10 },
      'user_123'
    );

    expect(httpService.get).toHaveBeenCalledWith(
      expect.stringContaining('/internal/live/rooms?filter=nearby')
    );
    expect(result).toEqual(mockRooms);
  });

  it('throws error for unknown dataSource type', async () => {
    await expect(
      service.resolveDataSource(
        { type: 'invalid_type', limit: 10 },
        'user_123'
      )
    ).rejects.toThrow('Unknown dataSource type');
  });
});
```

### Integration Tests

```typescript
describe('Experience Data API (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleFixture = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  it('GET /api/experience/data?type=rooms_trending returns rooms', async () => {
    return request(app.getHttpServer())
      .get('/api/experience/data?type=rooms_trending&limit=5')
      .expect(200)
      .expect((res) => {
        expect(res.body).toBeInstanceOf(Array);
        expect(res.body[0]).toHaveProperty('id');
        expect(res.body[0]).toHaveProperty('topic');
      });
  });
});
```

---

## 🔟 Monitoring & Observability

### Logging

```typescript
async resolveDataSource(query: DataRequestQueryDto, userId: string): Promise<any> {
  const startTime = Date.now();
  
  try {
    this.logger.log(`[START] Resolving: type=${query.type}, user=${userId}`);
    
    const result = await this.fetchDataInternal(query, userId);
    
    const duration = Date.now() - startTime;
    this.logger.log(`[SUCCESS] Resolved: type=${query.type}, items=${result.length}, duration=${duration}ms`);
    
    return result;
  } catch (error) {
    const duration = Date.now() - startTime;
    this.logger.error(`[FAILED] type=${query.type}, duration=${duration}ms, error=${error.message}`);
    throw error;
  }
}
```

### Metrics

```typescript
import { Counter, Histogram } from 'prom-client';

export class ExperienceDataService {
  private readonly requestCounter = new Counter({
    name: 'datasource_requests_total',
    help: 'Total number of dataSource resolution requests',
    labelNames: ['type', 'status'],
  });

  private readonly durationHistogram = new Histogram({
    name: 'datasource_duration_seconds',
    help: 'Duration of dataSource resolution',
    labelNames: ['type'],
  });

  async resolveDataSource(query: DataRequestQueryDto, userId: string): Promise<any> {
    const timer = this.durationHistogram.startTimer({ type: query.type });
    
    try {
      const result = await this.fetchDataInternal(query, userId);
      this.requestCounter.inc({ type: query.type, status: 'success' });
      return result;
    } catch (error) {
      this.requestCounter.inc({ type: query.type, status: 'error' });
      throw error;
    } finally {
      timer();
    }
  }
}
```

---

## Related Documentation

- [Content-Live Service Architecture](./Content-Live%20Service%20Architecture.md)
- [Context-Profile Service Architecture](./Context-Profile%20Service%20Architecture.md)
- [BrightRoot End-to-End Integration](../🧠%20BrightRoot%20AI%20System/End-to-End%20Integration%20Guide.md)
- [ExperiencePlan Schema](../🧠%20BrightRoot%20AI%20System/📄%20ExperiencePlan%20Schema.md)
