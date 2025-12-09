# BrightRoot Service Implementation

## Complete NestJS Service for AI-Powered Experience Generation

This document provides the full implementation of `BrightrootService` with both **Wayfinder** (user input-driven) and **Home** (context-driven) experience plan generation.

---

## Overview

### Two Core Methods

**1. `generatePlanFromWayfinder(inputText, contextSnapshot)`**
- User provides natural language input
- BrightRoot interprets intent and generates relevant sections
- Example: "Find live rooms near me about housing"

**2. `generateHomePlan(contextSnapshot)`**
- No user input required
- BrightRoot analyzes user context (viewer/creator/hybrid)
- Generates personalized home screen layout

---

## Complete Service Implementation

### File: `services/brightroot/src/brightroot.service.ts`

```typescript
// services/brightroot/src/brightroot.service.ts

import { Injectable, InternalServerErrorException, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { BrightrootResponse } from './types/experience-plan';

@Injectable()
export class BrightrootService {
  private readonly logger = new Logger(BrightrootService.name);
  private readonly openaiApiKey: string;

  constructor(private readonly configService: ConfigService) {
    this.openaiApiKey = this.configService.get<string>('OPENAI_API_KEY', '');
    if (!this.openaiApiKey) {
      this.logger.warn('OPENAI_API_KEY not configured');
    }
  }

  /**
   * Generate ExperiencePlan from Wayfinder user input + context.
   * This interprets natural language and returns a structured plan.
   */
  async generatePlanFromWayfinder(
    inputText: string,
    contextSnapshot: any,
  ): Promise<BrightrootResponse> {
    const systemPrompt = this.buildSystemPrompt();
    const userPrompt = this.buildWayfinderUserPrompt(inputText, contextSnapshot);

    const raw = await this.callLlm(systemPrompt, userPrompt);

    const parsed = this.safeParseJson<BrightrootResponse>(raw);
    if (!parsed) {
      this.logger.error('Failed to parse LLM JSON response, raw:', raw);
      throw new InternalServerErrorException('Invalid LLM JSON response');
    }

    if (!parsed.experiencePlan || !parsed.experiencePlan.sections) {
      this.logger.error('LLM response missing experiencePlan.sections');
      throw new InternalServerErrorException('LLM response incomplete');
    }

    return parsed;
  }

  /**
   * Generate a home-screen ExperiencePlan for a given user + context.
   * This does NOT depend on free-form inputText, only the context snapshot.
   */
  async generateHomePlan(contextSnapshot: any): Promise<BrightrootResponse> {
    const systemPrompt = this.buildSystemPrompt();
    const userPrompt = this.buildHomeUserPrompt(contextSnapshot);

    const raw = await this.callLlm(systemPrompt, userPrompt);

    const parsed = this.safeParseJson<BrightrootResponse>(raw);
    if (!parsed) {
      this.logger.error('Failed to parse LLM JSON response for home layout, raw:', raw);
      throw new InternalServerErrorException('Invalid LLM JSON response (home)');
    }

    if (!parsed.experiencePlan || !parsed.experiencePlan.sections) {
      this.logger.error('LLM home response missing experiencePlan.sections');
      throw new InternalServerErrorException('LLM home response incomplete');
    }

    // For home we can enforce a default intent if missing
    if (!parsed.intent || !parsed.intent.type) {
      parsed.intent = { type: 'discover_content' };
    }

    return parsed;
  }

  // ============================================
  // SYSTEM PROMPT
  // ============================================

  private buildSystemPrompt(): string {
    return `
You are BrightRoot, the AI experience engine for VideoLink Live.

Your job:
1. Analyze user context (location, interests, behavior, profile type)
2. Interpret user input or generate personalized recommendations
3. Return a structured JSON "ExperiencePlan" with sections

EXPERIENCE PLAN STRUCTURE:

{
  "intent": {
    "type": "string",  // e.g., "find_rooms", "discover_content", "create_content"
    "topic": "string (optional)",
    "filters": { ... }  // optional
  },
  "experiencePlan": {
    "layoutType": "string",  // e.g., "wayfinder_result", "home", "creator_dashboard"
    "sections": [
      {
        "id": "string",
        "type": "string",  // e.g., "room_list", "video_feed", "creator_tools"
        "title": "string",
        "subtitle": "string (optional)",
        "cta": {
          "label": "string",
          "action": { ... }
        },
        "dataSource": {
          "type": "string",  // e.g., "rooms_nearby", "personalized_clips"
          "limit": 10,
          "params": { ... }  // optional filters
        }
      }
    ]
  }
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
- "creator_quick_actions" - Suggested actions (go live, schedule, etc.)
- "creator_stats_summary" - Analytics summary
- "recommended_topics" - Topic suggestions for content

RULES:
- Always return valid JSON
- Use dataSource types that exist in the backend
- Personalize based on user context (location, interests, profile type)
- Keep titles human-readable and engaging
- Limit sections to 3-5 for optimal UX

Respond ONLY with JSON, no extra text.
`.trim();
  }

  // ============================================
  // USER PROMPTS
  // ============================================

  /**
   * User prompt for Wayfinder (natural language input).
   */
  private buildWayfinderUserPrompt(inputText: string, contextSnapshot: any): string {
    const contextJson = JSON.stringify(contextSnapshot ?? {}, null, 2);

    return `
User input: "${inputText}"

USER CONTEXT (JSON):
${contextJson}

Based on the user's input and context:
1. Determine their intent (find_rooms, discover_content, etc.)
2. Generate 3-5 relevant sections
3. Use appropriate dataSource types
4. Personalize based on location, interests, and profile type

Use "layoutType": "wayfinder_result".

Respond ONLY with JSON.
`.trim();
  }

  /**
   * User prompt for generating a HOME layout based solely on context.
   */
  private buildHomeUserPrompt(contextSnapshot: any): string {
    const contextJson = JSON.stringify(contextSnapshot ?? {}, null, 2);

    return `
Generate an experiencePlan for a "home" layout for this user.

USER CONTEXT (JSON):
${contextJson}

The user may be:
- viewer-heavy (watches more than creates)
- creator-heavy (creates content often)
- hybrid (both)

Based on the context, decide if they are primarily:
- "viewer"
- "creator"
- "hybrid"

If viewer-heavy:
- emphasize sections like:
  - "rooms_nearby"   (type: "room_list")
  - "for_you_clips"  (type: "video_feed")
  - "friends_live"   (type: "room_list")

If creator-heavy:
- emphasize sections like:
  - "go_live_quick"         (type: "creator_tools")
  - "creator_stats_summary" (type: "creator_stats")
  - "recommended_topics"    (type: "creator_tools")

If hybrid:
- mix both viewer and creator sections

Return JSON in this shape:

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

IMPORTANT:
- Use "layoutType": "home"
- Prefer 3–5 sections
- Make titles human-readable
- Use dataSource.type that can be implemented by backend

Respond ONLY with JSON, no extra text.
`.trim();
  }

  // ============================================
  // LLM INTEGRATION
  // ============================================

  private async callLlm(systemPrompt: string, userPrompt: string): Promise<string> {
    if (!this.openaiApiKey) {
      throw new InternalServerErrorException('OPENAI_API_KEY not configured');
    }

    try {
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.openaiApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'gpt-4-turbo-preview',
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt },
          ],
          temperature: 0.2,
          response_format: { type: 'json_object' },
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        this.logger.error(`OpenAI API error: ${response.status} - ${errorText}`);
        throw new InternalServerErrorException('LLM call failed');
      }

      const data = await response.json();
      const content = data.choices?.[0]?.message?.content;

      if (!content) {
        this.logger.error('Unexpected OpenAI response structure', data);
        throw new InternalServerErrorException('Invalid LLM response structure');
      }

      return content;
    } catch (error) {
      this.logger.error(`LLM call error: ${error.message}`);
      throw new InternalServerErrorException('Failed to generate experience plan');
    }
  }

  // ============================================
  // UTILITY METHODS
  // ============================================

  /**
   * Safely parse JSON, handling markdown code fences.
   */
  private safeParseJson<T>(raw: string): T | null {
    try {
      // Remove markdown code fences if present
      let cleaned = raw.trim();
      if (cleaned.startsWith('```json')) {
        cleaned = cleaned.replace(/^```json\s*/, '').replace(/```\s*$/, '');
      } else if (cleaned.startsWith('```')) {
        cleaned = cleaned.replace(/^```\s*/, '').replace(/```\s*$/, '');
      }

      return JSON.parse(cleaned) as T;
    } catch (error) {
      this.logger.error(`JSON parse error: ${error.message}`);
      return null;
    }
  }
}
```

---

## Controller Implementation

### File: `services/brightroot/src/brightroot.controller.ts`

```typescript
// services/brightroot/src/brightroot.controller.ts

import { Body, Controller, Post } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { BrightrootService } from './brightroot.service';
import type { BrightrootResponse } from './types/experience-plan';

class WayfinderRequestDto {
  inputText: string;
  contextSnapshot: any;
}

class HomeRequestDto {
  contextSnapshot: any;
}

@ApiTags('brightroot')
@Controller('internal/brightroot')
export class BrightrootController {
  constructor(private readonly brightrootService: BrightrootService) {}

  @Post('plan')
  @ApiOperation({ 
    summary: 'Generate ExperiencePlan from Wayfinder input',
    description: 'Interprets natural language user input and generates personalized experience'
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Returns BrightrootResponse with intent and experiencePlan'
  })
  async wayfinderPlan(
    @Body() body: WayfinderRequestDto,
  ): Promise<BrightrootResponse> {
    const { inputText, contextSnapshot } = body;
    return this.brightrootService.generatePlanFromWayfinder(inputText, contextSnapshot);
  }

  @Post('home-plan')
  @ApiOperation({ 
    summary: 'Generate home ExperiencePlan from user context',
    description: 'Analyzes user profile and generates personalized home screen layout'
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Returns BrightrootResponse with home layout sections'
  })
  async homePlan(
    @Body() body: HomeRequestDto,
  ): Promise<BrightrootResponse> {
    const { contextSnapshot } = body;
    return this.brightrootService.generateHomePlan(contextSnapshot);
  }
}
```

---

## API Gateway Integration

### How Gateway Calls BrightRoot

**File:** `apps/api-gateway/src/experience/experience.service.ts`

```typescript
// apps/api-gateway/src/experience/experience.service.ts

import { Injectable } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import type { ContextSnapshot } from 'context-profile-types/context.types';
import type { BrightrootResponse } from 'brightroot-types/experience-plan';

@Injectable()
export class ExperienceService {
  constructor(private readonly http: HttpService) {}

  /**
   * Generate experience from Wayfinder input.
   */
  async wayfinder(body: { inputText: string; userId: string }) {
    const { inputText, userId } = body;

    // 1. Get context snapshot
    const contextSnapshot = await this.fetchContextSnapshot(userId);

    // 2. Call BrightRoot Wayfinder endpoint
    const brightroot = await this.fetchWayfinderPlan(inputText, contextSnapshot);

    // 3. Return experiencePlan to frontend
    return brightroot.experiencePlan;
  }

  /**
   * Generate home screen experience.
   */
  async getHome(userId: string) {
    // 1. Get context snapshot
    const contextSnapshot = await this.fetchContextSnapshot(userId);

    // 2. Call BrightRoot home endpoint
    const brightroot = await this.fetchHomePlan(contextSnapshot);

    // 3. Return experiencePlan to frontend
    return brightroot.experiencePlan;
  }

  // ============================================
  // PRIVATE HELPERS
  // ============================================

  private async fetchContextSnapshot(userId: string): Promise<ContextSnapshot> {
    const res$ = this.http.get<ContextSnapshot>(
      'http://context_profile:4200/internal/context/snapshot',
      { params: { userId } }
    );
    const res = await firstValueFrom(res$);
    return res.data;
  }

  private async fetchWayfinderPlan(
    inputText: string,
    contextSnapshot: ContextSnapshot,
  ): Promise<BrightrootResponse> {
    const res$ = this.http.post<BrightrootResponse>(
      'http://brightroot:4100/internal/brightroot/plan',
      { inputText, contextSnapshot }
    );
    const res = await firstValueFrom(res$);
    return res.data;
  }

  private async fetchHomePlan(
    contextSnapshot: ContextSnapshot,
  ): Promise<BrightrootResponse> {
    const res$ = this.http.post<BrightrootResponse>(
      'http://brightroot:4100/internal/brightroot/home-plan',
      { contextSnapshot }
    );
    const res = await firstValueFrom(res$);
    return res.data;
  }
}
```

---

## Example Responses

### Wayfinder Example

**Request:**
```http
POST /internal/brightroot/plan
Content-Type: application/json

{
  "inputText": "Find live rooms near me about housing and credit",
  "contextSnapshot": {
    "user": { "id": "user_123", "city": "Madison", "country": "US" },
    "preferences": { "topics": ["housing", "credit", "student loans"] },
    "profileType": "creator"
  }
}
```

**Response:**
```json
{
  "intent": {
    "type": "find_rooms",
    "topic": "housing and credit",
    "filters": {
      "location": "Madison"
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
      }
    ]
  }
}
```

---

### Home Layout Example (Viewer-Heavy)

**Request:**
```http
POST /internal/brightroot/home-plan
Content-Type: application/json

{
  "contextSnapshot": {
    "user": { "id": "user_456", "city": "Chicago" },
    "preferences": { "topics": ["finance", "credit"] },
    "stats": {
      "recentWatchMinutes": 1200,
      "recentLiveMinutes": 100,
      "recentRoomsHosted": 0
    },
    "profileType": "viewer",
    "isViewerHeavy": true
  }
}
```

**Response:**
```json
{
  "intent": {
    "type": "discover_content"
  },
  "experiencePlan": {
    "layoutType": "home",
    "sections": [
      {
        "id": "for_you_clips",
        "type": "video_feed",
        "title": "Short clips for you",
        "dataSource": {
          "type": "personalized_clips",
          "limit": 12
        }
      },
      {
        "id": "live_now_nearby",
        "type": "room_list",
        "title": "Live rooms near you",
        "subtitle": "Happening now in Chicago",
        "dataSource": {
          "type": "rooms_nearby",
          "limit": 8
        }
      },
      {
        "id": "trending_rooms",
        "type": "room_list",
        "title": "Trending live discussions",
        "dataSource": {
          "type": "rooms_trending",
          "limit": 6
        }
      }
    ]
  }
}
```

---

### Home Layout Example (Creator-Heavy)

**Request:**
```http
POST /internal/brightroot/home-plan
Content-Type: application/json

{
  "contextSnapshot": {
    "user": { "id": "creator_789" },
    "stats": {
      "recentRoomsHosted": 8,
      "recentLiveMinutes": 960,
      "recentWatchMinutes": 200
    },
    "profileType": "creator",
    "isCreatorHeavy": true
  }
}
```

**Response:**
```json
{
  "intent": {
    "type": "discover_content"
  },
  "experiencePlan": {
    "layoutType": "home",
    "sections": [
      {
        "id": "creator_quick_actions",
        "type": "creator_tools",
        "title": "Quick actions",
        "subtitle": "Your followers are most active right now",
        "dataSource": {
          "type": "creator_quick_actions",
          "limit": 3
        }
      },
      {
        "id": "creator_stats",
        "type": "creator_stats",
        "title": "Your performance (last 7 days)",
        "dataSource": {
          "type": "creator_stats_summary"
        }
      },
      {
        "id": "recommended_topics",
        "type": "creator_tools",
        "title": "Topics for you to explore",
        "subtitle": "Based on your audience engagement",
        "dataSource": {
          "type": "recommended_topics",
          "limit": 5
        }
      }
    ]
  }
}
```

---

## Testing Strategy

### Unit Tests

**File:** `services/brightroot/src/brightroot.service.spec.ts`

```typescript
import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { BrightrootService } from './brightroot.service';
import type { BrightrootResponse } from './types/experience-plan';

describe('BrightrootService', () => {
  let service: BrightrootService;

  const mockContext = {
    user: { id: 'user_123', city: 'Madison' },
    preferences: { topics: ['housing', 'credit'] },
    stats: {
      recentWatchMinutes: 800,
      recentRoomsHosted: 3,
    },
    profileType: 'hybrid',
  };

  beforeAll(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BrightrootService,
        {
          provide: ConfigService,
          useValue: {
            get: (key: string) => key === 'OPENAI_API_KEY' ? 'test-key' : null,
          },
        },
      ],
    }).compile();

    service = module.get<BrightrootService>(BrightrootService);
  });

  describe('generatePlanFromWayfinder', () => {
    it('should generate plan with intent and sections', async () => {
      // Mock LLM call
      jest.spyOn(service as any, 'callLlm').mockResolvedValue(JSON.stringify({
        intent: { type: 'find_rooms', topic: 'housing' },
        experiencePlan: {
          layoutType: 'wayfinder_result',
          sections: [
            {
              id: 'test_section',
              type: 'room_list',
              title: 'Test Section',
              dataSource: { type: 'rooms_nearby', limit: 10 },
            },
          ],
        },
      }));

      const result = await service.generatePlanFromWayfinder(
        'Find housing rooms',
        mockContext
      );

      expect(result.intent.type).toBe('find_rooms');
      expect(result.experiencePlan.sections).toHaveLength(1);
    });

    it('should handle JSON with markdown fences', async () => {
      const response = {
        intent: { type: 'discover_content' },
        experiencePlan: { layoutType: 'wayfinder_result', sections: [] },
      };

      jest.spyOn(service as any, 'callLlm').mockResolvedValue(
        '```json\n' + JSON.stringify(response) + '\n```'
      );

      const result = await service.generatePlanFromWayfinder('test', mockContext);

      expect(result.intent.type).toBe('discover_content');
    });
  });

  describe('generateHomePlan', () => {
    it('should generate home layout for viewer', async () => {
      jest.spyOn(service as any, 'callLlm').mockResolvedValue(JSON.stringify({
        intent: { type: 'discover_content' },
        experiencePlan: {
          layoutType: 'home',
          sections: [
            {
              id: 'for_you',
              type: 'video_feed',
              title: 'For You',
              dataSource: { type: 'personalized_clips', limit: 12 },
            },
          ],
        },
      }));

      const result = await service.generateHomePlan(mockContext);

      expect(result.experiencePlan.layoutType).toBe('home');
      expect(result.intent.type).toBe('discover_content');
    });

    it('should enforce default intent if missing', async () => {
      jest.spyOn(service as any, 'callLlm').mockResolvedValue(JSON.stringify({
        intent: { type: '' }, // Empty intent
        experiencePlan: {
          layoutType: 'home',
          sections: [],
        },
      }));

      const result = await service.generateHomePlan(mockContext);

      // Should default to 'discover_content'
      expect(result.intent.type).toBe('discover_content');
    });
  });
});
```

---

## Error Handling

### Common Error Scenarios

**1. Invalid JSON Response**
```typescript
if (!parsed) {
  this.logger.error('Failed to parse LLM JSON response');
  throw new InternalServerErrorException('Invalid LLM JSON response');
}
```

**2. Missing Required Fields**
```typescript
if (!parsed.experiencePlan || !parsed.experiencePlan.sections) {
  this.logger.error('LLM response incomplete');
  throw new InternalServerErrorException('LLM response incomplete');
}
```

**3. LLM API Failure**
```typescript
try {
  const response = await fetch(/* ... */);
  // ...
} catch (error) {
  this.logger.error(`LLM call error: ${error.message}`);
  throw new InternalServerErrorException('Failed to generate experience plan');
}
```

---

## Performance Considerations

### Caching BrightRoot Responses

```typescript
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Cache } from 'cache-manager';

@Injectable()
export class BrightrootService {
  constructor(
    private readonly configService: ConfigService,
    @Inject(CACHE_MANAGER) private cacheManager: Cache,
  ) {}

  async generateHomePlan(contextSnapshot: any): Promise<BrightrootResponse> {
    const cacheKey = `brightroot:home:${contextSnapshot.user.id}`;
    const cached = await this.cacheManager.get<BrightrootResponse>(cacheKey);
    
    if (cached) {
      this.logger.log(`Cache hit for user ${contextSnapshot.user.id}`);
      return cached;
    }

    const result = await this.generateHomePlanInternal(contextSnapshot);
    
    // Cache for 5 minutes
    await this.cacheManager.set(cacheKey, result, { ttl: 300 });
    
    return result;
  }
}
```

### LLM Call Timeout

```typescript
private async callLlm(systemPrompt: string, userPrompt: string): Promise<string> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 second timeout

  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: { /* ... */ },
      body: JSON.stringify({ /* ... */ }),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);
    // ... rest of implementation
  } catch (error) {
    clearTimeout(timeoutId);
    throw error;
  }
}
```

---

## Related Documentation

- [LLM Client Architecture](./LLM%20Client%20Architecture.md)
- [BrightRoot Testing Strategy](./BrightRoot%20Testing%20Strategy.md)
- [End-to-End Integration Guide](./End-to-End%20Integration%20Guide.md)
- [Context-Profile Service](../⚙️%20Engineering%20Hub/Context-Profile%20Service%20Architecture.md)
- [DataSource Resolution](../⚙️%20Engineering%20Hub/DataSource%20Resolution%20&%20API%20Gateway.md)
