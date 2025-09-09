# Overview

This is a full-stack TypeScript web application built with React frontend and Express backend. The project appears to be a starter template or boilerplate for building modern web applications with a clean architecture. It uses a monorepo structure with shared code between client and server, implements modern UI components with shadcn/ui, and is configured for PostgreSQL database integration through Drizzle ORM.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React 18 with TypeScript using Vite as the build tool
- **UI Library**: shadcn/ui components built on top of Radix UI primitives
- **Styling**: Tailwind CSS with custom design tokens and CSS variables for theming
- **State Management**: TanStack React Query for server state management
- **Routing**: Wouter for lightweight client-side routing
- **Form Handling**: React Hook Form with Zod validation through @hookform/resolvers

## Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **Development**: tsx for TypeScript execution in development
- **Build**: esbuild for production bundling
- **Storage Interface**: Abstracted storage layer with in-memory implementation as default

## Database Architecture
- **ORM**: Drizzle ORM configured for PostgreSQL
- **Database**: PostgreSQL (configured but not necessarily provisioned)
- **Schema Management**: Centralized schema definition in shared directory
- **Migrations**: Drizzle Kit for database migrations
- **Validation**: Drizzle-Zod integration for runtime type safety

## Development Architecture
- **Monorepo Structure**: Shared code between client and server
- **Hot Reload**: Vite HMR for frontend, tsx watch mode for backend
- **Path Aliases**: Configured TypeScript path mapping for clean imports
- **Code Organization**: Separation of concerns with dedicated directories for components, pages, hooks, and utilities

## Authentication & Session Management
- **Session Store**: PostgreSQL session storage using connect-pg-simple
- **Database Provider**: Neon Database serverless PostgreSQL
- **User Model**: Basic user schema with username/password authentication

## UI Component System
- **Design System**: shadcn/ui with "new-york" style variant
- **Component Library**: Comprehensive set of accessible components including forms, navigation, data display, and feedback components
- **Theming**: CSS custom properties with light/dark mode support
- **Icons**: Lucide React icon library
- **Typography**: Inter font family with custom font loading

# External Dependencies

## Database Services
- **Neon Database**: Serverless PostgreSQL hosting (@neondatabase/serverless)
- **Connection**: PostgreSQL connection via DATABASE_URL environment variable

## UI & Styling Libraries
- **Radix UI**: Accessible component primitives for complex UI components
- **Tailwind CSS**: Utility-first CSS framework with custom configuration
- **Class Variance Authority**: For component variant management
- **Embla Carousel**: Carousel component implementation

## Development Tools
- **Vite**: Frontend build tool and development server
- **Replit Integration**: Development environment integration with runtime error overlay and cartographer plugin
- **esbuild**: Fast JavaScript bundler for production builds

## Form & Validation
- **React Hook Form**: Form state management and validation
- **Zod**: TypeScript-first schema validation
- **date-fns**: Date manipulation utilities

## State Management
- **TanStack React Query**: Server state management with caching and synchronization
- **Wouter**: Lightweight routing solution

## Utility Libraries
- **clsx & tailwind-merge**: Conditional CSS class management
- **cmdk**: Command palette interface component
- **nanoid**: Unique ID generation