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
- **Build Tool**: Vite

### Backend Architecture
- **None.** There is no server: the hub is a static link page. `worker/index.ts` is a Cloudflare Worker that serves the built client as static assets (see `wrangler.toml` `[assets]`), with single-page-application fallback for the client routes. The old Express server was deleted in the 2026-11-30 Cloudflare conversion, along with the Replit config.

### App cards and the admin popup
- The cards on the hub page are **not** baked into the build: the page fetches them at load time from `GET /api/links`. They live in the `kyroshub-links` KV namespace (one JSON document, key `cards`, shaped `{ groups: string[], cards: Card[] }`); if KV is empty the Worker returns the built-in defaults.
- Cards are grouped: each card carries a `group` naming one of the groups, and the hub renders one section per group with the group name as its heading (only groups with cards render a heading), in group-list order with "General" last. Old KV docs — a plain card array, or `{ cards }` with no groups — still read fine: every card is treated as "General".
- The admin popup opens by clicking the KyrosHub logo in the header (`client/src/components/shared/AdminModal.tsx`). It asks for the secret word first, then shows two tabs: "Cards" edits the cards (each card has a Group dropdown — that is how a card moves between groups), and "Groups" manages the group list (add, rename inline, delete — deleting a group moves its cards to "General", which always exists and can neither be renamed nor deleted). No drag-and-drop anywhere: dropdowns work the same on a phone and on a PC (Adam, 2026-11-30). Saving posts to `POST /api/links`, and the Worker checks the word against the `ADMIN_SECRET` Worker secret before writing KV. No username, no password, no login page — the secret word is the only lock, by Adam's call. There is no separate `/admin` page.
- Card data is title, URL, description, and icon name. Card colors stay in code (CSS gradients by position) — making color editable would mean color schemes/theming, which Adam ruled out 2026-11-30. Title max 80 characters, URL max 500 (both shown as live counters in the popup); description has no length cap, by Adam's call 2026-11-30. Group names are 1–40 characters. Save errors name the card and the problem (e.g. "card 2: title is empty").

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
worker/           # Cloudflare Worker (serves the built client as static assets)
  index.ts        # Worker entry point (fetch handler)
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
- Form handling (`react-hook-form`, `@hookform/resolvers`)