# 📄 Product Spec - Master Specification

## Overview

This document contains the complete technical specification for VideoLink Live and BrightRoot.

---

## ExperiencePlan Schema

```json
{
  "intent": {
    "category": "explore | creator_tools | social | event | search",
    "confidence": 0.0-1.0,
    "user_input": "string",
    "interpreted_goal": "string"
  },
  "sections": [
    {
      "id": "unique-section-id",
      "type": "section_type_name",
      "priority": 1-10,
      "data_source": "api_endpoint",
      "display_config": {
        "layout": "grid | list | carousel | stack",
        "columns": 1-4,
        "card_style": "compact | standard | featured"
      },
      "content": {}
    }
  ],
  "context_snapshot": {
    "user_id": "string",
    "location": "geo_data",
    "time_of_day": "morning | afternoon | evening | night",
    "device": "mobile | desktop | tablet",
    "recent_activity": []
  }
}
```

---

## Section Types (20+)

### Discovery Sections
1. **nearby_rooms** - Live rooms near user's location
2. **trending_rooms** - Popular rooms right now
3. **recommended_rooms** - Personalized recommendations
4. **scheduled_events** - Upcoming live events
5. **community_feed** - Content from joined communities

### Content Sections
6. **clips_grid** - Video clip collection
7. **creator_spotlight** - Featured creators
8. **topic_carousel** - Content by topic
9. **live_now_bar** - Currently live indicator
10. **search_results** - Search result display

### Creator Sections
11. **creator_stats** - Analytics dashboard
12. **audience_insights** - Viewer demographics
13. **content_performance** - Content metrics
14. **monetization_overview** - Revenue data
15. **growth_tools** - Creator growth features

### Social Sections
16. **inbox_preview** - Message inbox
17. **notifications_feed** - Activity notifications
18. **friend_activity** - What friends are watching
19. **collaboration_requests** - Creator collaborations
20. **community_highlights** - Top community posts

### Action Sections
21. **quick_actions** - Common action buttons
22. **onboarding_steps** - New user guidance
23. **settings_shortcuts** - Quick settings access

---

## User Types

### Explorer
**Characteristics:**
- New to platform or browsing
- High curiosity, low commitment
- Needs discovery and onboarding

**Default Sections:**
- nearby_rooms
- trending_rooms
- topic_carousel
- quick_actions

### Community Member
**Characteristics:**
- Engaged with specific communities
- Regular visitor
- Social connections established

**Default Sections:**
- community_feed
- friend_activity
- inbox_preview
- scheduled_events

### Creator
**Characteristics:**
- Produces content
- Monitors analytics
- Grows audience

**Default Sections:**
- creator_stats
- audience_insights
- content_performance
- growth_tools

### Event Host
**Characteristics:**
- Runs live events
- Manages audiences
- Promotes events

**Default Sections:**
- scheduled_events
- audience_insights
- live_now_bar
- collaboration_requests

---

## Feature Descriptions

### Wayfinder
**Purpose:** Intelligent entry point

**Flow:**
1. User lands on app
2. Sees "What brings you here today?"
3. Enters intent (text or voice)
4. BrightRoot generates personalized home
5. User sees custom interface

**Inputs:**
- Text input
- Voice input (future)
- Context data (location, time, device)

**Outputs:**
- ExperiencePlan JSON
- Rendered home screen

### Adaptive Home
**Purpose:** Personalized main feed

**Behavior:**
- Changes per user
- Adapts to time of day
- Responds to user activity
- Optimizes for engagement

**Section Selection:**
- Minimum 3 sections
- Maximum 7 sections
- Priority-ordered
- Context-aware

### Creator Dashboard
**Purpose:** Analytics and tools for creators

**Key Metrics:**
- Total views
- Watch time
- Audience growth
- Engagement rate
- Revenue (if applicable)

**Features:**
- Real-time stats
- Historical trends
- Audience demographics
- Content performance
- Growth recommendations

### Live Rooms
**Purpose:** Real-time video spaces

**Features:**
- Video streaming
- Live chat
- Reactions
- Audience list
- Room settings
- Moderation tools

**Room Types:**
- Public rooms
- Private rooms
- Community rooms
- Event rooms

---

## Data Models

### User
```json
{
  "id": "uuid",
  "username": "string",
  "display_name": "string",
  "user_type": "explorer | member | creator | host",
  "preferences": {},
  "location": {},
  "joined_communities": [],
  "following": [],
  "created_at": "timestamp"
}
```

### Room
```json
{
  "id": "uuid",
  "title": "string",
  "description": "string",
  "host_id": "uuid",
  "is_live": "boolean",
  "viewer_count": "number",
  "category": "string",
  "location": {},
  "started_at": "timestamp"
}
```

### Creator Stats
```json
{
  "creator_id": "uuid",
  "total_views": "number",
  "total_watch_time_minutes": "number",
  "follower_count": "number",
  "average_concurrent_viewers": "number",
  "engagement_rate": "number",
  "content_count": "number"
}
```

---

## Business Rules

### Intent Classification
- Minimum confidence: 0.7
- Fallback: "explore" intent
- Disambiguation: prompt user if < 0.7

### Section Selection
- Must respect user preferences
- Must consider context
- Must maintain performance
- Must handle missing data

### Personalization
- Cold start: use location + time
- Warm users: use activity history
- Privacy: respect opt-outs
- Transparency: explain why

---

*Version 1.0 | Last Updated: 2025*