# 📄 User Flow Diagrams

**VideoLink Live User Journeys**

---

## Overview

This document maps out key user flows from entry to conversion.

---

## Flow 1: Signup → Wayfinder → Live → Follow

### Complete Journey

```
[Landing Page]
      ↓
   User clicks "Join Early Access"
      ↓
[Signup Screen]
   ├─ Email/Password
   ├─ OAuth (Google/Apple)
   └─ Terms checkbox
      ↓
   Submit
      ↓
[Onboarding - Step 1]
   "What interests you?"
   ☐ Housing
   ☐ Credit
   ☐ Business
   ☐ Health
   ☐ Technology
   [Multiple select]
      ↓
[Onboarding - Step 2]
   "What brings you here?"
   ○ I want to watch (Viewer)
   ○ I want to create (Creator)
   ○ Both
      ↓
   Submit
      ↓
[Welcome / Wayfinder]
   "Welcome! What do you want to discover?"
   [Text input: "I want to..."]
      ↓
   User types: "Find live rooms about housing near me"
      ↓
   Submit
      ↓
[API Call]
   Frontend → API Gateway
   → Context Service (get user context)
   → BrightRoot (classify intent + generate plan)
   → Content Service (fetch data)
      ↓
[Wayfinder Result]
   Intent: explore (housing, nearby)
   Layout: wayfinder_result
   Sections:
   ├─ Hero Live Room (featured)
   ├─ Nearby Rooms (carousel)
   ├─ Housing Clips (grid)
   └─ "Start Your Own Room" CTA
      ↓
   User taps a Live Room card
      ↓
[Live Room - Viewer Mode]
   ┌─────────────────────────┐
   │ [Video Stream]          │
   │                         │
   └─────────────────────────┘
   Host: @username
   👁 234 watching
   
   [Live Chat]
   User1: Great info!
   User2: Thanks for this 🙏
   
   [Follow] [Share] [Tip]
      ↓
   User taps [Follow]
      ↓
[API Call]
   POST /api/context/follow
   { user_id, host_id }
      ↓
[Context Updated]
   Context Service marks host as followed
      ↓
[Toast Notification]
   "Now following @username"
      ↓
[Future Impact]
   Next time user opens app:
   → BrightRoot receives updated context
   → Higher priority for this creator's rooms
   → "Creators You Follow" section shown
```

---

## Flow 2: Creator Onboarding

```
[User selects "Creator" role]
      ↓
[Creator Onboarding - Step 1]
   "What will you create?"
   ☐ Live discussions
   ☐ Tutorials
   ☐ Q&A sessions
   ☐ Events
      ↓
[Creator Onboarding - Step 2]
   "Choose your topics"
   [Same topic selection as viewer]
      ↓
[Creator Dashboard - First Visit]
   Empty state with guide:
   "Start your first live room"
   [Create Room] button
      ↓
   User clicks [Create Room]
      ↓
[Room Setup]
   ┌─────────────────────────┐
   │ Title: [___________]    │
   │ Description: [______]   │
   │ Category: [Housing ▾]   │
   │ Tags: [__] [__] [__]    │
   │                         │
   │ Privacy:                │
   │ ○ Public                │
   │ ○ Community Only        │
   │ ○ Private (invite)      │
   │                         │
   │ [Cancel] [Go Live]      │
   └─────────────────────────┘
      ↓
   Submit
      ↓
[API Call]
   POST /api/content/rooms
   Returns: room_id, stream_url, stream_key
      ↓
[Live Room - Creator Mode]
   ┌─────────────────────────┐
   │ [Your Video]            │
   │ [Camera/Mic controls]   │
   └─────────────────────────┘
   
   Stats bar:
   👁 12 watching | ⏱ 5:23 
   
   [Chat] [Invite] [End]
      ↓
   Creator clicks [End]
      ↓
[End Stream Confirmation]
   "End your live stream?"
   [Cancel] [End Stream]
      ↓
[Stream Summary]
   Your stream stats:
   👁 47 viewers
   ⏱ 23 minutes
   💬 89 messages
   ➕ 12 new followers
   
   [View Full Stats] [Share Recording]
      ↓
[Creator Dashboard]
   Now shows first stream data
```

---

## Flow 3: Adaptive Home Experience

```
[User Opens App]
      ↓
[Check Auth State]
   ├─ Not logged in → Landing Page
   └─ Logged in → Continue
      ↓
[API Call]
   GET /api/experience/home
   { user_id, device, location }
      ↓
[BrightRoot Processing]
   1. Fetch Context:
      - User preferences
      - Follow list
      - Recent activity
      - Location
      - Time of day
   
   2. Generate Intent:
      - Inferred: "explore" (no explicit input)
      - Context-aware
   
   3. Generate ExperiencePlan:
      - Select sections based on context
      - Priority order
      - Personalization
      ↓
[ExperiencePlan Returned]
   Intent: explore
   Sections:
   1. creators_you_follow (priority 1)
   2. nearby_rooms (priority 2)
   3. recommended_for_you (priority 3)
   4. trending_topics (priority 4)
      ↓
[Frontend Renders]
   For each section:
   ├─ Fetch data from data_source
   ├─ Apply display_config
   └─ Render component
      ↓
[Home Screen]
   ┌─────────────────────────┐
   │ Creators You Follow     │
   │ [Room] [Room] [Room] →  │
   ├─────────────────────────┤
   │ Nearby Right Now        │
   │ [Room] [Room]           │
   ├─────────────────────────┤
   │ Recommended for You     │
   │ [Featured Room]         │
   ├─────────────────────────┤
   │ Trending Topics         │
   │ [Housing][Tech][Health] │
   └─────────────────────────┘
      ↓
   User interacts (views room, follows creator, etc.)
      ↓
[Activity Logged]
   POST /api/context/activity
      ↓
[Future Personalization]
   Next home refresh considers new activity
```

---

## Flow 4: Search & Discovery

```
[User on Home]
      ↓
   Taps Search icon
      ↓
[Search Screen]
   [Search input]
   
   Recent searches:
   - housing near me
   - tech talks
   
   Trending:
   - AI developments
   - Housing market
      ↓
   User types: "real estate investing"
      ↓
   [Debounced API Call - 300ms]
      ↓
[Search Suggestions]
   Dropdown shows:
   - real estate investing
   - real estate investing for beginners
   - real estate investment trusts
      ↓
   User selects or hits Enter
      ↓
[API Call]
   POST /api/experience/search
   { query: "real estate investing", user_id }
      ↓
[BrightRoot Processing]
   Intent: search
   Query analysis:
   - Topic: real estate
   - Intent: learning/information
   
   ExperiencePlan:
   - search_results (primary)
   - related_topics
   - expert_creators
      ↓
[Search Results]
   ┌─────────────────────────┐
   │ Live Now (2)            │
   │ [Room] [Room]           │
   ├─────────────────────────┤
   │ Top Clips (8)           │
   │ [Clip] [Clip] [Clip]    │
   ├─────────────────────────┤
   │ Expert Creators (5)     │
   │ [Creator] [Creator]     │
   ├─────────────────────────┤
   │ Related Topics          │
   │ [REITs][Flipping][...]  │
   └─────────────────────────┘
      ↓
   User taps a result → Relevant detail page
```

---

## Flow 5: Profile & Settings

```
[User taps Profile icon]
      ↓
[Profile Screen]
   ┌─────────────────────────┐
   │   [Avatar]              │
   │   @username             │
   │   Display Name          │
   │                         │
   │ 1.2k     345     89     │
   │Followers Following Rooms│
   │                         │
   │ [Edit Profile]          │
   ├─────────────────────────┤
   │ Recent Activity         │
   │ [Activity items...]     │
   └─────────────────────────┘
      ↓
   User taps [Edit Profile]
      ↓
[Edit Profile]
   Display Name: [_______]
   Bio: [____________]
   Location: [_______]
   Website: [_______]
   
   Interests:
   ☑ Housing
   ☑ Technology
   ☐ Health
   
   [Save Changes]
      ↓
   Submit
      ↓
[API Call]
   PUT /api/auth/profile
   { display_name, bio, location, interests }
      ↓
[Context Service Updated]
   Preferences refreshed
      ↓
[Toast]
   "Profile updated"
      ↓
[Return to Profile]
   Shows updated info
```

---

## Flow 6: Notification → Action

```
[User receives notification]
   "@creator is live now!"
      ↓
   User taps notification
      ↓
[App Opens]
   Deep link: /room/{room_id}
      ↓
[Check Auth]
   ├─ Logged in → Continue
   └─ Not logged in → Login → Continue
      ↓
[Fetch Room Details]
   GET /api/content/rooms/{room_id}
      ↓
[Live Room - Viewer Mode]
   Auto-join stream
   Show chat
   
   Since user arrived via notification:
   - Track source: "notification"
   - Log engagement
   - May influence future notifications
```

---

## Flow 7: Error Recovery

```
[User on any screen]
      ↓
[API Call Fails]
   Network error / Server error
      ↓
[Error Handling]
   ├─ Critical error (auth, payment)
   │  → Show modal
   │  → "Something went wrong"
   │  → [Retry] [Contact Support]
   │
   ├─ Non-critical (feed load)
   │  → Show inline error
   │  → Keep existing content
   │  → [Retry] button
   │
   └─ Timeout
      → Show skeleton loader
      → Auto-retry (max 3 times)
      → Then show error
      ↓
[User taps Retry]
      ↓
[Re-attempt API Call]
   ├─ Success → Continue normally
   └─ Fail again → Show support contact
```

---

## ASCII Flow Diagram: Complete User Journey

```
                    [Landing Page]
                           |
              ┌────────────┴────────────┐
              ↓                         ↓
          [Signup]                  [Login]
              |
              ↓
        [Onboarding]
         - Interests
         - Role selection
              |
              ↓
        [Wayfinder]
         "What do you want?"
              |
              ↓
    ┌─────────┴─────────┐
    ↓                   ↓
[Wayfinder        [Adaptive Home]
 Result]                |
    |                   |
    └─────────┬─────────┘
              ↓
    [Browse / Discover]
              |
       ┌──────┼──────┐
       ↓      ↓      ↓
    [Room] [Clip] [Profile]
       |      |      |
       └──────┼──────┘
              ↓
         [Engage]
      - Follow
      - Comment
      - Share
              |
              ↓
    [Context Updated]
              |
              ↓
   [Future Personalization]
```

---

## Decision Points

### 1. Intent Classification
```
User Input → BrightRoot
    |
    ├─ Confidence > 0.7 → Generate plan
    |
    └─ Confidence < 0.7 → Ask clarification
           "Did you mean..."
           [Option A] [Option B] [Option C]
```

### 2. Content Availability
```
ExperiencePlan Section
    |
    ├─ Data available → Render section
    |
    └─ No data → Skip section or show empty state
```

### 3. User State
```
API Call
    |
    ├─ Authenticated → Personalized experience
    |
    └─ Anonymous → Generic experience
           + CTA to sign up
```

---

## Conversion Funnels

### Viewer Conversion
```
Landing → Signup → Wayfinder → Room View → Follow
  100%     60%       95%          80%         40%
```

### Creator Conversion
```
Signup → Creator Role → First Room → Recurring Streams
  100%        30%            60%           25%
```

### Engagement Loop
```
Home → Discover → Engage → Context Updated → Better Home
  ↑                                              |
  └──────────────────────────────────────────────┘
```

---

*These flows guide implementation and ensure cohesive user experience.*

**Version 1.0 | 2025**