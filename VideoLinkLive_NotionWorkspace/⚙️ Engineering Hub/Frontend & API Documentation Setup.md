# Frontend & API Documentation Setup

## Complete Implementation: Swagger, LLM Prompts, and React Renderer

This guide provides production-ready code for API documentation (Swagger/OpenAPI), LLM prompt templates, and the React component system that renders BrightRoot's AI-generated experiences.

---

## 1️⃣ Swagger / OpenAPI Documentation (NestJS)

### 1.1 API Gateway Main Setup

**File:** `apps/api-gateway/src/main.ts`

```typescript
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Swagger configuration
  const config = new DocumentBuilder()
    .setTitle('VideoLink Live – API Gateway')
    .setDescription('API Gateway for VideoLink Live – BrightRoot Experience System')
    .setVersion('1.0.0')
    .addBearerAuth()
    .addTag('experience', 'Experience plan generation and retrieval')
    .addTag('content', 'Content and live room data')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('/docs', app, document);

  await app.listen(4000);
  console.log('🚀 API Gateway running on http://localhost:4000');
  console.log('📚 API Docs available at http://localhost:4000/docs');
}
bootstrap();
```

**Access Documentation:** [http://localhost:4000/docs](http://localhost:4000/docs)

---

### 1.2 Experience Controller with Swagger Annotations

**File:** `apps/api-gateway/src/experience/experience.controller.ts`

```typescript
import { Controller, Get, Post, Body, Query } from '@nestjs/common';
import { 
  ApiTags, 
  ApiOperation, 
  ApiBearerAuth, 
  ApiResponse,
  ApiQuery,
  ApiBody 
} from '@nestjs/swagger';
import { ExperienceService } from './experience.service';
import { WayfinderRequestDto, ExperiencePlanDto } from './experience.dto';

@ApiTags('experience')
@ApiBearerAuth()
@Controller('api/experience')
export class ExperienceController {
  constructor(private readonly experienceService: ExperienceService) {}

  @Get('home')
  @ApiOperation({ 
    summary: 'Get personalized home ExperiencePlan',
    description: 'Returns a personalized home screen layout based on user profile and behavior'
  })
  @ApiQuery({ 
    name: 'userId', 
    required: true, 
    description: 'Unique user identifier',
    example: 'user_123'
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Successfully generated home experience plan',
    type: ExperiencePlanDto 
  })
  @ApiResponse({ 
    status: 400, 
    description: 'Invalid user ID or missing context' 
  })
  @ApiResponse({ 
    status: 500, 
    description: 'Internal server error or BrightRoot failure' 
  })
  async getHome(@Query('userId') userId: string): Promise<ExperiencePlanDto> {
    return this.experienceService.getHome(userId);
  }

  @Post('wayfinder')
  @ApiOperation({ 
    summary: 'Process Wayfinder input and return ExperiencePlan',
    description: 'Interprets natural language user input and generates a personalized experience plan'
  })
  @ApiBody({ 
    type: WayfinderRequestDto,
    description: 'User input text and context',
    examples: {
      'find-rooms': {
        value: {
          inputText: 'Find live rooms near me about housing and credit',
          userId: 'user_123'
        }
      },
      'start-live': {
        value: {
          inputText: 'Start a live debate on student loans',
          userId: 'user_456'
        }
      }
    }
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Successfully processed input and generated experience plan',
    type: ExperiencePlanDto 
  })
  @ApiResponse({ 
    status: 400, 
    description: 'Invalid input or missing required fields' 
  })
  async wayfinder(@Body() body: WayfinderRequestDto): Promise<ExperiencePlanDto> {
    return this.experienceService.wayfinder(body);
  }

  @Get('data')
  @ApiOperation({ 
    summary: 'Resolve dataSource type to actual data',
    description: 'Generic endpoint that routes dataSource.type to appropriate backend service'
  })
  @ApiQuery({ name: 'type', required: true, example: 'rooms_nearby' })
  @ApiQuery({ name: 'limit', required: false, example: 10 })
  @ApiQuery({ name: 'topic', required: false, example: 'housing' })
  @ApiResponse({ 
    status: 200, 
    description: 'Returns typed data array based on type parameter'
  })
  async getData(
    @Query('type') type: string,
    @Query('limit') limit?: number,
    @Query('topic') topic?: string,
  ): Promise<any> {
    return this.experienceService.resolveDataSource({ type, limit, topic });
  }
}
```

---

### 1.3 DTOs for OpenAPI Schema

**File:** `apps/api-gateway/src/experience/experience.dto.ts`

```typescript
import { ApiProperty } from '@nestjs/swagger';

export class WayfinderRequestDto {
  @ApiProperty({ 
    example: 'Find live rooms near me about housing and credit',
    description: 'Natural language user input'
  })
  inputText: string;

  @ApiProperty({ 
    example: 'user_123',
    description: 'Unique user identifier for context retrieval'
  })
  userId: string;
}

export class ExperienceActionDto {
  @ApiProperty({ 
    example: 'start_live',
    description: 'Type of action (start_live, find_rooms, etc.)'
  })
  type: string;

  @ApiProperty({ 
    required: false,
    example: 'Housing & Credit',
    description: 'Optional topic for the action'
  })
  topic?: string;

  @ApiProperty({ 
    required: false,
    example: 'debate',
    description: 'Optional mode (debate, qna, hangout, etc.)'
  })
  mode?: string;

  @ApiProperty({ 
    required: false,
    description: 'Additional action parameters'
  })
  [key: string]: any;
}

export class ExperienceDataSourceDto {
  @ApiProperty({ 
    example: 'rooms_nearby',
    description: 'Type of data source (maps to backend endpoint)'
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
    description: 'Additional parameters for data source'
  })
  params?: Record<string, any>;
}

export class ExperienceCTADto {
  @ApiProperty({ 
    example: 'Start your own live room',
    description: 'Button/link label text'
  })
  label: string;

  @ApiProperty({ 
    type: () => ExperienceActionDto,
    description: 'Action to perform when CTA is clicked'
  })
  action: ExperienceActionDto;
}

export class ExperienceSectionDto {
  @ApiProperty({ 
    example: 'hero_nearby_housing_credit',
    description: 'Unique section identifier'
  })
  id: string;

  @ApiProperty({ 
    example: 'live_room_highlight',
    description: 'Section type (determines rendering component)'
  })
  type: string;

  @ApiProperty({ 
    example: 'Live rooms near you',
    description: 'Section title'
  })
  title: string;

  @ApiProperty({ 
    required: false,
    example: 'Based on your location in Madison',
    description: 'Optional subtitle text'
  })
  subtitle?: string;

  @ApiProperty({ 
    required: false,
    type: () => ExperienceCTADto,
    description: 'Optional call-to-action button'
  })
  cta?: ExperienceCTADto;

  @ApiProperty({ 
    required: false,
    type: () => ExperienceDataSourceDto,
    description: 'Data source configuration for this section'
  })
  dataSource?: ExperienceDataSourceDto;
}

export class ExperiencePlanDto {
  @ApiProperty({ 
    example: 'home',
    description: 'Layout type (home, wayfinder_result, creator_dashboard, etc.)'
  })
  layoutType: string;

  @ApiProperty({ 
    type: () => [ExperienceSectionDto],
    description: 'Array of sections to render'
  })
  sections: ExperienceSectionDto[];
}
```

---

### 1.4 BrightRoot Service Swagger Setup

**File:** `services/brightroot/src/main.ts`

```typescript
import { NestFactory } from '@nestjs/core';
import { BrightrootModule } from './brightroot.module';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

async function bootstrap() {
  const app = await NestFactory.create(BrightrootModule);

  const config = new DocumentBuilder()
    .setTitle('BrightRoot AI Service')
    .setDescription('AI-powered experience generation engine')
    .setVersion('1.0.0')
    .addTag('brightroot', 'Experience plan generation')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('/docs', app, document);

  await app.listen(4100);
  console.log('🧠 BrightRoot running on http://localhost:4100');
  console.log('📚 API Docs available at http://localhost:4100/docs');
}
bootstrap();
```

---

## 2️⃣ LLM Prompt Templates

### 2.1 System Prompt (Core Behavior)

**File:** `services/brightroot/src/prompts/system-prompt.ts`

```typescript
export const BRIGHTROOT_SYSTEM_PROMPT = `
You are BrightRoot, the AI orchestration brain for the VideoLink Live platform.

Your job:
1. Interpret user commands into a structured "intent".
2. Use provided user context to customize the response.
3. Return a JSON object that contains:
   - intent: what the user wants to do.
   - experiencePlan: a layout definition the frontend can render.

You MUST:
- Always respond in strict JSON.
- Never include comments or extra text.
- Use only the fields defined in the schema.

INTENT TYPES:
- "start_live" - User wants to create/start a live room
- "find_rooms" - User wants to discover live rooms
- "discover_content" - User wants to browse content
- "manage_creator" - User wants to access creator tools
- "unknown" - Cannot determine intent

INTENT STRUCTURE:
{
  "type": "string (required)",
  "topic": "string (optional)",
  "mode": "string (optional - debate, qna, hangout, etc.)",
  "filters": { "key": "value" (optional) }
}

EXPERIENCE PLAN STRUCTURE:
{
  "layoutType": "string (home, wayfinder_result, creator_dashboard)",
  "sections": [
    {
      "id": "unique_string",
      "type": "string (live_room_highlight, room_list, video_feed, creator_tools, etc.)",
      "title": "string",
      "subtitle": "string (optional)",
      "cta": {
        "label": "string",
        "action": {
          "type": "string",
          "topic": "string (optional)",
          "mode": "string (optional)"
        }
      },
      "dataSource": {
        "type": "string (rooms_nearby, personalized_clips, etc.)",
        "limit": 10,
        "params": { "key": "value" }
      }
    }
  ]
}

AVAILABLE DATASOURCE TYPES:
**Rooms:**
- "rooms_nearby" - Live rooms near user's location
- "rooms_trending" - Globally trending rooms
- "rooms_for_you" - Personalized recommendations
- "friends_live" - Rooms hosted by followed users

**Videos:**
- "personalized_clips" - For You feed
- "trending_clips" - Trending short videos
- "topic_clips" - Videos on specific topic (requires params.topic)

**Creator Tools:**
- "creator_quick_actions" - Suggested actions
- "creator_stats_summary" - Analytics summary
- "recommended_topics" - Topic suggestions

SECTION TYPES:
- "live_room_highlight" - Featured live room
- "room_list" - List of live rooms
- "video_feed" - Grid of video clips
- "creator_tools" - Creator action buttons
- "creator_stats" - Analytics display
`.trim();
```

---

### 2.2 Wayfinder User Prompt Template

**File:** `services/brightroot/src/prompts/wayfinder-prompt.ts`

```typescript
export function buildWayfinderPrompt(inputText: string, contextSnapshot: any): string {
  const contextJson = JSON.stringify(contextSnapshot ?? {}, null, 2);

  return `
USER INPUT:
${inputText}

USER CONTEXT (JSON):
${contextJson}

RESPONSE FORMAT (JSON):

{
  "intent": {
    "type": "string",
    "topic": "string (optional)",
    "mode": "string (optional)",
    "filters": { "key": "value" }
  },
  "experiencePlan": {
    "layoutType": "string",
    "sections": [
      {
        "id": "string",
        "type": "string",
        "title": "string",
        "subtitle": "string (optional)",
        "cta": {
          "label": "string",
          "action": {
            "type": "string",
            "topic": "string (optional)",
            "mode": "string (optional)"
          }
        },
        "dataSource": {
          "type": "string",
          "limit": 10
        }
      }
    ]
  }
}

EXAMPLES:

Example 1:
User: "Start a live debate on student loans"
→ intent.type = "start_live"
→ intent.topic = "student loans"
→ intent.mode = "debate"
→ layoutType = "wayfinder_result"
→ sections: show "go live" CTA, recommended topics, similar rooms

Example 2:
User: "Show me creators near me talking about housing"
→ intent.type = "find_rooms"
→ intent.topic = "housing"
→ intent.filters.location = contextSnapshot.city
→ layoutType = "wayfinder_result"
→ sections: rooms_nearby with topic filter, related clips

Example 3:
User: "What's happening in housing discussions?"
→ intent.type = "discover_content"
→ intent.topic = "housing"
→ layoutType = "wayfinder_result"
→ sections: trending rooms with topic, topic_clips

INSTRUCTIONS:
1. Analyze user input to determine intent
2. Use context (location, interests, profile type) to personalize
3. Generate 3-5 relevant sections
4. Use appropriate dataSource types that exist in backend
5. Make titles engaging and human-readable

Now respond ONLY with JSON in the schema above.
`.trim();
}
```

---

### 2.3 Home Layout Prompt Template

**File:** `services/brightroot/src/prompts/home-prompt.ts`

```typescript
export function buildHomePrompt(contextSnapshot: any): string {
  const contextJson = JSON.stringify(contextSnapshot ?? {}, null, 2);

  return `
Generate an experiencePlan for a "home" layout for this user.

USER CONTEXT (JSON):
${contextJson}

ANALYSIS:
The user may be:
- viewer-heavy (watches more than creates)
- creator-heavy (creates content often)
- hybrid (both)

Based on the context:
- If recentRoomsHosted > 3 → creator-heavy
- If recentWatchMinutes >> recentLiveMinutes → viewer-heavy
- Otherwise → hybrid

SECTION RECOMMENDATIONS:

**If viewer-heavy:**
- "for_you_clips" (type: "video_feed", dataSource: "personalized_clips")
- "rooms_nearby" (type: "room_list", dataSource: "rooms_nearby")
- "trending_rooms" (type: "room_list", dataSource: "rooms_trending")
- "friends_live" (type: "room_list", dataSource: "friends_live")

**If creator-heavy:**
- "creator_quick_actions" (type: "creator_tools", dataSource: "creator_quick_actions")
- "creator_stats" (type: "creator_stats", dataSource: "creator_stats_summary")
- "recommended_topics" (type: "creator_tools", dataSource: "recommended_topics")
- "your_rooms" (type: "room_list", dataSource: "user_hosted_rooms")

**If hybrid:**
- Mix 2-3 viewer sections + 2-3 creator sections

RESPONSE FORMAT:

{
  "intent": {
    "type": "discover_content"
  },
  "experiencePlan": {
    "layoutType": "home",
    "sections": [
      {
        "id": "string",
        "type": "string",
        "title": "string",
        "subtitle": "string (optional)",
        "cta": {
          "label": "string",
          "action": { ... }
        },
        "dataSource": {
          "type": "string",
          "limit": 10
        }
      }
    ]
  }
}

IMPORTANT:
- Use "layoutType": "home"
- Generate 3–5 sections
- Make titles personalized (use user's name if available)
- Use dataSource types that exist in backend
- For creator-heavy users, emphasize actionable tools
- For viewer-heavy users, emphasize discovery and consumption

Respond ONLY with JSON.
`.trim();
}
```

---

## 3️⃣ React ExperiencePlan Renderer

### 3.1 Shared TypeScript Types

**File:** `packages/shared-types/src/experiencePlan.ts`

```typescript
export interface ExperienceAction {
  type: string;
  topic?: string;
  mode?: string;
  [key: string]: any;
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
  dataSource?: {
    type: string;
    limit?: number;
    params?: Record<string, any>;
  };
}

export interface ExperiencePlan {
  layoutType: string;
  sections: ExperienceSection[];
}

export interface BrightrootIntent {
  type: 'start_live' | 'find_rooms' | 'discover_content' | 'manage_creator' | 'unknown' | string;
  topic?: string;
  mode?: string;
  filters?: Record<string, any>;
}

export interface BrightrootResponse {
  intent: BrightrootIntent;
  experiencePlan: ExperiencePlan;
}
```

---

### 3.2 Top-Level Renderer Component

**File:** `apps/frontend/src/components/ExperienceRenderer.tsx`

```tsx
import React from 'react';
import type { ExperiencePlan, ExperienceSection } from 'shared-types/experiencePlan';
import { LiveRoomHighlightSection } from './sections/LiveRoomHighlightSection';
import { RoomListSection } from './sections/RoomListSection';
import { VideoFeedSection } from './sections/VideoFeedSection';
import { CreatorToolsSection } from './sections/CreatorToolsSection';
import { CreatorStatsSection } from './sections/CreatorStatsSection';
import { FallbackSection } from './sections/FallbackSection';

interface Props {
  plan: ExperiencePlan;
  onAction?: (action: ExperienceSection['cta']['action']) => void;
}

export const ExperienceRenderer: React.FC<Props> = ({ plan, onAction }) => {
  if (!plan || !plan.sections) {
    return (
      <div className="text-center py-8 text-gray-500">
        No experience plan available
      </div>
    );
  }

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

interface SectionRendererProps {
  section: ExperienceSection;
  onAction?: (action: any) => void;
}

const SectionRenderer: React.FC<SectionRendererProps> = ({ section, onAction }) => {
  switch (section.type) {
    case 'live_room_highlight':
      return <LiveRoomHighlightSection section={section} onAction={onAction} />;
    
    case 'room_list':
      return <RoomListSection section={section} onAction={onAction} />;
    
    case 'video_feed':
      return <VideoFeedSection section={section} onAction={onAction} />;
    
    case 'creator_tools':
      return <CreatorToolsSection section={section} onAction={onAction} />;
    
    case 'creator_stats':
      return <CreatorStatsSection section={section} onAction={onAction} />;
    
    default:
      return <FallbackSection section={section} onAction={onAction} />;
  }
};
```

---

### 3.3 Section Components

#### LiveRoomHighlightSection

**File:** `apps/frontend/src/components/sections/LiveRoomHighlightSection.tsx`

```tsx
import React from 'react';
import type { ExperienceSection } from 'shared-types/experiencePlan';

interface Props {
  section: ExperienceSection;
  onAction?: (action: any) => void;
}

export const LiveRoomHighlightSection: React.FC<Props> = ({ section, onAction }) => {
  const handleClick = () => {
    if (section.cta && onAction) {
      onAction(section.cta.action);
    }
  };

  return (
    <div className="border rounded-2xl p-6 shadow-sm bg-gradient-to-br from-blue-50 to-purple-50">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <h2 className="font-bold text-2xl mb-1">{section.title}</h2>
          {section.subtitle && (
            <p className="text-sm text-gray-600 mb-4">{section.subtitle}</p>
          )}
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <span className="inline-block w-2 h-2 bg-red-500 rounded-full animate-pulse" />
          LIVE
        </div>
      </div>

      {/* CTA Button */}
      {section.cta && (
        <button
          onClick={handleClick}
          className="mt-4 w-full px-6 py-3 rounded-xl text-sm font-semibold bg-blue-600 text-white hover:bg-blue-700 transition"
        >
          {section.cta.label}
        </button>
      )}
    </div>
  );
};
```

---

#### RoomListSection

**File:** `apps/frontend/src/components/sections/RoomListSection.tsx`

```tsx
import React, { useEffect, useState } from 'react';
import type { ExperienceSection } from 'shared-types/experiencePlan';

interface Room {
  id: string;
  topic: string;
  hostName: string;
  currentViewers: number;
  type: string;
  city?: string;
}

interface Props {
  section: ExperienceSection;
  onAction?: (action: any) => void;
}

export const RoomListSection: React.FC<Props> = ({ section }) => {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadRooms() {
      if (!section.dataSource) {
        setLoading(false);
        return;
      }

      try {
        const params = new URLSearchParams({
          type: section.dataSource.type,
        });
        
        if (section.dataSource.limit) {
          params.set('limit', String(section.dataSource.limit));
        }

        // Add custom params
        if (section.dataSource.params) {
          Object.entries(section.dataSource.params).forEach(([key, value]) => {
            params.set(key, String(value));
          });
        }

        const response = await fetch(`/api/experience/data?${params.toString()}`);
        const data = await response.json();
        setRooms(data);
      } catch (error) {
        console.error('Failed to load rooms:', error);
      } finally {
        setLoading(false);
      }
    }

    loadRooms();
  }, [section.dataSource]);

  if (loading) {
    return (
      <div className="border rounded-2xl p-6 bg-white">
        <div className="animate-pulse">
          <div className="h-6 bg-gray-200 rounded w-1/3 mb-4" />
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-16 bg-gray-100 rounded" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (rooms.length === 0) {
    return null;
  }

  return (
    <div className="border rounded-2xl p-6 bg-white">
      <h2 className="font-semibold text-xl mb-2">{section.title}</h2>
      {section.subtitle && (
        <p className="text-sm text-gray-600 mb-4">{section.subtitle}</p>
      )}
      
      <div className="flex flex-col gap-3">
        {rooms.map((room) => (
          <div
            key={room.id}
            className="flex justify-between items-center p-4 border rounded-xl hover:shadow-md transition cursor-pointer"
          >
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <span className="inline-block w-2 h-2 bg-red-500 rounded-full" />
                <span className="text-xs font-medium text-gray-500 uppercase">
                  {room.type}
                </span>
              </div>
              <div className="font-medium text-base">{room.topic}</div>
              <div className="text-xs text-gray-500 mt-1">
                Host: {room.hostName} • {room.currentViewers} watching
                {room.city && ` • ${room.city}`}
              </div>
            </div>
            <button className="px-4 py-2 text-sm font-semibold border rounded-lg hover:bg-gray-50">
              Join
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
```

---

#### VideoFeedSection

**File:** `apps/frontend/src/components/sections/VideoFeedSection.tsx`

```tsx
import React, { useEffect, useState } from 'react';
import type { ExperienceSection } from 'shared-types/experiencePlan';

interface Video {
  id: string;
  title: string;
  durationSeconds: number;
  uploaderName: string;
  thumbnailUrl?: string;
  views: number;
}

interface Props {
  section: ExperienceSection;
  onAction?: (action: any) => void;
}

export const VideoFeedSection: React.FC<Props> = ({ section }) => {
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadVideos() {
      if (!section.dataSource) {
        setLoading(false);
        return;
      }

      try {
        const params = new URLSearchParams({
          type: section.dataSource.type,
        });
        
        if (section.dataSource.limit) {
          params.set('limit', String(section.dataSource.limit));
        }

        if (section.dataSource.params) {
          Object.entries(section.dataSource.params).forEach(([key, value]) => {
            params.set(key, String(value));
          });
        }

        const response = await fetch(`/api/experience/data?${params.toString()}`);
        const data = await response.json();
        setVideos(data);
      } catch (error) {
        console.error('Failed to load videos:', error);
      } finally {
        setLoading(false);
      }
    }

    loadVideos();
  }, [section.dataSource]);

  if (loading) {
    return (
      <div className="border rounded-2xl p-6 bg-white">
        <div className="animate-pulse">
          <div className="h-6 bg-gray-200 rounded w-1/4 mb-4" />
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="aspect-[9/16] bg-gray-100 rounded-lg" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (videos.length === 0) {
    return null;
  }

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${String(secs).padStart(2, '0')}`;
  };

  return (
    <div className="border rounded-2xl p-6 bg-white">
      <h2 className="font-semibold text-xl mb-4">{section.title}</h2>
      
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {videos.map((video) => (
          <div key={video.id} className="cursor-pointer group">
            <div className="aspect-[9/16] bg-gray-200 rounded-lg mb-2 relative overflow-hidden">
              {video.thumbnailUrl ? (
                <img 
                  src={video.thumbnailUrl} 
                  alt={video.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <span className="text-gray-400 text-4xl">▶</span>
                </div>
              )}
              <div className="absolute bottom-2 right-2 bg-black/70 text-white text-xs px-1.5 py-0.5 rounded">
                {formatDuration(video.durationSeconds)}
              </div>
            </div>
            <p className="text-sm font-medium line-clamp-2 mb-1">{video.title}</p>
            <p className="text-xs text-gray-500">{video.uploaderName}</p>
            <p className="text-xs text-gray-400">{video.views.toLocaleString()} views</p>
          </div>
        ))}
      </div>
    </div>
  );
};
```

---

#### CreatorToolsSection

**File:** `apps/frontend/src/components/sections/CreatorToolsSection.tsx`

```tsx
import React, { useEffect, useState } from 'react';
import type { ExperienceSection } from 'shared-types/experiencePlan';

interface CreatorAction {
  id: string;
  type: string;
  label: string;
  description?: string;
  icon?: string;
  params?: any;
}

interface Props {
  section: ExperienceSection;
  onAction?: (action: any) => void;
}

export const CreatorToolsSection: React.FC<Props> = ({ section, onAction }) => {
  const [actions, setActions] = useState<CreatorAction[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadActions() {
      if (!section.dataSource) {
        setLoading(false);
        return;
      }

      try {
        const params = new URLSearchParams({ type: section.dataSource.type });
        const response = await fetch(`/api/experience/data?${params.toString()}`);
        const data = await response.json();
        setActions(data);
      } catch (error) {
        console.error('Failed to load creator actions:', error);
      } finally {
        setLoading(false);
      }
    }

    loadActions();
  }, [section.dataSource]);

  if (loading) {
    return <div className="animate-pulse h-40 bg-gray-100 rounded-xl" />;
  }

  return (
    <div className="border rounded-2xl p-6 bg-white">
      <h2 className="font-semibold text-xl mb-2">{section.title}</h2>
      {section.subtitle && (
        <p className="text-sm text-gray-600 mb-4">{section.subtitle}</p>
      )}
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {actions.map((action) => (
          <button
            key={action.id}
            onClick={() => onAction?.(action)}
            className="flex items-center gap-3 p-4 border rounded-xl hover:shadow-md hover:border-blue-300 transition text-left"
          >
            {action.icon && (
              <span className="text-2xl">{action.icon}</span>
            )}
            <div className="flex-1">
              <div className="font-semibold text-sm">{action.label}</div>
              {action.description && (
                <div className="text-xs text-gray-500 mt-1">{action.description}</div>
              )}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};
```

---

### 3.4 Using the Renderer in a Page

**File:** `apps/frontend/src/pages/HomePage.tsx`

```tsx
import React, { useEffect, useState } from 'react';
import { ExperienceRenderer } from '../components/ExperienceRenderer';
import type { ExperiencePlan } from 'shared-types/experiencePlan';

export const HomePage: React.FC = () => {
  const [plan, setPlan] = useState<ExperiencePlan | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadHome() {
      try {
        setLoading(true);
        const userId = 'user_123'; // Get from auth context
        const response = await fetch(`/api/experience/home?userId=${userId}`);
        
        if (!response.ok) {
          throw new Error('Failed to load home experience');
        }
        
        const data = await response.json();
        setPlan(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error');
      } finally {
        setLoading(false);
      }
    }

    loadHome();
  }, []);

  const handleAction = (action: any) => {
    console.log('Action triggered:', action);
    
    // Handle different action types
    switch (action.type) {
      case 'start_live':
        // Navigate to live room creation with pre-filled topic/mode
        console.log('Starting live room:', action.topic, action.mode);
        break;
      
      case 'find_rooms':
        // Navigate to room discovery with filters
        console.log('Finding rooms:', action.filters);
        break;
      
      case 'go_live':
        // Quick start live room
        console.log('Quick go live:', action);
        break;
      
      default:
        console.log('Unknown action type:', action.type);
    }
  };

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto py-6">
        <div className="animate-pulse space-y-4">
          <div className="h-48 bg-gray-200 rounded-xl" />
          <div className="h-64 bg-gray-200 rounded-xl" />
          <div className="h-40 bg-gray-200 rounded-xl" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-3xl mx-auto py-6">
        <div className="border border-red-200 rounded-xl p-6 text-red-600">
          <h2 className="font-semibold text-lg mb-2">Error loading experience</h2>
          <p>{error}</p>
          <button 
            onClick={() => window.location.reload()}
            className="mt-4 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (!plan) {
    return (
      <div className="max-w-3xl mx-auto py-6 text-center text-gray-500">
        No experience available
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto py-6 px-4">
      <ExperienceRenderer plan={plan} onAction={handleAction} />
    </div>
  );
};
```

---

## Related Documentation

- [BrightRoot Service Implementation](../🧠%20BrightRoot%20AI%20System/BrightRoot%20Service%20Implementation.md)
- [DataSource Resolution & API Gateway](./DataSource%20Resolution%20&%20API%20Gateway.md)
- [Content-Live Service Architecture](./Content-Live%20Service%20Architecture.md)
- [End-to-End Integration Guide](../🧠%20BrightRoot%20AI%20System/End-to-End%20Integration%20Guide.md)
