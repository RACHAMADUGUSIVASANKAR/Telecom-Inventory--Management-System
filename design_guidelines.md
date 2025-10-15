# Telecom Inventory Management System (TIMS) - Design Guidelines

## Design Approach: Modern Enterprise Dashboard System
**Selected Framework**: Hybrid approach inspired by Linear's clean interface, Notion's data organization, and Material Design principles for enterprise applications. Focus on information density without overwhelming users, with clear visual hierarchy for complex inventory data.

---

## Core Design Elements

### A. Color Palette

**Dark Mode (Primary)**
- Background Base: `222 8% 11%` (deep neutral)
- Surface: `222 8% 15%` (elevated cards/panels)
- Surface Elevated: `222 8% 18%` (modals, dropdowns)
- Primary Brand: `210 100% 60%` (professional blue for CTAs, active states)
- Success: `142 76% 45%` (stock in, positive metrics)
- Warning: `38 92% 50%` (low stock alerts)
- Danger: `0 84% 60%` (out of stock, critical alerts)
- Text Primary: `210 20% 98%`
- Text Secondary: `215 14% 65%`
- Border: `220 13% 25%`

**Light Mode**
- Background: `0 0% 98%`
- Surface: `0 0% 100%`
- Primary: `210 100% 50%`
- Text: `222 47% 11%`

### B. Typography
- **Primary Font**: Inter (Google Fonts) - clean, highly readable for data tables
- **Display/Headers**: Space Grotesk (Google Fonts) - modern, professional
- **Monospace**: JetBrains Mono - for product codes, SKUs, numbers

**Scale**:
- Display (Dashboard Headers): 2.5rem / 700 weight
- H1 (Page Titles): 1.875rem / 600 weight
- H2 (Section Headers): 1.5rem / 600 weight
- H3 (Card Titles): 1.25rem / 600 weight
- Body: 0.875rem / 400 weight
- Small/Meta: 0.75rem / 400 weight
- Table Data: 0.8125rem / 500 weight (enhanced readability)

### C. Layout System
**Spacing Primitives**: Use Tailwind units of `2, 4, 6, 8, 12, 16` for consistent rhythm
- Component padding: `p-6` (cards), `p-8` (modals)
- Section spacing: `mb-8` between major sections
- Table cells: `px-4 py-3`
- Form fields: `gap-6` between field groups
- Dashboard metrics: `gap-4` for stat cards

**Grid Structure**:
- Dashboard: 4-column metric cards (grid-cols-1 md:grid-cols-2 lg:grid-cols-4)
- Product Grid: 3-column cards (grid-cols-1 md:grid-cols-2 lg:grid-cols-3)
- Main Content: max-w-7xl container with responsive padding

### D. Component Library

**Navigation**
- Top navigation bar: Fixed, 64px height, contains logo, global search, user menu, notifications
- Sidebar: 240px collapsed/64px, role-based menu items with icons (Heroicons)
- Breadcrumbs: Show current location in data hierarchy

**Dashboard Components**
- Metric Cards: Elevated surfaces with large numbers, trend indicators (arrows), sparkline charts
- Status Badges: Rounded-full pills for stock status (In Stock: green, Low: yellow, Out: red)
- Data Tables: Striped rows, sortable columns, inline actions, pagination
- Charts: Use Chart.js - bar charts for category distribution, line charts for stock trends

**Forms & Inputs**
- Input fields: Bordered with focus ring (ring-primary), helper text below
- Select dropdowns: Custom styled with chevron icon
- Multi-select: Tag-based with remove buttons
- File upload: Drag-drop zone for CSV/Excel import
- Action buttons: Primary (filled), Secondary (outline), Danger (red filled)

**Data Display**
- Product Cards: Image thumbnail, product code (mono font), name, category badge, stock level with color coding
- Supplier Cards: Company name, contact info, linked products count, last order date
- Transaction Lists: Timeline style with date headers, in/out indicators (green/red arrows)
- Search Results: Highlighted matching text, category filters sidebar

**Alerts & Notifications**
- Toast notifications: Top-right, auto-dismiss for actions (success/error)
- Alert banners: Full-width at page top for critical low-stock warnings
- Badge counters: Red dot on notification bell for unread alerts
- Modal confirmations: Centered, blurred backdrop for delete/critical actions

**Mobile Optimization**
- Hamburger menu for sidebar navigation
- Stacked metric cards (single column)
- Horizontal scrollable tables with fixed first column
- Bottom sheet modals for mobile forms
- Floating action button for quick add product/supplier

### E. Interaction Patterns
- Hover states: Subtle background lift on cards/rows (`hover:bg-surface-elevated`)
- Loading states: Skeleton screens for tables, spinner for actions
- Empty states: Illustrated placeholder with CTA to add first item
- Bulk actions: Checkbox selection with floating action toolbar
- Inline editing: Click-to-edit for quick updates in tables (pencil icon)

---

## Page-Specific Layouts

**Dashboard (Landing)**
- Top: 4-metric card row (Total Products, Low Stock Alerts, Active Suppliers, Today's Transactions)
- Middle: 2-column layout - Stock Level Chart (left 2/3) + Recent Activity Feed (right 1/3)
- Bottom: Critical Alerts table with action buttons

**Product Management**
- Header: Search bar (left), Filter dropdown, Add Product button (primary, right)
- View toggle: Grid/Table view switcher
- Table: Product Code | Image | Name | Category | Quantity | Price | Actions (edit/delete icons)
- Grid: Card layout with hover overlay for quick actions

**Supplier Management**
- Similar structure to Products
- Additional: Link Products button, Order History expandable rows

**Transaction History**
- Filter bar: Date range picker, Transaction type (In/Out), Product search
- Timeline view with grouped dates
- Export to CSV button (top-right)

---

## Images
No hero images required - this is a data-focused application. Use:
- Product thumbnails: 80x80px placeholders in tables, 200x200px in cards
- Empty state illustrations: Simple line-art SVG for "No products yet" states
- User avatars: 32px circular in navigation, 48px in user management
- Supplier logos: 120x60px in supplier cards (optional, fallback to initials)

---

## Accessibility
- Maintain 4.5:1 contrast ratio for all text
- Keyboard navigation for all interactive elements (focus visible rings)
- Screen reader labels for icon-only buttons
- Color + icon/text for status indicators (not color alone)
- Consistent dark mode across all inputs, modals, dropdowns