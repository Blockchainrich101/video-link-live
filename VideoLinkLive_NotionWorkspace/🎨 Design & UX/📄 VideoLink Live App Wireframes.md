# 📄 VideoLink Live App Wireframes

**Complete Platform UX Wireframes**

---

## Overview

This document provides complete wireframes for the entire VideoLink Live user-facing platform, covering all major screens and user modes.

**These wireframes are ready to hand off to designers for Figma/Webflow implementation.**

---

## 1. Wayfinder Screen (AI Intent Input)

**Purpose:** Main entry point for adaptive UI generation

**Key Features:**
- Large search/input bar (primary interaction)
- Voice input support
- Example prompts to guide users
- Suggested prompt cards (dynamically personalized)

```
+--------------------------------------------------------------------------------+
| LOGO (top-left)                                    PROFILE ICON (top-right)    |
|--------------------------------------------------------------------------------|
|                                                                                |
|                          [   WHAT DO YOU WANT TO SEE?   ]                      |
|                          [  (Search bar with mic icon)  ]                      |
|                                                                                |
|                          Placeholder examples:                                 |
|                          - "Find live rooms about credit near me"              |
|                          - "Show me trending clips on housing"                 |
|                          - "Creators talking about student loans"              |
|                                                                                |
|--------------------------------------------------------------------------------|
|                         [   SUGGESTED PROMPTS (Cards)   ]                      |
|  +---------------------+ +---------------------+ +---------------------------+ |
|  | Trending Topics     | | Popular Rooms       | | Personalized Prompts     | |
|  | [Housing] [Credit]  | | [Debates] [Q&A]     | | Based on your activity   | |
|  +---------------------+ +---------------------+ +---------------------------+ |
|                                                                                |
|--------------------------------------------------------------------------------|
|                            Footer: Navigation Bar                              |
|              [Home]   [Wayfinder - active]   [Create]   [Inbox]   [Profile]   |
+--------------------------------------------------------------------------------+
```

### Design Notes
- **Search bar:** 60-80px height, prominent, with subtle animation on focus
- **Mic icon:** Right side of search bar, indicates voice input
- **Suggested prompts:** 3 cards, horizontally scrollable on mobile
- **Card styling:** Background cards with icons, titles, subtitles
- **Focus state:** The "Google for conversations" experience

### Interactions
1. User taps search bar → Keyboard appears (or voice input)
2. User types → Real-time suggestions appear below
3. User selects suggestion or presses Enter → Navigate to Results
4. User taps suggested prompt card → Auto-fills search bar
5. User taps mic icon → Voice input modal

---

## 2. Adaptive Home Screen (ExperiencePlan Render)

**Purpose:** Dynamically generated personalized feed

**Key Features:**
- Hero live room (featured content)
- Nearby rooms (geolocation-based)
- Personalized clips
- Suggested creators
- Creator CTAs

```
+--------------------------------------------------------------------------------+
| TOP BAR:  VideoLink Live                               Search (small icon)     |
|--------------------------------------------------------------------------------|
|                             [ HERO LIVE ROOM ]                                 |
|                +--------------------------------------------------+            |
|                | Host: Alex D. • Topic: Housing Reform            |            |
|                | 120 people watching • Live now                   |            |
|                +--------------------------------------------------+            |
|--------------------------------------------------------------------------------|
|                             ROOMS NEAR YOU                                     |
|  +------------------------+  +------------------------+  +--------------------+|
|  | [Room Card]            |  | [Room Card]            |  | [Room Card]       ||
|  | Live • Madison, WI     |  | Live • Milwaukee, WI   |  | Live • Nearby     ||
|  +------------------------+  +------------------------+  +--------------------+|
|--------------------------------------------------------------------------------|
|                           PERSONALIZED CLIPS                                   |
|  +------------------+  +---------------------+  +----------------------------+ |
|  | [Video Clip]     |  | [Video Clip]        |  | [Video Clip]              | |
|  | "Credit Scores"  |  | "Eviction Rights"   |  | "Loan Basics"             | |
|  +------------------+  +---------------------+  +----------------------------+ |
|--------------------------------------------------------------------------------|
|                             SUGGESTED CREATORS                                 |
|  +----------+   +-----------+   +-----------+                                  |
|  | Avatar   |   | Avatar    |   | Avatar    |                                  |
|  | Name     |   | Name      |   | Name      |                                  |
|  +----------+   +-----------+   +-----------+                                  |
|--------------------------------------------------------------------------------|
|                            START YOUR OWN ROOM                                 |
|                      [ GO LIVE NOW ]   [ SCHEDULE A ROOM ]                     |
|--------------------------------------------------------------------------------|
| Bottom Nav: Home (active) | Wayfinder | Create | Inbox | Profile               |
+--------------------------------------------------------------------------------+
```

### Design Notes
- **Hero Room:** Full-width card, 200-250px height, video thumbnail background
- **Section Headers:** 18-20px, SemiBold, left-aligned
- **Room Cards:** 280-320px width, horizontal scroll on mobile
- **Clip Cards:** Square or 16:9 ratio, with thumbnail + title
- **Creator Avatars:** 80-100px circles, with name below
- **CTAs:** Full-width or split buttons, primary style

### Dynamic Behavior
- Sections are **generated by BrightRoot** based on ExperiencePlan
- Section order changes per user
- Number of sections: 3-7 (based on intent and context)
- Content density adjusts (viewer-heavy vs creator-heavy)

### Section Types (Examples)
- `hero_live_room` - Featured room (priority 1)
- `nearby_rooms` - Geolocation-based
- `creators_you_follow` - Personalized
- `recommended_clips` - Based on interests
- `trending_topics` - Popular content
- `suggested_creators` - Discovery
- `quick_actions` - Creator CTAs

---

## 3. Creator Dashboard

**Purpose:** Tools, insights, and recommendations for creators

**Key Features:**
- Quick action buttons (go live, schedule)
- Stats summary
- Recommended topics (AI-powered)
- Upcoming rooms
- Content library

```
+--------------------------------------------------------------------------------+
| TOP BAR: Creator Dashboard                              Settings Icon          |
|--------------------------------------------------------------------------------|
|                        [ QUICK ACTIONS (Creator Tools) ]                       |
|  +--------------------+  +--------------------+  +---------------------------+ |
|  |  Go Live Now       |  | Schedule a Room    |  | Create a Topic Series    | |
|  +--------------------+  +--------------------+  +---------------------------+ |
|--------------------------------------------------------------------------------|
|                            YOUR STATS SUMMARY                                  |
|  +-------------------------------------------+--------------------------------+|
|  | Followers: 5,200                          | New Followers: +340           ||
|  | Top Video: "Loan Basics 101"              | Engagement: 18% ↑             ||
|  +-------------------------------------------+--------------------------------+|
|--------------------------------------------------------------------------------|
|                           RECOMMENDED TOPICS                                   |
|  +---------------------+ +----------------------+ +---------------------------+|
|  | Student Loans       | | Housing Reform       | | Credit Building Tips      ||
|  | High Engagement     | | Trending This Week   | | Matches Your Audience     ||
|  +---------------------+ +----------------------+ +---------------------------+|
|--------------------------------------------------------------------------------|
|                            UPCOMING LIVE ROOMS                                 |
|  +---------------------------+  +---------------------------+                  |
|  | Tomorrow 7 PM             |  | Sat 5 PM                  |                  |
|  | "Ask Me Anything: Credit" |  | "Housing Support Q&A"     |                  |
|  +---------------------------+  +---------------------------+                  |
|--------------------------------------------------------------------------------|
|                              CONTENT LIBRARY                                   |
|              [ My Clips ]  [ My Replays ]  [ My Topics ]  [ My Series ]       |
|--------------------------------------------------------------------------------|
| Bottom Nav: Home | Wayfinder | Create (active) | Inbox | Profile              |
+--------------------------------------------------------------------------------+
```

### Design Notes
- **Quick Actions:** 3 primary buttons, equal width, icon + text
- **Stats Cards:** 2-column layout on desktop, stack on mobile
- **Recommended Topics:** Cards with badge (engagement indicator)
- **Upcoming Rooms:** Calendar-style cards with date/time prominent
- **Content Library:** Tab navigation or filter buttons

### BrightRoot Integration
When `user_type = creator`, BrightRoot prioritizes:
1. Quick actions (always first)
2. Statistics (performance data)
3. Topic suggestions (AI-powered recommendations)
4. Upcoming sessions (scheduled content)
5. Content management tools

### Stats Displayed
- Total followers
- New followers (time period)
- Top performing content
- Engagement rate (with trend indicator)
- Average watch time
- Peak concurrent viewers

---

## 4. Live Room - Viewer Mode

**Purpose:** Watch and interact with live streams

**Key Features:**
- Full-width video player
- Live badge and viewer count
- Room information
- Live chat
- Action buttons (follow, tip, share)

```
+--------------------------------------------------------------------------------+
| [LIVE BADGE • 120 currently watching]       [Close X]                          |
|--------------------------------------------------------------------------------|
|                               [LIVE VIDEO FEED]                                |
|                         (Full width, height ~40-50% )                          |
|--------------------------------------------------------------------------------|
|                              ROOM INFORMATION                                  |
|  Host: Alex D. · Topic: "Housing Reform Q&A"                                   |
|  Tags: housing, credit, tenants                                                |
|--------------------------------------------------------------------------------|
|                               CHAT / DISCUSSION                                |
|  +--------------------------------------------------------------------------+  |
|  | [User1]: How do I dispute my credit?                                     |  |
|  | [User2]: What about eviction moratoriums?                                |  |
|  | [Creator]: Let's go step by step…                                        |  |
|  +--------------------------------------------------------------------------+  |
|                                                                                |
|   [ Send message… ]   [ Emoji ]                                                |
|--------------------------------------------------------------------------------|
|                           ACTIONS / INTERACTIONS                               |
|    [ Follow Host ]   [ Tip $ ]   [ Share ]   [ Ask a Question ]               |
+--------------------------------------------------------------------------------+
```

### Design Notes
- **Video Player:** Full width, 16:9 or 9:16 ratio based on source
- **Live Badge:** Red dot + "LIVE" text, top-left overlay
- **Viewer Count:** Dynamic, updates in real-time
- **Chat Container:** Fixed height, auto-scroll, latest at bottom
- **Input Bar:** Sticky at bottom of chat container
- **Action Buttons:** Icon + text, responsive sizing

### Interactions
1. User enters room → Video auto-plays
2. Chat auto-scrolls to latest message
3. User types message → Posts to chat stream
4. User taps Follow → API call, button state changes
5. User taps Tip → Payment modal opens
6. User taps Share → Share sheet (native)
7. User taps Ask Question → Message tagged as question

### Real-Time Features
- **WebSocket connection** for chat
- **Viewer count** updates every 5-10 seconds
- **Message throttling** (5 messages per 10 seconds)
- **Moderation** (flagged messages hidden)
- **Reactions** (emoji overlays on video)

---

## 5. Live Room - Creator Mode

**Purpose:** Host and manage live streams

**Key Features:**
- Camera preview with controls
- Live metrics (real-time)
- AI coach/assistant panel
- Chat moderation
- Host tools

```
+--------------------------------------------------------------------------------+
| [LIVE BADGE • You are live]                        [End Live]                  |
|--------------------------------------------------------------------------------|
|                          [CREATOR CAMERA VIEW]                                 |
|         (Camera preview with overlay metrics in top-left corner)               |
|--------------------------------------------------------------------------------|
|                        LIVE METRICS (Real Time)                                |
| Followers watching: 120                                                        |
| Questions queued: 14                                                           |
| Engagement score: 18% ↑                                                        |
|--------------------------------------------------------------------------------|
|                       AI COACH / ASSISTANT PANEL (optional)                    |
|  +---------------------------------------------------------------------------+ |
|  | Suggested Topics: "Tenant Rights", "Budget Tips"                          | |
|  | Audience Insights: Most viewers new to your channel                       | |
|  | Suggested Action: Invite co-host                                          | |
|  +---------------------------------------------------------------------------+ |
|--------------------------------------------------------------------------------|
|                                  CHAT WINDOW                                   |
|  +--------------------------------------------------------------------------+  |
|  | Chat from viewers displayed here                                         |  |
|  +--------------------------------------------------------------------------+  |
|                                                                                |
|   [ Type message… ] [ Host Tools ▼ ]                                           |
+--------------------------------------------------------------------------------+
```

### Design Notes
- **Camera View:** Larger than viewer mode, shows own video
- **Metrics Overlay:** Semi-transparent card, top-left of video
- **AI Coach Panel:** Collapsible, can be minimized
- **Host Tools Dropdown:** Pin message, timeout user, end poll, etc.

### Creator Controls
**Camera/Audio:**
- Toggle camera on/off
- Toggle microphone on/off
- Switch camera (front/back)
- Adjust video quality

**Host Tools:**
- Pin message to top of chat
- Timeout/ban users
- Highlight questions
- Invite co-host
- Start/end poll
- Share screen (future)

### AI Coach Features (BrightRoot-Powered)
- **Topic Suggestions:** Based on trending + audience interests
- **Audience Insights:** New vs returning viewers, engagement patterns
- **Timing Recommendations:** Best time to wrap up, take questions
- **Engagement Tips:** "Try asking a question to the audience"

### Real-Time Metrics
- Current viewer count
- Peak viewer count (during this stream)
- New followers gained
- Questions in queue
- Engagement score (chat messages per viewer)
- Watch time distribution

---

## 6. Profile Screen

**Purpose:** User profile and account management

**Key Features:**
- Avatar and display name
- Follower/following counts
- Content tabs
- Settings access

```
+--------------------------------------------------------------------------------+
| [Avatar]  [Name]  [Edit Profile]                                               |
|--------------------------------------------------------------------------------|
| Followers: XXXX     Following: XXXX                                            |
|--------------------------------------------------------------------------------|
| +------------------+  +------------------+  +------------------+               |
| | My Live Rooms    |  | My Videos       |  | My Topics        |               |
| +------------------+  +------------------+  +------------------+               |
|--------------------------------------------------------------------------------|
|                         RECENT ACTIVITY                                        |
|  +--------------------------------------------------------------------------+  |
|  | • Hosted "Credit Q&A" - 234 viewers - 2 hours ago                        |  |
|  | • Followed @creator_name                                                 |  |
|  | • Joined community "Housing Support"                                     |  |
|  +--------------------------------------------------------------------------+  |
|--------------------------------------------------------------------------------|
|                         ACCOUNT & SETTINGS                                     |
|  [ Settings ]   [ Account ]   [ Monetization ]   [ Help / Support ]           |
|--------------------------------------------------------------------------------|
| Bottom Nav: Home | Wayfinder | Create | Inbox | Profile (active)              |
+--------------------------------------------------------------------------------+
```

### Design Notes
- **Avatar:** 120-150px circle, editable
- **Stats:** Large numbers, labels below
- **Content Tabs:** Switch between different content types
- **Activity Feed:** Chronological list, icons for activity type
- **Settings Buttons:** Icon + text, grid or list layout

### Profile Types

**Viewer Profile:**
- Focuses on watched content
- Followed creators
- Saved clips
- Communities joined

**Creator Profile:**
- Hosted rooms
- Published clips
- Follower growth
- Revenue stats (if applicable)

### Edit Profile
- Display name
- Bio (150 characters)
- Avatar upload
- Banner image
- Location (optional)
- Website link
- Social media links
- Topic preferences

---

## 7. Inbox / Notifications

**Purpose:** Notifications and messages

**Key Features:**
- Live notifications
- Message threads
- System notifications
- Filter/sort options

```
+--------------------------------------------------------------------------------+
|                               NOTIFICATIONS                                    |
|--------------------------------------------------------------------------------|
| [Live now: Creator you follow is hosting a Q&A]                                |
| [Suggested topic: Housing Reform trending]                                    |
| [New follower: Sarah joined your channel]                                     |
| [Replay ready: Yesterday's Live is now available]                             |
|--------------------------------------------------------------------------------|
|                                 MESSAGES                                       |
|  +--------------------------------------------------------------------------+  |
|  | From: @creator_name                                         2 hours ago   |  |
|  | "Thanks for joining my stream!"                                          |  |
|  +--------------------------------------------------------------------------+  |
|  | From: @user_name                                            Yesterday    |  |
|  | "Can you do a topic on student loans?"                                   |  |
|  +--------------------------------------------------------------------------+  |
|--------------------------------------------------------------------------------|
| Bottom Nav: Home | Wayfinder | Create | Inbox (active) | Profile              |
+--------------------------------------------------------------------------------+
```

### Design Notes
- **Notification Cards:** Icon, title, description, timestamp
- **Unread Indicator:** Badge with count
- **Action Buttons:** Quick actions (join live, view clip, reply)
- **Filter Options:** All, Mentions, Follows, System

### Notification Types
1. **Live Alerts:** "Creator you follow is live"
2. **Social:** New followers, mentions, replies
3. **Content:** Clips ready, replays available
4. **Recommendations:** Suggested topics, trending content
5. **System:** Account updates, feature announcements

### Message Types
1. **Direct Messages:** User-to-user
2. **Creator Messages:** Broadcasts from creators
3. **Community Messages:** From communities you've joined
4. **Support:** Help and support conversations

---

## 8. Navigation System (Bottom Bar)

**Purpose:** Primary navigation

**Layout:**
```
+---------------------------------------------------------------+
|  HOME | WAYFINDER | CREATE (+) | INBOX | PROFILE             |
+---------------------------------------------------------------+
```

### Design Notes
- **Fixed Position:** Sticky bottom on all screens
- **Icon Size:** 24-28px
- **Active State:** Icon color change + label bold
- **Badge:** Red dot for notifications/inbox
- **Elevation:** Subtle shadow to lift above content

### Navigation Behavior
- **Home:** Navigate to adaptive home feed
- **Wayfinder:** Navigate to AI intent input
- **Create (+):** For creators: Go to creator dashboard; For viewers: "Go Live" prompt
- **Inbox:** Notifications and messages (badge if unread)
- **Profile:** User profile and settings

### Responsive Behavior
- **Mobile:** Always visible, 5 items
- **Tablet:** Same as mobile
- **Desktop:** Can be sidebar navigation instead

---

## 9. Wayfinder Results Screen

**Purpose:** Display results from AI intent classification

```
+--------------------------------------------------------------------------------+
| < Back to Wayfinder                                Search (modify query)       |
|--------------------------------------------------------------------------------|
|                   You searched for: "housing near me"                          |
|                   Intent: Explore • Category: Housing • Location: Madison      |
|--------------------------------------------------------------------------------|
|                             [ HERO RESULT ]                                    |
|                    Featured Live Room matching your search                     |
|                +--------------------------------------------------+            |
|                | [Live Room Card]                                 |            |
|                +--------------------------------------------------+            |
|--------------------------------------------------------------------------------|
|                             NEARBY ROOMS (12)                                  |
|  [Room 1] [Room 2] [Room 3] [Room 4] ... [See All]                            |
|--------------------------------------------------------------------------------|
|                           RELATED CLIPS (8)                                    |
|  [Clip 1] [Clip 2] [Clip 3] [Clip 4] ... [See All]                            |
|--------------------------------------------------------------------------------|
|                          EXPERT CREATORS (5)                                   |
|  [Creator 1] [Creator 2] [Creator 3] ... [See All]                             |
|--------------------------------------------------------------------------------|
|                           RELATED TOPICS                                       |
|  [Housing Rights] [Tenant Support] [Rent Assistance] [Legal Aid]              |
|--------------------------------------------------------------------------------|
| Bottom Nav: Home | Wayfinder (active) | Create | Inbox | Profile              |
+--------------------------------------------------------------------------------+
```

### Design Notes
- **Intent Display:** Shows how BrightRoot interpreted the query
- **Modify Query:** Allows refinement
- **Section Headers:** With result counts
- **See All:** Links to full results
- **Related Topics:** Clickable tags for discovery

---

## 10. Room Setup / Go Live Screen

**Purpose:** Create and configure a new live room

```
+--------------------------------------------------------------------------------+
| < Cancel                    Create Live Room                      [Next]       |
|--------------------------------------------------------------------------------|
|                          ROOM DETAILS                                          |
|  Title:     [_______________________________________]                          |
|  Description: [____________________________________]                           |
|             [____________________________________]                             |
|  Category:  [Housing ▼]                                                        |
|  Tags:      [credit] [x]  [loans] [x]  [+ Add tag]                            |
|--------------------------------------------------------------------------------|
|                          PRIVACY SETTINGS                                      |
|  ○ Public           Anyone can join                                            |
|  ○ Community Only   Only community members                                     |
|  ○ Private          Invite-only                                                |
|--------------------------------------------------------------------------------|
|                       SCHEDULED OR GO LIVE NOW?                                |
|  ○ Go Live Now                                                                 |
|  ○ Schedule for:   [Date ▼] [Time ▼]                                          |
|--------------------------------------------------------------------------------|
|                          ADVANCED OPTIONS                                      |
|  □ Allow recording                                                             |
|  □ Enable chat                                                                 |
|  □ Allow questions                                                             |
|  □ Show viewer count                                                           |
|--------------------------------------------------------------------------------|
|                    [Cancel]            [Go Live / Schedule]                    |
+--------------------------------------------------------------------------------+
```

### Design Notes
- **Step Indicator:** If multi-step flow
- **Required Fields:** Marked with asterisk
- **Character Limits:** Shown for title/description
- **Tag Input:** Autocomplete suggestions
- **Privacy Icons:** Visual indicators for each option
- **Preview:** Optional preview of room card

---

## 11. Search Results Screen

**Purpose:** Traditional search with filters

```
+--------------------------------------------------------------------------------+
| < Back              Search Results for "credit repair"        [Filters]        |
|--------------------------------------------------------------------------------|
|  [All] [Live Now] [Clips] [Creators] [Communities]                            |
|--------------------------------------------------------------------------------|
|                          LIVE NOW (2)                                          |
|  [Room Card] [Room Card]                                                       |
|--------------------------------------------------------------------------------|
|                          TOP CLIPS (12)                                        |
|  [Clip] [Clip] [Clip] [Clip] ...                                              |
|  [Load More]                                                                   |
|--------------------------------------------------------------------------------|
|                        EXPERT CREATORS (8)                                     |
|  [Creator] [Creator] [Creator] ...                                             |
|--------------------------------------------------------------------------------|
|                        COMMUNITIES (3)                                         |
|  [Community Card] [Community Card] [Community Card]                            |
+--------------------------------------------------------------------------------+
```

---

## Design System Integration

### Colors (Reference)
- **Primary:** `#2563EB` (Adaptive Blue)
- **Secondary:** `#7C3AED` (BrightRoot Purple)
- **Live:** `#EF4444` (Red)
- **Success:** `#22C55E` (Green)
- **Background:** `#0B1120` (Dark)
- **Surface:** `#020617` (Darker)
- **Text Primary:** `#F9FAFB`
- **Text Secondary:** `#9CA3AF`

### Typography (Reference)
- **Font:** Inter, SF Pro
- **Headings:** 20-28px, SemiBold
- **Body:** 14-16px, Regular/Medium
- **Labels:** 12-14px, Medium

### Components (Reference)
- See: [[📄 Component Library]] for all reusable components

---

*These wireframes are production-ready and can be handed directly to designers for high-fidelity implementation.*

**Version 1.0 | 2025**
