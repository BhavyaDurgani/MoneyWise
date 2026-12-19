# MoneyWise — Story-Based Money-Choice Simulator

> **HACKDAY 2.0 (DECODEP)** · Track **FIN02**: *Story-Based Money-Choice Simulator* · Education Only (simulated INR)

MoneyWise is a full-stack financial literacy simulator built with Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, Drizzle ORM, and Neon Serverless PostgreSQL. Learners play four branching household money scenarios and observe the immediate and long-term impact of budgeting, compounding, inflation, EMIs, and missed payments.

---

## Documentation Index

- **[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)** — Runtime modes, directory layout, data flow, state management, and UI/asset architecture.
- **[docs/SECURITY.md](docs/SECURITY.md)** — Auth design, session signing, rate limiting, race-condition guards, HTTP headers, and deployment hardening notes.
- **[docs/STORIES_AND_MATH.md](docs/STORIES_AND_MATH.md)** — Ledger invariants, deterministic finance formulas, counterfactual optimal-path solver, and chapter assumptions.

---

## Key Capabilities

- **Four Branching Stories (`CH.01`–`CH.04`)**: Surplus income (`The Monthly Salary`), emergency shock (`The Unexpected Emergency`), variable cash flow (`The Seasonal Worker`), and inflation vs. EMI (`Buy Now or Save Later`).
- **Guest Mode + Authenticated Sync**: Every story runs immediately in-browser via `localStorage` (`moneywise_guest_ledger_v1`). Signing in syncs sessions, decisions, and reports to Neon PostgreSQL.
- **Interactive Simulation UI**:
  - Live proportional SVG **`MoneyRiver`** flow view with dashed hover-preview forecasts before committing a choice.
  - Contextual simulated **Bank / UPI / Bill Alert** rail paired with chapter photography.
  - **Split-Reality Timeline Scrubber** comparing the learner's trajectory against the optimal counterfactual at every step.
  - **Banknote Folio Deck** chapter selector and **Three Forces Sandbox** (Interest / Inflation / Default).
  - Dual theme (**Dark: Carbon & Brass**, **Light: Modern Treasury**) with high-contrast text tokens (`--mw-pulse-text`) and reduced-motion support.
  - Skippable, session-once **4-shot photographic intro** (`LandingIntroScene`) with replay trigger, plus shape-matched skeleton loaders (`loading.tsx`).

---

## Tech Stack

- **Framework:** Next.js 16.5 (App Router, Turbopack), React 19, TypeScript 5
- **Styling & Motion:** Tailwind CSS v4, Framer Motion, Lucide React
- **Charts:** Custom SVG (`MoneyRiver`, `PillMatrixChart`, `RunwayBattery`) and Recharts
- **API & Validation:** Next.js Route Handlers (default) + optional standalone Node HTTP server (`src/backend/server.ts`), Zod v4
- **Database:** Neon Serverless PostgreSQL + Drizzle ORM
- **Auth:** `bcryptjs` (cost 12), HMAC-SHA256 signed HTTP-only cookies, DB-backed `sessions`
- **Testing:** Vitest

---

## Local Setup

### Prerequisites
- Node.js 20+ and npm
- Optional for accounts/cloud history: a [Neon](https://neon.tech) PostgreSQL database (Guest Mode works without a database)

### 1. Install dependencies
```bash
npm install
```

### 2. Configure environment
Copy `.env.example` to `.env` and fill in values when using PostgreSQL/auth:
```env
DATABASE_URL="postgresql://<user>:<password>@<endpoint-pooler>.neon.tech/<dbname>?sslmode=require"
SESSION_SECRET="<at-least-32-random-characters>"
NEXT_PUBLIC_APP_URL="http://localhost:3000"

# Optional: only needed when running the standalone backend server on port 4000
USE_STANDALONE_BACKEND="false"
BACKEND_PORT="4000"
BACKEND_URL="http://localhost:4000"
```

### 3. Push schema & seed stories (required only for authenticated mode)
```bash
npm run db:push
npm run db:seed
```

### 4. Run development server
```bash
npm run dev
```
Open `http://localhost:3000`.

To run with the optional standalone backend server instead of Next.js Route Handlers, set `USE_STANDALONE_BACKEND=true` in `.env` and run:
```bash
npm run dev:all
```

---

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start Next.js dev server on port `3000` (serves `/api/*` directly) |
| `npm run dev:all` | Start standalone backend (`4000`) and frontend (`3000`) together |
| `npm run build` | Production build |
| `npm run start` | Start production Next.js server |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Run `tsc --noEmit` |
| `npm test` | Run Vitest unit & story-branch test suites |
| `npm run db:push` | Push Drizzle schema to PostgreSQL |
| `npm run db:migrate` | Run SQL migrations in `drizzle/` |
| `npm run db:seed` | Seed the 4 story records into `stories` |

---

## Team & License

- **Team:** Brain dead — Bhavya Durgani & Jinay Bhatt
- **License:** MIT (`LICENSE`)

## Disclaimer

For educational use only. All balances, interest rates (`5.5%–24% p.a.`), inflation (`6% p.a.`), and late fees (`₹500/mo`) are fictional simulated examples and do not constitute financial advice.
