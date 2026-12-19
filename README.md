# MoneyWise — Your Financial Decisions, Your Future

> **HACKDAY 2.0 (DECODEP)** · Problem Statement **FIN02**: *Story-Based Money-Choice Simulator* · Domain: **FinTech for Social Good**

---

## 1. Project Overview

**MoneyWise** is a full-stack, interactive financial literacy simulator built with Next.js (App Router), TypeScript, Tailwind CSS, Drizzle ORM, and Neon Serverless PostgreSQL. Instead of passive quizzes or abstract formulas, learners step into realistic Indian household and earner stories—making budgeting, borrowing, saving, and purchasing decisions and immediately observing both short-term and long-term consequences.

---

## 2. Official Problem Statement (FIN02)

People with limited financial literacy need an engaging way to understand the longer-term consequences of everyday money decisions.

### Problem Description

Everyday money choices—spending a paycheck surplus, taking an instant loan for an emergency, overspending during a high-income season, or financing a laptop on EMI—compound over months. Without a safe place to test decisions, learners only discover the cost of high interest rates, inflation, and missed payments after experiencing real financial stress.

### Proposed Solution

MoneyWise provides a calm, risk-free, story-based simulation platform with:
- Four interactive life-like financial stories covering surplus income, urgent expenses, seasonal dips, and inflation vs. borrowing.
- Deterministic mathematical calculations for simple interest, compound interest, inflation, EMI, savings growth, and loan default.
- Server-validated decision persistence in Neon PostgreSQL so learners can pause, resume, and review their history.
- Personalized learning debriefs with Recharts visualizations, mistake analysis, and actionable takeaways.

---

## 3. Key Features

- **Four Complete Branching Stories** with distinct scenarios, assumptions, and endings.
- **Real-Time Financial Ledger** tracking liquid balance, total savings, interest earned/paid, and debt in INR (`₹20,000`, `₹1,00,000`).
- **Transparent Educational Assumptions** clearly labelling all simulated interest, inflation, and penalty rates.
- **Full Email/Password Authentication** using `bcryptjs` password hashing and PostgreSQL-persisted HTTP-only signed session cookies.
- **User Dashboard & Progress Analytics** with Recharts visualizations, milestone badges, and full decision history.
- **Learning Reports** generated at the end of every story from actual gameplay data.

---

## 4. The Four Financial Stories

1. **The Monthly Salary** (*Budgeting & Savings*) — Manage a ₹20,000 salary (₹11,000 fixed expenses, ₹9,000 surplus) across lifestyle temptations, an unexpected phone repair, and 6-month goal saving.
2. **The Unexpected Emergency** (*Emergency Expenses & Borrowing*) — Handle a sudden ₹10,000 expense with ₹12,000 saved; compare using emergency reserves, borrowing from a friend, or taking an 18% p.a. loan—including a default & late-fee simulation.
3. **The Seasonal Worker** (*Variable Income & Planning*) — Smooth irregular income (₹25,000 → ₹8,000 → ₹18,000 → ₹5,000) against ₹10,000 monthly essential expenses without falling into 24% p.a. short-term debt.
4. **Buy Now or Save Later** (*Inflation, Interest & Choices*) — Evaluate a ₹40,000 laptop purchase across immediate 18% p.a. EMI financing, 9-month 7% p.a. saving, or a ₹26,000 alternative under 6% p.a. simulated inflation (`Future Cost = Current Cost × (1 + r)^t`).

---

## 5. Technology Stack

- **Frontend:** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, Lucide React, Recharts, Framer Motion, React Hook Form
- **Backend:** Next.js Route Handlers, TypeScript, Zod validation
- **Database & ORM:** Neon Serverless PostgreSQL (`@neondatabase/serverless`), Drizzle ORM (`drizzle-orm`, `drizzle-kit`)
- **Authentication:** `bcryptjs`, HMAC-SHA256 signed HTTP-only cookies, PostgreSQL `sessions` table
- **Testing & Presentation:** Vitest, PptxGenJS

---

## 6. Application & Database Architecture

### Separated Frontend & Backend Architecture
MoneyWise separates its frontend and backend into distinct runnable services:
- **Frontend (`src/frontend/` + `src/app/`, Port `3000`)**: Next.js 16 App Router UI, React 19 components, Recharts visualizations, and `beforeFiles` rewrites in `next.config.ts` that proxy `/api/:path*` to `BACKEND_URL`.
- **Backend (`src/backend/`, Port `4000`)**: Standalone Node.js HTTP API server (`src/backend/server.ts`) handling authentication (`/api/auth/*`), story session lifecycle (`/api/gameplay/*`), health checks (`/api/health`), Zod validation, and Drizzle ORM transactions against Neon PostgreSQL.

### Application Flow
1. User authenticates via `/register` or `/login` (`bcryptjs` + PostgreSQL `sessions` table with HMAC-SHA256 signed HTTP-only cookies).
2. User launches a story on `/stories/[slug]` via `POST /api/gameplay/start` (proxied to the backend server).
3. Each choice is submitted to `POST /api/gameplay/decide`, validated against the current node, calculated on the server using `src/backend/finance/calculations.ts`, and persisted atomically in a Drizzle transaction.
4. Upon completion, a `learning_reports` record is generated and rendered at `/stories/[slug]/result`.

### Database Schema (`src/backend/db/schema.ts`)
- `users` — Learner accounts (`id`, `name`, `email`, `password_hash`, timestamps)
- `sessions` — Active HTTP-only cookie sessions (`id`, `user_id`, `expires_at`)
- `stories` — Seeded story catalog (`id`, `slug`, `title`, `category`, `difficulty`, `learning_objectives`)
- `story_progress` — Per-user story completion status (`user_id`, `story_id`, `current_step`, `status`)
- `gameplay_sessions` — Active/completed simulation state (`initial_balance`, `current_balance`, `total_savings`, `total_interest`, `total_debt`, `score`, `state_snapshot`)
- `decisions` — Immutable log of every choice and its financial impact
- `learning_reports` — Final debrief score, lessons learned, and timeline JSON

---

## 7. Project Folder Structure

```text
MoneyWise/
├── docs/
│   └── MoneyWise_HACKDAY_2.0_Presentation.pptx
├── drizzle/
│   └── 0000_yummy_banshee.sql
├── scripts/
│   ├── dev-all.mjs
│   └── generate-presentation.mjs
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── auth/ (login, register, logout, me)
│   │   │   ├── gameplay/ (start, decide)
│   │   │   └── health/
│   │   ├── dashboard/
│   │   ├── login/
│   │   ├── profile/
│   │   ├── progress/
│   │   ├── register/
│   │   ├── stories/
│   │   │   └── [slug]/ (page.tsx, result/page.tsx)
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── backend/
│   │   ├── auth/ (password.ts, session.ts, tokens.ts)
│   │   ├── db/ (index.ts, schema.ts, seed.ts)
│   │   ├── finance/ (calculations.ts)
│   │   ├── stories/ (index.ts, types.ts, story-1..4)
│   │   ├── validations/ (auth.ts)
│   │   ├── env.ts
│   │   └── server.ts
│   └── frontend/
│       ├── components/
│       │   ├── layout/ (AppShell, Footer, Logo, Navbar)
│       │   ├── progress/ (ProgressCharts)
│       │   ├── stories/ (ResultCharts, StoryGameplayClient, StoryLibraryClient)
│       │   └── ui/ (DatabaseBanner)
│       └── utils.ts
├── tests/
│   ├── finance.test.ts
│   └── stories.test.ts
├── .env
├── .env.example
├── drizzle.config.ts
├── LICENSE
├── next.config.ts
├── package.json
├── README.md
└── vitest.config.ts
```

---

## 8. Setup, Database & Deployment Instructions

### Prerequisites
- Node.js 20+ (tested on Node v22.12.0) and npm
- A free [Neon](https://neon.tech) PostgreSQL account

### 1. Installation
```bash
npm install
```

### 2. Neon Database Creation
1. Log in to the [Neon Console](https://console.neon.tech) and create a new project (e.g., `moneywise`).
2. Copy the **Pooled connection string** (ends with `-pooler...neon.tech/...?sslmode=require`).

### 3. Environment Configuration
Update `.env` (created from `.env.example`) with your actual values:
```env
DATABASE_URL="postgresql://<user>:<password>@<endpoint-pooler>.neon.tech/<dbname>?sslmode=require"
SESSION_SECRET="your-32-character-random-secret"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
BACKEND_PORT="4000"
BACKEND_URL="http://localhost:4000"
```

### 4. Run Migrations & Seed Data
```bash
npm run db:push
npm run db:seed
```
*(Or run `npm run db:migrate` to apply the SQL migration in `drizzle/`.)*

### 5. Start the Application

**Option A — Run Backend & Frontend Together:**
```bash
npm run dev
```

**Option B — Run Backend & Frontend Separately (Two Terminals):**
```bash
# Terminal 1: Standalone Backend API (http://localhost:4000)
npm run dev:backend

# Terminal 2: Next.js Frontend (http://localhost:3000)
npm run dev:frontend
```

Open [http://localhost:3000](http://localhost:3000).

### 6. Run Tests & Checks
```bash
npm test
npm run typecheck
npm run lint
```

### 7. Production Build & Deployment
```bash
npm run build
npm run start:backend   # Terminal 1 (Port 4000)
npm run start:frontend  # Terminal 2 (Port 3000)
```
Deploy seamlessly on **Vercel** by connecting the repository and adding `DATABASE_URL`, `SESSION_SECRET`, and `NEXT_PUBLIC_APP_URL` in Project Environment Variables.

---

## 9. Team Information

- **Team Name:** Brain dead
- **Team Members:**
  - Bhavya Durgani
  - Jinay Bhatt

---

## 10. Educational Disclaimer

**For Educational Use Only.** MoneyWise is a simulated financial literacy tool, not a real banking application, investment platform, payment gateway, or financial advisory service. All balances, interest rates, inflation assumptions, late fees, and outcomes are fictional educational simulations and do not guarantee real-world financial results.
