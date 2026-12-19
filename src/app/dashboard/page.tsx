import Link from "next/link";
import { desc, eq } from "drizzle-orm";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Coins,
  PlayCircle,
  Sparkles,
  Target,
} from "lucide-react";
import { AppShell } from "@/frontend/components/layout/AppShell";
import { DatabaseBanner } from "@/frontend/components/ui/DatabaseBanner";
import { getDb } from "@/backend/db";
import { decisions, gameplaySessions, stories, storyProgress } from "@/backend/db/schema";
import { requireAuth } from "@/backend/auth/session";
import { isDatabaseConfigured } from "@/backend/env";
import { ALL_STORIES } from "@/backend/stories";
import { formatDate, formatINR, formatSignedINR } from "@/frontend/utils";

export default async function DashboardPage() {
  const dbReady = isDatabaseConfigured();
  const user = await requireAuth();
  const db = getDb();

  const userSessions = await db
    .select({
      session: gameplaySessions,
      storyTitle: stories.title,
      storySlug: stories.slug,
      storyCategory: stories.category,
    })
    .from(gameplaySessions)
    .innerJoin(stories, eq(gameplaySessions.storyId, stories.id))
    .where(eq(gameplaySessions.userId, user.id))
    .orderBy(desc(gameplaySessions.updatedAt));

  const progressRows = await db
    .select({
      progress: storyProgress,
      storySlug: stories.slug,
    })
    .from(storyProgress)
    .innerJoin(stories, eq(storyProgress.storyId, stories.id))
    .where(eq(storyProgress.userId, user.id));

  const recentDecisions = await db
    .select({
      decision: decisions,
      storyTitle: stories.title,
      storySlug: stories.slug,
    })
    .from(decisions)
    .innerJoin(
      gameplaySessions,
      eq(decisions.gameplaySessionId, gameplaySessions.id)
    )
    .innerJoin(stories, eq(gameplaySessions.storyId, stories.id))
    .where(eq(gameplaySessions.userId, user.id))
    .orderBy(desc(decisions.createdAt))
    .limit(5);

  const completedSlugs = new Set(
    progressRows
      .filter((r) => r.progress.status === "completed")
      .map((r) => r.storySlug)
  );

  const inProgressSessions = userSessions.filter(
    (s) => s.session.status === "in_progress"
  );
  const completedSessions = userSessions.filter(
    (s) => s.session.status === "completed"
  );

  const totalSimulatedSavings = completedSessions.reduce(
    (sum, s) => sum + s.session.totalSavings,
    0
  );
  const learningPoints = completedSessions.reduce(
    (sum, s) => sum + s.session.score,
    0
  );
  const totalDecisionsCount = await db
    .select({ id: decisions.id })
    .from(decisions)
    .innerJoin(
      gameplaySessions,
      eq(decisions.gameplaySessionId, gameplaySessions.id)
    )
    .where(eq(gameplaySessions.userId, user.id));

  const completionPct = Math.round(
    (completedSlugs.size / ALL_STORIES.length) * 100
  );

  const recommendedStories = ALL_STORIES.filter(
    (s) => !completedSlugs.has(s.meta.slug)
  );

  return (
    <AppShell userName={user.name} userEmail={user.email}>
      {!dbReady && <DatabaseBanner />}

      {/* Greeting */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#244B3B]">
            Financial Literacy Dashboard
          </p>
          <h1 className="mt-1 font-editorial text-3xl font-semibold text-[#252D28]">
            Welcome back, {user.name.split(" ")[0]}
          </h1>
          <p className="mt-1 text-sm text-[#747A70]">
            Continue practicing everyday money decisions in a safe simulated
            environment.
          </p>
        </div>

        <Link
          href="/stories"
          className="inline-flex items-center gap-2 self-start rounded-lg bg-[#244B3B] px-4 py-2.5 text-sm font-semibold text-[#FFFEFA] hover:bg-[#1B392D] transition-colors"
        >
          <BookOpen className="h-4 w-4" />
          Explore Stories
        </Link>
      </div>

      {/* KPI Metrics */}
      <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-[#E3E0D6] bg-[#FFFEFA] p-5">
          <div className="flex items-center justify-between text-[#747A70]">
            <span className="text-xs font-medium">Stories Completed</span>
            <CheckCircle2 className="h-4 w-4 text-[#244B3B]" />
          </div>
          <p className="mt-2 font-editorial text-2xl font-semibold text-[#252D28]">
            {completedSlugs.size} / {ALL_STORIES.length}
          </p>
          <div className="mt-3 h-1.5 w-full rounded-full bg-[#EDEAE1]">
            <div
              className="h-1.5 rounded-full bg-[#244B3B] transition-all"
              style={{ width: `${completionPct}%` }}
            />
          </div>
        </div>

        <div className="rounded-xl border border-[#E3E0D6] bg-[#FFFEFA] p-5">
          <div className="flex items-center justify-between text-[#747A70]">
            <span className="text-xs font-medium">Total Simulated Savings</span>
            <Coins className="h-4 w-4 text-[#244B3B]" />
          </div>
          <p className="mt-2 font-editorial text-2xl font-semibold text-[#244B3B]">
            {formatINR(totalSimulatedSavings)}
          </p>
          <p className="mt-1 text-xs text-[#747A70]">
            Across completed simulations
          </p>
        </div>

        <div className="rounded-xl border border-[#E3E0D6] bg-[#FFFEFA] p-5">
          <div className="flex items-center justify-between text-[#747A70]">
            <span className="text-xs font-medium">Decisions Made</span>
            <Target className="h-4 w-4 text-[#D9915B]" />
          </div>
          <p className="mt-2 font-editorial text-2xl font-semibold text-[#252D28]">
            {totalDecisionsCount.length}
          </p>
          <p className="mt-1 text-xs text-[#747A70]">
            Recorded in your history
          </p>
        </div>

        <div className="rounded-xl border border-[#E3E0D6] bg-[#FFFEFA] p-5">
          <div className="flex items-center justify-between text-[#747A70]">
            <span className="text-xs font-medium">Learning Points</span>
            <Sparkles className="h-4 w-4 text-[#D9915B]" />
          </div>
          <p className="mt-2 font-editorial text-2xl font-semibold text-[#252D28]">
            {learningPoints}
          </p>
          <p className="mt-1 text-xs text-[#747A70]">
            Earned from scenario scores
          </p>
        </div>
      </div>

      {/* Continue Playing & Recent Activity */}
      <div className="mt-8 grid gap-6 lg:grid-cols-12">
        {/* Continue Playing */}
        <section className="lg:col-span-7 rounded-xl border border-[#E3E0D6] bg-[#FFFEFA] p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-editorial text-lg font-semibold text-[#252D28]">
              Continue Playing
            </h2>
            <Link
              href="/stories"
              className="text-xs font-semibold text-[#244B3B] hover:underline"
            >
              All Stories
            </Link>
          </div>

          {inProgressSessions.length > 0 ? (
            <div className="mt-4 space-y-3">
              {inProgressSessions.map(({ session, storyTitle, storySlug, storyCategory }) => (
                <div
                  key={session.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-[#E3E0D6] bg-[#F5F3EC]/70 p-4"
                >
                  <div>
                    <span className="text-[11px] font-medium uppercase tracking-wider text-[#244B3B]">
                      {storyCategory}
                    </span>
                    <h3 className="text-sm font-semibold text-[#252D28]">
                      {storyTitle}
                    </h3>
                    <p className="mt-0.5 text-xs text-[#747A70]">
                      Current Balance: {formatINR(session.currentBalance)} · Step{" "}
                      {session.stepIndex + 1}
                    </p>
                  </div>
                  <Link
                    href={`/stories/${storySlug}`}
                    className="inline-flex items-center gap-1.5 self-start sm:self-center rounded-lg bg-[#244B3B] px-3.5 py-2 text-xs font-semibold text-[#FFFEFA] hover:bg-[#1B392D]"
                  >
                    <PlayCircle className="h-3.5 w-3.5" />
                    Resume
                  </Link>
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-4 rounded-xl border border-dashed border-[#E3E0D6] bg-[#F5F3EC]/50 p-6 text-center">
              <p className="text-sm font-medium text-[#252D28]">
                No stories in progress
              </p>
              <p className="mt-1 text-xs text-[#747A70]">
                Pick a scenario below to begin a new financial simulation.
              </p>
              <Link
                href="/stories"
                className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-[#244B3B] px-4 py-2 text-xs font-semibold text-[#FFFEFA]"
              >
                Choose a Story
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          )}
        </section>

        {/* Recent Activity */}
        <section className="lg:col-span-5 rounded-xl border border-[#E3E0D6] bg-[#FFFEFA] p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-editorial text-lg font-semibold text-[#252D28]">
              Recent Activity
            </h2>
            <Link
              href="/progress#history"
              className="text-xs font-semibold text-[#244B3B] hover:underline"
            >
              View All
            </Link>
          </div>

          {recentDecisions.length > 0 ? (
            <div className="mt-4 space-y-3">
              {recentDecisions.map(({ decision, storyTitle }) => (
                <div
                  key={decision.id}
                  className="border-b border-[#E3E0D6] pb-3 last:border-b-0 last:pb-0"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#244B3B]">
                      {storyTitle}
                    </span>
                    <span
                      className={`text-xs font-semibold ${
                        decision.financialImpact >= 0
                          ? "text-[#244B3B]"
                          : "text-[#D9915B]"
                      }`}
                    >
                      {formatSignedINR(decision.financialImpact)}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-[#252D28] line-clamp-1">
                    {decision.decisionLabel}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#747A70]">
                    {formatDate(decision.createdAt)} · Balance:{" "}
                    {formatINR(decision.resultingBalance)}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-4 rounded-xl border border-dashed border-[#E3E0D6] bg-[#F5F3EC]/50 p-6 text-center">
              <p className="text-xs text-[#747A70]">
                Your financial decisions and outcomes will appear here once you
                start playing.
              </p>
            </div>
          )}
        </section>
      </div>

      {/* Recommended Stories */}
      <section className="mt-8">
        <div className="flex items-center justify-between">
          <h2 className="font-editorial text-xl font-semibold text-[#252D28]">
            {recommendedStories.length > 0
              ? "Recommended Next Stories"
              : "Replay Any Story"}
          </h2>
          <Link
            href="/stories"
            className="text-xs font-semibold text-[#244B3B] hover:underline"
          >
            Browse All
          </Link>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {(recommendedStories.length > 0 ? recommendedStories : ALL_STORIES).map(
            (story) => (
              <div
                key={story.meta.slug}
                className="flex flex-col justify-between rounded-xl border border-[#E3E0D6] bg-[#FFFEFA] p-5 hover:border-[#91A58C] transition-colors"
              >
                <div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="rounded bg-[#EDEAE1] px-2 py-0.5 font-medium text-[#244B3B]">
                      {story.meta.category}
                    </span>
                    <span className="text-[#747A70]">
                      {story.meta.estimatedDuration}
                    </span>
                  </div>
                  <h3 className="mt-3 font-editorial text-lg font-semibold text-[#252D28]">
                    {story.meta.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#747A70]">
                    {story.meta.description}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-[#E3E0D6] flex items-center justify-between">
                  <span className="text-xs text-[#747A70]">
                    {story.meta.difficulty}
                  </span>
                  <Link
                    href={`/stories/${story.meta.slug}`}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#244B3B] hover:underline"
                  >
                    Start Story
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            )
          )}
        </div>
      </section>
    </AppShell>
  );
}
