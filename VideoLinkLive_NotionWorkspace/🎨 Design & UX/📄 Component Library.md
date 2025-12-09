# 📄 Component Library

**Reusable Design System Components**

---

## Overview

This document defines all reusable UI components for VideoLink Live and BrightRoot Admin Dashboard.

**Design these as Figma components with variants and auto-layout.**

---

## 1. Buttons

### 1.1 Primary Button

**Specifications:**
- Height: 40-44px
- Padding: 12-16px horizontal
- Border Radius: 8px (or 999px for pill)
- Font: 14-16px, Medium
- Transition: 200ms ease

**Variants:**

#### Default
- Background: `#2563EB`
- Text: `#FFFFFF`
- Border: none

#### Hover
- Background: `#3B82F6`
- Cursor: pointer

#### Active
- Background: `#1D4ED8`
- Transform: scale(0.98)

#### Disabled
- Background: `#1E293B`
- Text: `#6B7280`
- Cursor: not-allowed
- Opacity: 0.6

#### Loading
- Background: `#2563EB`
- Text: Hidden
- Content: Spinner icon

---

### 1.2 Secondary Button

**Specifications:**
- Same dimensions as Primary
- Background: Transparent or `#020617`
- Border: 1px `#2563EB`
- Text: `#BFDBFE`

**Hover:**
- Background: `#2563EB1A` (10% opacity blue)
- Border: `#3B82F6`

---

### 1.3 Ghost Button

**Specifications:**
- Background: Transparent
- Border: none
- Text: `#9CA3AF`
- Padding: 8-12px

**Hover:**
- Text: `#F9FAFB`
- Background: `#0F172A`

---

### 1.4 Icon Button

**Specifications:**
- Size: 40x40px
- Border Radius: 8px or 50%
- Icon: 20px
- Background: Transparent

**Hover:**
- Background: `#0F172A`

---

### 1.5 Button Sizes

**Small:** 32px height, 8-12px padding, 12-14px text
**Medium:** 40px height, 12-16px padding, 14-16px text (default)
**Large:** 48px height, 16-20px padding, 16-18px text

---

## 2. Badges / Tags

### 2.1 Status Badges

**Base Specifications:**
- Height: 24-28px
- Padding: 4-8px horizontal
- Border Radius: 999px (pill)
- Font: 12px, Medium
- Text Transform: Uppercase (optional)

#### Success Badge
- Background: `#16A34A1A` (green 10% opacity)
- Text: `#22C55E`
- Use: "Healthy", "Success", "Active"

#### Warning Badge
- Background: `#FBBF241A` (amber 10% opacity)
- Text: `#FBBF24`
- Use: "Watch", "Warning", "Degraded"

#### Error Badge
- Background: `#EF44441A` (red 10% opacity)
- Text: `#EF4444`
- Use: "Critical", "Error", "Failed"

#### Info Badge
- Background: `#2563EB1A` (blue 10% opacity)
- Text: `#2563EB`
- Use: "Info", "New", "Beta"

#### Neutral Badge
- Background: `#1F2937`
- Text: `#9CA3AF`
- Use: "Pending", "Draft", "Inactive"

---

### 2.2 Count Badges

**Specifications:**
- Size: 20x20px circle
- Background: `#EF4444`
- Text: `#FFFFFF`, 11-12px, Bold
- Position: Absolute, top-right of parent
- Use: Notification counts

---

## 3. Cards

### 3.1 Base Card

**Specifications:**
- Background: `#020617`
- Border: 1px `#1F2937`
- Border Radius: 12-16px
- Padding: 16-24px
- Box Shadow: Optional subtle elevation

**Hover (if interactive):**
- Border: `#2563EB`
- Transform: translateY(-2px)
- Shadow: Stronger

---

### 3.2 Stat Card

**Structure:**
```
┌──────────────────────┐
│ Label      [Icon]    │
│                      │
│ Big Number           │
│                      │
│ Subtext              │
│ [Sparkline/Badge]    │
└──────────────────────┘
```

**Elements:**
- Label: 12px, `#9CA3AF`, top-left
- Icon: 20px, top-right
- Big Number: 24-28px, SemiBold, center-left
- Subtext: 12px, `#6B7280`, below number
- Visual: Sparkline or status badge at bottom

---

### 3.3 Data Card (with header)

**Header:**
- Height: 48px
- Padding: 12-16px
- Border Bottom: 1px `#1F2937`
- Title: 16-18px, Medium, left
- Actions: Right (buttons, filters, dropdown)

**Body:**
- Padding: 16-24px
- Content: Chart, table, text, etc.

---

## 4. Inputs

### 4.1 Text Input

**Specifications:**
- Height: 40px
- Padding: 10-12px
- Background: `#020617`
- Border: 1px `#1F2937`
- Border Radius: 8px
- Font: 14-16px
- Transition: 200ms

**States:**

*Default:*
- Border: `#1F2937`
- Placeholder: `#6B7280`

*Focus:*
- Border: `#2563EB`
- Outline: none (use border animation)

*Error:*
- Border: `#EF4444`
- Background: `#EF44441A`

*Disabled:*
- Background: `#0B1120`
- Text: `#6B7280`
- Cursor: not-allowed

---

### 4.2 Search Input

**Specifications:**
- Same as Text Input
- Left Icon: Search (16-20px, `#6B7280`)
- Padding Left: 40px (to accommodate icon)
- Clear button: Right side when text present

---

### 4.3 Select / Dropdown

**Trigger:**
- Same styling as Text Input
- Right Icon: Chevron down (16px)
- Padding Right: 36px

**Dropdown Menu:**
- Background: `#020617`
- Border: 1px `#1F2937`
- Border Radius: 8px
- Shadow: Heavy
- Max Height: 300px (scroll)
- Z-index: 1000

**Option:**
- Height: 40px
- Padding: 10-12px
- Hover: Background `#0F172A`
- Selected: Background `#111827`, left accent `#2563EB`

---

### 4.4 Checkbox

**Specifications:**
- Size: 20x20px
- Border: 2px `#1F2937`
- Border Radius: 4px
- Background: Transparent

**Checked:**
- Background: `#2563EB`
- Border: `#2563EB`
- Icon: Checkmark (white)

**Focus:**
- Outline: 2px `#2563EB`, 2px offset

---

### 4.5 Radio Button

**Specifications:**
- Size: 20x20px circle
- Border: 2px `#1F2937`
- Background: Transparent

**Selected:**
- Border: `#2563EB`
- Inner circle: 10x10px `#2563EB`

---

### 4.6 Toggle Switch

**Specifications:**
- Width: 44px
- Height: 24px
- Border Radius: 999px
- Background: `#1F2937`
- Circle: 18x18px, white

**On State:**
- Background: `#2563EB`
- Circle: Translate right

---

## 5. Tables

### 5.1 Table Structure

**Container:**
- Background: `#020617`
- Border: 1px `#1F2937`
- Border Radius: 12px
- Overflow: Hidden

**Header Row:**
- Height: 48px
- Background: `#020617`
- Border Bottom: 2px `#1F2937`
- Text: 12-14px, Medium, `#9CA3AF`, Uppercase
- Padding: 12-16px

**Data Row:**
- Height: 56px
- Border Bottom: 1px `#1F2937`
- Padding: 12-16px
- Text: 14-16px, `#F9FAFB`

**Hover:**
- Background: `#0B1120`
- Cursor: pointer (if clickable)

**Selected:**
- Background: `#111827`
- Left Border: 4px `#2563EB`

---

### 5.2 Empty State

**Content:**
- Icon: 48px, `#6B7280`
- Text: "No data available"
- Subtext: "Try adjusting your filters"
- Button: "Refresh" or "Clear Filters"

---

## 6. Charts

### 6.1 Line Chart

**Specifications:**
- Lines: 2-3px stroke
- Colors:
  - Line 1: `#2563EB` (blue)
  - Line 2: `#7C3AED` (purple)
  - Line 3: `#22C55E` (green)
- Grid: Horizontal lines, `#111827`, 1px
- Axes: `#6B7280`, 12px
- Tooltip: Card style on hover

---

### 6.2 Bar Chart

**Bars:**
- Fill: `#2563EB`
- Border Radius: 4px top corners
- Hover: Lighter `#3B82F6`
- Gap: 8-12px

---

### 6.3 Pie / Donut Chart

**Segments:**
- Colors: Blue, Purple, Red, Amber, Green
- Hover: Scale 1.05, lighter shade
- Labels: Outside with lines

---

### 6.4 Sparkline

**Specifications:**
- Height: 32-40px
- Width: Fluid
- Stroke: 2px, `#2563EB`
- No axes or labels
- Fill below: Optional gradient

---

## 7. Overlays

### 7.1 Modal

**Overlay:**
- Background: `#000000` 60% opacity
- Z-index: 2000
- Click to close (optional)

**Modal Container:**
- Background: `#020617`
- Border: 1px `#1F2937`
- Border Radius: 16px
- Shadow: Heavy
- Max Width: 600px
- Padding: 24px
- Center of screen

**Header:**
- Title: 20px, SemiBold
- Close button: Top-right

**Body:**
- Scrollable if needed
- Max height: 70vh

**Footer:**
- Padding Top: 16px
- Border Top: 1px `#1F2937`
- Buttons: Right-aligned

---

### 7.2 Drawer (Side Panel)

**Specifications:**
- Position: Fixed right (or left)
- Width: 400-480px
- Height: 100vh
- Background: `#020617`
- Shadow: Heavy left shadow
- Z-index: 1500
- Animation: Slide in 300ms

**Overlay:**
- Same as modal overlay
- Click to close drawer

**Structure:**
- Header (64px)
- Tabs (48px) - optional
- Body (scrollable)
- Footer (optional, actions)

---

### 7.3 Tooltip

**Specifications:**
- Background: `#111827`
- Text: 12-14px, `#F9FAFB`
- Padding: 6-8px
- Border Radius: 6px
- Max Width: 200px
- Arrow: 6px triangle pointing to element
- Z-index: 3000

**Positioning:**
- Auto-adjust to stay in viewport
- Prefer: Top or bottom of trigger element

---

### 7.4 Popover

**Specifications:**
- Similar to Tooltip but larger
- Background: `#020617`
- Border: 1px `#1F2937`
- Padding: 12-16px
- Max Width: 320px
- Can contain interactive elements

---

## 8. Navigation

### 8.1 Sidebar Navigation

See: [[📄 BrightRoot Admin Dashboard - UI Spec]] for detailed specs

---

### 8.2 Breadcrumbs

**Specifications:**
- Font: 12-14px, `#6B7280`
- Separator: "/" or ">" between items
- Current page: `#F9FAFB`, not clickable
- Links: Hover `#2563EB`

---

### 8.3 Tabs

**Specifications:**
- Height: 48px
- Font: 14-16px, Medium
- Padding: 12-16px
- Border Bottom: 2px transparent

**Active:**
- Text: `#F9FAFB`
- Border Bottom: 2px `#2563EB`

**Inactive:**
- Text: `#9CA3AF`
- Hover: `#F9FAFB`

---

## 9. Feedback Components

### 9.1 Alert / Toast

**Specifications:**
- Width: 400px
- Padding: 16px
- Border Radius: 12px
- Position: Top-right or bottom-right
- Shadow: Heavy
- Auto-dismiss: 5 seconds (configurable)

**Variants:**
- Success: Green accent, checkmark icon
- Error: Red accent, X icon
- Warning: Amber accent, triangle icon
- Info: Blue accent, info icon

---

### 9.2 Loading Spinner

**Specifications:**
- Size: 20-40px (variants)
- Border: 3px
- Border Color: `#2563EB` top, transparent sides
- Animation: Spin 1s infinite

---

### 9.3 Progress Bar

**Specifications:**
- Height: 4-8px
- Background: `#1F2937`
- Fill: `#2563EB`
- Border Radius: 999px
- Transition: Width 300ms ease

---

### 9.4 Skeleton Screen

**Specifications:**
- Background: `#1F2937`
- Shimmer: Linear gradient animation
- Border Radius: Match content shape
- Use: Loading state for cards, tables, text

---

## 10. Icons

### Icon System

**Library:** Heroicons, Lucide, or Phosphor Icons

**Sizes:**
- Small: 16px
- Medium: 20px (default)
- Large: 24px
- XLarge: 32px

**Colors:**
- Match text color of parent
- Use currentColor for flexibility

**Stroke Width:**
- Regular: 1.5px
- Bold: 2px

---

## 11. Spacing System

**Scale:** 4px base unit

- xs: 4px
- sm: 8px
- md: 12px
- lg: 16px
- xl: 24px
- 2xl: 32px
- 3xl: 48px
- 4xl: 64px

---

## 12. Implementation Notes

### Figma Best Practices

1. **Auto Layout:**
   - Use for all components
   - Define padding, gap, alignment

2. **Variants:**
   - Create variants for states (default, hover, active, disabled)
   - Use component properties

3. **Naming Convention:**
   - Component/Variant/State
   - Example: Button/Primary/Hover

4. **Colors:**
   - Use styles, not raw values
   - Link to design tokens

5. **Typography:**
   - Use text styles
   - Define for each type scale

---

*This component library ensures consistency across all VideoLink Live and BrightRoot interfaces.*

**Version 1.0 | 2025**