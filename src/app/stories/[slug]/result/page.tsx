import { notFound, redirect } from "next/navigation";
import { and, desc, eq } from "drizzle-orm";
import { AppShell } from "@/frontend/components/layout/AppShell";
import { Navbar } from "@/frontend/components/layout/Navbar";
import { Footer } from "@/frontend/components/layout/Footer";
import { GuestDebriefLoader } from "@/frontend/components/stories/GuestDebriefLoader";
import { StoryDebriefView } from "@/frontend/components/stories/StoryDebriefView";
import { getDb } from "@/backend/db";
import {
  decisions,
  gameplaySessions,
  learningReports,
  stories,
} from "@/backend/db/schema";
import { getCurrentUser } from "@/backend/auth/session";
import { isDatabaseConfigured } from "@/backend/env";
import {
  computeOptimalPath,
  getStoryBySlug,
  type OptimalPathResult,
  type StorySimulationState,
  type TimelinePoint,
} from "@/backend/stories";

export default async function StoryResultPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ sessionId?: string; guestSessionId?: string }>;
}) {
  const { slug } = await params;
  const { sessionId, guestSessionId } = await searchParams;

  const storyDef = getStoryBySlug(slug);
  if (!storyDef) {
    notFound();
  }

  const user = isDatabaseConfigured() ? await getCurrentUser() : null;

  // Guest Mode debrief
  if (!user || guestSessionId) {
    return (
      <div className="min-h-screen flex flex-col bg-transparent">
        <Navbar isAuthenticated={Boolean(user)} />
        <main className="flex-1 mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-8 mw-edge-frame">
          <GuestDebriefLoader slug={slug} guestSessionId={guestSessionId} />
        </main>
        <Footer />
      </div>
    );
  }

  const db = getDb();
  const [storyRow] = await db
    .select()
    .from(stories)
    .where(eq(stories.slug, slug))
    .limit(1);

  if (!storyRow) {
    redirect(`/stories/${slug}`);
  }

  const rawSessionId = sessionId ? Number(sessionId) : NaN;
  const parsedSessionId =
    Number.isInteger(rawSessionId) && rawSessionId > 0 ? rawSessionId : null;
  const [session] = parsedSessionId
    ? await db
        .select()
        .from(gameplaySessions)
        .where(
          and(
            eq(gameplaySessions.id, parsedSessionId),
            eq(gameplaySessions.userId, user.id),
            eq(gameplaySessions.storyId, storyRow.id)
          )
        )
        .limit(1)
    : await db
        .select()
        .from(gameplaySessions)
        .where(
          and(
            eq(gameplaySessions.userId, user.id),
            eq(gameplaySessions.storyId, storyRow.id),
            eq(gameplaySessions.status, "completed")
          )
        )
        .orderBy(desc(gameplaySessions.updatedAt))
        .limit(1);

  if (!session) {
    redirect(`/stories/${slug}`);
  }

  const sessionDecisions = await db
    .select()
    .from(decisions)
    .where(eq(decisions.gameplaySessionId, session.id))
    .orderBy(decisions.stepNumber);

  const [reportRow] = await db
    .select()
    .from(learningReports)
    .where(eq(learningReports.gameplaySessionId, session.id))
    .limit(1);

  const snap = (session.stateSnapshot ?? {}) as Partial<StorySimulationState>;
  const reportData = (reportRow?.reportData ?? {}) as {
    outcomeTitle?: string;
    outcomeBadge?: string;
    summary?: string;
    keyTakeaway?: string;
    mistakes?: Array<{ step: number; decision: string; betterAlternative: string }>;
    timeline?: TimelinePoint[];
    totals?: {
      interestEarned?: number;
      interestPaid?: number;
      penaltiesPaid?: number;
      inflationLoss?: number;
    };
    optimal?: {
      score: number;
      netWorth: number;
      timeline: TimelinePoint[];
      path: OptimalPathResult["path"];
    };
  };

  const optimal =
    reportData.optimal ??
    (() => {
      const o = computeOptimalPath(storyDef);
      return {
        score: o.score,
        netWorth: o.netWorth,
        timeline: o.state.timeline,
        path: o.path,
      };
    })();

  const timeline: TimelinePoint[] = (reportData.timeline ?? snap.timeline ?? []).map(
    (pt) => ({
      ...pt,
      netWorth:
        typeof pt.netWorth === "number" ? pt.netWorth : pt.balance + pt.savings - pt.debt,
    })
  );

  return (
    <AppShell userName={user.name} userEmail={user.email}>
      <StoryDebriefView
        storyMeta={storyDef.meta}
        score={session.score}
        finalBalance={session.currentBalance}
        totalSavings={session.totalSavings}
        totalDebt={session.totalDebt}
        interestEarned={
          reportData.totals?.interestEarned ??
          snap.totalInterestEarned ??
          Math.max(0, session.totalInterest)
        }
        interestPaid={
          reportData.totals?.interestPaid ??
          snap.totalInterestPaid ??
          Math.max(0, -session.totalInterest)
        }
        penaltiesPaid={reportData.totals?.penaltiesPaid ?? snap.totalPenaltiesPaid ?? 0}
        inflationLoss={reportData.totals?.inflationLoss ?? snap.totalInflationLoss ?? 0}
        outcomeTitle={reportData.outcomeTitle ?? `${storyDef.meta.title} — Debrief`}
        outcomeBadge={reportData.outcomeBadge ?? "Simulation Complete"}
        summary={reportData.summary ?? "Review your decisions and financial trajectory."}
        keyTakeaway={reportData.keyTakeaway ?? "Build buffers early and compare rates before borrowing."}
        lessonsLearned={reportRow?.lessonsLearned ?? []}
        mistakes={reportData.mistakes ?? []}
        decisions={sessionDecisions.map((d) => ({
          id: String(d.id),
          stepNumber: d.stepNumber,
          decisionLabel: d.decisionLabel,
          financialImpact: d.financialImpact,
          resultingBalance: d.resultingBalance,
          explanation: d.explanation,
          isMistake: Boolean((d.impactBreakdown as Record<string, unknown>)?.isMistake),
          betterAlternative: String(
            (d.impactBreakdown as Record<string, unknown>)?.betterAlternative ?? ""
          ),
        }))}
        timeline={timeline}
        optimal={optimal}
        isGuest={false}
      />
    </AppShell>
  );
}
