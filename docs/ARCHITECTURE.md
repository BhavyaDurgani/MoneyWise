# Architecture

## Runtime Topology

By default, MoneyWise runs as a **single Next.js 16 App Router deployment** serving both UI pages and `/api/*` Route Handlers. An optional standalone Node.js HTTP server (`src/backend/server.ts`, port `4000`) can be activated by setting `USE_STANDALONE_BACKEND=true`, which enables `beforeFiles` proxy rewrites in `next.config.ts`.

```mermaid
flowchart LR
  Browser["Browser (React 19)"] -->|"UI routes + RSC"| NextApp["Next.js App Router"]
  Browser -->|"Guest Mode state"| LocalStorage["localStorage (moneywise_guest_ledger_v1)"]
  Browser -->|"POST /api/*"| API["Next.js Route Handlers (default)"]
  NextApp -->|"Auth & SSR queries"| DB[("Neon PostgreSQL")]
  API -->|"Drizzle transactions"| DB
  API -->|"Pure deterministic engine"| Engine["src/backend/stories + finance"]
  Browser -->|"Client Guest Mode"| Engine
```

## Directory Boundaries

```text
src/
├── app/
│   ├── api/
│   │   ├── auth/{login,logout,me,register}/route.ts
│   │   ├── gameplay/{start,decide}/route.ts
│   │   └── health/route.ts
│   ├── dashboard/          # Authenticated portfolio overview + loading.tsx
│   ├── progress/           # Score analytics, milestones, history + loading.tsx
│   ├── profile/            # Read-only learner profile
│   ├── login/, register/   # Email/password auth pages
│   ├── stories/
│   │   ├── page.tsx        # Chapter folio library + loading.tsx
│   │   └── [slug]/
│   │       ├── page.tsx    # Interactive gameplay stage + loading.tsx
│   │       └── result/     # Split-reality debrief (Guest + Auth)
│   ├── globals.css         # Dual-theme CSS custom properties & keyframes
│   ├── layout.tsx          # Pre-paint theme script, Google Fonts link, AmbientBackdrop
│   └── page.tsx            # Landing page (Intro, MoneyRiverHero, FolioDeck, Lab, Matrix)
├── backend/
│   ├── auth/               # password.ts, rateLimit.ts, session.ts, tokens.ts
│   ├── db/                 # index.ts, schema.ts, seed.ts
│   ├── finance/            # calculations.ts (pure deterministic math)
│   ├── stories/            # types.ts, index.ts (runner + DFS solver), story-1..4
│   ├── validations/        # auth.ts (Zod schemas)
│   ├── env.ts              # Environment checks & validation
│   └── server.ts           # Optional standalone HTTP API parity server
└── frontend/
    ├── chapterArtwork.ts   # Dual-theme chapter image map
    ├── guestStorage.ts     # localStorage store + useSyncExternalStore helpers
    ├── utils.ts            # INR/date formatters and className helper
    └── components/
        ├── landing/        # MoneyRiverHero, ThreeForcesLab
        ├── layout/         # AppShell, Navbar, Footer, Logo
        ├── ledger/         # NodeVisual
        ├── motion/         # AmbientBackdrop, LandingIntroScene, MotionPrimitives, TreasurySkeleton
        ├── progress/       # ProgressCharts
        ├── stories/        # BanknoteFolioDeck, StoryLibraryClient, StoryGameplayClient,
        │                   # StoryDebriefView, GuestDebriefLoader, LiveTrajectoryChart, ResultCharts
        ├── theme/          # ThemeProvider, ThemeToggle
        ├── ui/             # ChapterArtBackdrop, DatabaseBanner
        └── viz/            # MoneyRiver, PillMatrixChart, RunwayBattery, BentoTreemap
```

## State & Persistence Strategy

- **Authenticated Mode:**
  - `POST /api/gameplay/start` resumes an active `in_progress` session or atomically abandons and starts a fresh run when `restart: true`.
  - `POST /api/gameplay/decide` verifies ownership, validates node alignment, executes `applyStoryChoice` server-side, performs an atomic conditional `UPDATE` inside a Drizzle transaction, appends an immutable row to `decisions`, and generates a `learning_reports` record on completion.
  - Dashboard and Progress pages deduplicate completed runs to **1 best run per chapter** so replaying bad branches never drags down a learner's score average.
- **Guest Mode:**
  - Mirrors the same `StorySimulationState`, `decisions`, and `computeOptimalPath()` structure inside `localStorage` (`moneywise_guest_ledger_v1`).
  - Uses React 19 `useSyncExternalStore` in client components to avoid hydration mismatches and cross-tab desync.

## Visual & Asset Organization

- **Dual Theme Tokens (`src/app/globals.css`):** `[data-theme="dark"]` (default, warm matte graphite & brass) and `[data-theme="light"]` (cool mist stone & forest slate). An inline pre-paint script in `layout.tsx` sets `data-theme` from `localStorage` before first paint.
- **High-Contrast Text Rule:** `--mw-pulse` is used strictly for fills and dark-focal highlights; light-surface text and borders use `--mw-pulse-text` (`#355712` in light mode) so WCAG contrast holds across both themes.
- **Static Image Separation (`public/images/`):**
  - `guilloche-{dark,light}.jpg` — global background micro-texture.
  - `chapters/ch0{1..4}-{dark,light}.jpg` — chapter folios, gameplay scene headers, and dashboard launchpad cards.
  - `intro/{rupee,intro-save,intro-debt,coins,intro-desk}.jpg` — reserved exclusively for `LandingIntroScene` so intro photography is never duplicated inside app pages.
