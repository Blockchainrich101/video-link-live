# 📄 Platform Glossary

## Core Concepts

### ExperiencePlan
**Definition:** A structured JSON document that defines a personalized user interface.

**Purpose:** Bridges AI understanding and UI rendering.

**Contains:**
- Intent analysis
- Section selection
- Layout configuration
- Data sources
- Context snapshot

**Example Use:**
BrightRoot generates an ExperiencePlan → Frontend renders it → User sees personalized interface

---

### Intent
**Definition:** The user's goal or purpose when using the platform.

**Categories:**
- **Explore** - Discovering new content
- **Creator Tools** - Managing content/analytics
- **Social** - Connecting with others
- **Event** - Attending or hosting events
- **Search** - Finding specific content

**Properties:**
- Category
- Confidence (0.0-1.0)
- User input
- Interpreted goal

---

### Section
**Definition:** A self-contained UI component that displays specific content.

**Examples:**
- `nearby_rooms` - Shows live rooms near user
- `creator_stats` - Displays analytics
- `trending_rooms` - Shows popular content

**Properties:**
- Type
- Priority
- Data source
- Display configuration
- Content

---

### DataSource
**Definition:** The API endpoint or service that provides data for a section.

**Format:** `service.endpoint` or full URL

**Examples:**
- `content.rooms_nearby`
- `content.trending_rooms`
- `context.user_preferences`
- `stats.creator_analytics`

---

### ContextSnapshot
**Definition:** A point-in-time capture of user context used for personalization.

**Includes:**
- User ID
- Location
- Time of day
- Device type
- Recent activity
- Preferences
- Session data

**Purpose:** Enables BrightRoot to make context-aware decisions.

---

### CreatorStats
**Definition:** Aggregated analytics data for content creators.

**Metrics:**
- Total views
- Watch time
- Follower count
- Engagement rate
- Concurrent viewers
- Content count
- Revenue (if applicable)

---

## BrightRoot Terms

### Adaptive Experience Engine
**Definition:** The AI system that generates personalized experiences.

**Alternate Name:** BrightRoot

**Key Functions:**
- Intent understanding
- Experience generation
- Context analysis
- Section selection
- Real-time adaptation

---

### Intent Classifier
**Component of BrightRoot that determines user intent from input.**

**Process:**
1. Receives user input
2. Analyzes context
3. Classifies into category
4. Assigns confidence score
5. Returns structured intent

---

### Experience Generator
**Component that creates ExperiencePlans from intent + context.**

**Process:**
1. Receives intent + context
2. Selects appropriate sections
3. Orders by priority
4. Configures layouts
5. Specifies data sources
6. Returns validated ExperiencePlan

---

### Section Registry
**Database of available section types and their configurations.**

**Contains:**
- Section type definitions
- Required data sources
- Layout options
- Use cases
- Constraints

---

## Platform Features

### Wayfinder
**Definition:** The intelligent entry point that asks "What brings you here?"

**Purpose:** Replaces traditional static home screen with adaptive experience.

**Flow:**
User input → Intent classification → Experience generation → Personalized home

---

### Live Room
**Definition:** A real-time video streaming space.

**Types:**
- Public - Open to anyone
- Private - Invite-only
- Community - For community members
- Event - For scheduled events

**Features:**
- Video streaming
- Live chat
- Reactions
- Viewer list
- Moderation

---

### Community
**Definition:** A group of users with shared interests.

**Features:**
- Member list
- Shared rooms
- Community feed
- Events
- Moderation

---

### Clip
**Definition:** A short video excerpt from a live stream.

**Properties:**
- Duration (typically 15-60 seconds)
- Source stream
- Timestamp
- Creator
- Tags

---

## User Types

### Explorer
**Definition:** User discovering content with no specific goal.

**Behavior:**
- Browses frequently
- Low commitment
- High curiosity
- Needs guidance

**Optimized Sections:**
- nearby_rooms
- trending_rooms
- topic_carousel

---

### Community Member
**Definition:** User engaged with specific communities.

**Behavior:**
- Regular visitor
- Social connections
- Community engagement
- Loyalty to creators/communities

**Optimized Sections:**
- community_feed
- friend_activity
- scheduled_events

---

### Creator
**Definition:** User who produces content.

**Goals:**
- Grow audience
- Monitor analytics
- Optimize content
- Monetize (future)

**Optimized Sections:**
- creator_stats
- audience_insights
- content_performance
- growth_tools

---

### Event Host
**Definition:** User organizing live events.

**Goals:**
- Promote events
- Manage attendance
- Engage audience
- Measure success

**Optimized Sections:**
- scheduled_events
- audience_insights
- live_now_bar

---

## Technical Terms

### JSON Schema Validation
**Process of ensuring ExperiencePlans conform to specification.**

**Validates:**
- Required fields present
- Correct data types
- Valid enum values
- Logical consistency

---
### Retry Logic
**System for handling AI generation failures.**

**Strategy:**
1. Initial attempt
2. Retry with modified prompt (if failed)
3. Retry with fallback model (if failed)
4. Return default experience (if all failed)

---

### Fallback Experience
**Default experience shown when BrightRoot fails.**

**Contains:**
- Explore intent
- Standard section set
- Generic content
- No personalization

---

### Context Aggregator
**Service that collects user context data.**

**Sources:**
- User profile
- Location services
- Device info
- Activity logs
- Preferences

---

*This glossary is maintained by the product team. Suggest additions via Product Overview page.*