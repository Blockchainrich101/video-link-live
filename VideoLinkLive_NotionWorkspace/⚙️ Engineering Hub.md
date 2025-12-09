# ⚙️ Engineering Hub

## Overview

Central hub for all engineering documentation, architecture, APIs, and technical resources.

---

## Architecture Overview

### System Diagram

```
┌──────────────────────────────────────────────────┐
│                  Frontend                        │
│  (React + Adaptive UI Renderer)                  │
└────────────────┬─────────────────────────────────┘
                 │
                 │ HTTPS/WSS
                 │
┌────────────────▼─────────────────────────────────┐
│            API Gateway                           │
│  - Request routing                               │
│  - Authentication                                │
│  - Rate limiting                                 │
│  - Data aggregation                              │
└──┬────────┬──────────┬───────────┬──────────────┘
   │        │          │           │
   ▼        ▼          ▼           ▼
┌──────┐ ┌────────┐ ┌─────────┐ ┌──────────┐
│Context│ │Bright- │ │ Content │ │  Auth    │
│Service│ │  Root  │ │   & Live│ │ Service  │
│       │ │ Service│ │ Service │ │          │
└───┬───┘ └───┬────┘ └────┬────┘ └────┬─────┘
    │         │           │           │
    └─────────┴───────────┴───────────┘
                  │
              ┌───▼────┐
              │MongoDB │
              │Database│
              └────────┘
```

---

## Microservices Architecture

### 1. API Gateway
**Port:** 8000
**Tech:** FastAPI

**Responsibilities:**
- Route requests to appropriate services
- Aggregate data from multiple services
- Handle authentication/authorization
- Rate limiting and throttling
- Request/response transformation

### 2. Context/Profile Service
**Port:** 8001
**Tech:** FastAPI + MongoDB

**Responsibilities:**
- User profile management
- Context snapshot generation
- Behavioral tracking
- Preferences storage
- Activity logging

### 3. BrightRoot Service
**Port:** 8002
**Tech:** FastAPI + LLM Integration

**Responsibilities:**
- Intent classification
- ExperiencePlan generation
- Prompt management
- LLM orchestration
- JSON validation

### 4. Content & Live Service
**Port:** 8003
**Tech:** FastAPI + MongoDB + WebSocket

**Responsibilities:**
- Room management
- Live streaming coordination
- Clip storage and retrieval
- Creator stats aggregation
- Content discovery

### 5. Auth Service
**Port:** 8004
**Tech:** FastAPI + JWT

**Responsibilities:**
- User registration/login
- Token generation/validation
- OAuth integration
- Session management

---

## Technology Stack

### Backend
- **Framework:** FastAPI (Python 3.11+)
- **Database:** MongoDB
- **Caching:** Redis
- **WebSockets:** FastAPI WebSocket
- **Task Queue:** Celery + Redis
- **AI:** OpenAI GPT-5, Anthropic Claude

### Frontend
- **Framework:** React 18+
- **State Management:** Redux Toolkit
- **Routing:** React Router v6
- **Styling:** Tailwind CSS
- **API Client:** Axios
- **WebSocket:** socket.io-client

### Infrastructure
- **Container:** Docker
- **Orchestration:** Kubernetes
- **CI/CD:** GitHub Actions
- **Monitoring:** Datadog
- **Logging:** ELK Stack

### Video Streaming
- **Protocol:** WebRTC
- **Media Server:** Janus Gateway
- **CDN:** Cloudflare Stream

---

## Database Schema

### Collections

#### users
```javascript
{
  _id: ObjectId,
  username: String (unique),
  email: String (unique),
  display_name: String,
  user_type: String (explorer|member|creator|host),
  location: {
    city: String,
    country: String,
    lat: Number,
    lng: Number
  },
  preferences: Object,
  joined_communities: [ObjectId],
  following: [ObjectId],
  created_at: Date,
  updated_at: Date
}
```

#### rooms
```javascript
{
  _id: ObjectId,
  title: String,
  description: String,
  host_id: ObjectId,
  is_live: Boolean,
  viewer_count: Number,
  category: String,
  tags: [String],
  location: Object,
  started_at: Date,
  ended_at: Date,
  stream_url: String
}
```

#### creator_stats
```javascript
{
  _id: ObjectId,
  creator_id: ObjectId,
  total_views: Number,
  total_watch_time_minutes: Number,
  follower_count: Number,
  average_concurrent_viewers: Number,
  engagement_rate: Number,
  content_count: Number,
  updated_at: Date
}
```

#### experience_plans
```javascript
{
  _id: ObjectId,
  user_id: ObjectId,
  intent: Object,
  sections: [Object],
  context_snapshot: Object,
  metadata: Object,
  created_at: Date,
  ttl: Date (5 min TTL index)
}
```

---

## Deployment Architecture

### Environments

#### Production
- **Domain:** app.videolinklive.com
- **API:** api.videolinklive.com
- **Database:** Prod MongoDB cluster (3 nodes)
- **Redis:** Prod cluster (2 nodes)
- **Scale:** Auto-scaling 2-10 pods per service

#### Staging
- **Domain:** staging.videolinklive.com
- **API:** api-staging.videolinklive.com
- **Database:** Staging MongoDB (1 node)
- **Redis:** Staging instance
- **Scale:** Fixed 1-2 pods per service

#### Development
- **Local:** localhost:3000 (frontend), localhost:8000 (API)
- **Database:** Local MongoDB or staging
- **Redis:** Local instance

---

## API Documentation

See: [[🗂 API Endpoints]] database for complete endpoint reference

---

## Security

### Authentication
- JWT tokens (15 min expiry)
- Refresh tokens (7 day expiry)
- Secure httpOnly cookies

### Authorization
- Role-based access control (RBAC)
- Resource-level permissions
- Rate limiting per user

### Data Protection
- Encryption at rest (MongoDB)
- TLS 1.3 in transit
- PII data encrypted
- GDPR compliant

---

## Development Guidelines

### Code Style
- Python: Black formatter, Flake8 linter
- JavaScript: Prettier, ESLint
- Git: Conventional commits

### Testing
- Unit test coverage > 80%
- Integration tests for all APIs
- E2E tests for critical flows

### PR Process
1. Create feature branch
2. Write tests
3. Pass CI checks
4. Code review (2 approvers)
5. Merge to main
6. Auto-deploy to staging

---

*See subpages for detailed service documentation and API reference*
