# Design Guidelines: Inbox Feedback Agent

## Design Approach

**Selected Approach**: Design System (Linear-inspired productivity interface)

**Justification**: This is a utility-focused productivity tool for managing structured feedback tickets. The application requires efficiency, clarity, and rapid information parsing. Linear's design principles excel at issue tracking with clean data presentation, clear status indicators, and minimal visual noise.

**Key Design Principles**:
- Information hierarchy through typography scale, not color
- Generous whitespace for visual breathing room
- Consistent data presentation patterns
- Clear status communication through shape and placement
- Fast visual scanning with structured layouts

---

## Typography System

**Font Stack**: 
- Primary: 'Inter' from Google Fonts (400, 500, 600 weights)
- Monospace: 'JetBrains Mono' for ticket IDs and technical details

**Type Scale**:
- Page Titles: text-3xl font-semibold (for "Tickets", "Ticket Detail")
- Section Headers: text-xl font-semibold
- Card Titles/Ticket Titles: text-base font-semibold
- Body Text: text-sm font-normal
- Meta Information: text-xs font-normal (timestamps, IDs, sender emails)
- Labels/Tags: text-xs font-medium uppercase tracking-wide

**Hierarchy Rules**:
- Page titles always left-aligned with mb-8
- Section headers use mb-4
- Maintain consistent line-height of 1.5 for body text
- Ticket IDs and technical strings use monospace font

---

## Layout & Spacing System

**Tailwind Spacing Units**: Use 2, 4, 6, 8, 12, 16, 24 for consistency

**Container Strategy**:
- Main wrapper: max-w-7xl mx-auto px-6
- Content areas: max-w-5xl for optimal reading width on detail pages
- Full-width sections for tables/lists

**Spacing Patterns**:
- Page padding: py-8 (top/bottom)
- Card/Panel padding: p-6
- Section gaps: space-y-6 for vertical stacking
- Grid gaps: gap-4 for card grids, gap-6 for larger components
- Button groups: gap-2

**Responsive Breakpoints**:
- Mobile: Single column, full-width cards
- Tablet (md:): 2-column layouts for ticket cards
- Desktop (lg:): Full layouts with sidebars where appropriate

---

## Component Library

### Navigation
**Top Navigation Bar**:
- Fixed header with height h-16
- Left: Logo/App name (text-lg font-semibold)
- Right: Ticket count badge, settings icon
- Bottom border for separation
- Uses px-6 horizontal padding

### Status Badges
**Ticket Status Indicators**:
- Small pill-shaped badges (px-3 py-1 rounded-full)
- Text: text-xs font-medium uppercase tracking-wide
- Variants: "Drafted", "Clarifying", "Confirmed"
- Positioned: top-right of ticket cards

### Priority Indicators
**Visual Priority System**:
- Small circular dots (w-2 h-2 rounded-full)
- Placed inline before ticket titles
- P1/P2/P3 variants with different treatments

### Classification Tags
**Type Tags** (Feature/Bug/UX):
- Rectangular badges (px-2.5 py-1 rounded text-xs font-medium)
- Inline with ticket metadata
- Each type gets distinct visual treatment

### Cards
**Ticket Card Component**:
- Rounded corners (rounded-lg)
- Padding: p-6
- Border treatment for definition
- Hover state: slight elevation effect (transform transition)
- Structure:
  - Header row: Status badge + Priority dot + Type tag
  - Title: text-base font-semibold mb-2
  - Summary: text-sm mb-4 (truncated to 2 lines)
  - Footer: Meta row with timestamp, component tag, sender email

**Detail Panel**:
- Larger padding: p-8
- Full-width sections with consistent mb-6 spacing
- Clear section dividers (border-b with pb-6 mb-6)

### Tables/Lists
**Ticket List View**:
- Alternating row treatment for scannability
- Columns: Status (80px) | Title (flex-1) | Type (120px) | Priority (80px) | Component (140px) | Date (120px)
- Row height: h-16 for consistent rhythm
- Hover state on entire row
- Click target covers full row

### Forms & Inputs
**Email Thread Display**:
- Conversation bubbles with distinct sender/agent styling
- Message padding: p-4
- Timestamp below each message (text-xs)
- Thread container: space-y-4

### Buttons
**Primary Actions**:
- Height: h-10
- Padding: px-6
- Rounded: rounded-lg
- Font: text-sm font-medium

**Secondary Actions**:
- Same dimensions as primary
- Border treatment instead of fill

**Icon Buttons**:
- Square: w-10 h-10
- Centered icon alignment
- Rounded: rounded-lg

### Data Display
**Metadata Rows**:
- Grid layout: grid grid-cols-2 gap-x-8 gap-y-4
- Label: text-xs font-medium uppercase tracking-wide mb-1
- Value: text-sm
- Use for ticket details (Component, Priority, Impact, etc.)

**Screenshot Display**:
- Max width: max-w-2xl
- Border radius: rounded-lg
- Shadow for depth
- Caption below: text-xs mt-2

---

## Page-Specific Layouts

### Tickets List Page
**Layout**:
- Page title "Tickets" with count badge (mb-8)
- Filter bar: Horizontal pill buttons for status filtering (mb-6)
- Grid: grid grid-cols-1 md:grid-cols-2 gap-6
- Each ticket as interactive card
- Empty state: Centered message with illustration placeholder

### Ticket Detail Page
**Layout Structure**:
- Breadcrumb navigation (mb-6)
- Two-column layout on desktop (grid grid-cols-1 lg:grid-cols-3 gap-8)
- Main content (lg:col-span-2):
  - Ticket header with status, priority, type
  - Title (text-2xl font-semibold mb-4)
  - Summary section
  - Full description
  - Screenshot section
  - Email thread/conversation history
- Sidebar (lg:col-span-1):
  - Metadata panel (p-6 rounded-lg)
  - Quick actions (View Mock, Reply, etc.)
  - Classification details

### Mock Preview Page
**Split View Layout**:
- Full-screen experience (min-h-screen)
- Two-panel grid: grid grid-cols-1 lg:grid-cols-2
- Left panel:
  - Header "User Submission"
  - Screenshot display (original feedback)
  - Caption with sender info
- Right panel:
  - Header "Generated Mockup"
  - Wireframe using mock_params
  - Interactive elements demonstration
- Both panels: p-8 with scrollable overflow

---

## Animations

**Minimal Animation Strategy**:
- Card hover: Subtle transform scale (scale-[1.02]) with 200ms transition
- Button press: Slight scale-down (active:scale-95)
- Page transitions: None - instant navigation
- Loading states: Simple spinner, no elaborate animations
- Status changes: Fade transition on badge swap (300ms)

**Avoid**: Scroll-triggered animations, parallax effects, complex entrance animations

---

## Icons

**Icon Library**: Heroicons (outline style) via CDN

**Usage Patterns**:
- Navigation icons: w-5 h-5
- Card action icons: w-4 h-4
- Status indicators: w-3 h-3 (inline with text)
- Primary buttons with icons: Icon left, gap-2 spacing

**Common Icons**:
- Ticket/document icon for ticket cards
- Clock for timestamps
- Check circle for confirmed status
- Question mark circle for clarifying
- Edit pencil for draft status
- Email envelope for conversations
- External link for mock page navigation

---

## Accessibility

- Focus rings: Consistent focus-visible:ring-2 pattern across all interactive elements
- Keyboard navigation: Full keyboard support for all actions
- Labels: All form inputs have visible labels (text-sm font-medium mb-2)
- ARIA labels: Status badges include aria-label for screen readers
- Color independence: Never rely solely on color for meaning
- Touch targets: Minimum 44x44px (h-11 minimum for mobile buttons)
- Alt text: All screenshots require descriptive alt attributes