import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { getDb } from "@/backend/db";
import { users } from "@/backend/db/schema";
import { verifyPassword } from "@/backend/auth/password";
import { checkRateLimit, getClientIp } from "@/backend/auth/rateLimit";
import { createSession } from "@/backend/auth/session";
import { isDatabaseConfigured } from "@/backend/env";
import { loginSchema } from "@/backend/validations/auth";

// Precomputed cost-12 bcrypt hash used to equalize response timing for unknown emails.
const DUMMY_PASSWORD_HASH =
  "$2b$12$C6UzMDM.H6dfI/f/IKcEeO2M1a4R5t0tC0fW4f6b2x7Q1s9V3r8Km";

export async function POST(request: Request) {
  try {
    if (!isDatabaseConfigured()) {
      return NextResponse.json(
        {
          error:
            "Database is not configured. Please add your Neon PostgreSQL DATABASE_URL in .env.",
        },
        { status: 503 }
      );
    }

    const ip = getClientIp(request.headers);
    const limit = checkRateLimit(`login:${ip}`, 12, 15 * 60 * 1000);
    if (!limit.allowed) {
      return NextResponse.json(
        { error: "Too many login attempts. Please wait and try again." },
        { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } }
      );
    }

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
    }

    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid login credentials" },
        { status: 400 }
      );
    }

    const { email, password } = parsed.data;
    const db = getDb();

    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    const hashToCompare = user?.passwordHash ?? DUMMY_PASSWORD_HASH;
    const valid = await verifyPassword(password, hashToCompare);

    if (!user || !valid) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    await createSession(user.id);

    return NextResponse.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json(
      { error: "Unable to sign in right now. Please try again." },
      { status: 500 }
    );
  }
}
