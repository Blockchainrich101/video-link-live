# GitHub Repository README

## Production-Ready README for VideoLink Live Repository

This is the complete README.md file to use in your GitHub repository. It provides developers with everything they need to understand the project architecture and get started.

---

# VideoLink Live – BrightRoot Experience System (MVP)

BrightRoot is the **AI orchestration layer** for VideoLink Live.

Instead of fixed screens and menus, the frontend is driven by an **AI "brain"** that:
- Understands user intent (via natural language / commands)
- Uses user context and behavior
- Returns **dynamic experience plans** that the UI renders (sections, layouts, actions)

This repo contains the **MVP implementation** of the BrightRoot Experience System.

---

## Table of Contents

- [Concept Overview](#concept-overview)
- [High-Level Architecture](#high-level-architecture)
- [Core Components](#core-components)
  - [Client UI](#client-ui)
  - [API Gateway / BFF](#api-gateway--bff)
  - [BrightRoot Orchestrator](#brightroot-orchestrator)
  - [Context & Profile Service](#context--profile-service)
  - [Content & Live Engine](#content--live-engine)
  - [Events & Analytics Pipeline](#events--analytics-pipeline)
  - [External AI / LLM Provider](#external-ai--llm-provider)
- [Key Data Structures](#key-data-structures)
- [Main Flows](#main-flows)
  - [Wayfinder Flow](#wayfinder-flow)
  - [Home Screen Flow](#home-screen-flow)
  - [Event Logging Flow](#event-logging-flow)
- [Tech Stack](#tech-stack)
- [Quick Start](#quick-start)
- [Directory Structure](#directory-structure)
- [MVP Implementation Order](#mvp-implementation-order)
- [Documentation](#documentation)

---

## Concept Overview

**Goal:** Turn VideoLink Live into a **post-app experience layer**.

Instead of:
- Users tapping through menus and static pages

We want:
- Users to simply express **intent**:
  - "Start a live debate on student loans"
  - "Show me creators near me from Madison"
  - "Give me short clips about housing and credit"

And the system:
- Detects intent
- Queries context (who this user is)
- Plans what to show/do
- Returns a structured **ExperiencePlan** that the frontend renders

BrightRoot is that AI brain.

---

## High-Level Architecture

Logical components:

1. **Client UI (Frontend)**
2. **API Gateway / Backend For Frontend (BFF)**
3. **BrightRoot Orchestrator (AI Brain)**
4. **Context & Profile Service**
5. **Content & Live Engine**
6. **Events & Analytics Pipeline**
7. **External AI / LLM Provider** (e.g., OpenAI, etc.)

The general flow:

```
Client UI → API Gateway → (BrightRoot + Context + Content) → API Gateway → Client UI
```

With **Events** flowing into Analytics and then back into Context for personalization.

---

## Core Components

### Client UI

**Responsibilities:**

- Render:
  - Wayfinder Bar
  - Dynamic Home
  - Room View
  - Video Feed
- Send user commands and requests to the API Gateway
- Render UI based on **ExperiencePlan JSON**
- Emit user events (view, join, like, skip, search, etc.)

**Endpoints used (examples):**

- `POST /api/experience/wayfinder`
- `GET  /api/experience/home`
- `POST /api/live/create`
- `GET  /api/live/rooms`
- `GET  /api/videos/feed`

---

### API Gateway / BFF

**Responsibilities:**

- Acts as the **single entry point** for the frontend
- Handles:
  - Authentication
  - Routing
  - Aggregating data from multiple services into one response
- Forwards:
  - Experience requests to BrightRoot
  - Context requests to Context & Profile
  - Content requests to Content & Live Engine
  - Events to Events & Analytics

**Typical responsibilities per endpoint:**

- `/api/experience/wayfinder`
  - Validate user
  - Fetch `contextSnapshot` from Context & Profile
  - Call BrightRoot with user input + context
  - Return `experiencePlan` to Client UI

- `/api/experience/home`
  - Similar to above but with mode = `home`

---

### BrightRoot Orchestrator

**The "brain" of the system.**

**Responsibilities:**

- Interpret user input → **intent**
- Combine:
  - Intent
  - User context
  - Platform state (optional summaries from Content & Live)
- Produce **ExperiencePlan JSON**:
  - Defines what sections appear on screen
  - Defines CTAs (e.g., "Start Now", "Join Room")
  - Defines data sources (e.g., "rooms_nearby", "personalized_clips")

**Internal modules (logical):**

- `IntentDetection`
- `ContextFetcher`
- `Planner`
- `ExperiencePlanRenderer`

**External dependency:**

- Calls out to an **LLM / AI Provider** for natural language understanding and planning.

---

### Context & Profile Service

**Responsibilities:**

- Store and serve:
  - User base info (id, role, status)
  - Preferences (topics, languages, content length preference, etc.)
  - Stats (watch minutes, live joins, content created, followers)
- Expose a `contextSnapshot(userId)` used by BrightRoot

**Example models (simplified):**

- `User`
- `UserPreferences`
- `UserStats`

---

### Content & Live Engine

**Responsibilities:**

- Video management:
  - Metadata for short/long videos
- Live rooms:
  - Room creation
  - Room status (scheduled/live/ended)
  - Participants and roles

**Example models:**

- `Video`
- `Room`
- `RoomParticipant`

**Provides APIs for:**

- Creating rooms
- Listing rooms (e.g., nearby, trending, for-you)
- Fetching video feeds (for-you, topic-based, trending)

---

### Events & Analytics Pipeline

**Responsibilities:**

- Receive events from:
  - API Gateway (user events)
  - Content & Live Engine (system events)
- Store events in:
  - Hot storage (for quick personalization)
  - Cold storage (for historical analytics)
- Aggregate statistics and push summary back into:
  - `UserStats`
  - `UserPreferences` (over time)

---

### External AI / LLM Provider

**Responsibilities:**

- Provide:
  - Natural-language understanding
  - Intent extraction
  - Optionally: assistance with planning (which sections to show, text suggestions, etc.)

Used exclusively by **BrightRoot**, not directly by frontend.

---

## Key Data Structures

### ExperiencePlan

The **core object** that drives the dynamic UI.

```json
{
  "layoutType": "home",
  "sections": [
    {
      "id": "hero_live",
      "type": "live_room_highlight",
      "title": "Start a live debate on student loans?",
      "cta": {
        "label": "Start Now",
        "action": {
          "type": "start_live",
          "topic": "student loans",
          "mode": "debate"
        }
      }
    },
    {
      "id": "nearby_rooms",
      "type": "room_list",
      "title": "Live rooms near you",
      "dataSource": {
        "type": "rooms_nearby",
        "limit": 10
      }
    },
    {
      "id": "for_you_clips",
      "type": "video_feed",
      "title": "Short clips for you",
      "dataSource": {
        "type": "personalized_clips",
        "limit": 20
      }
    }
  ]
}
```

The frontend **does not need business logic**—it just needs to know how to render `section.type` and how to execute `section.cta.action`.

---

## Main Flows

### Wayfinder Flow

1. User types a command into the Wayfinder Bar.
2. Client UI sends `POST /api/experience/wayfinder` with:
   - `userId`
   - `inputText`
   - optional device/location info
3. API Gateway:
   - Authenticates
   - Requests `contextSnapshot(userId)` from Context & Profile
   - Forwards `{ inputText, userId, contextSnapshot }` to BrightRoot
4. BrightRoot:
   - Uses LLM to detect intent
   - Chooses sections and CTAs (Planner)
   - Returns `experiencePlan` to API Gateway
5. API Gateway returns `experiencePlan` to Client UI.
6. Client UI updates the screen accordingly.
7. If user taps a CTA (e.g., "Start Now"):
   - Client calls e.g. `POST /api/live/create`
   - API Gateway calls Content & Live Engine
   - UI navigates to the new Room View.

---

### Home Screen Flow

1. Client UI calls `GET /api/experience/home?userId=...`.
2. API Gateway fetches `contextSnapshot` from Context & Profile.
3. API Gateway calls BrightRoot: `{ mode: "home", userId, contextSnapshot }`.
4. BrightRoot returns an `experiencePlan` tailored for that user:
   - Viewer-heavy layout vs Creator-heavy layout.
5. API Gateway returns `experiencePlan` to Client UI.
6. Client UI renders dynamic sections.

---

### Event Logging Flow

1. User joins a room, watches a video, etc.
2. Client UI sends an event payload to API Gateway (or attaches to existing calls).
3. API Gateway forwards events to Events & Analytics.
4. Analytics aggregates data and periodically updates:
   - `UserStats`
   - `UserPreferences`
5. Future ExperiencePlans become more personalized.

---

## Tech Stack

**Frontend:**
- React (web) + TypeScript
- Tailwind CSS
- Vite

**Backend Services:**
- NestJS (TypeScript)
- PostgreSQL 16
- Redis 7

**AI/LLM:**
- OpenAI GPT-4 (for BrightRoot intent detection & planning)

**Infrastructure:**
- Docker + Docker Compose (development)
- Kubernetes (production)
- GitHub Actions (CI/CD)

---

## Quick Start

### Prerequisites

- Node.js ≥ 18
- Docker + Docker Compose
- Git

### Installation

```bash
# Clone the repository
git clone https://github.com/your-org/videolink-live.git
cd videolink-live

# Install dependencies
npm install

# Start all services
docker-compose up -d
```

### Access Services

| Service | URL | Description |
|---------|-----|-------------|
| Frontend | http://localhost:3000 | React application |
| API Gateway | http://localhost:4000 | Main API |
| API Docs | http://localhost:4000/docs | Swagger UI |
| BrightRoot | http://localhost:4100 | AI orchestration |
| Context/Profile | http://localhost:4200 | User service |
| Content/Live | http://localhost:4300 | Content service |
| Analytics | http://localhost:4400 | Analytics service |

For detailed setup instructions, see [Development Setup Guide](./docs/setup.md).

---

## Directory Structure

```
videolink-live/
├── apps/
│   ├── frontend/              # React UI
│   └── api-gateway/           # NestJS API Gateway
├── services/
│   ├── brightroot/            # NestJS (AI orchestration)
│   ├── context-profile/       # NestJS (users, preferences)
│   ├── content-live/          # NestJS (rooms, videos)
│   └── analytics/             # NestJS (events)
├── packages/
│   └── shared-types/          # TypeScript interfaces
├── docker/
│   ├── postgres/
│   └── redis/
├── docker-compose.yml
└── README.md
```

---

## MVP Implementation Order

1. **Auth + basic User model**
   - Implement basic registration/login and `User` table

2. **Context & Profile service (v1)**
   - `UserPreferences` and `UserStats` schemas
   - `GET /internal/context/snapshot?userId=...`

3. **Content & Live Engine (v1)**
   - Minimal `Video`, `Room`, `RoomParticipant` models
   - Endpoints:
     - `POST /internal/live/create`
     - `GET /internal/live/rooms`
     - `GET /internal/videos/feed`

4. **API Gateway / BFF**
   - User auth middleware
   - Public endpoints:
     - `GET /api/experience/home`
     - `POST /api/experience/wayfinder`
     - Proxies for live/video endpoints

5. **BrightRoot Orchestrator (v1)**
   - One endpoint:
     - `POST /internal/brightroot/plan`
   - Rule-based + LLM-based intent detection
   - Returns a basic `experiencePlan`

6. **Events & Analytics (v1)**
   - Simple `events` table
   - Store events from API Gateway

7. **Frontend wiring**
   - Implement Wayfinder Bar
   - Implement Dynamic Home using `experiencePlan.sections`
   - Implement Room View + Video Feed

---

## Documentation

Comprehensive documentation is available in the `/docs` folder:

- [Development Setup Guide](./docs/setup.md)
- [Architecture Overview](./docs/architecture.md)
- [API Documentation](./docs/api.md)
- [BrightRoot System](./docs/brightroot.md)
- [Testing Guide](./docs/testing.md)
- [Deployment Guide](./docs/deployment.md)

---

## API Documentation

Interactive API documentation is available at:
- API Gateway: http://localhost:4000/docs
- BrightRoot: http://localhost:4100/docs

---

## Contributing

We welcome contributions! Please see [CONTRIBUTING.md](./CONTRIBUTING.md) for guidelines.

---

## Testing

```bash
# Run all tests
npm test

# Run tests for specific service
npm test --workspace=services/brightroot

# Run with coverage
npm run test:cov

# Run e2e tests
npm run test:e2e
```

---

## Deployment

For production deployment instructions, see [Deployment Guide](./docs/deployment.md).

Quick deploy to production:

```bash
# Build all images
docker-compose -f docker-compose.prod.yml build

# Deploy to Kubernetes
kubectl apply -f k8s/
```

---

## License

This project is licensed under the MIT License - see the [LICENSE](./LICENSE) file for details.

---

## Support

- **Documentation:** [/docs](./docs)
- **Issues:** [GitHub Issues](https://github.com/your-org/videolink-live/issues)
- **Discord:** [Join our community](https://discord.gg/videolink-live)
- **Email:** support@videolink.live

---

## Roadmap

### Phase 1: MVP (Current)
- ✅ Core architecture defined
- ✅ BrightRoot orchestrator
- ✅ Basic intent detection
- ✅ Dynamic home screen
- ✅ Wayfinder input

### Phase 2: Enhanced Personalization
- [ ] Advanced user profiling
- [ ] Real-time recommendations
- [ ] A/B testing framework
- [ ] Analytics dashboard

### Phase 3: Scale & Optimize
- [ ] Multi-region deployment
- [ ] Advanced caching strategies
- [ ] Real-time video streaming
- [ ] Mobile apps (iOS/Android)

---

## Acknowledgments

Built with ❤️ by the VideoLink Live team.

Special thanks to:
- OpenAI for GPT-4 API
- NestJS community
- React community
- All our contributors

---

**BrightRoot is the future of adaptive, AI-driven user experiences.**

PRs welcome. Let's build the post-app era together.
