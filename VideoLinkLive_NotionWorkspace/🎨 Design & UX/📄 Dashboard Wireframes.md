# 📄 Dashboard Wireframes

**BrightRoot Admin Dashboard - Structure Level**

---

## Overview Page Wireframe

```
┌──────────────────────────────────────────────────────────────────────────┐
│ [Sidebar]                          │  [Top Bar: Overview | Search | User]│
│                                    ├──────────────────────────────────────┤
│ ☰ BrightRoot Admin                │                                      │
│                                    │  ┌────────┐ ┌────────┐ ┌────────┐  │
│ ► Overview ◄                       │  │Req/min │ │Success │ │Errors  │  │
│   LLM Health                       │  │  3.4k  │ │ 99.1%  │ │  0.9%  │  │
│   ExperiencePlans                  │  └────────┘ └────────┘ └────────┘  │
│   Intents & Prompts                │  ┌────────┐                         │
│   Users & Context                  │  │Latency │                         │
│   Logs & Alerts                    │  │  1.4s  │                         │
│   Settings                         │  └────────┘                         │
│                                    │─────────────────────────────────────│
│                                    │                                      │
│                                    │  ┌─────────────────┐ ┌──────────┐  │
│                                    │  │  Traffic &      │ │  Error   │  │
│ ────────────────                   │  │  Latency Chart  │ │Breakdown │  │
│ Model: gpt-4.x                     │  │                 │ │          │  │
│ Env: Production                    │  │  [Line Chart]   │ │ [Pie]    │  │
│ Last: 2 min ago                    │  │                 │ │          │  │
│                                    │  └─────────────────┘ └──────────┘  │
│                                    │─────────────────────────────────────│
│                                    │  Recent ExperiencePlans             │
│                                    │  ┌─────────────────────────────────┐│
│                                    │  │Time  |User |Intent |Status|View││
│                                    │  ├─────────────────────────────────┤│
│                                    │  │2m ago|u123 |find.. |✓     |JSON││
│                                    │  │5m ago|u456 |home.. |✓     |JSON││
│                                    │  │8m ago|u789 |create.|⚠     |JSON││
│                                    │  └─────────────────────────────────┘│
└────────────────────────────────────┴──────────────────────────────────────┘
```

---

## LLM Health Page Wireframe

```
┌──────────────────────────────────────────────────────────────────────────┐
│ [Sidebar]                          │  [Top Bar: LLM Health | Search]     │
│                                    ├──────────────────────────────────────┤
│ ☰ BrightRoot Admin                │                                      │
│                                    │  ┌────────┐ ┌────────┐ ┌────────┐  │
│   Overview                         │  │Success │ │Avg     │ │Cost    │  │
│ ► LLM Health ◄                     │  │Rate    │ │Tokens  │ │Today   │  │
│   ExperiencePlans                  │  │ 99.1%  │ │  342   │ │ $12.34 │  │
│   Intents & Prompts                │  └────────┘ └────────┘ └────────┘  │
│   Users & Context                  │─────────────────────────────────────│
│   Logs & Alerts                    │                                      │
│   Settings                         │  ┌─────────────────┐ ┌──────────┐  │
│                                    │  │  LLM Response   │ │Top Error │  │
│                                    │  │  Health         │ │Types     │  │
│                                    │  │                 │ │          │  │
│                                    │  │  [Filter: 24h▾] │ │[Bar Chart│  │
│                                    │  │                 │ │          │  │
│                                    │  │  [Chart: S/F]   │ │          │  │
│                                    │  └─────────────────┘ └──────────┘  │
│ ────────────────                   │─────────────────────────────────────│
│ Model: gpt-4.x                     │                                      │
│ Env: Production                    │  [Download Health Report] [Raw Logs]│
│ Last: 2 min ago                    │                                      │
└────────────────────────────────────┴──────────────────────────────────────┘
```

---

## ExperiencePlans Page Wireframe

```
┌──────────────────────────────────────────────────────────────────────────┐
│ [Sidebar]                          │  [Top Bar: ExperiencePlans]         │
│                                    ├──────────────────────────────────────┤
│ ☰ BrightRoot Admin                │  [Filters: Intent▾ Status▾ Time▾]   │
│                                    │  [Search: User or Intent...]         │
│   Overview                         │─────────────────────────────────────│
│   LLM Health                       │                                      │
│ ► ExperiencePlans ◄                │  ExperiencePlans Log                │
│   Intents & Prompts                │  ┌─────────────────────────────────┐│
│   Users & Context                  │  │Time  |User  |Intent  |Layout|...││
│   Logs & Alerts                    │  ├─────────────────────────────────┤│
│   Settings                         │  │2m ago|user1 |find    |wf    |[>]││
│                                    │  │5m ago|user2 |home    |home  |[>]││
│                                    │  │8m ago|user3 |creator |dash  |[>]││
│                                    │  │12m...|user4 |search  |srch  |[>]││
│                                    │  │15m...|user5 |event   |evt   |[>]││
│                                    │  └─────────────────────────────────┘│
│                                    │                                      │
│                                    │  [Load More]                         │
│ ────────────────                   │                                      │
│ Model: gpt-4.x                     │                                      │
│ Env: Production                    │  ← Click row opens drawer →         │
└────────────────────────────────────┴──────────────────────────────────────┘
```

---

## ExperiencePlan Detail Drawer

```
                                     ┌────────────────────────────────────┐
                                     │ ExperiencePlan Details         [×] │
                                     ├────────────────────────────────────┤
                                     │ [Summary] [JSON] [Context] [Raw]   │
                                     ├────────────────────────────────────┤
                                     │                                    │
                                     │ Intent Details                     │
                                     │ ├─ Type: find_rooms                │
                                     │ ├─ Confidence: 0.92                │
                                     │ └─ Input: "Find housing near me"   │
                                     │                                    │
                                     │ Layout Details                     │
                                     │ ├─ Type: wayfinder_result          │
                                     │ ├─ Sections: 4                     │
                                     │ ├─ Generation Time: 1.2s           │
                                     │ └─ Tokens: 342                     │
                                     │                                    │
                                     │ DataSources                        │
                                     │ ├─ content.rooms_nearby            │
                                     │ ├─ content.trending_rooms          │
                                     │ └─ content.topics                  │
                                     │                                    │
                                     │ Context Snapshot                   │
                                     │ ├─ User: user-abc123               │
                                     │ ├─ Location: San Francisco         │
                                     │ ├─ Device: mobile                  │
                                     │ └─ Time: evening                   │
                                     │                                    │
                                     │ [Export] [Copy Link]               │
                                     └────────────────────────────────────┘
```

---

## Intents & Prompts Page Wireframe

```
┌──────────────────────────────────────────────────────────────────────────┐
│ [Sidebar]                          │  [Top Bar: Intents & Prompts]       │
│                                    ├──────────────────────────────────────┤
│ ☰ BrightRoot Admin                │                                      │
│                                    │  ┌──────────────┐ ┌───────────────┐│
│   Overview                         │  │Intents List  │ │Prompt Details ││
│   LLM Health                       │  │              │ │               ││
│   ExperiencePlans                  │  │┌────────────┐│ │[System] [User││
│ ► Intents & Prompts ◄              │  ││find_rooms ◄││ │ [Schema]      ││
│   Users & Context                  │  ││Vol: 1.2k   ││ │               ││
│   Logs & Alerts                    │  ││Lat: 1.1s   ││ │```            ││
│   Settings                         │  ││Err: 0.5%   ││ │System prompt: ││
│                                    │  │├────────────┤│ │You are Bright││
│                                    │  ││home_plan   ││ │Root...        ││
│                                    │  ││Vol: 890    ││ │```            ││
│                                    │  ││Lat: 0.9s   ││ │               ││
│                                    │  ││Err: 0.3%   ││ │[Duplicate]    ││
│                                    │  │├────────────┤│ │[Export]       ││
│ ────────────────                   │  ││creator_dash││ │               ││
│ Model: gpt-4.x                     │  ││Vol: 543    ││ │               ││
│ Env: Production                    │  ││Lat: 1.3s   ││ │               ││
│ Last: 2 min ago                    │  │└────────────┘│ │               ││
│                                    │  └──────────────┘ └───────────────┘│
└────────────────────────────────────┴──────────────────────────────────────┘
```

---

## Logs & Alerts Page Wireframe

```
┌──────────────────────────────────────────────────────────────────────────┐
│ [Sidebar]                          │  [Top Bar: Logs & Alerts]           │
│                                    ├──────────────────────────────────────┤
│ ☰ BrightRoot Admin                │  [Filters: Level▾ Service▾ Time▾]   │
│                                    │  [Search: Log message...]            │
│   Overview                         │─────────────────────────────────────│
│   LLM Health                       │                                      │
│   ExperiencePlans                  │  Active Alerts (2)                  │
│   Intents & Prompts                │  ┌─────────────────────────────────┐│
│   Users & Context                  │  │⚠ High Latency Detected           ││
│ ► Logs & Alerts ◄                  │  │  P95 latency > 3s for 5 minutes  ││
│   Settings                         │  │  [Acknowledge] [View Details]    ││
│                                    │  ├─────────────────────────────────┤│
│                                    │  │⚠ Error Rate Spike                ││
│                                    │  │  Error rate 2.1% (threshold 1%)  ││
│                                    │  │  [Acknowledge] [View Details]    ││
│                                    │  └─────────────────────────────────┘│
│                                    │                                      │
│                                    │  Recent Logs                        │
│                                    │  ┌─────────────────────────────────┐│
│ ────────────────                   │  │Time |Lvl|Service     |Message   ││
│ Model: gpt-4.x                     │  ├─────────────────────────────────┤│
│ Env: Production                    │  │2m   |ERR|BrightRoot  |JSON parse││
│ Last: 2 min ago                    │  │5m   |WRN|Gateway     |Slow resp ││
│                                    │  │8m   |INF|Context     |User sync ││
│                                    │  └─────────────────────────────────┘│
└────────────────────────────────────┴──────────────────────────────────────┘
```

---

## Mobile Layout (Simplified)

```
┌─────────────────────────┐
│ ☰  BrightRoot  [🔍][👤] │
├─────────────────────────┤
│ Overview                │
├─────────────────────────┤
│ ┌─────┐ ┌─────┐        │
│ │Req  │ │Succ │        │
│ │3.4k │ │99.1%│        │
│ └─────┘ └─────┘        │
│ ┌─────┐ ┌─────┐        │
│ │Err  │ │Lat  │        │
│ │0.9% │ │1.4s │        │
│ └─────┘ └─────┘        │
├─────────────────────────┤
│ Traffic (24h)           │
│ ┌─────────────────────┐ │
│ │ [Chart]             │ │
│ └─────────────────────┘ │
├─────────────────────────┤
│ Recent Plans            │
│ ┌─────────────────────┐ │
│ │ 2m ago | find_rooms │ │
│ │ 5m ago | home_plan  │ │
│ │ 8m ago | creator    │ │
│ └─────────────────────┘ │
└─────────────────────────┘
│[Home][Health][Logs][⋮]│
└─────────────────────────┘
```

---

## Page Flow Navigation

```
Overview
   ↓ (click stat card)
LLM Health
   ↓ (click chart point)
ExperiencePlans (filtered)
   ↓ (click row)
ExperiencePlan Detail Drawer
   ↓ (view JSON tab)
Full JSON viewer
   ↓ (export)
Download JSON file
```

---

## Interaction Patterns

### 1. Stat Card Click
- Click KPI card → Navigate to detailed page
- Example: Click "Error Rate" → Go to Logs filtered by errors

### 2. Chart Interaction
- Hover: Show tooltip with exact values
- Click data point: Filter related data
- Zoom: Click and drag on chart

### 3. Table Row Click
- Click row → Open detail drawer
- Shift+Click: Select multiple
- Ctrl+Click: Open in new tab

### 4. Filter Application
- Change filter → Update all charts and tables in real-time
- Show loading state during fetch
- Persist filters in URL

### 5. Search
- Debounce input (300ms)
- Show suggestions dropdown
- Highlight matches in results

---

## State Variations

### Loading State
```
┌─────────────────┐
│ ▓▓▓▓░░░░        │ Skeleton
│ ▓▓▓░░░░         │ Shimmer
│ ▓▓▓▓▓░░░        │ Animation
└─────────────────┘
```

### Empty State
```
┌─────────────────┐
│     [Icon]      │
│ No data yet     │
│ [Action Button] │
└─────────────────┘
```

### Error State
```
┌─────────────────┐
│   ⚠ Error       │
│ Failed to load  │
│ [Retry]         │
└─────────────────┘
```

---

*These wireframes provide the structural foundation for high-fidelity designs.*

**Version 1.0 | 2025**