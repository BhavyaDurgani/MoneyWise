import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/backend/db";
import {
  decisions,
  gameplaySessions,
  learningReports,
  stories,
  storyProgress,
} from "@/backend/db/schema";
import { getCurrentUser } from "@/backend/auth/session";
import { isDatabaseConfigured } from "@/backend/env";
import {
  applyStoryChoice,
  computeOptimalPath,
  getStoryBySlug,
  type StorySimulationState,
} from "@/backend/stories";

const decideSchema = z.object({
  sessionId: z.number().int().positive(),
  nodeId: z.string().min(1),
  choiceKey: z.string().min(1),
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
    const parsed = decideSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid decision payload" }, { status: 400 });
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
      .where(
        and(
          eq(gameplaySessions.id, sessionId),
          eq(gameplaySessions.userId, user.id)
        )
      )
      .limit(1);

    if (!row) {
      return NextResponse.json({ error: "Gameplay session not found" }, { status: 404 });
    }

    const { session, storySlug } = row;
    if (session.status !== "in_progress") {
      return NextResponse.json(
        { error: "This story session is already finished." },
        { status: 400 }
      );
    }

    if (session.currentNodeId !== nodeId) {
      return NextResponse.json(
        { error: "Decision does not match the current story step." },
        { status: 409 }
      );
    }

    const storyDef = getStoryBySlug(storySlug);
    if (!storyDef) {
      return NextResponse.json({ error: "Story definition missing" }, { status: 500 });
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
      // Atomic conditional update guards against concurrent double-submissions for the same node.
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
        .where(
          and(
            eq(gameplaySessions.id, session.id),
            eq(gameplaySessions.userId, user.id),
            eq(gameplaySessions.status, "in_progress"),
            eq(gameplaySessions.currentNodeId, nodeId)
          )
        )
        .returning();

      if (!updatedSession) {
        return null;
      }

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
        const optimal = computeOptimalPath(storyDef);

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
              ledger: nextState.ledger,
              totals: {
                interestEarned: nextState.totalInterestEarned,
                interestPaid: nextState.totalInterestPaid,
                penaltiesPaid: nextState.totalPenaltiesPaid,
                inflationLoss: nextState.totalInflationLoss,
                netWorth: nextState.balance + nextState.savings - nextState.debt,
              },
              optimal: {
                score: optimal.score,
                netWorth: optimal.netWorth,
                timeline: optimal.state.timeline,
                path: optimal.path,
              },
              decisionsCount: allDecisions.length,
            },
          })
          .onConflictDoNothing();
      }

      return { insertedDecision, updatedSession };
    });

    if (!result) {
      return NextResponse.json(
        { error: "Decision already recorded for this story step." },
        { status: 409 }
      );
    }

    return NextResponse.json({
      session: result.updatedSession,
      decision: result.insertedDecision,
      resolution,
      completed: isCompleted,
    });
  } catch (error) {
    console.error("Decision submission error:", error);
    return NextResponse.json(
      { error: "Unable to process financial decision." },
      { status: 500 }
    );
  }
}
