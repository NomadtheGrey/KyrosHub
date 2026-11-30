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
- **ORM**: Drizzle ORM with PostgreSQL dialect
- **Schema Location**: `shared/schema.ts` - contains user table with id, username, password
- **Storage Pattern**: Interface-based storage abstraction (`IStorage`) with in-memory implementation (`MemStorage`) - designed for easy swap to database implementation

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
  routes.ts       # API route registration
  storage.ts      # Data storage abstraction
  static.ts       # Static file serving
  vite.ts         # Vite dev server integration
shared/           # Shared code between client/server
  schema.ts       # Drizzle database schema
```

### Design System
- Uses a unified design language documented in `design_guidelines.md`
- Theme support with dark/light modes via CSS variables
- Consistent spacing using Tailwind's scale (2, 4, 8, 12, 16)
- Typography: Inter for UI, JetBrains Mono for code
- Shared components: Header (h-16, sticky), Footer, ThemeToggle

### Path Aliases
- `@/*` → `./client/src/*`
- `@shared/*` → `./shared/*`
- `@assets` → `./attached_assets`

## External Dependencies

### Database
- **PostgreSQL**: Required for production (configured via `DATABASE_URL` environment variable)
- **Drizzle Kit**: Used for database migrations (`drizzle-kit push`)

### UI Framework
- **Radix UI**: Complete set of accessible UI primitives
- **shadcn/ui**: Pre-configured component library (new-york style)

### External Services (configured but may need API keys)
- Google Generative AI (`@google/generative-ai`)
- OpenAI SDK (`openai`)
- Stripe for payments (`stripe`)
- Nodemailer for emails (`nodemailer`)

### Key Runtime Dependencies
- Express with session management (`express-session`, `connect-pg-simple`)
- Authentication support (`passport`, `passport-local`)
- Form handling (`react-hook-form`, `@hookform/resolvers`)
- Date utilities (`date-fns`)
- Validation (`zod`, `drizzle-zod`)