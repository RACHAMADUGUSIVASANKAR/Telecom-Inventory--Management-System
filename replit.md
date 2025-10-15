# TIMS - Telecom Inventory Management System

## Overview

TIMS is a comprehensive web-based inventory management system designed for telecom businesses to track products, suppliers, and stock transactions. The application provides real-time alerts for low stock levels, detailed reporting and analytics, role-based access control, and data import/export capabilities. Built with a modern tech stack, it features a responsive dark-mode-first UI with enterprise-grade design patterns.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & Build System**
- React 18+ with TypeScript for type-safe component development
- Vite as the build tool and development server with HMR support
- Wouter for lightweight client-side routing
- React Hook Form with Zod validation for form management

**UI Component System**
- Shadcn/ui component library built on Radix UI primitives
- Tailwind CSS for utility-first styling with custom design tokens
- Dark mode as default with light mode support via theme provider
- Design inspired by Linear, Notion, and Material Design principles
- Typography: Inter (body), Space Grotesk (headers), JetBrains Mono (monospace)

**State Management**
- TanStack Query (React Query) for server state management with aggressive caching
- Custom hooks pattern for authentication and shared logic
- Context API for theme and sidebar state

**Data Visualization**
- Recharts library for charts (bar, line, pie charts)
- Dashboard with real-time metrics and category distribution

### Backend Architecture

**Server Framework**
- Express.js with TypeScript running on Node.js
- RESTful API design pattern with JSON responses
- Middleware chain: JSON parsing, URL encoding, request logging, error handling

**Authentication & Authorization**
- Replit Auth integration using OpenID Connect (OIDC)
- Passport.js strategy for authentication flow
- Express sessions with PostgreSQL storage (connect-pg-simple)
- Role-based access control (RBAC) with three roles: admin, manager, staff
- Protected routes with middleware: `isAuthenticated`, `requireRole`

**API Structure**
- `/api/auth/*` - Authentication endpoints (user session, login/logout)
- `/api/users/*` - User management (admin only)
- `/api/products/*` - Product CRUD, categories, CSV import, low stock alerts
- `/api/suppliers/*` - Supplier management with product count
- `/api/transactions/*` - Stock transaction tracking
- `/api/dashboard/*` - Aggregated statistics and analytics
- `/api/reports/*` - Category and supplier reports, stock trends

**Data Layer**
- Storage abstraction pattern via `IStorage` interface
- Drizzle ORM for type-safe database queries
- Repository pattern with methods for CRUD operations and complex queries

### Data Storage

**Database**
- PostgreSQL (via Neon serverless driver with WebSocket support)
- Drizzle ORM for schema definition and migrations
- Migration directory: `./migrations`

**Schema Design**
- `sessions` - Express session storage for authentication
- `users` - User accounts with RBAC (id, email, name, role, timestamps)
- `products` - Product inventory (id, code, name, category, description, quantity, price, reorderLevel, supplierId)
- `suppliers` - Supplier information (id, name, contact details, address)
- `transactions` - Stock movements (id, productId, userId, type [in/out], quantity, notes, timestamp)

**Relationships**
- Products → Suppliers (many-to-one)
- Transactions → Products (many-to-one)
- Transactions → Users (many-to-one)

**Query Patterns**
- Joined queries for product-supplier relationships
- Aggregations for dashboard stats (counts, sums)
- Filtering by category, stock levels, transaction types
- Sorting by date for recent activity

## External Dependencies

**Third-Party Services**
- Replit Auth (OIDC provider) - User authentication with issuer URL configuration
- Neon Database - Serverless PostgreSQL hosting

**Key NPM Packages**
- **UI/Frontend**: @radix-ui/* (35+ component primitives), @tanstack/react-query, react-hook-form, @hookform/resolvers, zod, tailwindcss, class-variance-authority, clsx, tailwind-merge, date-fns, recharts
- **Backend**: express, drizzle-orm, @neondatabase/serverless, passport, openid-client, express-session, connect-pg-simple, memoizee
- **Build Tools**: vite, @vitejs/plugin-react, typescript, esbuild, tsx, drizzle-kit
- **Development**: @replit/vite-plugin-runtime-error-modal, @replit/vite-plugin-cartographer (Repl-specific dev tools)

**Asset Management**
- Google Fonts CDN for typography (Inter, Space Grotesk, JetBrains Mono)
- Static assets served from `/attached_assets` directory

**CSV Import/Export**
- Client-side CSV parsing using native File API
- Server-side bulk insert for imported products