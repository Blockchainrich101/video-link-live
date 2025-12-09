# Complete API Reference Document (v1.0)

**VideoLink Live / BrightRoot API Reference**

A complete, professional API reference for all services including API Gateway, BrightRoot, Context/Profile, Content & Live services, with detailed schemas and data models.

---

# 📋 Table of Contents

- **Section A:** API Gateway (Public API)
- **Section B:** BrightRoot Service (Internal)
- **Section C:** Context/Profile Service
- **Section D:** Content & Live Service
- **Section E:** Experience Data Resolver (Gateway)
- **Section F:** Error Response Format
- **Section G:** Complete Schema Definitions

---

# SECTION A — API GATEWAY (PUBLIC API)

The API Gateway is the only service the frontend calls directly. All public endpoints are exposed through this gateway.

## A.1 — POST /api/experience/wayfinder

### Description

Takes natural language input from the user, retrieves their ContextSnapshot, queries BrightRoot, and returns an ExperiencePlan.

### Endpoint
```
POST /api/experience/wayfinder
```

### Request (JSON)

```json
{
  "inputText": "Find live rooms near me about housing",
  "userId": "user_123"
}
```

### Request Schema

```typescript
interface WayfinderRequest {
  inputText: string;  // Natural language query from user
  userId: string;     // User ID for context retrieval
}
```

### Response (ExperiencePlan)

```json
{
  "layoutType": "wayfinder_result",
  "sections": [
    {
      "id": "hero",
      "type": "live_room_highlight",
      "title": "Top Room About Housing",
      "dataSource": {
        "type": "rooms_topic",
        "params": { "topic": "housing" }
      }
    },
    {
      "id": "list",
      "type": "room_list",
      "title": "More Housing Rooms Near You",
      "dataSource": {
        "type": "rooms_nearby",
        "params": { "city": "Madison" }
      }
    }
  ]
}
```

### Error Codes

* `400 Bad Request` - Missing required parameters (inputText or userId)
* `401 Unauthorized` - Invalid or missing authentication token
* `500 Internal Server Error` - BrightRoot failure or invalid JSON parsing
* `503 Service Unavailable` - BrightRoot service is down

### Example Usage

```bash
curl -X POST https://api.videolink.live/api/experience/wayfinder \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer {token}" \
  -d '{
    "inputText": "Find live rooms about credit repair",
    "userId": "user_123"
  }'
```

---

## A.2 — GET /api/experience/home

### Description

Generates the user's dynamic homepage layout using BrightRoot's Home Plan prompt. Does not require user input text.

### Endpoint
```
GET /api/experience/home?userId={userId}
```

### Query Parameters

| Parameter | Required | Type   | Description |
|-----------|----------|--------|-------------|
| userId    | Yes      | string | User ID for personalization |

### Response

```json
{
  "layoutType": "home",
  "sections": [
    {
      "id": "hero",
      "type": "live_room_highlight",
      "title": "Featured Live Room",
      "dataSource": { "type": "rooms_trending" }
    },
    {
      "id": "for-you",
      "type": "video_feed",
      "title": "Recommended For You",
      "dataSource": { "type": "personalized_clips" }
    },
    {
      "id": "creator-tools",
      "type": "creator_tools",
      "title": "Quick Actions",
      "dataSource": { "type": "creator_quick_actions" }
    }
  ]
}
```

### Error Codes

* `400 Bad Request` - Missing userId parameter
* `401 Unauthorized` - Invalid authentication
* `500 Internal Server Error` - BrightRoot or Context service failure

### Example Usage

```bash
curl -X GET "https://api.videolink.live/api/experience/home?userId=user_123" \
  -H "Authorization: Bearer {token}"
```

---

## A.3 — GET /api/experience/data

### Description

Resolves a dataSource section by mapping `type → internal service`. This endpoint is used by the frontend to fetch actual data for each section in an ExperiencePlan.

### Endpoint
```
GET /api/experience/data?type={type}&[additional params]
```

### Query Parameters

| Parameter | Required | Type   | Description |
|-----------|----------|--------|-------------|
| type      | Yes      | string | dataSource type (e.g., "rooms_nearby") |
| userId    | Auto     | string | Provided automatically by frontend |
| limit     | No       | number | Maximum number of results |
| topic     | No       | string | Topic filter (for topic-based queries) |
| radiusKm  | No       | number | Radius for location-based queries |
| city      | No       | string | City filter |

### Response

Response format depends on the `type` parameter. Returns an array of objects (Rooms, Videos, Actions, Stats, etc.).

**Example for `rooms_nearby`:**
```json
[
  {
    "id": "room_abc",
    "hostId": "user_001",
    "hostName": "Richard D",
    "type": "debate",
    "topic": "Housing Loans",
    "status": "live",
    "currentViewers": 120,
    "city": "Madison"
  }
]
```

**Example for `trending_clips`:**
```json
[
  {
    "id": "vid_123",
    "title": "Credit Scores 101",
    "uploaderName": "Alex",
    "durationSeconds": 120,
    "views": 45200,
    "likes": 3400
  }
]
```

### Error Codes

* `400 Bad Request` - Invalid or missing type parameter
* `401 Unauthorized` - Invalid authentication
* `404 Not Found` - Unknown dataSource type
* `500 Internal Server Error` - Internal service failure

---

## A.4 — DataSource Type → Internal Endpoint Mapping

This table shows how each dataSource type maps to internal service calls:

| dataSource.type         | Internal Call | Description |
|------------------------|---------------|-------------|
| `rooms_nearby`         | `GET /internal/live/rooms?filter=nearby` | Live rooms near user's location |
| `rooms_trending`       | `GET /internal/live/rooms?filter=trending` | Trending live rooms globally |
| `rooms_for_you`        | `GET /internal/live/rooms?filter=forYou` | Personalized room recommendations |
| `rooms_topic`          | `GET /internal/live/rooms?filter=topic&topic=...` | Rooms about specific topic |
| `friends_live`         | `GET /internal/live/rooms?filter=friends` | Rooms hosted by user's friends |
| `personalized_clips`   | `GET /internal/videos/feed?type=forYou` | Personalized video recommendations |
| `trending_clips`       | `GET /internal/videos/feed?type=trending` | Trending videos |
| `topic_clips`          | `GET /internal/videos/feed?type=topic&topic=...` | Videos about specific topic |
| `creator_quick_actions`| `GET /internal/creator/actions` | Suggested actions for creators |
| `creator_stats_summary`| `GET /internal/creator/stats/summary` | Creator performance metrics |
| `recommended_topics`   | `GET /internal/creator/topics/recommended` | AI-suggested topics for creator |

---

# SECTION B — BRIGHTROOT SERVICE (INTERNAL)

The BrightRoot service is responsible for generating **Intent** and **ExperiencePlan** via LLM. This service is internal and not exposed to the public internet.

## B.1 — POST /internal/brightroot/plan

### Description

Main entry point for Wayfinder input (free-form text). Takes user input and context, generates Intent and ExperiencePlan using LLM.

### Endpoint
```
POST /internal/brightroot/plan
```

### Request

```json
{
  "inputText": "Find live debates on housing",
  "contextSnapshot": {
    "user": {
      "id": "user_123",
      "city": "Madison",
      "language": "en"
    },
    "preferences": {
      "topics": ["credit", "housing"]
    },
    "stats": {
      "totalWatchMinutes": 10400
    },
    "profileType": "viewer"
  }
}
```

### Response

```json
{
  "intent": {
    "type": "find_rooms",
    "topic": "housing",
    "filters": {
      "location": "Madison",
      "roomType": "debate"
    }
  },
  "experiencePlan": {
    "layoutType": "wayfinder_result",
    "sections": [
      {
        "id": "hero",
        "type": "live_room_highlight",
        "title": "Top Housing Debate",
        "dataSource": {
          "type": "rooms_topic",
          "params": { "topic": "housing", "roomType": "debate" }
        }
      }
    ]
  }
}
```

### Processing Flow

1. Receive inputText and contextSnapshot
2. Build system prompt (BrightRoot instructions)
3. Build user prompt (combine input + context)
4. Call LLM via LlmClient
5. Parse JSON response into Intent + ExperiencePlan
6. Validate structure
7. Return result

### Error Handling

* LLM parsing failures trigger retry (up to 3 attempts)
* Invalid JSON falls back to default ExperiencePlan
* Logs all failures for debugging

---

## B.2 — POST /internal/brightroot/home-plan

### Description

Generates the user's homepage layout with no input text. Uses specialized home prompt optimized for balanced discovery and creation.

### Endpoint
```
POST /internal/brightroot/home-plan
```

### Request

```json
{
  "contextSnapshot": {
    "user": { "id": "user_123", "city": "Madison" },
    "preferences": { "topics": ["credit", "housing"] },
    "stats": { "totalWatchMinutes": 10400 },
    "profileType": "creator",
    "isCreatorHeavy": true
  }
}
```

### Response

Same schema as `/plan` endpoint but layoutType = `"home"`.

```json
{
  "intent": {
    "type": "view_home",
    "focus": "balanced"
  },
  "experiencePlan": {
    "layoutType": "home",
    "sections": [
      {
        "id": "hero",
        "type": "live_room_highlight",
        "title": "Featured Live",
        "dataSource": { "type": "rooms_trending" }
      },
      {
        "id": "creator-tools",
        "type": "creator_tools",
        "title": "Quick Actions",
        "dataSource": { "type": "creator_quick_actions" }
      }
    ]
  }
}
```

---

## B.3 — Intent Schema

The Intent object captures what the user wants to do.

```typescript
interface ExperienceIntent {
  type: string;                 // e.g., "find_rooms", "discover_content", "view_home"
  topic?: string;               // e.g., "housing", "credit"
  filters?: Record<string, any>; // Additional filters (location, roomType, etc.)
  focus?: string;               // For home: "discovery", "creation", "balanced"
}
```

### Intent Types

* `find_rooms` - User wants to discover live rooms
* `discover_content` - User wants to browse videos
* `view_home` - User viewing homepage
* `create_content` - User wants to create/host
* `view_profile` - User viewing their profile

---

## B.4 — ExperiencePlan Schema

The ExperiencePlan is the core data structure that defines the UI.

```typescript
interface ExperienceAction {
  type: string;                 // e.g., "start_live", "edit_profile"
  topic?: string;               // For start_live actions
  mode?: string;                // e.g., "debate", "qna"
  [key: string]: any;           // Additional params
}

interface ExperienceDataSource {
  type: string;                 // Logical key (see mapping table)
  limit?: number;               // Max items to fetch
  params?: Record<string, any>; // Additional params for data fetching
}

interface ExperienceSection {
  id: string;                   // Unique section ID
  type: string;                 // Section component type
  title: string;                // Display title
  subtitle?: string;            // Optional subtitle
  cta?: {                       // Optional call-to-action button
    label: string;
    action: ExperienceAction;
  };
  dataSource?: ExperienceDataSource; // Where to fetch data
}

interface ExperiencePlan {
  layoutType: string;           // "home", "wayfinder_result", "creator_dashboard"
  sections: ExperienceSection[]; // Ordered list of sections
}
```

### Section Types

* `live_room_highlight` - Large featured room card
* `room_list` - Grid of room cards
* `video_feed` - Scrollable video strip
* `creator_tools` - Action buttons for creators
* `stats_summary` - Analytics dashboard
* `topic_suggestions` - AI-recommended topics
* `action_list` - List of suggested actions

---

# SECTION C — CONTEXT/PROFILE SERVICE

The Context/Profile service provides the **ContextSnapshot**, which BrightRoot uses to personalize layouts.

## C.1 — GET /internal/context/snapshot

### Description

Retrieves comprehensive user context for AI personalization.

### Endpoint
```
GET /internal/context/snapshot?userId={userId}
```

### Query Parameters

| Parameter | Required | Type   | Description |
|-----------|----------|--------|-------------|
| userId    | Yes      | string | User ID |

### Response

```json
{
  "user": {
    "id": "user_123",
    "username": "user_123",
    "displayName": "Richard Davis",
    "city": "Madison",
    "country": "US",
    "language": "en"
  },
  "preferences": {
    "topics": ["credit", "housing", "student loans"],
    "languages": ["en"],
    "contentLengthPreference": "medium"
  },
  "stats": {
    "totalWatchMinutes": 10400,
    "totalLiveMinutes": 340,
    "recentRoomsJoined": ["room_1", "room_2"],
    "recentRoomsHosted": 3,
    "favoriteTopics": ["housing", "credit"]
  },
  "profileType": "creator",
  "isViewerHeavy": false,
  "isCreatorHeavy": true,
  "localTime": "2025-12-08T18:30:00.000Z",
  "timezone": "America/Chicago"
}
```

### Classification Logic

**profileType** is determined by:
- `viewer` - Primarily consumes content (watches > creates)
- `creator` - Primarily creates content (hosts rooms, uploads videos)
- `hybrid` - Balanced consumption and creation

**isViewerHeavy** - `true` if `totalWatchMinutes > 5000`  
**isCreatorHeavy** - `true` if `recentRoomsHosted > 2` or uploads videos regularly

---

## C.2 — POST /internal/context/preferences

### Description

Updates user preferences.

### Endpoint
```
POST /internal/context/preferences
```

### Request

```json
{
  "userId": "user_123",
  "topics": ["student loans", "housing", "credit repair"],
  "contentLengthPreference": "short"
}
```

### Response

```json
{
  "success": true,
  "preferences": {
    "topics": ["student loans", "housing", "credit repair"],
    "contentLengthPreference": "short"
  }
}
```

---

## C.3 — ContextSnapshot Schema

Complete TypeScript definition:

```typescript
export interface User {
  id: string;
  username: string;
  displayName?: string;
  city?: string;
  country?: string;
  language?: string;
  timezone?: string;
}

export interface UserPreferences {
  topics: string[];
  languages: string[];
  contentLengthPreference?: 'short' | 'medium' | 'long';
  interactionStyle?: 'passive' | 'active' | 'creator';
}

export interface UserStats {
  totalWatchMinutes: number;
  totalLiveMinutes: number;
  recentRoomsJoined: string[];
  recentRoomsHosted: number;
  favoriteTopics: string[];
}

export type UserRole = 'viewer' | 'creator' | 'hybrid';

export interface ContextSnapshot {
  user: User;
  preferences: UserPreferences;
  stats: UserStats;
  profileType: UserRole;
  isViewerHeavy: boolean;
  isCreatorHeavy: boolean;
  localTime?: string;
  timezone?: string;
}
```

---

# SECTION D — CONTENT & LIVE SERVICE

Provides rooms, videos, and creator data.

## D.1 — GET /internal/live/rooms

### Description

Fetches live rooms based on filters.

### Endpoint
```
GET /internal/live/rooms?filter={filter}&[params]
```

### Query Parameters

| Parameter | Required | Type   | Description |
|-----------|----------|--------|-------------|
| filter    | Yes      | string | Filter type: nearby, trending, forYou, friends, topic |
| userId    | Yes      | string | For personalization |
| limit     | No       | number | Max results (default: 20) |
| city      | No       | string | City filter (for nearby) |
| topic     | No       | string | Topic filter (for topic filter) |
| roomType  | No       | string | Room type: debate, qna, watch_party, hangout |

### Response

```json
[
  {
    "id": "room_abc",
    "hostId": "user_001",
    "hostName": "Richard D",
    "type": "debate",
    "topic": "Housing Loans",
    "status": "live",
    "visibility": "public",
    "currentViewers": 120,
    "city": "Madison",
    "tags": ["housing", "finance"]
  }
]
```

### Room Schema

```typescript
interface Room {
  id: string;
  hostId: string;
  hostName: string;
  type: 'debate' | 'qna' | 'watch_party' | 'hangout' | 'generic';
  topic: string;
  status: 'scheduled' | 'live' | 'ended';
  visibility: 'public' | 'private' | 'unlisted';
  currentViewers: number;
  maxViewers?: number;
  city?: string;
  country?: string;
  tags?: string[];
  startedAt?: Date;
  scheduledFor?: Date;
}
```

---

## D.2 — GET /internal/videos/feed

### Description

Fetches video content based on type.

### Endpoint
```
GET /internal/videos/feed?type={type}&[params]
```

### Query Parameters

| Parameter | Required | Type   | Description |
|-----------|----------|--------|-------------|
| type      | Yes      | string | Feed type: forYou, trending, topic |
| userId    | Yes      | string | For personalization |
| topic     | No       | string | Topic filter (when type=topic) |
| limit     | No       | number | Max results (default: 20) |

### Response

```json
[
  {
    "id": "vid_123",
    "uploaderId": "user_002",
    "uploaderName": "Alex",
    "title": "Credit Scores 101",
    "thumbnailUrl": "https://...",
    "durationSeconds": 120,
    "views": 45200,
    "likes": 3400,
    "isShortForm": true,
    "tags": ["credit", "finance"]
  }
]
```

### Video Schema

```typescript
interface Video {
  id: string;
  uploaderId: string;
  uploaderName: string;
  title: string;
  description?: string;
  thumbnailUrl: string;
  videoUrl: string;
  durationSeconds: number;
  views: number;
  likes: number;
  isShortForm: boolean;
  tags?: string[];
  createdAt: Date;
}
```

---

## D.3 — Creator Endpoints

### GET /internal/creator/actions

**Description:** Returns suggested actions for creators.

**Endpoint:**
```
GET /internal/creator/actions?userId={userId}
```

**Response:**
```json
[
  {
    "id": "act_go_live",
    "type": "go_live",
    "label": "Go Live Now",
    "params": {
      "suggestedTopic": "Housing Q&A",
      "suggestedMode": "qna"
    }
  },
  {
    "id": "act_upload",
    "type": "upload_video",
    "label": "Upload Short Video"
  }
]
```

### GET /internal/creator/stats/summary

**Description:** Returns creator performance metrics.

**Endpoint:**
```
GET /internal/creator/stats/summary?userId={userId}
```

**Response:**
```json
{
  "userId": "user_123",
  "followers": 5200,
  "newFollowers": 340,
  "totalViews": 125000,
  "avgViewDuration": 180,
  "topVideoId": "vid_456",
  "topVideoTitle": "How Student Loans Trap You",
  "engagementRate": 0.068
}
```

**CreatorStats Schema:**
```typescript
interface CreatorStats {
  userId: string;
  followers: number;
  newFollowers: number;
  totalViews: number;
  avgViewDuration: number;
  topVideoId?: string;
  topVideoTitle?: string;
  engagementRate: number;
}
```

### GET /internal/creator/topics/recommended

**Description:** AI-recommended topics for creator based on trends and engagement.

**Endpoint:**
```
GET /internal/creator/topics/recommended?userId={userId}
```

**Response:**
```json
[
  {
    "topic": "Student Loan Forgiveness",
    "reason": "High engagement in your audience",
    "trendScore": 85
  },
  {
    "topic": "Credit Card Debt Strategies",
    "reason": "Trending in your category",
    "trendScore": 78
  }
]
```

---

# SECTION E — EXPERIENCE DATA RESOLVER (API GATEWAY)

The Experience Data Resolver is not a separate service but a component within the API Gateway that maps dataSource types to internal service calls.

## E.1 — Resolution Logic

**Implementation Pattern:**

```typescript
class ExperienceDataResolver {
  async resolveDataSource(
    type: string,
    params: any,
    userId: string
  ): Promise<any[]> {
    switch (type) {
      case "rooms_nearby":
        return this.liveService.getRooms({
          filter: 'nearby',
          city: params.city || this.getUserCity(userId),
          limit: params.limit || 10
        });
      
      case "rooms_topic":
        return this.liveService.getRooms({
          filter: 'topic',
          topic: params.topic,
          limit: params.limit || 10
        });
      
      case "personalized_clips":
        return this.videoService.getFeed({
          type: 'forYou',
          userId,
          limit: params.limit || 20
        });
      
      case "trending_clips":
        return this.videoService.getFeed({
          type: 'trending',
          limit: params.limit || 20
        });
      
      case "topic_clips":
        return this.videoService.getFeed({
          type: 'topic',
          topic: params.topic,
          limit: params.limit || 20
        });
      
      case "creator_quick_actions":
        return this.creatorService.getActions(userId);
      
      case "creator_stats_summary":
        return this.creatorService.getStatsSummary(userId);
      
      case "recommended_topics":
        return this.creatorService.getRecommendedTopics(userId);
      
      default:
        throw new Error(`Unknown data source type: ${type}`);
    }
  }
}
```

## E.2 — Adding New DataSource Types

To add a new dataSource type:

1. **Add type to enum:**
```typescript
type DataSourceType = 
  | "rooms_nearby"
  | "your_new_type"  // Add here
  | ...
```

2. **Add case to resolver:**
```typescript
case "your_new_type":
  return this.yourService.yourMethod(params);
```

3. **Update BrightRoot prompt** to include new type
4. **Add tests** for new resolution path

---

# SECTION F — ERROR RESPONSE FORMAT

All APIs use consistent error response format:

```json
{
  "statusCode": 500,
  "message": "Internal Server Error",
  "error": "BrightRoot failed to parse LLM response",
  "timestamp": "2025-12-08T18:30:00.000Z",
  "path": "/api/experience/wayfinder"
}
```

## Error Code Reference

| Status Code | Meaning | Common Causes |
|-------------|---------|---------------|
| 400 | Bad Request | Missing required parameters, invalid input |
| 401 | Unauthorized | Missing or invalid authentication token |
| 403 | Forbidden | User doesn't have permission for resource |
| 404 | Not Found | Resource doesn't exist, unknown dataSource type |
| 429 | Too Many Requests | Rate limit exceeded |
| 500 | Internal Server Error | BrightRoot failure, database error |
| 503 | Service Unavailable | Service is down or restarting |

---

# SECTION G — COMPLETE SCHEMA DEFINITIONS

## All TypeScript Interfaces

```typescript
// ========== Experience Plan ==========

export interface ExperienceAction {
  type: string;
  topic?: string;
  mode?: string;
  [key: string]: any;
}

export interface ExperienceDataSource {
  type: string;
  limit?: number;
  params?: Record<string, any>;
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

export interface ExperienceIntent {
  type: string;
  topic?: string;
  filters?: Record<string, any>;
  focus?: string;
}

// ========== Context & User ==========

export interface User {
  id: string;
  username: string;
  displayName?: string;
  city?: string;
  country?: string;
  language?: string;
  timezone?: string;
}

export interface UserPreferences {
  topics: string[];
  languages: string[];
  contentLengthPreference?: 'short' | 'medium' | 'long';
  interactionStyle?: 'passive' | 'active' | 'creator';
}

export interface UserStats {
  totalWatchMinutes: number;
  totalLiveMinutes: number;
  recentRoomsJoined: string[];
  recentRoomsHosted: number;
  favoriteTopics: string[];
}

export type UserRole = 'viewer' | 'creator' | 'hybrid';

export interface ContextSnapshot {
  user: User;
  preferences: UserPreferences;
  stats: UserStats;
  profileType: UserRole;
  isViewerHeavy: boolean;
  isCreatorHeavy: boolean;
  localTime?: string;
  timezone?: string;
}

// ========== Content Models ==========

export interface Room {
  id: string;
  hostId: string;
  hostName: string;
  type: 'debate' | 'qna' | 'watch_party' | 'hangout' | 'generic';
  topic: string;
  status: 'scheduled' | 'live' | 'ended';
  visibility: 'public' | 'private' | 'unlisted';
  currentViewers: number;
  maxViewers?: number;
  city?: string;
  country?: string;
  tags?: string[];
  startedAt?: Date;
  scheduledFor?: Date;
}

export interface Video {
  id: string;
  uploaderId: string;
  uploaderName: string;
  title: string;
  description?: string;
  thumbnailUrl: string;
  videoUrl: string;
  durationSeconds: number;
  views: number;
  likes: number;
  isShortForm: boolean;
  tags?: string[];
  createdAt: Date;
}

export interface CreatorStats {
  userId: string;
  followers: number;
  newFollowers: number;
  totalViews: number;
  avgViewDuration: number;
  topVideoId?: string;
  topVideoTitle?: string;
  engagementRate: number;
}

export interface CreatorAction {
  id: string;
  type: string;
  label: string;
  params?: Record<string, any>;
}

export interface RecommendedTopic {
  topic: string;
  reason: string;
  trendScore: number;
}
```

---

# 🎓 API Usage Best Practices

## Authentication

All API requests require authentication:

```bash
curl -H "Authorization: Bearer {token}" \
  https://api.videolink.live/api/experience/home?userId=user_123
```

## Rate Limiting

* Default: 100 requests per minute per user
* Burst: 200 requests per minute
* Headers returned:
  - `X-RateLimit-Limit`
  - `X-RateLimit-Remaining`
  - `X-RateLimit-Reset`

## Caching

* ContextSnapshot: Cached for 5 minutes
* ExperiencePlans: Not cached (always fresh)
* Content data (rooms/videos): Cached for 30 seconds

## Error Handling

Always check `statusCode` and handle errors gracefully:

```typescript
try {
  const response = await fetch('/api/experience/home?userId=123');
  if (!response.ok) {
    const error = await response.json();
    console.error('API Error:', error.message);
    // Handle error (show fallback UI, retry, etc.)
  }
  const plan = await response.json();
  // Use plan
} catch (error) {
  // Handle network error
}
```

---

# 📚 API Reference Complete

This document provides complete API specifications for the VideoLink Live + BrightRoot system. Use this as a reference for:

- Frontend development
- Backend service development
- Integration testing
- API client generation
- Documentation for external developers

For architecture diagrams and system flows, see the Architecture Diagrams & UML document.

For developer setup and workflows, see the Developer Onboarding Manual.
