import "dotenv/config";
import http, { type IncomingMessage, type ServerResponse } from "http";
import { and, desc, eq } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "./db";
import {
  decisions,
  gameplaySessions,
  learningReports,
  stories,
  storyProgress,
  users,
} from "./db/schema";
import { seedStories } from "./db/seed";
import { hashPassword, verifyPassword } from "./auth/password";
import {
  SESSION_COOKIE_NAME,
  createDbSession,
  deleteDbSessionByCookie,
  getUserFromSessionCookie,
} from "./auth/tokens";
import { isDatabaseConfigured } from "./env";
import { loginSchema, registerSchema } from "./validations/auth";
import {
  applyStoryChoice,
  createInitialStoryState,
  getStoryBySlug,
  type StorySimulationState,
} from "./stories";

const PORT = Number(process.env.BACKEND_PORT || 4000);
const ALLOWED_ORIGIN = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

const startSchema = z.object({
  slug: z.string().min(1),
  restart: z.boolean().optional().default(false),
});

const decideSchema = z.object({
  sessionId: z.number().int().positive(),
  nodeId: z.string().min(1),
  choiceKey: z.string().min(1),
});

function parseCookies(req: IncomingMessage): Record<string, string> {
  const header = req.headers.cookie;
  if (!header) return {};
  const out: Record<string, string> = {};
  for (const part of header.split(";")) {
    const idx = part.indexOf("=");
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = decodeURIComponent(part.slice(idx + 1).trim());
    if (key) out[key] = val;
  }
  return out;
}

function buildCookieHeader(
  name: string,
  value: string,
  options: { expires?: Date; maxAge?: number }
): string {
  const parts = [`${name}=${encodeURIComponent(value)}`, "Path=/", "HttpOnly", "SameSite=Lax"];
  if (process.env.NODE_ENV === "production") {
    parts.push("Secure");
  }
  if (options.expires) {
    parts.push(`Expires=${options.expires.toUTCString()}`);
  }
  if (typeof options.maxAge === "number") {
    parts.push(`Max-Age=${options.maxAge}`);
  }
  return parts.join("; ");
}

function setCors(res: ServerResponse) {
  res.setHeader("Access-Control-Allow-Origin", ALLOWED_ORIGIN);
  res.setHeader("Access-Control-Allow-Credentials", "true");
  res.setHeader("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
}

function sendJson(res: ServerResponse, status: number, data: unknown) {
  setCors(res);
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json");
  res.end(JSON.stringify(data));
}

async function readJsonBody(req: IncomingMessage): Promise<unknown> {
  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(typeof chunk === "string" ? Buffer.from(chunk) : chunk);
  }
  const raw = Buffer.concat(chunks).toString("utf8");
  if (!raw) return {};
  return JSON.parse(raw);
}

async function handleRequest(req: IncomingMessage, res: ServerResponse) {
  const url = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);
  const pathname = url.pathname;
  const method = req.method || "GET";

  if (method === "OPTIONS") {
    setCors(res);
    res.statusCode = 204;
    res.end();
    return;
  }

  // Health check
  if (method === "GET" && pathname === "/api/health") {
    sendJson(res, 200, {
      ok: true,
      service: "MoneyWise Backend",
      port: PORT,
      dbConfigured: isDatabaseConfigured(),
    });
    return;
  }

  // Current user
  if (method === "GET" && pathname === "/api/auth/me") {
    if (!isDatabaseConfigured()) {
      sendJson(res, 200, { user: null, dbConfigured: false });
      return;
    }
    const cookiesMap = parseCookies(req);
    const user = await getUserFromSessionCookie(cookiesMap[SESSION_COOKIE_NAME]);
    sendJson(res, 200, { user, dbConfigured: true });
    return;
  }

  // Register
  if (method === "POST" && pathname === "/api/auth/register") {
    if (!isDatabaseConfigured()) {
      sendJson(res, 503, {
        error: "Database is not configured. Please add your Neon PostgreSQL DATABASE_URL in .env.",
      });
      return;
    }
    const body = await readJsonBody(req);
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      sendJson(res, 400, {
        error: parsed.error.issues[0]?.message ?? "Invalid registration input",
      });
      return;
    }

    const { name, email, password } = parsed.data;
    const db = getDb();

    const existing = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    if (existing.length > 0) {
      sendJson(res, 409, { error: "An account with this email already exists." });
      return;
    }

    const passwordHash = await hashPassword(password);
    const [createdUser] = await db
      .insert(users)
      .values({ name, email, passwordHash })
      .returning({ id: users.id, name: users.name, email: users.email });

    const { signedCookieValue, expiresAt } = await createDbSession(createdUser.id);
    res.setHeader(
      "Set-Cookie",
      buildCookieHeader(SESSION_COOKIE_NAME, signedCookieValue, { expires: expiresAt })
    );
    sendJson(res, 201, { user: createdUser });
    return;
  }

  // Login
  if (method === "POST" && pathname === "/api/auth/login") {
    if (!isDatabaseConfigured()) {
      sendJson(res, 503, {
        error: "Database is not configured. Please add your Neon PostgreSQL DATABASE_URL in .env.",
      });
      return;
    }
    const body = await readJsonBody(req);
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      sendJson(res, 400, {
        error: parsed.error.issues[0]?.message ?? "Invalid login credentials",
      });
      return;
    }

    const { email, password } = parsed.data;
    const db = getDb();
    const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);

    if (!user || !(await verifyPassword(password, user.passwordHash))) {
      sendJson(res, 401, { error: "Invalid email or password." });
      return;
    }

    const { signedCookieValue, expiresAt } = await createDbSession(user.id);
    res.setHeader(
      "Set-Cookie",
      buildCookieHeader(SESSION_COOKIE_NAME, signedCookieValue, { expires: expiresAt })
    );
    sendJson(res, 200, {
      user: { id: user.id, name: user.name, email: user.email },
    });
    return;
  }

  // Logout
  if (method === "POST" && pathname === "/api/auth/logout") {
    const cookiesMap = parseCookies(req);
    await deleteDbSessionByCookie(cookiesMap[SESSION_COOKIE_NAME]);
    res.setHeader(
      "Set-Cookie",
      buildCookieHeader(SESSION_COOKIE_NAME, "", { maxAge: 0 })
    );
    sendJson(res, 200, { ok: true });
    return;
  }

  // Start Gameplay
  if (method === "POST" && pathname === "/api/gameplay/start") {
    if (!isDatabaseConfigured()) {
      sendJson(res, 503, { error: "Database is not configured. Set DATABASE_URL in .env." });
      return;
    }
    const cookiesMap = parseCookies(req);
    const user = await getUserFromSessionCookie(cookiesMap[SESSION_COOKIE_NAME]);
    if (!user) {
      sendJson(res, 401, { error: "Authentication required" });
      return;
    }

    const body = await readJsonBody(req);
    const parsed = startSchema.safeParse(body);
    if (!parsed.success) {
      sendJson(res, 400, { error: "Invalid story request" });
      return;
    }

    const { slug, restart } = parsed.data;
    const storyDef = getStoryBySlug(slug);
    if (!storyDef) {
      sendJson(res, 404, { error: "Story not found" });
      return;
    }

    const db = getDb();
    let [storyRow] = await db.select().from(stories).where(eq(stories.slug, slug)).limit(1);
    if (!storyRow) {
      await seedStories();
      [storyRow] = await db.select().from(stories).where(eq(stories.slug, slug)).limit(1);
    }
    if (!storyRow) {
      sendJson(res, 500, { error: "Story record unavailable" });
      return;
    }

    if (!restart) {
      const [existingSession] = await db
        .select()
        .from(gameplaySessions)
        .where(
          and(
            eq(gameplaySessions.userId, user.id),
            eq(gameplaySessions.storyId, storyRow.id),
            eq(gameplaySessions.status, "in_progress")
          )
        )
        .orderBy(desc(gameplaySessions.updatedAt))
        .limit(1);

      if (existingSession) {
        const pastDecisions = await db
          .select()
          .from(decisions)
          .where(eq(decisions.gameplaySessionId, existingSession.id))
          .orderBy(decisions.stepNumber);

        sendJson(res, 200, {
          session: existingSession,
          decisions: pastDecisions,
          resumed: true,
        });
        return;
      }
    }

    const initialState = createInitialStoryState(storyDef);
    const createdSession = await db.transaction(async (tx) => {
      if (restart) {
        await tx
          .update(gameplaySessions)
          .set({ status: "abandoned", updatedAt: new Date() })
          .where(
            and(
              eq(gameplaySessions.userId, user.id),
              eq(gameplaySessions.storyId, storyRow.id),
              eq(gameplaySessions.status, "in_progress")
            )
          );
      }

      const [newSession] = await tx
        .insert(gameplaySessions)
        .values({
          userId: user.id,
          storyId: storyRow.id,
          initialBalance: storyDef.meta.initialBalance,
          currentBalance: initialState.balance,
          totalSavings: initialState.savings,
          totalInterest: initialState.interest,
          totalDebt: initialState.debt,
          score: initialState.score,
          currentNodeId: storyDef.startNodeId,
          stepIndex: 0,
          stateSnapshot: initialState as unknown as Record<string, unknown>,
          status: "in_progress",
        })
        .returning();

      await tx
        .insert(storyProgress)
        .values({
          userId: user.id,
          storyId: storyRow.id,
          currentStep: 0,
          status: "in_progress",
        })
        .onConflictDoUpdate({
          target: [storyProgress.userId, storyProgress.storyId],
          set: {
            currentStep: 0,
            status: "in_progress",
            completedAt: null,
          },
        });

      return newSession;
    });

    sendJson(res, 201, { session: createdSession, decisions: [], resumed: false });
    return;
  }

  // Decide Gameplay
  if (method === "POST" && pathname === "/api/gameplay/decide") {
    if (!isDatabaseConfigured()) {
      sendJson(res, 503, { error: "Database is not configured. Set DATABASE_URL in .env." });
      return;
    }
    const cookiesMap = parseCookies(req);
    const user = await getUserFromSessionCookie(cookiesMap[SESSION_COOKIE_NAME]);
    if (!user) {
      sendJson(res, 401, { error: "Authentication required" });
      return;
    }

    const body = await readJsonBody(req);
    const parsed = decideSchema.safeParse(body);
    if (!parsed.success) {
      sendJson(res, 400, { error: "Invalid decision payload" });
      return;
    }

    const { sessionId, nodeId, choiceKey } = parsed.data;
    const db = getDb();

    const [row] = await db
      .select({
        session: gameplaySessions,
        storySlug: stories.slug,
      })
      .from(gameplaySessions)
      .innerJoin(stories, eq(gameplaySessions.storyId, stories.id))
      .where(and(eq(gameplaySessions.id, sessionId), eq(gameplaySessions.userId, user.id)))
      .limit(1);

    if (!row) {
      sendJson(res, 404, { error: "Gameplay session not found" });
      return;
    }

    const { session, storySlug } = row;
    if (session.status !== "in_progress") {
      sendJson(res, 400, { error: "This story session is already finished." });
      return;
    }
    if (session.currentNodeId !== nodeId) {
      sendJson(res, 409, { error: "Decision does not match the current story step." });
      return;
    }

    const storyDef = getStoryBySlug(storySlug);
    if (!storyDef) {
      sendJson(res, 500, { error: "Story definition missing" });
      return;
    }

    const currentState = session.stateSnapshot as unknown as StorySimulationState;
    const { resolution, nextState, choiceLabel, stepNumber } = applyStoryChoice(
      storyDef,
      nodeId,
      choiceKey,
      currentState
    );
    const isCompleted = resolution.nextNodeId === null;

    const result = await db.transaction(async (tx) => {
      const [insertedDecision] = await tx
        .insert(decisions)
        .values({
          gameplaySessionId: session.id,
          stepNumber,
          nodeId,
          decisionKey: choiceKey,
          decisionLabel: choiceLabel,
          financialImpact: resolution.financialImpact,
          resultingBalance: nextState.balance,
          explanation: resolution.explanation,
          impactBreakdown: {
            immediateOutcome: resolution.immediateOutcome,
            longTermConsequence: resolution.longTermConsequence,
            savingsDelta: resolution.savingsDelta,
            interestDelta: resolution.interestDelta,
            debtDelta: resolution.debtDelta,
            isMistake: Boolean(resolution.isMistake),
            betterAlternative: resolution.betterAlternative ?? null,
          },
        })
        .returning();

      const [updatedSession] = await tx
        .update(gameplaySessions)
        .set({
          currentBalance: nextState.balance,
          totalSavings: nextState.savings,
          totalInterest: nextState.interest,
          totalDebt: nextState.debt,
          score: nextState.score,
          currentNodeId: resolution.nextNodeId ?? "completed",
          stepIndex: stepNumber,
          stateSnapshot: nextState as unknown as Record<string, unknown>,
          status: isCompleted ? "completed" : "in_progress",
          updatedAt: new Date(),
        })
        .where(eq(gameplaySessions.id, session.id))
        .returning();

      await tx
        .update(storyProgress)
        .set({
          currentStep: stepNumber,
          status: isCompleted ? "completed" : "in_progress",
          completedAt: isCompleted ? new Date() : null,
        })
        .where(
          and(
            eq(storyProgress.userId, user.id),
            eq(storyProgress.storyId, session.storyId)
          )
        );

      if (isCompleted) {
        const allDecisions = await tx
          .select()
          .from(decisions)
          .where(eq(decisions.gameplaySessionId, session.id))
          .orderBy(decisions.stepNumber);

        const endingSummary = storyDef.buildEndingReport(nextState, allDecisions.length);
        const mistakes = allDecisions
          .filter((d) => Boolean((d.impactBreakdown as Record<string, unknown>)?.isMistake))
          .map((d) => ({
            step: d.stepNumber,
            decision: d.decisionLabel,
            betterAlternative: String(
              (d.impactBreakdown as Record<string, unknown>)?.betterAlternative ?? ""
            ),
          }));

        await tx
          .insert(learningReports)
          .values({
            gameplaySessionId: session.id,
            finalScore: nextState.score,
            lessonsLearned: endingSummary.lessonsLearned,
            reportData: {
              outcomeTitle: endingSummary.outcomeTitle,
              outcomeBadge: endingSummary.outcomeBadge,
              summary: endingSummary.summary,
              keyTakeaway: endingSummary.keyTakeaway,
              mistakes,
              timeline: nextState.timeline,
              decisionsCount: allDecisions.length,
            },
          })
          .onConflictDoNothing();
      }

      return { insertedDecision, updatedSession };
    });

    sendJson(res, 200, {
      session: result.updatedSession,
      decision: result.insertedDecision,
      resolution,
      completed: isCompleted,
    });
    return;
  }

  sendJson(res, 404, { error: "Backend route not found" });
}

const server = http.createServer((req, res) => {
  handleRequest(req, res).catch((err) => {
    console.error("[MoneyWise Backend] Unhandled error:", err);
    if (!res.headersSent) {
      sendJson(res, 500, { error: "Internal server error" });
    }
  });
});

server.listen(PORT, () => {
  console.log(`[MoneyWise Backend] API server listening on http://localhost:${PORT}`);
});
