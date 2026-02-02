# ASAD STORE - أسد ستور

## Overview

ASAD STORE is a bilingual (Arabic/English) e-commerce web application for selling carefully selected thrift clothing (ثريفت مختارة بعناية). Our clothes go through complete preparation: precise sorting, dry cleaning, sterilization, and ironing. The platform features three main product categories: men's clothing, women's clothing, and free items. Built as a full-stack TypeScript application with a React frontend and Express backend, the site supports:
- Full bilingual support with Arabic RTL and English LTR layouts
- Dark/light theme switching
- Multi-currency support (JOD, SAR, AED, KWD, BHD, OMR, QAR, USD) with auto-detection
- Admin panel for product management

## Recent Changes (January 2026)

- **Bilingual System**: Complete Arabic/English language switching with translations for all UI text
- **Multi-Currency System**: Support for Gulf currencies (SAR, AED, KWD, BHD, OMR, QAR), USD, and JOD with automatic country detection using geolocation API and manual currency selector in header
- **Image Zoom Feature**: Customers can click product images to view them in fullscreen with zoom controls (up to 4x magnification)
- **Admin Panel**: Full product management at /admin route
- **RTL/LTR**: Automatic direction switching based on language
- **Shopping Cart & Checkout**: Full cart system with email verification using Resend API
- **Free Products**: Special codes required for free items, codes persist until order completion
- **Orders Management**: Admin page for viewing, filtering, and managing orders with status updates
- **Sales Analytics**: Admin dashboard with revenue stats, daily sales chart, top products/cities
- **Mobile-First Design**: Bottom navigation bar with glass morphism, 44px+ touch targets, smooth animations, optimized layouts for all pages
- **Multi-Image Products**: Products support multiple images with gallery view, thumbnails, and navigation arrows on product detail pages
- **AI Multi-Image Analysis**: When adding products, admins can upload multiple images and analyze them together with AI to auto-fill brand, color (25+ color options), category, description, and more using OpenAI GPT-4 Vision
- **AVIF Image Conversion**: All uploaded product images are automatically converted to AVIF format for optimal compression and quality
- **Smart Size System**: Intelligent size parsing that auto-detects format (M, EU 40, UK 12, etc.) and shows all equivalents. Includes size calculator where customers enter body measurements (bust/waist/hips for clothing, foot length for shoes) to get personalized size recommendations

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight React router)
- **State Management**: TanStack React Query for server state
- **Styling**: Tailwind CSS with CSS variables for theming
- **UI Components**: shadcn/ui component library (New York style) built on Radix UI primitives
- **Build Tool**: Vite with hot module replacement

The frontend follows a component-based architecture with:
- Page components in `client/src/pages/`
- Reusable components in `client/src/components/`
- UI primitives in `client/src/components/ui/`
- Custom hooks in `client/src/hooks/`

### Backend Architecture
- **Framework**: Express 5 on Node.js
- **Language**: TypeScript with ESM modules
- **API Pattern**: RESTful JSON API with `/api` prefix
- **Development**: tsx for TypeScript execution, Vite middleware for development

The server uses a modular structure:
- `server/index.ts` - Application entry point and middleware setup
- `server/routes.ts` - API route definitions
- `server/storage.ts` - Data access layer (currently in-memory, prepared for database)
- `server/vite.ts` - Development server with Vite integration
- `server/static.ts` - Production static file serving

### Data Layer
- **ORM**: Drizzle ORM with PostgreSQL dialect
- **Schema**: Defined in `shared/schema.ts` using Drizzle's schema builder
- **Validation**: Zod schemas generated from Drizzle schemas via drizzle-zod
- **Current State**: Schema defined but using in-memory storage with sample data

The schema includes:
- Users table (id, username, password)
- Product interface (not yet a database table) with fields for name, price, category, size, color, condition, etc.

### Theming System
- CSS variables defined in `client/src/index.css` for light/dark modes
- Theme context provider for runtime theme switching
- Tailwind configured to use CSS variable-based colors
- Support for RTL layout with Arabic language

## External Dependencies

### Database
- **PostgreSQL**: Configured via `DATABASE_URL` environment variable
- **Drizzle Kit**: Database migrations stored in `/migrations` directory
- **Session Store**: connect-pg-simple for session persistence (when auth is implemented)

### Frontend Libraries
- **@tanstack/react-query**: Server state management and caching
- **Radix UI**: Accessible UI primitives (dialog, dropdown, tabs, etc.)
- **Embla Carousel**: Product carousels
- **Lucide React**: Icon library
- **date-fns**: Date formatting utilities

### Build & Development
- **Vite**: Frontend bundling with React plugin
- **esbuild**: Server bundling for production
- **Tailwind CSS**: Utility-first styling with PostCSS

### Replit-Specific
- `@replit/vite-plugin-runtime-error-modal`: Error overlay in development
- `@replit/vite-plugin-cartographer`: Development tooling
- `@replit/vite-plugin-dev-banner`: Development environment indicator

### Production Considerations
The build script (`script/build.ts`) bundles select dependencies to reduce cold start times, including: express, drizzle-orm, pg, and other commonly used packages.