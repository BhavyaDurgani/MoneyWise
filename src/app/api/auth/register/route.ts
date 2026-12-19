import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { getDb } from "@/backend/db";
import { users } from "@/backend/db/schema";
import { hashPassword } from "@/backend/auth/password";
import { checkRateLimit, getClientIp } from "@/backend/auth/rateLimit";
import { createSession } from "@/backend/auth/session";
import { isDatabaseConfigured } from "@/backend/env";
import { registerSchema } from "@/backend/validations/auth";

function isUniqueViolation(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;
  const err = error as { code?: string; cause?: { code?: string } };
  return err.code === "23505" || err.cause?.code === "23505";
}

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
    const limit = checkRateLimit(`register:${ip}`, 8, 15 * 60 * 1000);
    if (!limit.allowed) {
      return NextResponse.json(
        { error: "Too many registration attempts. Please try again later." },
        { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } }
      );
    }

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
    }

    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid registration input" },
        { status: 400 }
      );
    }

    const { name, email, password } = parsed.data;
    const db = getDb();

    const existing = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    if (existing.length > 0) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 }
      );
    }

    const passwordHash = await hashPassword(password);

    const [createdUser] = await db
      .insert(users)
      .values({ name, email, passwordHash })
      .returning({
        id: users.id,
        name: users.name,
        email: users.email,
      });

    await createSession(createdUser.id);

    return NextResponse.json({ user: createdUser }, { status: 201 });
  } catch (error) {
    if (isUniqueViolation(error)) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 }
      );
    }
    console.error("Registration error:", error);
    return NextResponse.json(
      { error: "Unable to create account right now. Please try again." },
      { status: 500 }
    );
  }
}
