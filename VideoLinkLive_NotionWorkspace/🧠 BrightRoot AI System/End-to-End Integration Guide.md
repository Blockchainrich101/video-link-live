# End-to-End Integration Guide

## Complete Walkthrough: User Input → BrightRoot → Rendered UI

This document walks through a **realistic, concrete example** showing how a user's natural language input flows through the entire VideoLink Live system to produce a personalized, AI-generated experience.

---

## Example Scenario

**User types:**
> "Find live rooms near me about housing and credit"

**Result:** BrightRoot generates an ExperiencePlan → React renders sections → Data loads from services → User sees personalized content

---

## Flow Overview

```
1. Frontend (React)
   ↓ POST /api/experience/wayfinder
2. API Gateway
   ↓ GET /internal/context/snapshot
3. Context/Profile Service
   ↓ ContextSnapshot returned
2. API Gateway (continued)
   ↓ POST /internal/brightroot/plan
4. BrightRoot Service
   ↓ LLM generates ExperiencePlan
   ↓ ExperiencePlan returned
2. API Gateway (continued)
   ↓ ExperiencePlan returned to frontend
5. React ExperienceRenderer
   ↓ Renders sections
   ↓ Calls GET /api/experience/data for each section
6. Content & Live Services
   ↓ Return Room[], Video[], Creator[] data
7. UI displays personalized content
```

---

## 1️⃣ Frontend: Wayfinder Sends Request

### Component: `Wayfinder.tsx`

```tsx
// apps/frontend/src/components/Wayfinder.tsx
import React, { useState } from 'react';
import type { ExperiencePlan } from 'shared-types/experiencePlan';
import { ExperienceRenderer } from './ExperienceRenderer';

export const WayfinderWithResult: React.FC = () => {
  const [input, setInput] = useState('');
  const [plan, setPlan] = useState<ExperiencePlan | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/experience/wayfinder', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        inputText: input,
        userId: 'user_123',
      }),
    });
    const data = await res.json();
    setPlan(data); // data should be ExperiencePlan
  };

  return (
    <div className="max-w-3xl mx-auto py-6 flex flex-col gap-4">
      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          className="flex-1 border rounded-xl px-3 py-2"
          placeholder="Tell VideoLink Live what you want..."
          value={input}
          onChange={e => setInput(e.target.value)}
        />
        <button className="px-4 py-2 rounded-xl border text-sm font-semibold">
          Go
        </button>
      </form>

      {plan && (
        <ExperienceRenderer
          plan={plan}
          onAction={(action) => {
            console.log('CTA action:', action);
            // handle "start_live", etc.
          }}
        />
      )}
    </div>
  );
};
```

### Request Sent

```http
POST /api/experience/wayfinder
Content-Type: application/json

{
  "inputText": "Find live rooms near me about housing and credit",
  "userId": "user_123"
}
```

---

## 2️⃣ API Gateway: Orchestration Layer

### 2.1 Controller

```typescript
// apps/api-gateway/src/experience/experience.controller.ts

import { Controller, Post, Body } from '@nestjs/common';
import { ExperienceService } from './experience.service';
import type { ExperiencePlanDto } from './experience.dto';

@Controller('api/experience')
export class ExperienceController {
  constructor(private readonly experienceService: ExperienceService) {}

  @Post('wayfinder')
  async wayfinder(@Body() body: WayfinderRequestDto): Promise<ExperiencePlanDto> {
    return this.experienceService.wayfinder(body);
  }
}
```

### 2.2 Service: Glue Logic

```typescript
// apps/api-gateway/src/experience/experience.service.ts

import { Injectable } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import type { ContextSnapshot } from 'context-profile-types/context.types';
import type { BrightrootResponse } from 'brightroot-types/experience-plan';
import type { ExperiencePlanDto } from './experience.dto';

@Injectable()
export class ExperienceService {
  constructor(private readonly http: HttpService) {}

  async wayfinder(body: { inputText: string; userId: string }): Promise<ExperiencePlanDto> {
    const { inputText, userId } = body;

    // 1) Get full context snapshot
    const contextSnapshot = await this.fetchContextSnapshot(userId);

    // 2) Call BrightRoot with input + context
    const brightroot = await this.fetchBrightrootPlan(inputText, contextSnapshot);

    // 3) Return just the experiencePlan to the frontend
    return brightroot.experiencePlan;
  }

  private async fetchContextSnapshot(userId: string): Promise<ContextSnapshot> {
    const res$ = this.http.get<ContextSnapshot>('http://context_profile:4200/internal/context/snapshot', {
      params: { userId },
    });
    const res = await firstValueFrom(res$);
    return res.data;
  }

  private async fetchBrightrootPlan(
    inputText: string,
    contextSnapshot: ContextSnapshot,
  ): Promise<BrightrootResponse> {
    const res$ = this.http.post<BrightrootResponse>(
      'http://brightroot:4100/internal/brightroot/plan',
      { inputText, contextSnapshot },
    );
    const res = await firstValueFrom(res$);
    return res.data;
  }
}
```

### Gateway Makes Two Internal Calls

1. **Get Context:** `GET /internal/context/snapshot?userId=user_123`
2. **Get Plan:** `POST /internal/brightroot/plan` with `{ inputText, contextSnapshot }`

---

## 3️⃣ Context/Profile Service Response

### Request

```http
GET /internal/context/snapshot?userId=user_123
```

### Response: ContextSnapshot

```json
{
  "user": {
    "id": "user_123",
    "username": "user_123",
    "displayName": "Demo User 123",
    "role": "hybrid",
    "createdAt": "2025-01-01T00:00:00Z",
    "country": "US",
    "city": "Madison",
    "language": "en"
  },
  "preferences": {
    "userId": "user_123",
    "topics": ["student loans", "housing", "credit"],
    "languages": ["en"],
    "contentLengthPreference": "mixed",
    "interactionStyle": "both",
    "notificationsEnabled": true
  },
  "stats": {
    "userId": "user_123",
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

**Key Insights BrightRoot Will Use:**
- User is in **Madison** (location-aware recommendations)
- Interested in **housing, credit, student loans** (topic matching)
- Profile type: **creator** (prioritize opportunities to start rooms)
- Recent activity shows **high engagement** (can suggest advanced features)

---

## 4️⃣ BrightRoot: LLM Processing

### 4.1 Request to BrightRoot

```http
POST /internal/brightroot/plan
Content-Type: application/json

{
  "inputText": "Find live rooms near me about housing and credit",
  "contextSnapshot": {
    "user": { "id": "user_123", "city": "Madison", ... },
    "preferences": { "topics": ["student loans", "housing", "credit"], ... },
    "stats": { ... },
    "profileType": "creator",
    ...
  }
}
```

### 4.2 BrightRoot Service Processing

```typescript
// services/brightroot/src/brightroot.service.ts

async generatePlanFromWayfinder(
  inputText: string,
  contextSnapshot: ContextSnapshot,
): Promise<BrightrootResponse> {
  const systemPrompt = this.buildSystemPrompt();
  const userPrompt = this.buildWayfinderUserPrompt(inputText, contextSnapshot);

  // Call LLM (OpenAI, Claude, etc.)
  const raw = await this.llmClient.chat({ systemPrompt, userPrompt });

  // Parse and validate JSON response
  const parsed = this.safeParseJson<BrightrootResponse>(raw);
  
  // Validation and error handling...
  
  return parsed;
}
```

### 4.3 LLM Prompt (Simplified)

**System Prompt:**
```
You are BrightRoot, VideoLink Live's AI experience engine.
Generate an ExperiencePlan JSON with sections tailored to the user's intent.
Use the user's context (location, interests, activity) to personalize recommendations.
```

**User Prompt:**
```
User input: "Find live rooms near me about housing and credit"

Context:
- Location: Madison, WI
- Interests: housing, credit, student loans
- Profile: creator (high engagement)
- Local time: 6:30 PM

Generate an experiencePlan for a "wayfinder_result" layout.
```

### 4.4 BrightRoot Response (Full JSON)

```json
{
  "intent": {
    "type": "find_rooms",
    "topic": "housing and credit",
    "filters": {
      "location": "Madison",
      "roomType": "debate"
    }
  },
  "experiencePlan": {
    "layoutType": "wayfinder_result",
    "sections": [
      {
        "id": "hero_nearby_housing_credit",
        "type": "live_room_highlight",
        "title": "Live rooms near Madison about housing and credit",
        "subtitle": "Join a debate or Q&A on housing and credit right now.",
        "cta": {
          "label": "Start your own live room",
          "action": {
            "type": "start_live",
            "topic": "Housing & Credit Q&A",
            "mode": "debate"
          }
        },
        "dataSource": {
          "type": "rooms_nearby",
          "limit": 1,
          "params": {
            "topic": "housing,credit",
            "radiusKm": 25
          }
        }
      },
      {
        "id": "nearby_rooms_list",
        "type": "room_list",
        "title": "Other live rooms near you",
        "subtitle": "Based on your interests in housing, student loans, and credit.",
        "dataSource": {
          "type": "rooms_nearby",
          "limit": 10,
          "params": {
            "topic": "housing,credit",
            "radiusKm": 50
          }
        }
      },
      {
        "id": "related_clips",
        "type": "video_feed",
        "title": "Short clips on housing & credit",
        "dataSource": {
          "type": "topic_clips",
          "limit": 12,
          "params": {
            "topic": "housing,credit"
          }
        }
      }
    ]
  }
}
```

### 4.5 What API Gateway Returns to Frontend

The gateway extracts just `experiencePlan`:

```json
{
  "layoutType": "wayfinder_result",
  "sections": [
    {
      "id": "hero_nearby_housing_credit",
      "type": "live_room_highlight",
      "title": "Live rooms near Madison about housing and credit",
      "subtitle": "Join a debate or Q&A on housing and credit right now.",
      "cta": {
        "label": "Start your own live room",
        "action": {
          "type": "start_live",
          "topic": "Housing & Credit Q&A",
          "mode": "debate"
        }
      },
      "dataSource": {
        "type": "rooms_nearby",
        "limit": 1,
        "params": {
          "topic": "housing,credit",
          "radiusKm": 25
        }
      }
    },
    {
      "id": "nearby_rooms_list",
      "type": "room_list",
      "title": "Other live rooms near you",
      "subtitle": "Based on your interests in housing, student loans, and credit.",
      "dataSource": {
        "type": "rooms_nearby",
        "limit": 10,
        "params": {
          "topic": "housing,credit",
          "radiusKm": 50
        }
      }
    },
    {
      "id": "related_clips",
      "type": "video_feed",
      "title": "Short clips on housing & credit",
      "dataSource": {
        "type": "topic_clips",
        "limit": 12,
        "params": {
          "topic": "housing,credit"
        }
      }
    }
  ]
}
```

---

## 5️⃣ React: ExperienceRenderer

### 5.1 Main Renderer Component

```tsx
// apps/frontend/src/components/ExperienceRenderer.tsx

import React from 'react';
import type { ExperiencePlan } from 'shared-types/experiencePlan';
import { SectionRenderer } from './SectionRenderer';

interface Props {
  plan: ExperiencePlan;
  onAction: (action: any) => void;
}

export const ExperienceRenderer: React.FC<Props> = ({ plan, onAction }) => {
  return (
    <div className="flex flex-col gap-6">
      {plan.sections.map((section) => (
        <SectionRenderer
          key={section.id}
          section={section}
          onAction={onAction}
        />
      ))}
    </div>
  );
};
```

### 5.2 Section Type Router

```tsx
// apps/frontend/src/components/SectionRenderer.tsx

import React from 'react';
import type { ExperienceSection } from 'shared-types/experiencePlan';
import { LiveRoomHighlightSection } from './sections/LiveRoomHighlightSection';
import { RoomListSection } from './sections/RoomListSection';
import { VideoFeedSection } from './sections/VideoFeedSection';
import { FallbackSection } from './sections/FallbackSection';

interface Props {
  section: ExperienceSection;
  onAction: (action: any) => void;
}

export const SectionRenderer: React.FC<Props> = ({ section, onAction }) => {
  switch (section.type) {
    case 'live_room_highlight':
      return <LiveRoomHighlightSection section={section} onAction={onAction} />;
    case 'room_list':
      return <RoomListSection section={section} onAction={onAction} />;
    case 'video_feed':
      return <VideoFeedSection section={section} onAction={onAction} />;
    default:
      return <FallbackSection section={section} />;
  }
};
```

---

## 6️⃣ Section Components: Data Loading

### 6.1 LiveRoomHighlightSection

```tsx
// apps/frontend/src/components/sections/LiveRoomHighlightSection.tsx

import React, { useEffect, useState } from 'react';
import type { ExperienceSection, Room } from 'shared-types/experiencePlan';

interface Props {
  section: ExperienceSection;
  onAction: (action: any) => void;
}

export const LiveRoomHighlightSection: React.FC<Props> = ({ section, onAction }) => {
  const [highlightedRoom, setHighlightedRoom] = useState<Room | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      if (!section.dataSource) return;

      const params = new URLSearchParams({
        type: section.dataSource.type,
      });
      if (section.dataSource.limit) {
        params.set('limit', String(section.dataSource.limit));
      }
      if (section.dataSource.params?.topic) {
        params.set('topic', section.dataSource.params.topic);
      }
      if (section.dataSource.params?.radiusKm) {
        params.set('radiusKm', String(section.dataSource.params.radiusKm));
      }

      const res = await fetch(`/api/experience/data?${params.toString()}`);
      const data = await res.json(); // Room[]
      setHighlightedRoom(data[0] ?? null);
      setLoading(false);
    }
    load();
  }, [section.dataSource]);

  if (loading) return <div className="animate-pulse h-64 bg-gray-100 rounded-xl" />;
  if (!highlightedRoom) return null;

  return (
    <div className="border rounded-xl p-6 bg-gradient-to-br from-blue-50 to-purple-50">
      <h2 className="text-2xl font-bold mb-2">{section.title}</h2>
      <p className="text-gray-600 mb-4">{section.subtitle}</p>
      
      {/* Room card */}
      <div className="bg-white rounded-lg p-4 mb-4">
        <h3 className="font-semibold text-lg">{highlightedRoom.title}</h3>
        <p className="text-sm text-gray-600">{highlightedRoom.host}</p>
        <p className="text-xs text-gray-500 mt-1">
          {highlightedRoom.viewerCount} watching • {highlightedRoom.location}
        </p>
      </div>

      {/* CTA Button */}
      {section.cta && (
        <button
          onClick={() => onAction(section.cta.action)}
          className="w-full py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700"
        >
          {section.cta.label}
        </button>
      )}
    </div>
  );
};
```

**Data Request:**
```http
GET /api/experience/data?type=rooms_nearby&limit=1&topic=housing,credit&radiusKm=25
```

**Response:**
```json
[
  {
    "id": "room_456",
    "title": "Housing Market Debate: Is Now the Time to Buy?",
    "host": "Sarah Chen",
    "viewerCount": 47,
    "location": "Madison, WI",
    "topic": "housing"
  }
]
```

---

### 6.2 RoomListSection

```tsx
// apps/frontend/src/components/sections/RoomListSection.tsx

import React, { useEffect, useState } from 'react';
import type { ExperienceSection, Room } from 'shared-types/experiencePlan';

interface Props {
  section: ExperienceSection;
  onAction: (action: any) => void;
}

export const RoomListSection: React.FC<Props> = ({ section, onAction }) => {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      if (!section.dataSource) return;

      const params = new URLSearchParams({
        type: section.dataSource.type,
      });
      if (section.dataSource.limit) {
        params.set('limit', String(section.dataSource.limit));
      }
      if (section.dataSource.params?.topic) {
        params.set('topic', section.dataSource.params.topic);
      }
      if (section.dataSource.params?.radiusKm) {
        params.set('radiusKm', String(section.dataSource.params.radiusKm));
      }

      const res = await fetch(`/api/experience/data?${params.toString()}`);
      const data = await res.json(); // Room[]
      setRooms(data);
      setLoading(false);
    }
    load();
  }, [section.dataSource]);

  if (loading) return <div className="animate-pulse h-40 bg-gray-100 rounded-xl" />;
  if (rooms.length === 0) return null;

  return (
    <div className="border rounded-xl p-6">
      <h2 className="text-xl font-bold mb-2">{section.title}</h2>
      <p className="text-gray-600 text-sm mb-4">{section.subtitle}</p>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {rooms.map((room) => (
          <div key={room.id} className="border rounded-lg p-4 hover:shadow-md transition">
            <h3 className="font-semibold">{room.title}</h3>
            <p className="text-sm text-gray-600">{room.host}</p>
            <p className="text-xs text-gray-500 mt-1">
              {room.viewerCount} watching • {room.location}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};
```

**Data Request:**
```http
GET /api/experience/data?type=rooms_nearby&limit=10&topic=housing,credit&radiusKm=50
```

**Response:**
```json
[
  {
    "id": "room_456",
    "title": "Housing Market Debate: Is Now the Time to Buy?",
    "host": "Sarah Chen",
    "viewerCount": 47,
    "location": "Madison, WI"
  },
  {
    "id": "room_457",
    "title": "Credit Score Masterclass",
    "host": "Mike Johnson",
    "viewerCount": 32,
    "location": "Milwaukee, WI"
  },
  // ... 8 more rooms
]
```

---

### 6.3 VideoFeedSection

```tsx
// apps/frontend/src/components/sections/VideoFeedSection.tsx

import React, { useEffect, useState } from 'react';
import type { ExperienceSection, Video } from 'shared-types/experiencePlan';

interface Props {
  section: ExperienceSection;
  onAction: (action: any) => void;
}

export const VideoFeedSection: React.FC<Props> = ({ section, onAction }) => {
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      if (!section.dataSource) return;

      const params = new URLSearchParams({
        type: section.dataSource.type,
      });
      if (section.dataSource.limit) {
        params.set('limit', String(section.dataSource.limit));
      }
      if (section.dataSource.params?.topic) {
        params.set('topic', section.dataSource.params.topic);
      }

      const res = await fetch(`/api/experience/data?${params.toString()}`);
      const data = await res.json(); // Video[]
      setVideos(data);
      setLoading(false);
    }
    load();
  }, [section.dataSource]);

  if (loading) return <div className="animate-pulse h-40 bg-gray-100 rounded-xl" />;
  if (videos.length === 0) return null;

  return (
    <div className="border rounded-xl p-6">
      <h2 className="text-xl font-bold mb-4">{section.title}</h2>
      
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {videos.map((video) => (
          <div key={video.id} className="cursor-pointer">
            <div className="aspect-[9/16] bg-gray-200 rounded-lg mb-2 relative overflow-hidden">
              <img src={video.thumbnail} alt={video.title} className="w-full h-full object-cover" />
              <div className="absolute bottom-1 right-1 bg-black/70 text-white text-xs px-1 rounded">
                {video.duration}
              </div>
            </div>
            <p className="text-sm font-medium line-clamp-2">{video.title}</p>
            <p className="text-xs text-gray-500">{video.creator}</p>
          </div>
        ))}
      </div>
    </div>
  );
};
```

**Data Request:**
```http
GET /api/experience/data?type=topic_clips&limit=12&topic=housing,credit
```

**Response:**
```json
[
  {
    "id": "video_789",
    "title": "First-Time Homebuyer Tips",
    "creator": "FinanceGuru",
    "thumbnail": "https://cdn.videolink.live/thumbs/789.jpg",
    "duration": "0:45",
    "views": 12500
  },
  {
    "id": "video_790",
    "title": "How Credit Scores Really Work",
    "creator": "MoneyWise",
    "thumbnail": "https://cdn.videolink.live/thumbs/790.jpg",
    "duration": "1:20",
    "views": 8200
  },
  // ... 10 more videos
]
```

---

## 7️⃣ API Gateway: Data Resolution

### 7.1 Data Controller

```typescript
// apps/api-gateway/src/experience/experience.controller.ts

@Get('data')
async getData(@Query() query: ExperienceDataQuery) {
  return this.experienceDataService.resolveDataSource(query);
}
```

### 7.2 Data Service

```typescript
// apps/api-gateway/src/experience/experience-data.service.ts

import { Injectable } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class ExperienceDataService {
  constructor(private readonly http: HttpService) {}

  async resolveDataSource(query: ExperienceDataQuery): Promise<any> {
    const { type, limit, userId, ...params } = query;

    switch (type) {
      case 'rooms_nearby':
        return this.fetchRooms({ filter: 'nearby', userId, limit, ...params });
      
      case 'rooms_trending':
        return this.fetchRooms({ filter: 'trending', userId, limit, ...params });
      
      case 'topic_clips':
        return this.fetchVideos({ type: 'topic', topic: params.topic, limit });
      
      case 'personalized_clips':
        return this.fetchVideos({ type: 'personalized', userId, limit });
      
      default:
        throw new Error(`Unknown dataSource type: ${type}`);
    }
  }

  private async fetchRooms(params: any): Promise<any> {
    const res$ = this.http.get('http://content_live:4300/internal/live/rooms', { params });
    const res = await firstValueFrom(res$);
    return res.data;
  }

  private async fetchVideos(params: any): Promise<any> {
    const res$ = this.http.get('http://content_live:4300/internal/videos/feed', { params });
    const res = await firstValueFrom(res$);
    return res.data;
  }
}
```

### 7.3 Internal Service Calls

**For rooms:**
```http
GET http://content_live:4300/internal/live/rooms?filter=nearby&userId=user_123&limit=10&topic=housing,credit&radiusKm=50
```

**For videos:**
```http
GET http://content_live:4300/internal/videos/feed?type=topic&topic=housing,credit&limit=12
```

---

## 8️⃣ Final Result: What User Sees

### Hero Section (live_room_highlight)
```
┌─────────────────────────────────────────┐
│ Live rooms near Madison about housing  │
│ and credit                              │
│                                         │
│ Join a debate or Q&A on housing and    │
│ credit right now.                       │
│                                         │
│ ┌─────────────────────────────────────┐ │
│ │ Housing Market Debate: Is Now the   │ │
│ │ Time to Buy?                        │ │
│ │ Sarah Chen                          │ │
│ │ 47 watching • Madison, WI           │ │
│ └─────────────────────────────────────┘ │
│                                         │
│ [ Start your own live room ]            │
└─────────────────────────────────────────┘
```

### Room List Section
```
┌─────────────────────────────────────────┐
│ Other live rooms near you               │
│ Based on your interests in housing,     │
│ student loans, and credit.              │
│                                         │
│ ┌──────────┐ ┌──────────┐              │
│ │ Room 1   │ │ Room 2   │ ...          │
│ └──────────┘ └──────────┘              │
└─────────────────────────────────────────┘
```

### Video Feed Section
```
┌─────────────────────────────────────────┐
│ Short clips on housing & credit         │
│                                         │
│ ┌───┐ ┌───┐ ┌───┐ ┌───┐               │
│ │ 📹│ │ 📹│ │ 📹│ │ 📹│ ...           │
│ └───┘ └───┘ └───┘ └───┘               │
└─────────────────────────────────────────┘
```

---

## Summary: End-to-End in English

1. **User says what they want** in the Wayfinder input field
2. **Frontend sends** `inputText` + `userId` to API Gateway
3. **Gateway gets ContextSnapshot** from Context/Profile service (user's location, interests, activity)
4. **Gateway calls BrightRoot** with `{ inputText, contextSnapshot }`
5. **BrightRoot + LLM** generates structured `intent` + `ExperiencePlan` JSON
6. **Gateway returns ExperiencePlan** to frontend
7. **React renders sections** based on `section.type` (live_room_highlight, room_list, video_feed)
8. **Each section loads data** via `dataSource.type` through `/api/experience/data`
9. **Content services return** Room[], Video[], Creator[] data
10. **UI displays** personalized, AI-generated experience

---

## Key Benefits of This Architecture

### ✅ Separation of Concerns
- BrightRoot generates **structure** (what to show)
- Content services provide **data** (actual rooms/videos)
- Frontend handles **presentation** (how to render)

### ✅ Flexibility
- Swap data sources without changing BrightRoot
- Add new section types without modifying services
- Update LLM prompts independently

### ✅ Testability
- Mock BrightRoot responses in frontend tests
- Test section components with fixture data
- Unit test BrightRoot with fake LLM client

### ✅ Personalization
- Every user gets a different ExperiencePlan
- Based on real-time context (location, time, interests)
- Adapts to user behavior over time

---

## Next Steps

### For Implementation
1. **Start with mock data** in Content & Live services
2. **Implement ExperienceRenderer** with basic section types
3. **Add BrightRoot service** with fake LLM responses
4. **Connect to real LLM** once structure is proven
5. **Add real data sources** incrementally

### For Testing
- Draft a **sample test script** that fakes the LLM and tests the whole path
- Create **fixture data** for each dataSource type
- Write **integration tests** for the full flow

### For Evolution
- Define **versioned ExperiencePlan schema** for safe evolution
- Add **analytics tracking** at each step
- Implement **A/B testing** for different section layouts

---

## Related Documentation

- [ExperiencePlan Schema](./📄%20ExperiencePlan%20Schema.md)
- [LLM Client Architecture](./LLM%20Client%20Architecture.md)
- [BrightRoot Testing Strategy](./BrightRoot%20Testing%20Strategy.md)
- [System Prompts & Templates](./📄%20LLM%20Prompts%20&%20Templates.md)
- [API Gateway Design](../⚙️%20Engineering%20Hub/API%20Gateway%20Design.md)
