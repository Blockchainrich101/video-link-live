# 📄 BrightRoot Admin Dashboard - High-Fidelity UI Specification

**For Figma Implementation**

---

## Overview

This document provides complete specifications for implementing the BrightRoot Admin/Monitoring Dashboard in Figma and code.

---

## 1. Overall Layout

### Viewport
- **Primary Breakpoint:** Desktop 1440 × 900
- **Mobile:** Responsive down to 375px (simplified layout)

### Structure (3 Main Areas)

1. **Left Sidebar** - Fixed, 260px
2. **Top Bar** - Fixed, 64px
3. **Main Content Area** - Scrollable

```
┌────────────┬──────────────────────────────────────────┐
│            │  Top Bar (64px)                          │
│  Sidebar   ├──────────────────────────────────────────┤
│  (260px)   │                                          │
│            │  Main Content Area                       │
│            │  (Scrollable)                           │
│            │                                          │
└────────────┴──────────────────────────────────────────┘
```

---

## 2. Color System

### Base Colors

**Backgrounds:**
- App Shell: `#020617` (near-black)
- Content Surface: `#0B1120`
- Card Background: `#020617`
- Card Border: `#1E293B`

**Accents:**
- Primary (Adaptive Blue): `#2563EB`
- Secondary (BrightRoot Purple): `#7C3AED`
- Danger/Alert (Live Red): `#EF4444`
- Warning (Amber): `#FBBF24`
- Success (Green): `#22C55E`

**Text:**
- Primary: `#F9FAFB`
- Secondary: `#9CA3AF`
- Muted: `#6B7280`

**UI Elements:**
- Border: `#1F2937` (1px)
- Divider: `#111827`
- Hover Background: `#0F172A`
- Active Background: `#111827`

### Shadows
- Soft shadows: `0 10px 30px rgba(0, 0, 0, 0.4)`
- Card elevation: `0 4px 12px rgba(0, 0, 0, 0.3)`

---

## 3. Typography

### Font Family
- **Primary:** Inter
- **Fallback:** SF Pro, -apple-system, BlinkMacSystemFont, sans-serif
- **Monospace:** 'JetBrains Mono', 'Fira Code', monospace

### Type Scale

| Element | Size | Weight | Line Height |
|---------|------|--------|-------------|
| H1 (Page Title) | 24-28px | SemiBold (600) | 1.2 |
| H2 (Section) | 20-22px | SemiBold (600) | 1.3 |
| H3 (Card Title) | 16-18px | Medium (500) | 1.4 |
| Body | 14-16px | Regular (400) | 1.5 |
| Body Medium | 14-16px | Medium (500) | 1.5 |
| Label | 12-14px | Medium (500) | 1.4 |
| Overline | 12px | Medium (500) | 1.2 |
| Caption | 11-12px | Regular (400) | 1.3 |

---

## 4. Sidebar (Left)

### Dimensions
- **Width:** 260px
- **Background:** `#020617`
- **Border Right:** 1px `#1F2937`

### Structure

#### Logo Area (Top)
- **Height:** 64px
- **Padding:** 20px
- **Content:**
  - BrightRoot icon (brain/nodes) 32px
  - Text: "BrightRoot Admin" (16px, SemiBold)

#### Navigation Items

**Menu Items:**
1. Overview (default active)
2. LLM Health
3. ExperiencePlans
4. Intents & Prompts
5. Users & Context
6. Logs & Alerts
7. Settings

**Item Styling:**
- **Height:** 44px
- **Padding:** 12px 20px
- **Icon:** 20px (left)
- **Text:** 14-16px, Medium
- **Gap:** 12px between icon and text

**States:**

*Default:*
- Background: transparent
- Text: `#9CA3AF`
- Icon: `#9CA3AF`

*Hover:*
- Background: `#0F172A`
- Text: `#F9FAFB`
- Icon: `#F9FAFB`

*Active:*
- Background: `#111827`
- Text: `#FFFFFF`
- Icon: `#2563EB`
- Left accent bar: 4px `#2563EB`

#### Footer Area (Bottom)

**Status Info:**
- **Padding:** 20px
- **Text:** 12px, `#6B7280`
- **Content:**
  - "Model: gpt-4.x"
  - "Env: Production"
  - "Last updated: 2 min ago"

---

## 5. Top Bar

### Dimensions
- **Height:** 64px
- **Background:** `#020617`
- **Border Bottom:** 1px `#1F2937`
- **Padding:** 0 32px

### Content Layout (Flexbox)

#### Left Side

**Page Title:**
- **Size:** 20-22px, SemiBold
- **Color:** `#F9FAFB`

**Breadcrumb (optional):**
- **Size:** 12px, Regular
- **Color:** `#6B7280`
- **Format:** "BrightRoot > Overview"

#### Right Side (Gap: 16px)

1. **Environment Switcher**
   - Dropdown button
   - Current: "Production ▾"
   - Options: Production, Staging, Dev
   - Width: ~140px

2. **Search Input**
   - Width: 280px
   - Placeholder: "Search logs, sessions, users"
   - Icon: Search (left, 16px)

3. **Notifications Bell**
   - Icon: 20px
   - Red dot indicator if unread
   - Badge count if >0

4. **User Avatar**
   - Size: 36px circle
   - Dropdown on click
   - Options: Admin, Settings, Sign out

---

## 6. Overview Page Layout

### Grid System
- **Columns:** 12
- **Margins:** 80-120px (responsive)
- **Gutter:** 24px
- **Container Max Width:** 1440px

### Section A - KPI Row

**Layout:** 4 stat cards, equal width
**Gap:** 24px

#### Stat Card Specifications

**Dimensions:**
- Width: ~280-320px (fluid)
- Height: ~140px
- Padding: 20px
- Border Radius: 12px
- Background: `#020617`
- Border: 1px `#1F2937`

**Content Structure:**

```
┌─────────────────────────────┐
│ [Label]            [Icon]   │
│                             │
│ [Big Number]                │
│                             │
│ [Subtext]                   │
│ [Sparkline or Badge]        │
└─────────────────────────────┘
```

**Example Cards:**

1. **ExperiencePlans/min**
   - Label: "ExperiencePlans / min" (12px, `#9CA3AF`)
   - Big Number: "3.4k" (28px, SemiBold, `#F9FAFB`)
   - Subtext: "Last 60 minutes" (12px, `#6B7280`)
   - Visual: Tiny sparkline (blue)

2. **LLM Success Rate**
   - Big Number: "99.1%" (28px, SemiBold, `#22C55E`)
   - Subtext: "Valid JSON responses (24h)"
   - Badge: "Healthy" (green pill)

3. **Error Rate**
   - Big Number: "0.9%" (28px, SemiBold, `#FBBF24`)
   - Subtext: "Parsing or timeout errors"
   - Badge: "Watch" (amber pill)

4. **Avg Latency**
   - Big Number: "1.4s" (28px, SemiBold, `#F9FAFB`)
   - Subtext: "Plan generation time"
   - Icon: Clock (top-right)

---

### Section B - Traffic & Health Charts

**Layout:** 2 columns (8/4 split)

#### Left Column (2/3 width): Traffic & Latency Chart

**Card:**
- Title: "Traffic & Latency (Last 24 hours)"
- Height: ~400px

**Chart Content:**
- Combined line chart
- Y1 (left): Requests/min (blue line `#2563EB`)
- Y2 (right): Avg Latency (purple line `#7C3AED`)
- X: Time (hourly buckets)
- Grid: Subtle `#111827`
- Legend: Top-right with color indicators

#### Right Column (1/3 width): Error Breakdown

**Card:**
- Title: "Error Breakdown (Last 24 hours)"
- Height: ~400px

**Chart Content:**
- Donut or pie chart
- Segments:
  - JSON parse failures (red)
  - LLM timeouts (amber)
  - Upstream API failures (purple)
- List below chart:
  - Each type with percentage and count
  - Color dot + label

---

### Section C - Recent Activity

**Card:**
- Title: "Recent ExperiencePlans"
- Full width
- Height: Auto (table rows)

**Table Columns:**

| Column | Width | Content |
|--------|-------|----------|
| Time | 120px | "2 min ago" |
| User ID | 140px | "user-abc123" |
| Intent Type | 160px | "find_rooms" |
| Layout Type | 160px | "wayfinder_result" |
| Status | 120px | Badge (Success/Warning/Error) |
| Action | 100px | [View JSON] button |

**Row Styling:**
- Height: 56px
- Border bottom: 1px `#1F2937`
- Hover: Background `#0B1120`
- Clickable → Opens drawer

---

## 7. Drawer Component

### Specifications

**Position:** Right side
**Width:** 480px
**Height:** 100vh
**Background:** `#020617`
**Shadow:** Heavy left shadow
**Animation:** Slide in from right (300ms ease)

### Structure

#### Header
- **Height:** 64px
- **Padding:** 20px
- **Border Bottom:** 1px `#1F2937`
- **Content:**
  - Title: "ExperiencePlan Details" (18px, SemiBold)
  - Close icon (top-right)

#### Tabs
- **Height:** 48px
- **Tabs:** Summary | JSON | ContextSnapshot | Raw LLM
- **Active:** Bottom border 2px `#2563EB`

#### Body (Scrollable)
- **Padding:** 24px

**Summary Tab Content:**
- Section: Intent Details
  - Intent type: find_rooms
  - Confidence: 0.92
  - User input: "Find housing near me"
- Section: Layout Details
  - Layout type: wayfinder_result
  - Sections: 4
  - Generation time: 1.2s
- Section: DataSources
  - List of APIs called

**JSON Tab:**
- Pretty-printed JSON
- Syntax highlighting
- Read-only
- Copy button (top-right)

---

## 8. LLM Health Page

### Layout

**Top Row:** KPI Cards (3 cards)
1. Success Rate (24h)
2. Average Tokens/Request
3. Cost Estimate (Today)

**Middle Row:** Charts (2 columns)

#### Left: LLM Response Health
- Title with time filter dropdown
- Combined chart: Success vs Failure over time
- Line chart, 24h default

#### Right: Top Error Types
- Horizontal bar chart
- Shows most common error categories

**Bottom Row:** Actions
- Button: "Download Health Report"
- Button: "View Raw Logs"

---

## 9. Intents & Prompts Page

### Layout (2 column split)

#### Left Column: Intents Table

**Table Columns:**
- Intent Type
- Volume (24h)
- Avg Latency
- Error Rate

**Row Actions:**
- Click row → Load prompt details on right

#### Right Column: Prompt Details Panel

**Tabs:**
- System Prompt
- User Template
- Schema

**Content:**
- Code block (monospace)
- Read-only for MVP
- Actions: [Duplicate] [Export]

---

## 10. Responsive Behavior

### Desktop (1440px+)
- Full layout as specified

### Tablet (768px - 1439px)
- Sidebar collapses to icons only (60px)
- Hover to expand
- Charts stack vertically

### Mobile (<768px)
- Sidebar becomes bottom nav
- Top bar simplified
- Single column layout
- Drawer becomes full screen modal

---

## 11. Interactions & Animations

### Hover States
- Buttons: Lighten 10%
- Cards: Subtle lift (translate Y -2px)
- Table rows: Background change

### Click States
- Button: Scale 0.98
- Active: Darken background

### Loading States
- Skeleton screens for charts
- Spinner for table data
- Shimmer effect on cards

### Transitions
- Default: 200ms ease
- Drawer: 300ms ease-out
- Page transitions: Fade 150ms

---

## 12. Accessibility

### WCAG 2.1 AA Compliance
- Color contrast ≥ 4.5:1 for text
- Focus indicators on all interactive elements
- Keyboard navigation support
- ARIA labels on icons and buttons

### Focus States
- Outline: 2px `#2563EB`
- Offset: 2px

---

*This specification is ready for Figma implementation and frontend development.*

**Version 1.0 | 2025**