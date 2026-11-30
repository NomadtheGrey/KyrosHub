# KyrosHub

## Overview

KyrosHub is a central hub application that provides access to multiple Kyros ecosystem applications. It serves as a gateway linking to various tools including cloud storage (KyrosCloud), AI assistance (KyrosAI), mind mapping (KyrosMindmap), and map generation (KyrosMapweaver). The application follows a multi-app ecosystem design with a unified identity system and consistent design language across all apps.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight router)
- **State Management**: TanStack React Query for server state
- **Styling**: Tailwind CSS with CSS variables for theming
- **Component Library**: shadcn/ui (Radix UI primitives with custom styling)
- **Build Tool**: Vite with custom plugins for Replit integration

### Backend Architecture
- **Runtime**: Node.js with Express
- **Language**: TypeScript (ES modules)
- **Build Process**: esbuild for server bundling, Vite for client
- **Static Serving**: Express serves built client assets in production

### Data Layer
- **None.** The hub is a static link page: Express serves the built client and there are no API routes, no database, no storage, and no login. (The Replit template shipped with a Postgres/Drizzle users table and an in-memory storage stub; both were deleted 2026-11-29 — nothing ever used them.)

### Project Structure
```
client/           # React frontend application
  src/
    components/   # UI components (shared + shadcn/ui)
    pages/        # Route pages
    hooks/        # Custom React hooks
    lib/          # Utilities and query client
server/           # Express backend
  index.ts        # Server entry point
  routes.ts       # API route registration (currently no routes)
  static.ts       # Static file serving
  vite.ts         # Vite dev server integration
```

### Design System
- Uses a unified design language documented in `design_guidelines.md`
- Theme support with dark/light modes via CSS variables
- Consistent spacing using Tailwind's scale (2, 4, 8, 12, 16)
- Typography: Inter for UI, JetBrains Mono for code
- Shared components: Header (h-16, sticky), Footer, ThemeToggle

### Path Aliases
- `@/*` → `./client/src/*`

## External Dependencies

There is no database and no third-party service wired in. (An earlier version of this doc listed PostgreSQL, Google Generative AI, OpenAI, Stripe, and Nodemailer — none of those were ever installed and nothing called them; removed 2026-11-29.)

### Key Runtime Dependencies
- Express (serves the built client; no sessions, no auth)
- Form handling (`react-hook-form`, `@hookform/resolvers`)