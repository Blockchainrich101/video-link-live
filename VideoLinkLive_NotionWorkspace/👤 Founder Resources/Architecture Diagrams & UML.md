# Architecture Diagrams & UML (Text-Described Format)

Complete UML-style architecture diagrams fully described in text format for designers, developers, and AI diagramming tools (draw.io, Whimsical, Lucidchart, Mermaid) to recreate exactly.

---

# 📋 Diagram Index

1. System Context Diagram
2. High-Level Component Diagram
3. Service Interaction Diagram
4. Wayfinder Sequence Diagram
5. HomePlan Sequence Diagram
6. Experience Data Resolver Diagram
7. Frontend Rendering Flow Diagram
8. Database & Storage High-Level Diagram

---

# 🌐 6.1 — System Context Diagram (UML)

## Text Description

This diagram shows **all major systems** and how they interact.

```
+---------------------+        +--------------------------+
|      Frontend       |        |     OpenAI / LLM API     |
|  (React Web App)    |        | (External AI Provider)   |
+----------+----------+        +-----------+--------------+
           |                                ^
           | HTTP Requests                  |
           v                                |
+----------+----------+        +------------+-------------+
|       API Gateway   |<------>|      BrightRoot Service  |
| (Public Entry Point)|        | (AI Orchestration Engine)|
+----------+----------+        +------------+-------------+
           |                                ^
           | calls                          |
           v                                |
+----------+----------+                     |
|   Context/Profile   |                     |
|       Service       |                     |
+----------+----------+                     |
           |                                |
           v                                |
+----------+----------+                     |
|   Content & Live    |                     |
|      Service        |---------------------+
+---------------------+
```

## Key Points

* **Frontend talks ONLY to API Gateway**
* **API Gateway coordinates everything**
* **BrightRoot talks to LLM via an abstraction layer (LlmClient)**
* **Content + Context services provide data for personalization**

## Components Description

### Frontend (React Web App)
- User-facing interface
- Renders ExperiencePlans dynamically
- Makes HTTP requests to API Gateway only
- No direct communication with internal services

### API Gateway (Public Entry Point)
- Single entry point for all frontend requests
- Routes requests to appropriate internal services
- Orchestrates multi-service calls
- Handles authentication and rate limiting

### BrightRoot Service (AI Orchestration Engine)
- Core AI intelligence layer
- Generates ExperiencePlans using LLM
- Abstracts LLM provider via LlmClient interface
- Processes user intent and context into structured UI plans

### Context/Profile Service
- Stores and retrieves user preferences
- Tracks user behavior and statistics
- Provides ContextSnapshot for AI decisions
- Classifies users (viewer/creator/hybrid)

### Content & Live Service
- Manages live rooms and video content
- Provides creator tools and analytics
- Serves media feeds and recommendations
- Handles room creation and management

### OpenAI / LLM API (External)
- Third-party AI provider
- Processes natural language prompts
- Returns structured JSON responses
- Called via LlmClient abstraction

---

# 🔧 6.2 — High-Level Component Diagram

```
+----------------------------+
|        VideoLink Live      |
|      Adaptive System       |
+--------------+-------------+
               |
               v
+-------------------------------------------------------+
|                     Backend Services                  |
+-----------+------------+--------------+---------------+
| API       | BrightRoot | Context      | Content & Live|
| Gateway   | Service    | Profile      | Service       |
+-----------+------------+--------------+---------------+
| Routing   | LLM        | User History | Rooms, Videos |
| Auth      | Prompts    | Preferences  | Creator Tools |
| Data Map  | JSON Plan  | Stats        | Media Feeds   |
+-----------+------------+--------------+---------------+
               |
               v
        +-------------------+
        |     Frontend      |
        |  ExperiencePlan   |
        |     Renderer      |
        +-------------------+
```

## Component Responsibilities

### API Gateway
- **Routing:** Directs requests to appropriate services
- **Auth:** Validates user sessions and permissions
- **Data Map:** Resolves data source types to service endpoints

### BrightRoot Service
- **LLM:** Communicates with AI providers
- **Prompts:** Builds system and user prompts
- **JSON Plan:** Generates structured ExperiencePlan objects

### Context/Profile Service
- **User History:** Tracks past interactions
- **Preferences:** Stores user settings and interests
- **Stats:** Maintains engagement metrics

### Content & Live Service
- **Rooms, Videos:** Manages media content
- **Creator Tools:** Provides creator-specific features
- **Media Feeds:** Serves personalized content streams

### Frontend
- **ExperiencePlan Renderer:** Displays adaptive UI
- **Section Components:** Modular UI building blocks
- **Data Fetching:** Retrieves data for each section

---

# 🔀 6.3 — Service Interaction Diagram (Static Overview)

```
Frontend
   |
   | 1. Request → /api/experience/*
   v
API Gateway
   |
   | 2. Fetch ContextSnapshot
   v
Context/Profile
   |
   | returns Snapshot
   |
   | 3. Send text + snapshot
   v
BrightRoot
   |
   | 4. LlmClient → LLM Provider
   v
OpenAI/LLM API
   |
   | returns JSON string
   v
BrightRoot
   |
   | 5. ExperiencePlan → API Gateway
   v
Frontend
```

## Interaction Flow Explanation

### Step 1: Frontend Request
- User triggers action (search, navigation, page load)
- Frontend calls API Gateway endpoint
- Includes user ID and action context

### Step 2: Context Fetch
- API Gateway requests user context
- Context Service builds ContextSnapshot
- Includes preferences, history, stats, classification

### Step 3: AI Processing
- API Gateway sends request to BrightRoot
- Includes user input and ContextSnapshot
- BrightRoot builds prompts for LLM

### Step 4: LLM Call
- BrightRoot calls LLM via LlmClient
- Sends structured prompt
- LLM returns JSON string

### Step 5: Plan Return
- BrightRoot parses and validates response
- Returns ExperiencePlan to API Gateway
- API Gateway sends to Frontend
- Frontend renders adaptive UI

---

# 🧠 6.4 — Wayfinder Sequence Diagram (User Intent → UI Layout)

**Scenario:** User types: "Find live rooms about housing."

```
User
 | Types text
 v
Frontend
 | POST /api/experience/wayfinder  { inputText, userId }
 v
API Gateway
 | GET /internal/context/snapshot?userId=x
 v
Context Service
 | returns ContextSnapshot
 v
API Gateway
 | POST /internal/brightroot/plan { inputText, contextSnapshot }
 v
BrightRoot
 | build systemPrompt + userPrompt
 v
LlmClient.chat(prompt)
 v
LLM Provider
 | returns JSON string with { intent, experiencePlan }
 v
BrightRoot
 | safeParse → ExperiencePlan
 v
API Gateway
 | returns ExperiencePlan to FE
 v
Frontend
 | renders section-by-section
```

## Detailed Step-by-Step Flow

### 1. User Input
- User types natural language query
- Frontend captures input text
- Attaches user ID from session

### 2. Gateway Receives Request
- Validates user authentication
- Extracts userId and inputText
- Initiates context fetch

### 3. Context Snapshot Retrieval
- Context Service queries user profile
- Aggregates preferences, stats, history
- Returns structured ContextSnapshot object

### 4. BrightRoot Processing
- Receives inputText + ContextSnapshot
- Builds system prompt (BrightRoot instructions)
- Builds user prompt (combines input + context)

### 5. LLM Communication
- LlmClient formats request for provider
- Sends to OpenAI or configured LLM
- Receives JSON string response

### 6. Response Parsing
- BrightRoot validates JSON structure
- Parses into ExperiencePlan + Intent
- Handles errors with fallback plans

### 7. Frontend Rendering
- Receives ExperiencePlan object
- Maps sections to React components
- Fetches data for each section
- Displays adaptive interface

---

# 🏠 6.5 — HomePlan Sequence Diagram (User Home Layout)

```
Frontend → GET /api/experience/home?userId=123
  |
  v
API Gateway → GET /internal/context/snapshot
  |
  v
Context Service → returns Snapshot
  |
  v
API Gateway → POST /internal/brightroot/home-plan
  |
  v
BrightRoot → LLM (Home Prompt)
  |
  v
BrightRoot → returns ExperiencePlan(layoutType="home")
  |
  v
Frontend → Renders personalized homepage
```

## Home Experience Flow

### Initial Request
- User navigates to home page
- Frontend requests personalized home layout
- Includes userId for personalization

### Context Gathering
- System retrieves user context
- Considers recent activity
- Factors in time of day, location
- Includes user preferences and history

### AI Home Generation
- BrightRoot uses specialized home prompt
- LLM generates balanced home layout
- Includes: hero content, recommendations, creator tools
- Adapts to viewer vs creator classification

### Layout Types
- **Viewer Home:** Discovery-focused, trending content
- **Creator Home:** Tools, stats, growth suggestions
- **Hybrid Home:** Balanced mix of both

### Section Composition
Typical home plan includes:
- Hero section (featured live room or trending video)
- Personalized recommendations
- Topic-based content strips
- Action prompts (create, explore, connect)

---

# 🔎 6.6 — Experience Data Resolver Diagram

Shows how the frontend's `dataSource.type` maps to backend APIs.

```
Frontend
   |
   | GET /api/experience/data?type=rooms_nearby
   v
API Gateway (Resolver)
   |
   | switch(type)
   |   rooms_nearby -> GET /internal/live/rooms?filter=nearby
   |   trending_clips -> GET /internal/videos/feed?type=trending
   |   topic_clips -> GET /internal/videos/feed?type=topic
   |   creator_actions -> GET /internal/creator/actions
   |   ...
   v
Content & Live Service
   |
   | returns array of Room | Video | Action | Stats
   v
API Gateway
   |
   v
Frontend renders list
```

## Data Source Type Mappings

### rooms_nearby
- **Target:** Live rooms in user's geographic area
- **Endpoint:** `/internal/live/rooms?filter=nearby&city={userCity}`
- **Returns:** Array of Room objects
- **Use Case:** Local live content discovery

### rooms_topic
- **Target:** Live rooms matching specific topic
- **Endpoint:** `/internal/live/rooms?filter=topic&tags={topic}`
- **Returns:** Array of Room objects
- **Use Case:** Topic-based room discovery

### trending_clips
- **Target:** Popular short-form videos
- **Endpoint:** `/internal/videos/feed?type=trending&limit=10`
- **Returns:** Array of Video objects
- **Use Case:** Trending content section

### topic_clips
- **Target:** Videos on specific topic
- **Endpoint:** `/internal/videos/feed?type=topic&tags={topic}`
- **Returns:** Array of Video objects
- **Use Case:** Topic-specific video feeds

### creator_actions
- **Target:** Suggested actions for creators
- **Endpoint:** `/internal/creator/actions?userId={id}`
- **Returns:** Array of Action objects
- **Use Case:** Creator dashboard prompts

### creator_stats
- **Target:** Creator performance metrics
- **Endpoint:** `/internal/creator/stats/summary?userId={id}`
- **Returns:** CreatorStats object
- **Use Case:** Analytics display

### recommended_topics
- **Target:** AI-suggested topics for creator
- **Endpoint:** `/internal/creator/topics/recommended?userId={id}`
- **Returns:** Array of topic strings
- **Use Case:** Content planning assistance

## Resolver Logic

```typescript
function resolveDataSource(type: string, params: any) {
  switch(type) {
    case 'rooms_nearby':
      return liveService.getNearbyRooms(params.city);
    case 'rooms_topic':
      return liveService.getRoomsByTopic(params.topic);
    case 'trending_clips':
      return videoService.getTrending(params.limit);
    case 'topic_clips':
      return videoService.getByTopic(params.topic);
    case 'creator_actions':
      return creatorService.getSuggestedActions(params.userId);
    case 'creator_stats':
      return creatorService.getStats(params.userId);
    case 'recommended_topics':
      return creatorService.getRecommendedTopics(params.userId);
    default:
      throw new Error(`Unknown data source type: ${type}`);
  }
}
```

---

# 🖥️ 6.7 — Frontend Rendering Flow Diagram

```
ExperiencePlan
  |
  | layoutType = "home" | "wayfinder_result" | "creator_dashboard"
  |
  v
ExperienceRenderer.tsx
  |
  | loops through sections[]
  |
  v
SectionRenderer.tsx
  |
  | switch(section.type):
  |   live_room_highlight → LiveRoomHighlightSection
  |   room_list → RoomListSection
  |   video_feed → VideoFeedSection
  |   creator_tools → CreatorToolsSection
  |   ...
  |
  v
Each Section Component
  |
  | if section.dataSource:
  |   fetch("/api/experience/data?type=...")
  |
  v
Displays Cards (RoomCard, VideoCard, ActionCard)
```

## Component Hierarchy

### ExperienceRenderer (Top Level)
- Receives complete ExperiencePlan
- Determines layout container based on layoutType
- Passes sections to SectionRenderer
- Handles loading and error states

### SectionRenderer (Section Level)
- Maps section.type to specific component
- Passes section config to component
- Handles section-level errors
- Supports lazy loading for performance

### Section Components (Content Level)
- **LiveRoomHighlightSection:** Large featured room card
- **RoomListSection:** Grid or list of room cards
- **VideoFeedSection:** Scrollable video strip
- **CreatorToolsSection:** Action buttons and prompts
- **StatsSummarySection:** Analytics dashboard
- **TopicSuggestionsSection:** Recommended topics

### Card Components (Item Level)
- **RoomCard:** Individual room display
- **VideoCard:** Video thumbnail and metadata
- **ActionCard:** Clickable action prompt
- **StatCard:** Single metric display

## Data Fetching Strategy

### Option 1: Section-Level Fetch
```typescript
useEffect(() => {
  if (section.dataSource) {
    fetch(`/api/experience/data?type=${section.dataSource.type}&params=${...}`)
      .then(res => res.json())
      .then(data => setItems(data));
  }
}, [section.dataSource]);
```

### Option 2: Pre-fetched Data
```typescript
// API Gateway pre-fetches and includes data in ExperiencePlan
{
  type: "room_list",
  title: "Nearby Live Rooms",
  dataSource: { type: "rooms_nearby" },
  data: [ /* pre-fetched rooms */ ]
}
```

## Layout Types

### home
- Balanced dashboard layout
- Mix of discovery and creation
- Personalized for user type

### wayfinder_result
- Search result layout
- Focused on query intent
- May include multiple result types

### creator_dashboard
- Creator-focused layout
- Stats, tools, and suggestions
- Action-oriented design

---

# 💾 6.8 — Database & Storage High-Level Diagram

> Note: All data models can be stored in SQL, NoSQL (MongoDB), or a hybrid.
> The diagram shows the logical structure.

```
+--------------------------+
|      User Table          |
+--------------------------+
| id                       |
| username                 |
| displayName              |
| city, language           |
| createdAt                |
+--------------------------+
           |
           | 1:1
           v
+--------------------------+
|   Preferences Table      |
+--------------------------+
| userId                   |
| topics[]                 |
| languages[]              |
| contentLengthPreference  |
| interactionStyle         |
+--------------------------+
           |
           | 1:1
           v
+--------------------------+
|     Stats Table          |
+--------------------------+
| userId                   |
| totalWatchMinutes        |
| totalLiveMinutes         |
| recentRoomsJoined        |
| recentRoomsHosted        |
+--------------------------+

+--------------------------+
|      Rooms Table         |
+--------------------------+
| id                       |
| hostId (→ User)          |
| topic                    |
| tags[]                   |
| city, country            |
| visibility               |
| status                   |
+--------------------------+
           ^
           | M:1
           |
+--------------------------+
|      Videos Table        |
+--------------------------+
| id                       |
| uploaderId (→ User)      |
| title                    |
| tags[]                   |
| views                    |
| likes                    |
| isShortForm              |
+--------------------------+

+--------------------------+
|    Creator Analytics     |
+--------------------------+
| userId (→ User)          |
| followers                |
| topVideoId (→ Video)     |
| newFollowers             |
| avgViewDuration          |
+--------------------------+
```

## Entity Relationships

### User → Preferences (1:1)
- Each user has one preferences record
- Created automatically on user registration
- Updated through user settings

### User → Stats (1:1)
- Each user has one stats record
- Updated continuously through interactions
- Used for ContextSnapshot generation

### User → Rooms (1:M)
- Users can host multiple rooms
- Room references host via hostId
- Creator classification based on room count

### User → Videos (1:M)
- Users can upload multiple videos
- Video references uploader via uploaderId
- Content library per creator

### User → Creator Analytics (1:1)
- Only exists for users classified as creators
- Aggregates performance metrics
- Updated daily or in real-time

## Schema Details

### User
```typescript
{
  id: string;
  username: string;
  displayName: string;
  email?: string;
  city?: string;
  country?: string;
  language?: string;
  timezone?: string;
  classification?: 'viewer' | 'creator' | 'hybrid';
  createdAt: Date;
  lastActiveAt?: Date;
}
```

### Preferences
```typescript
{
  userId: string;
  topics: string[];
  languages: string[];
  contentLengthPreference?: 'short' | 'medium' | 'long';
  interactionStyle?: 'passive' | 'active' | 'creator';
  notificationsEnabled: boolean;
}
```

### Stats
```typescript
{
  userId: string;
  totalWatchMinutes: number;
  totalLiveMinutes: number;
  recentRoomsJoined: string[];
  recentRoomsHosted: string[];
  favoriteTopics: string[];
  updatedAt: Date;
}
```

### Room
```typescript
{
  id: string;
  hostId: string;
  title: string;
  description?: string;
  topic: string;
  tags: string[];
  city?: string;
  country?: string;
  visibility: 'public' | 'unlisted' | 'private';
  status: 'live' | 'scheduled' | 'ended';
  startedAt?: Date;
  scheduledFor?: Date;
  participantCount?: number;
}
```

### Video
```typescript
{
  id: string;
  uploaderId: string;
  title: string;
  description?: string;
  tags: string[];
  thumbnailUrl: string;
  videoUrl: string;
  duration: number;
  views: number;
  likes: number;
  isShortForm: boolean;
  createdAt: Date;
}
```

### CreatorAnalytics
```typescript
{
  userId: string;
  followers: number;
  totalViews: number;
  totalLikes: number;
  topVideoId?: string;
  newFollowers: number;
  avgViewDuration: number;
  engagementRate: number;
  lastUpdated: Date;
}
```

---

# 🎯 Usage Guide for Developers

## Creating Diagrams from This Document

### Using Mermaid
```mermaid
graph TD
    A[Frontend] -->|HTTP| B[API Gateway]
    B -->|Fetch Context| C[Context Service]
    B -->|AI Request| D[BrightRoot]
    D -->|LLM Call| E[OpenAI API]
```

### Using draw.io
1. Open draw.io / diagrams.net
2. Create new diagram
3. Use text descriptions to place components
4. Connect with labeled arrows
5. Export as PNG or SVG

### Using Lucidchart
1. Create new document
2. Use AWS/System architecture templates
3. Add components based on descriptions
4. Style with colors from design system
5. Share or export

### Using Whimsical
1. Create new flowchart
2. Add boxes for each component
3. Connect with arrows and labels
4. Use sticky notes for annotations
5. Export or share link

---

# 📚 Architecture Documentation Complete

This document provides complete architectural views of the VideoLink Live + BrightRoot system suitable for:
- Technical investors and advisors
- Development teams and agencies
- System designers and architects
- Documentation and onboarding
- Technical due diligence

All diagrams can be recreated in any diagramming tool using the text descriptions provided.
