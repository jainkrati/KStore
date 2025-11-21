# E-Commerce Order Management System

## Overview

This is a full-stack e-commerce order management system built with React, Express, and PostgreSQL. The application provides a customer-facing storefront for browsing products and placing orders, along with an administrative dashboard for monitoring sales and managing discount codes. The system implements an "nth order discount" feature, automatically generating discount codes for every 3rd order placed.

**Key Features:**
- Product catalog with shopping cart functionality
- Session-based cart management
- Order processing with discount code support
- Admin analytics dashboard
- Automatic discount code generation based on order count
- Responsive UI with light/dark theme support

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework:** React with TypeScript, using Vite as the build tool

**Routing:** Wouter for client-side routing
- Three main routes: Shop (`/`), Cart (`/cart`), Admin (`/admin`)
- Simple, lightweight routing without React Router overhead

**State Management:** TanStack Query (React Query) for server state
- Centralized API request handling through `queryClient`
- Automatic caching and invalidation of cart and product data
- Custom `apiRequest` utility for standardized fetch operations

**UI Component Library:** shadcn/ui (Radix UI + Tailwind CSS)
- Material Design principles adapted for e-commerce
- "New York" style variant with custom color tokens
- Component path aliases configured for clean imports (`@/components`, `@/lib`, etc.)
- Comprehensive component set including cards, buttons, forms, dialogs, and toasts

**Styling Approach:**
- Tailwind CSS with custom design tokens for colors, spacing, and typography
- CSS variables for theme switching (light/dark mode)
- Custom utility classes for elevation effects (`hover-elevate`, `active-elevate-2`)
- Inter font for UI text, JetBrains Mono for monospaced data (prices, codes)

**Theme System:**
- React Context-based theme provider
- Persists user preference to localStorage
- Respects system color scheme preference as fallback

### Backend Architecture

**Framework:** Express.js with TypeScript

**Environment-Specific Setup:**
- Development mode: Vite dev server middleware with HMR
- Production mode: Serves static built assets
- Separate entry points (`index-dev.ts` and `index-prod.ts`)

**Session Management:**
- Express-session with in-memory storage (development)
- Session IDs used to track anonymous shopping carts
- Cookie-based sessions with 7-day expiration
- Sessions persist cart state across page refreshes

**API Design:**
- RESTful endpoints under `/api/*` prefix
- JSON request/response format
- Centralized error handling

**Key API Endpoints:**
- `GET /api/products` - Retrieve product catalog
- `GET /api/cart` - Fetch session cart items
- `POST /api/cart` - Add item to cart
- `PATCH /api/cart/:id` - Update cart item quantity
- `DELETE /api/cart/:id` - Remove cart item
- `POST /api/checkout` - Process order and clear cart
- `POST /api/discount/verify` - Validate discount code
- `GET /api/admin/analytics` - Retrieve admin dashboard data
- `POST /api/admin/discount` - Manually generate discount code

**Business Logic:**
- Every 3rd order triggers automatic discount code generation
- 10% discount applied when valid codes are used
- Discount codes are single-use and tracked by order association

### Data Storage

**ORM:** Drizzle ORM with PostgreSQL dialect

**Database Provider:** Neon serverless PostgreSQL (via `@neondatabase/serverless`)

**Schema Design:**

1. **Products Table:**
   - UUID primary keys
   - Name, description, price (decimal), image URL
   - Stock tracking (integer, defaults to 100)

2. **Cart Items Table:**
   - UUID primary keys
   - Session ID for anonymous cart tracking
   - Product ID reference and quantity

3. **Orders Table:**
   - UUID primary keys
   - Sequential order numbers (integer counter)
   - Session ID, subtotal, discount amount, total
   - Reference to discount code used (if any)
   - Item count and creation timestamp

4. **Discount Codes Table:**
   - UUID primary keys
   - Unique 8-character alphanumeric codes
   - Boolean flags: `isActive`, `isUsed`
   - Links to order that triggered generation and order where used
   - Timestamps for creation and usage

**Data Access Pattern:**
- `IStorage` interface defines contract for data operations
- `MemStorage` class provides in-memory implementation for development/testing
- Production uses database via Drizzle ORM queries
- Schema validation using Zod with drizzle-zod integration

**Migration Strategy:**
- Drizzle Kit for schema migrations
- Migration files stored in `/migrations` directory
- Manual push to database via `npm run db:push`

### External Dependencies

**Core Runtime:**
- Node.js with ES modules (`"type": "module"`)
- TypeScript for type safety across full stack

**Database:**
- PostgreSQL (provisioned via Neon serverless)
- Connection string via `DATABASE_URL` environment variable
- Drizzle ORM for type-safe queries

**UI Component Primitives:**
- Radix UI headless components (accordion, dialog, dropdown, popover, etc.)
- Provides accessible, unstyled component behaviors
- Full list: alert-dialog, avatar, checkbox, context-menu, hover-card, label, navigation-menu, progress, radio-group, scroll-area, select, separator, slider, switch, tabs, toast, tooltip

**Utility Libraries:**
- `clsx` and `tailwind-merge` for conditional className composition
- `class-variance-authority` for component variant styling
- `date-fns` for date formatting
- `nanoid` for generating unique identifiers
- `embla-carousel-react` for carousel components
- `cmdk` for command palette UI
- `react-hook-form` with `@hookform/resolvers` for form validation

**Development Tools:**
- Vite plugins: runtime error overlay, cartographer (Replit-specific), dev banner
- `tsx` for running TypeScript in development
- `esbuild` for server-side production bundling
- ESBuild preserves external packages and bundles for Node platform

**Session Storage:**
- `express-session` for session middleware
- `connect-pg-simple` available for PostgreSQL-backed sessions (not currently configured)

**Build Process:**
- Client: Vite builds React app to `dist/public`
- Server: ESBuild bundles Express app to `dist/index.js`
- Production starts bundled server which serves static client assets

**Environment Variables:**
- `DATABASE_URL` - PostgreSQL connection string (required)
- `SESSION_SECRET` - Session encryption key (defaults to dev key)
- `NODE_ENV` - Environment mode (development/production)