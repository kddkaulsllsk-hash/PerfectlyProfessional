# VLESS Proxy Management System

## Overview

This is an enterprise-grade VLESS proxy management system with a full-stack architecture. The application provides a comprehensive admin dashboard for managing proxy users, monitoring proxy endpoints, tracking connection logs, analyzing traffic data, and handling security events. It includes features for real-time monitoring, QR code generation for easy client configuration, and detailed analytics with data visualization.

The system is designed as a secure, professional tool for managing VLESS proxy infrastructure with advanced monitoring capabilities, health checks, and automated proxy switching based on performance metrics.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & Build System:**
- React 18 with TypeScript for type-safe UI development
- Vite as the build tool and development server with hot module replacement (HMR)
- Wouter for lightweight client-side routing instead of React Router

**UI Component System:**
- shadcn/ui component library (New York variant) built on Radix UI primitives
- Tailwind CSS for styling with custom theme configuration
- Material Design 3 principles for enterprise dashboard aesthetics
- Comprehensive design system with custom color tokens, spacing primitives, and typography hierarchy
- Dark/light theme support with system preference detection

**State Management & Data Fetching:**
- TanStack Query (React Query) v5 for server state management, caching, and data synchronization
- Custom query client with configured fetch behaviors and error handling
- Real-time data refresh capabilities for monitoring features

**Form Handling:**
- React Hook Form with Zod schema validation via @hookform/resolvers
- Type-safe form validation matching backend schema definitions
- Drizzle-zod for automatic schema generation from database models

**Data Visualization:**
- Recharts library for charts, graphs, and analytics dashboards
- Custom chart components for traffic analysis, user statistics, and performance metrics
- Real-time traffic monitoring with area charts, bar charts, and pie charts

**Key UI Features:**
- Responsive sidebar navigation with collapsible states
- Comprehensive table views with sorting, filtering, and search
- Modal dialogs for CRUD operations
- Toast notifications for user feedback
- QR code generation with canvas-based rendering for proxy configuration sharing
- Real-time status indicators and health monitoring displays

### Backend Architecture

**Runtime & Server:**
- Node.js with Express.js as the web framework
- TypeScript throughout for type safety
- HTTP server created via Node's native `http` module
- Custom middleware for JSON parsing, URL encoding, and request logging
- Structured logging with timestamps and request duration tracking

**API Design:**
- RESTful API endpoints organized by feature domain:
  - `/api/dashboard/*` - Dashboard statistics and overview data
  - `/api/analytics/*` - Traffic and user analytics
  - `/api/users/*` - Proxy user management (CRUD)
  - `/api/proxies/*` - Proxy endpoint management and health checks
  - `/api/logs/*` - Connection log retrieval
  - `/api/security/*` - Security event tracking and management
  - `/api/settings/*` - System configuration
- Request validation using Zod schemas
- Error handling with appropriate HTTP status codes
- Support for raw body access (for webhooks if needed)

**Storage Layer:**
- Abstract storage interface (`IStorage`) for database operations
- Separation of concerns with dedicated methods for each entity type
- Support for complex queries (filtering, sorting, pagination)
- Transaction support for data consistency

**Build & Deployment:**
- ESBuild for server-side bundling with optimized external dependencies
- Selective bundling to reduce cold start times (bundling frequently-used packages)
- Static file serving in production from compiled Vite output
- Separate development and production modes with different build targets

### Data Storage Solutions

**Database:**
- PostgreSQL as the primary database (via Drizzle ORM configuration)
- Neon serverless driver (@neondatabase/serverless) for database connectivity
- Connection via DATABASE_URL environment variable

**ORM & Schema Management:**
- Drizzle ORM for type-safe database queries
- Schema-first approach with TypeScript definitions in `shared/schema.ts`
- Automatic migration generation via drizzle-kit
- Shared schema types between frontend and backend for type consistency

**Database Schema:**

Core entities include:

1. **proxy_users** - VLESS user accounts with UUID-based authentication
   - Traffic limits and usage tracking
   - Expiration dates and status management (active, expired, suspended, disabled)
   - Connection limits and last connection tracking
   
2. **proxy_endpoints** - Proxy server endpoints with health monitoring
   - Address (IP:port), protocol type (vless, vmess, trojan)
   - Health status, latency metrics, success rates
   - Primary endpoint designation for automatic failover
   
3. **connection_logs** - Historical connection tracking
   - User associations, timestamp, duration
   - Data transfer metrics (bytes uploaded/downloaded)
   - IP addresses and geographic information
   
4. **security_events** - Security incident tracking
   - Event types, severity levels, IP addresses
   - Resolution status and timestamps
   - Detection of suspicious activities

5. **system_settings** - Key-value configuration store
   - Application-wide settings
   - Feature flags and operational parameters

**Data Models:**
- Insert schemas generated from Drizzle table definitions using createInsertSchema
- TypeScript inference for Select types from table schemas
- Zod validation schemas for runtime type checking
- Shared types between client and server via `@shared` path alias

### Authentication & Authorization

**Current State:**
- No authentication system implemented in the current codebase
- Package.json includes passport and passport-local dependencies (prepared for future implementation)
- Express-session with connect-pg-simple for session storage (configured but not active)

**Security Considerations:**
- Raw body access available for webhook signature verification
- Rate limiting capability via express-rate-limit (dependency available)
- CORS middleware available but not currently configured
- Session configuration would use PostgreSQL-backed session store when implemented

### External Dependencies

**Third-Party Services:**
- Scamalytics API integration (referenced in attached Cloudflare Worker code)
  - IP reputation checking and fraud detection
  - Configuration for username, API key, and base URL
  - Used for security event monitoring

**Cloudflare Workers Integration:**
- VLESS proxy worker implementation (found in attached_assets)
- Cloudflare D1 database for proxy health tracking and auto-switching
- Cloudflare sockets API for proxy connections
- QR code generation features built into worker

**Email Services:**
- Nodemailer dependency available for email notifications
- Not currently configured but prepared for alerts and user communications

**Fonts & Assets:**
- Google Fonts (Roboto, Inter, JetBrains Mono)
- Preconnect optimization for font loading
- Custom favicon support

**Development Tools:**
- Replit-specific plugins for vite:
  - Runtime error modal overlay
  - Cartographer (code navigation)
  - Dev banner
- Only loaded in development environment on Replit platform

**Payment Processing:**
- Stripe SDK included as dependency (not actively used in current implementation)
- Prepared for potential subscription or payment features

**AI/ML Services:**
- OpenAI and Google Generative AI SDKs available
- Could be used for analytics insights, anomaly detection, or chatbot features

**File Handling:**
- Multer for file uploads (dependency present)
- XLSX library for spreadsheet export/import capabilities

**Utility Libraries:**
- date-fns for date manipulation and formatting
- nanoid for ID generation
- uuid for UUID generation (VLESS user identifiers)
- jsonwebtoken for JWT operations (prepared for auth)
- zod-validation-error for better error messages