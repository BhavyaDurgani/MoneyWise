import crypto from "crypto";
import { and, eq, gt } from "drizzle-orm";
import { getDb } from "@/backend/db";
import { sessions, users, type User } from "@/backend/db/schema";
import { getSessionSecret, isDatabaseConfigured } from "@/backend/env";

export const SESSION_COOKIE_NAME = "moneywise_session";
export const SESSION_DURATION_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

export type SafeUser = Omit<User, "passwordHash">;

/**
 * Signs a raw session ID using HMAC-SHA256 (`<sessionId>.<hexSignature>`).
 */
export function signSessionId(sessionId: string): string {
  const secret = getSessionSecret();
  const signature = crypto
    .createHmac("sha256", secret)
    .update(sessionId)
    .digest("hex");
  return `${sessionId}.${signature}`;
}

export function verifySignedSessionId(cookieValue: string): string | null {
  const parts = cookieValue.split(".");
  if (parts.length !== 2) return null;
  const [sessionId, signature] = parts;
  if (!sessionId || !signature) return null;

  let expectedSignature: string;
  try {
    const secret = getSessionSecret();
    expectedSignature = crypto
      .createHmac("sha256", secret)
      .update(sessionId)
      .digest("hex");
  } catch {
    return null;
  }

  const sigBuffer = Buffer.from(signature, "utf8");
  const expectedBuffer = Buffer.from(expectedSignature, "utf8");
  if (sigBuffer.length !== expectedBuffer.length) return null;
  if (!crypto.timingSafeEqual(sigBuffer, expectedBuffer)) return null;

  return sessionId;
}

export async function createDbSession(userId: number): Promise<{
  sessionId: string;
  signedCookieValue: string;
  expiresAt: Date;
}> {
  const db = getDb();
  const sessionId = crypto.randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + SESSION_DURATION_MS);

  await db.insert(sessions).values({
    id: sessionId,
    userId,
    expiresAt,
  });

  return {
    sessionId,
    signedCookieValue: signSessionId(sessionId),
    expiresAt,
  };
}

export async function deleteDbSessionByCookie(cookieValue: string | undefined): Promise<void> {
  if (!cookieValue || !isDatabaseConfigured()) return;
  const sessionId = verifySignedSessionId(cookieValue);
  if (!sessionId) return;
  const db = getDb();
  await db.delete(sessions).where(eq(sessions.id, sessionId));
}

export async function getUserFromSessionCookie(
  cookieValue: string | undefined
): Promise<SafeUser | null> {
  if (!cookieValue || !isDatabaseConfigured()) return null;

  const sessionId = verifySignedSessionId(cookieValue);
  if (!sessionId) return null;

  try {
    const db = getDb();
    const now = new Date();
    const rows = await db
      .select({
        id: users.id,
        name: users.name,
        email: users.email,
        createdAt: users.createdAt,
        updatedAt: users.updatedAt,
      })
      .from(sessions)
      .innerJoin(users, eq(sessions.userId, users.id))
      .where(and(eq(sessions.id, sessionId), gt(sessions.expiresAt, now)))
      .limit(1);

    return rows[0] ?? null;
  } catch {
    return null;
  }
}
