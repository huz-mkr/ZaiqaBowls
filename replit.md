# Zaiqa Bowls - Food Delivery Platform

## Overview

Zaiqa Bowls is a premium rice bowl delivery platform specializing in biryani, pulao, and fried rice. The application features a gamified user experience with a daily spin wheel for tokens and discounts, integrated payment processing via Stripe, and a dark-themed modern UI inspired by high-end food delivery platforms.

The platform includes customer-facing features (menu browsing, cart management, checkout, order tracking) and administrative capabilities (order management, dish management). Users earn tokens through daily spins that can be redeemed for discounts on orders.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & Tooling:**
- React 18+ with TypeScript for type safety
- Vite as the build tool and development server
- Wouter for client-side routing (lightweight alternative to React Router)
- TanStack Query (React Query) for server state management and caching
- React Hook Form with Zod validation for form handling

**UI Component System:**
- Radix UI primitives for accessible, unstyled components
- Shadcn/ui component library with "new-york" style variant
- Tailwind CSS for styling with custom dark theme configuration
- Class Variance Authority (CVA) for component variant management
- Framer Motion for animations (spin wheel feature)

**Design System:**
- Dark-first design with custom color palette defined in CSS variables
- Premium aesthetic with red accent colors (HSL 0 72% 51%)
- Inter font family for headings/body, JetBrains Mono for numerical displays
- Responsive design with mobile-first approach

### Backend Architecture

**Server Framework:**
- Express.js as the HTTP server
- TypeScript for type safety across the stack
- Session-based authentication using Replit Auth (OpenID Connect)
- Express session with PostgreSQL session store

**API Structure:**
- RESTful API endpoints under `/api` prefix
- Authentication middleware (`isAuthenticated`) protecting user routes
- Admin-only routes with role-based access control
- Centralized error handling middleware

**Key API Routes:**
- `/api/auth/*` - Authentication endpoints (user session, login/logout)
- `/api/dishes` - Dish management (CRUD operations)
- `/api/cart` - Shopping cart operations
- `/api/orders` - Order placement and retrieval
- `/api/favorites` - User favorite dishes
- `/api/spin` - Daily spin wheel mechanics
- `/api/admin/*` - Administrative functions

### Data Storage

**Database:**
- PostgreSQL (via Neon serverless driver with WebSocket support)
- Drizzle ORM for type-safe database queries
- Schema-first approach with TypeScript types generated from schema

**Schema Design:**
- `users` - User profiles with token balance, admin flags
- `sessions` - Server-side session storage (Replit Auth requirement)
- `dishes` - Menu items with pricing, categories, images
- `cart_items` - Shopping cart with dish references
- `orders` - Order history with status tracking
- `delivery_addresses` - Saved delivery locations
- `reviews` - Dish ratings and comments
- `favorites` - User-favorited dishes
- `daily_spins` - Spin wheel tracking (one per user per day)

**Data Relationships:**
- User → Cart Items, Orders, Favorites, Reviews, Addresses (one-to-many)
- Dishes → Cart Items, Reviews (one-to-many)
- Orders contain JSON array of items with denormalized dish data

### External Dependencies

**Payment Processing:**
- Stripe integration for checkout and payment handling
- @stripe/stripe-js and @stripe/react-stripe-js for frontend
- Stripe webhook support for payment confirmation
- Payment intents API for secure transaction processing

**Authentication:**
- Replit Auth (OpenID Connect) for user authentication
- Custom passport strategy integration
- Session management with connect-pg-simple
- User profile data from OIDC claims (email, name, avatar)

**Image Hosting:**
- Unsplash CDN for dish images (via image URLs in database)
- No local file upload system - external image URLs only

**Development Tools:**
- @replit/vite-plugin-runtime-error-modal for error overlay
- @replit/vite-plugin-cartographer for Replit integration
- @replit/vite-plugin-dev-banner for development environment indication

### Key Design Patterns

**State Management:**
- Server state managed via TanStack Query with aggressive caching
- Query invalidation pattern for optimistic updates
- Centralized API client (`apiRequest`) with credential handling
- Unauthorized error detection triggers re-authentication flow

**Authentication Flow:**
- Protected routes redirect to `/api/login` when unauthenticated
- Server-side session validation on all protected endpoints
- Client-side user context via `useAuth` hook
- 401 errors trigger automatic login redirect with toast notification

**Gamification:**
- Daily spin wheel limited to once per 24 hours per user
- Random prize selection (tokens or discount percentages)
- Token balance persisted in user profile
- Tokens redeemable during checkout for order discounts

**Admin Features:**
- Role-based access via `isAdmin` boolean flag
- Separate admin routes for order management
- Order status updates (pending → preparing → delivering → delivered)
- Dish CRUD operations restricted to admin users

**Error Handling:**
- Centralized error middleware catches all route errors
- Toast notifications for user-facing errors
- Automatic retry logic disabled on queries (staleTime: Infinity)
- Specific handling for 401 unauthorized errors