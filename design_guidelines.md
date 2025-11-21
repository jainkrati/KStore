# E-Commerce Order Management System - Design Guidelines

## Design Approach

**Selected Approach:** Design System (Material Design) with E-commerce Reference Patterns

**Justification:** This is a utility-focused application emphasizing transaction efficiency, data clarity, and administrative control. Material Design provides excellent patterns for forms, tables, and structured data while allowing tasteful integration of e-commerce UI patterns from Shopify and Stripe for cart/checkout experiences.

**Key Principles:**
- Clarity over decoration - transactions require confidence
- Immediate feedback for all user actions
- Progressive disclosure - show relevant information at the right time
- Trust signals throughout checkout flow

---

## Core Design Elements

### Typography
- **Primary Font:** Inter (Google Fonts)
- **Headings:** 
  - H1: 3xl, semibold (page titles)
  - H2: 2xl, semibold (section headers)
  - H3: xl, medium (component headers)
- **Body:** base, regular (default text)
- **Labels:** sm, medium (form labels, badges)
- **Data:** mono font for prices, codes, order IDs

### Layout System
**Spacing Units:** Use Tailwind units 2, 4, 6, 8, 12, 16
- Component padding: p-6 to p-8
- Section spacing: mb-8 to mb-12
- Form field gaps: gap-6
- Card spacing: space-y-4

**Grid Structure:**
- Main layout: Two-column desktop (70/30 split for cart/summary)
- Admin dashboard: Three-column metrics cards
- Product grid: 2-3 columns responsive

---

## Component Library

### Navigation
**Top Navigation Bar:**
- Fixed header with logo left, cart icon with badge (item count) right
- Secondary nav: "Shop" | "Orders" | "Admin" links
- Mobile: Hamburger menu

### Cart Components

**Product Card (In Cart):**
- Horizontal layout: Product image (80px square) | Details (flex-grow) | Quantity controls | Remove button
- Details include: Product name (medium weight), Unit price (subdued), Subtotal (prominent)
- Quantity: Decrement button | Number input | Increment button

**Cart Summary Panel (Sticky):**
- Subtotal with breakdown
- Discount code input field with "Apply" button
- Success/error messaging for discount validation
- Order total (large, bold)
- Primary "Checkout" button (full width)

### Checkout Flow

**Multi-Step Indicator:**
- Horizontal stepper: Cart → Checkout → Confirmation
- Active step highlighted, completed steps with checkmarks

**Checkout Form:**
- Single column layout, max-width prose
- Grouped sections: Shipping | Payment | Review
- Form fields with floating labels
- Order summary sticky on desktop (sidebar)

**Discount Code Section:**
- Input with inline validation
- Visual success state: Green check icon + "10% discount applied"
- Error state: Red text with clear messaging
- Code display: Monospace, uppercase, with copy button

### Admin Dashboard

**Metrics Cards Grid:**
- Four key metrics in 2x2 grid (desktop), stacked (mobile)
- Each card: Large number (3xl), Label (sm), Trend indicator
- Cards: Total Orders | Items Purchased | Revenue | Total Discounts

**Data Tables:**
- Clean table with alternating row backgrounds
- Headers: Sticky, medium weight, subdued background
- Columns: Order ID | Date | Items | Amount | Discount Code | Status
- Row actions: View details icon button
- Pagination at bottom

**Discount Codes List:**
- Card-based layout
- Each code: Code (large, monospace) | Status badge (Active/Used) | Generated date
- Filter: Show Active | Show Used | Show All

### Interactive States

**Loading States:**
- Skeleton screens for data tables
- Spinner for form submissions
- Disabled state during processing

**Success States:**
- Checkmark animation on successful checkout
- Toast notifications for cart updates
- Confirmation page with order summary

**Error Handling:**
- Inline field validation
- Alert banners for critical errors
- Clear error messages with actionable guidance

---

## Page Layouts

### Shop/Products Page
- Hero section (200px height) with store branding
- Product grid (3 columns desktop, 2 tablet, 1 mobile)
- Each product: Image | Name | Price | "Add to Cart" button

### Cart Page
- Full-width container, max-w-6xl
- Two-column: Cart items list (left, 2/3) | Summary panel (right, 1/3, sticky)
- Empty state: Centered message with "Continue Shopping" link

### Admin Dashboard
- Sidebar navigation (fixed, 240px)
- Main content area with page header
- Metrics grid at top
- Tabbed interface: Orders | Analytics | Discount Codes

---

## Animations
Use sparingly:
- Cart badge bounce on item add (scale transform)
- Smooth slide-in for toast notifications
- Fade transitions between checkout steps
- No page transition animations

---

## Images
**Hero Section:** Yes - 200px height banner image showing product arrangement or store aesthetic. Image should convey professionalism and trust for e-commerce context.

**Product Images:** Placeholder images (640x640px) with subtle border, centered product on clean background.

**Empty States:** Simple illustration or icon for empty cart, no orders states.