import { NextResponse } from "next/server";
import { and, desc, eq } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/backend/db";
import { decisions, gameplaySessions, stories, storyProgress } from "@/backend/db/schema";
import { seedStories } from "@/backend/db/seed";
import { getCurrentUser } from "@/backend/auth/session";
import { isDatabaseConfigured } from "@/backend/env";
import { createInitialStoryState, getStoryBySlug } from "@/backend/stories";

const startSchema = z.object({
  slug: z.string().min(1),
  restart: z.boolean().optional().default(false),
});

export async function POST(request: Request) {
  try {
    if (!isDatabaseConfigured()) {
      return NextResponse.json(
        { error: "Database is not configured. Set DATABASE_URL in .env." },
        { status: 503 }
      );
    }

    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 });
    }

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
    }
    const parsed = startSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid story request" }, { status: 400 });
    }

    const { slug, restart } = parsed.data;
    const storyDef = getStoryBySlug(slug);
    if (!storyDef) {
      return NextResponse.json({ error: "Story not found" }, { status: 404 });
    }

    const db = getDb();

    let [storyRow] = await db
      .select()
      .from(stories)
      .where(eq(stories.slug, slug))
      .limit(1);

    if (!storyRow) {
      await seedStories();
      [storyRow] = await db
        .select()
        .from(stories)
        .where(eq(stories.slug, slug))
        .limit(1);
    }

    if (!storyRow) {
      return NextResponse.json({ error: "Story record unavailable" }, { status: 500 });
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

        return NextResponse.json({
          session: existingSession,
          decisions: pastDecisions,
          resumed: true,
        });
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

    return NextResponse.json(
      {
        session: createdSession,
        decisions: [],
        resumed: false,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Start gameplay error:", error);
    return NextResponse.json(
      { error: "Failed to start story simulation." },
      { status: 500 }
    );
  }
}
