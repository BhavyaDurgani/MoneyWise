# Security

## Controls Implemented

### Authentication & Passwords
- Passwords hashed with **`bcryptjs` (cost factor 12)** in `src/backend/auth/password.ts`.
- Login routes (`src/app/api/auth/login/route.ts` and `src/backend/server.ts`) run `bcrypt.compare` against a **dummy cost-12 hash** when an email is not found, equalizing response latency to deter user enumeration.
- Registration catches PostgreSQL unique violation (`23505`) and returns `409 Conflict` instead of leaking a `500` error under concurrent duplicate signups.
- Minimum password length (8 chars, max 100) and trimmed lowercase email validation enforced with **Zod** (`src/backend/validations/auth.ts`).

### Session Management
- Session IDs are 256-bit random tokens (`crypto.randomBytes(32).toString("hex")`) stored server-side in PostgreSQL `sessions` with expiration timestamps (7 days).
- Cookie values are formatted as `<sessionId>.<hmacSha256Hex>` and verified with **`crypto.timingSafeEqual`** (`src/backend/auth/tokens.ts`).
- Cookies are set with `HttpOnly`, `SameSite=Lax`, `Path=/`, and `Secure` in production (`NODE_ENV === "production"`).
- Logout deletes the database session row and clears the cookie using matching attributes (`Max-Age=0`, `Path=/`).

### Input Validation, DoS Protection & Race Guards
- **Rate Limiting (`src/backend/auth/rateLimit.ts`):** Bounded in-memory sliding-window limiter (`MAX_BUCKETS = 2000`) returns `429 Too Many Requests` with `Retry-After`:
  - Login: 12 requests / 15 min per IP.
  - Register: 8 requests / 15 min per IP.
- **Malformed Payload Handling:** All API routes catch JSON parse errors and return `400 Bad Request`. The standalone backend caps request body size at **64 KB** (`413 Payload Too Large`) and wraps `decodeURIComponent` in cookie parsing to prevent `URIError` crashes.
- **Atomic Decision Transitions:** Both `/api/gameplay/decide` handlers execute a conditional `UPDATE ... WHERE id = ? AND userId = ? AND status = 'in_progress' AND currentNodeId = ?` inside the Drizzle transaction before inserting into `decisions`, preventing concurrent double-submissions from duplicating entries or overwriting state snapshots.
- **Authorization Scoping (IDOR Prevention):** Every gameplay, dashboard, progress, and result query filters by `userId` (and `storyId` where applicable). Query parameter `sessionId` on `/stories/[slug]/result` is validated as a positive integer before querying PostgreSQL.
- **Guest Store Scoping:** `getGuestCompletedRun(slug, sessionId)` requires both `sessionId` and `storySlug` to match.

### HTTP Security Headers
Configured globally in `next.config.ts` (and mirrored on standalone backend responses in `src/backend/server.ts`):
- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: DENY`
- `Referrer-Policy: strict-origin-when-cross-origin`
- `Permissions-Policy: camera=(), microphone=(), geolocation=()`
- `poweredByHeader: false`

## Known Production Considerations
- **Distributed Rate Limiting:** `src/backend/auth/rateLimit.ts` is process-local. For multi-instance / serverless deployments (e.g., Vercel), replace with a shared store such as Upstash Redis or Vercel KV.
- **Session Pruning:** Expired rows in `sessions` are rejected at query time (`gt(sessions.expiresAt, now)`). Schedule a periodic cleanup job (`DELETE FROM sessions WHERE expires_at < NOW()`) for long-running production databases.
- **Secret Rotation:** Set `SESSION_SECRET` to a cryptographically random string of at least 32 characters in production. Rotating it invalidates existing signed cookies cleanly.
