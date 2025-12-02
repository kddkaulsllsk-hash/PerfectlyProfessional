# VLESS Proxy Management System - Design Guidelines

## Design Approach

**Selected System:** Material Design 3  
**Justification:** Enterprise-grade admin dashboard with complex data visualization, real-time monitoring, and information-dense interfaces. Material Design 3 provides robust components for dashboards, data tables, charts, and forms while maintaining clarity at high information densities.

**Key Principles:**
- Information hierarchy through elevation and structure
- Consistent data visualization patterns
- Clear state communication (loading, success, error, warnings)
- Efficient space utilization for monitoring dashboards
- Professional, technical aesthetic befitting security infrastructure

---

## Typography System

**Font Family:** Roboto (primary), Roboto Mono (code/technical data)

**Hierarchy:**
- **Display/Hero:** 3xl (36px) / Bold - Dashboard titles, main headings
- **H1:** 2xl (24px) / Semibold - Section headers, card titles
- **H2:** xl (20px) / Semibold - Subsection headers
- **H3:** lg (18px) / Medium - Component headers
- **Body Large:** base (16px) / Regular - Primary content, form labels
- **Body:** sm (14px) / Regular - Secondary content, descriptions
- **Caption/Meta:** xs (12px) / Regular - Timestamps, metadata, helper text
- **Code/Technical:** sm (14px) / Mono - UUIDs, IPs, proxy addresses, configuration strings

---

## Layout System

**Spacing Primitives:** Tailwind units of 2, 4, 6, 8, 12, 16  
**Standard Usage:**
- Component padding: p-4, p-6
- Section spacing: gap-4, gap-6, gap-8
- Card padding: p-6
- Form element spacing: space-y-4
- Dashboard grid gaps: gap-6
- Icon-text spacing: gap-2

**Container Strategy:**
- Full-width admin shell with fixed sidebar
- Main content area: max-w-7xl with px-6
- Modal/dialog content: max-w-2xl
- Form containers: max-w-xl

---

## Component Library

### Navigation & Shell

**Top Bar:**
- Fixed header (h-16) with system logo, global search, notifications icon, admin profile dropdown, theme toggle
- Breadcrumb navigation below header for deep navigation context
- Real-time status indicators (proxy health, active connections count)

**Sidebar:**
- Fixed left sidebar (w-64) with collapsible option
- Navigation items with icons (Heroicons): Dashboard, Users, Proxies, Analytics, Security, Settings, Logs
- Active state indication with left border accent
- Grouped navigation sections with dividers

### Dashboard Cards

**Metric Cards (4-column grid on desktop):**
- Large numerical display for primary metric
- Trend indicator (↑↓) with percentage change
- Small sparkline chart showing 7-day trend
- Icon in top-right corner
- Subtle elevation (shadow-sm) with hover lift effect

**Chart Cards:**
- Card header with title and time range selector (24h/7d/30d/90d)
- Full-width responsive charts using Chart.js or Recharts
- Legend below chart
- Export data button in header

**Status Cards:**
- List of proxy endpoints with health indicators (green dot = healthy, red = unhealthy)
- Latency display in ms
- Last checked timestamp
- Quick action buttons (test, switch, configure)

### Data Tables

**User Management Table:**
- Sticky header with sortable columns: UUID (truncated with copy button), Name, Traffic Used/Limit, Expiration, Status, Actions
- Inline status badges (Active/Expired/Suspended)
- Row hover state with quick action buttons reveal
- Pagination controls at bottom
- Bulk action toolbar appears when rows selected
- Search and filter bar above table

**Analytics Tables:**
- Dense data presentation with alternating row treatment
- Expandable rows for detailed connection logs
- Export to CSV functionality

### Forms & Inputs

**User Creation/Edit Forms:**
- Single column layout for clarity
- Label above input pattern
- Helper text below inputs (text-sm)
- Required field indicators (*)
- Input groups for related fields (traffic limit + unit selector)
- Date picker for expiration dates
- UUID generation button with auto-fill
- Form actions: primary submit button + ghost cancel button, right-aligned

**Security Settings:**
- Toggle switches for features (2FA, Scamalytics, Rate Limiting)
- Inline configuration panels that expand when feature enabled
- Password/secret fields with show/hide toggle
- QR code display area for 2FA setup

### QR Code Generation

**QR Display Component:**
- Large QR code centered in card (size: 256x256px minimum)
- Configuration string displayed below in monospace font with copy button
- Download QR button
- Multiple format options (PNG, SVG)
- Share link generation

### Modals & Overlays

**Confirmation Dialogs:**
- Centered overlay with backdrop blur
- Max-w-md container
- Clear title (text-xl/semibold)
- Body text explaining action consequences
- Action buttons: Destructive action (red) + Cancel (ghost), right-aligned

**Detail Slideovers:**
- Right-side panel (w-96) for viewing user details, connection logs
- Slide-in animation from right
- Close button in top-right
- Scrollable content area
- Sticky footer with actions

### Status & Feedback

**Toast Notifications:**
- Top-right positioned
- Auto-dismiss after 5s
- Color-coded by type (no specific colors mentioned, but differentiated)
- Icon + message + close button
- Stack vertically with gap-2

**Loading States:**
- Skeleton screens for data tables and cards
- Spinner for action buttons
- Progress bars for uploads/processing
- Pulsing animation on skeleton elements

**Empty States:**
- Centered illustration or icon
- Primary message (text-lg/semibold)
- Secondary description
- Primary CTA button to resolve empty state

---

## Page Layouts

### Dashboard (Home)
- 4-column metric cards grid at top
- 2-column layout: Traffic chart (left, 2/3 width) + Active users list (right, 1/3 width)
- Recent activity feed full-width at bottom
- Real-time update indicators

### Users Management
- Search bar + Add User button header
- Filters sidebar (collapsible): Status, Traffic usage, Expiration
- Main area: Users data table with pagination

### Analytics
- Time range selector header
- Tab navigation: Overview, Traffic, Users, Proxies
- Grid of charts (2-column)
- Export dashboard button

### Proxy Health
- Grid of proxy endpoint cards (3-column)
- Each card shows: IP, latency graph, status, last check, test button
- Add new proxy form in collapsed accordion

### Security Center
- Security score/overview card at top
- Tabs: Scamalytics Logs, Rate Limit Events, Blocked IPs, 2FA Management
- Activity timeline for security events

### Settings
- Two-column layout: Settings navigation (left, w-64), Content area (right)
- Setting sections: General, Security, Proxies, Advanced
- Save button sticky at bottom of viewport

---

## Animations

Minimal and purposeful only:
- Smooth page transitions (150ms)
- Card hover lift (2px translate-y)
- Button press feedback (scale-95)
- Sidebar collapse/expand (200ms)
- Modal/dialog fade-in (200ms)
- Data refresh pulse on metric cards
- NO decorative animations, NO scroll-triggered effects

---

## Images

**No hero images or marketing imagery.** This is a technical admin interface.

**Icon Usage:**
- Heroicons throughout for navigation, actions, status indicators
- Proxy status: Server icon with health indicator dot overlay
- User management: User-circle icons
- Analytics: Chart-bar icons
- Security: Shield icons
- No decorative imagery - focus on data clarity and functional UI