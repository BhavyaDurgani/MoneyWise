import Link from "next/link";
import { desc, eq } from "drizzle-orm";
import { Award, CheckCircle2, History, Sparkles, TrendingUp } from "lucide-react";
import { AppShell } from "@/frontend/components/layout/AppShell";
import { ProgressCharts } from "@/frontend/components/progress/ProgressCharts";
import { getDb } from "@/backend/db";
import { decisions, gameplaySessions, stories, storyProgress } from "@/backend/db/schema";
import { requireAuth } from "@/backend/auth/session";
import { ALL_STORIES } from "@/backend/stories";
import { formatDate, formatINR, formatSignedINR } from "@/frontend/utils";

export default async function ProgressPage() {
  const user = await requireAuth();
  const db = getDb();

  const completedSessions = await db
    .select({
      session: gameplaySessions,
      storyTitle: stories.title,
      storySlug: stories.slug,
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

  const decisionHistory = await db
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
    .limit(25);

  const completedOnly = completedSessions.filter(
    (s) => s.session.status === "completed"
  );
  const completedSlugs = new Set(
    progressRows
      .filter((p) => p.progress.status === "completed")
      .map((p) => p.storySlug)
  );

  const learningPoints = completedOnly.reduce(
    (sum, s) => sum + s.session.score,
    0
  );
  const awarenessScore =
    completedOnly.length > 0
      ? Math.round(learningPoints / completedOnly.length)
      : 0;

  const storyBestScores = ALL_STORIES.map((story) => {
    const runs = completedOnly.filter((s) => s.storySlug === story.meta.slug);
    const bestScore =
      runs.length > 0 ? Math.max(...runs.map((r) => r.session.score)) : 0;
    return {
      slug: story.meta.slug,
      name: story.meta.title,
      shortName: story.meta.title.replace("The ", ""),
      score: bestScore,
      attempts: runs.length,
      completed: completedSlugs.has(story.meta.slug),
    };
  });

  const milestones = [
    {
      title: "First Simulation Completed",
      desc: "Complete at least 1 financial story",
      unlocked: completedSlugs.size >= 1,
    },
    {
      title: "Debt-Free Finisher",
      desc: "Finish a story with ₹0 accumulated debt",
      unlocked: completedOnly.some((s) => s.session.totalDebt === 0),
    },
    {
      title: "High Awareness (80+)",
      desc: "Score 80 or above in any simulation",
      unlocked: completedOnly.some((s) => s.session.score >= 80),
    },
    {
      title: "Full Curriculum Complete",
      desc: "Complete all 4 MoneyWise financial stories",
      unlocked: completedSlugs.size === ALL_STORIES.length,
    },
  ];

  return (
    <AppShell userName={user.name} userEmail={user.email}>
      <div className="space-y-8">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#244B3B]">
            My Progress
          </p>
          <h1 className="mt-1 font-editorial text-3xl font-semibold text-[#252D28]">
            Learning Analytics &amp; Decision History
          </h1>
          <p className="mt-1 text-sm text-[#747A70]">
            Track your real gameplay performance across all four simulations.
          </p>
        </div>

        {/* Summary Stats */}
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-[#E3E0D6] bg-[#FFFEFA] p-5">
            <div className="flex items-center justify-between text-[#747A70]">
              <span className="text-xs font-medium">Stories Completed</span>
              <CheckCircle2 className="h-4 w-4 text-[#244B3B]" />
            </div>
            <p className="mt-2 font-editorial text-2xl font-semibold text-[#252D28]">
              {completedSlugs.size} / {ALL_STORIES.length}
            </p>
          </div>

          <div className="rounded-xl border border-[#E3E0D6] bg-[#FFFEFA] p-5">
            <div className="flex items-center justify-between text-[#747A70]">
              <span className="text-xs font-medium">Total Learning Points</span>
              <Sparkles className="h-4 w-4 text-[#D9915B]" />
            </div>
            <p className="mt-2 font-editorial text-2xl font-semibold text-[#244B3B]">
              {learningPoints}
            </p>
          </div>

          <div className="rounded-xl border border-[#E3E0D6] bg-[#FFFEFA] p-5">
            <div className="flex items-center justify-between text-[#747A70]">
              <span className="text-xs font-medium">Financial Awareness Score</span>
              <TrendingUp className="h-4 w-4 text-[#244B3B]" />
            </div>
            <p className="mt-2 font-editorial text-2xl font-semibold text-[#252D28]">
              {awarenessScore} / 100
            </p>
          </div>
        </div>

        {/* Story-wise Performance & Chart */}
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7 rounded-2xl border border-[#E3E0D6] bg-[#FFFEFA] p-6">
            <h2 className="font-editorial text-lg font-semibold text-[#252D28]">
              Story-Wise Best Scores
            </h2>
            {completedOnly.length > 0 ? (
              <div className="mt-4">
                <ProgressCharts
                  data={storyBestScores.map((s) => ({
                    name: s.shortName,
                    score: s.score,
                  }))}
                />
              </div>
            ) : (
              <div className="mt-4 rounded-xl border border-dashed border-[#E3E0D6] bg-[#F5F3EC]/50 p-8 text-center">
                <p className="text-sm text-[#747A70]">
                  Complete a story to see your performance chart here.
                </p>
                <Link
                  href="/stories"
                  className="mt-3 inline-block rounded-lg bg-[#244B3B] px-4 py-2 text-xs font-semibold text-[#FFFEFA]"
                >
                  Start a Story
                </Link>
              </div>
            )}
          </div>

          {/* Milestones */}
          <div className="lg:col-span-5 rounded-2xl border border-[#E3E0D6] bg-[#FFFEFA] p-6">
            <h2 className="font-editorial text-lg font-semibold text-[#252D28] flex items-center gap-2">
              <Award className="h-5 w-5 text-[#D9915B]" />
              Learning Milestones
            </h2>
            <div className="mt-4 space-y-3">
              {milestones.map((m) => (
                <div
                  key={m.title}
                  className={`rounded-xl border p-3.5 ${
                    m.unlocked
                      ? "border-[#244B3B]/40 bg-[#244B3B]/5"
                      : "border-[#E3E0D6] bg-[#F5F3EC]/50 opacity-70"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-[#252D28]">
                      {m.title}
                    </p>
                    <span
                      className={`text-[11px] font-semibold ${
                        m.unlocked ? "text-[#244B3B]" : "text-[#747A70]"
                      }`}
                    >
                      {m.unlocked ? "Unlocked" : "Locked"}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-[#747A70]">{m.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Decision History */}
        <section
          id="history"
          className="rounded-2xl border border-[#E3E0D6] bg-[#FFFEFA] p-6"
        >
          <div className="flex items-center gap-2">
            <History className="h-5 w-5 text-[#244B3B]" />
            <h2 className="font-editorial text-lg font-semibold text-[#252D28]">
              Decision History
            </h2>
          </div>

          {decisionHistory.length > 0 ? (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#E3E0D6] text-[#747A70]">
                    <th className="py-2.5 pr-4 font-medium">Story</th>
                    <th className="py-2.5 pr-4 font-medium">Decision</th>
                    <th className="py-2.5 pr-4 font-medium">Impact</th>
                    <th className="py-2.5 pr-4 font-medium">Balance</th>
                    <th className="py-2.5 font-medium">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E3E0D6]">
                  {decisionHistory.map(({ decision, storyTitle, storySlug }) => (
                    <tr key={decision.id}>
                      <td className="py-3 pr-4 font-medium text-[#244B3B]">
                        <Link
                          href={`/stories/${storySlug}`}
                          className="hover:underline"
                        >
                          {storyTitle}
                        </Link>
                      </td>
                      <td className="py-3 pr-4 text-[#252D28]">
                        {decision.decisionLabel}
                      </td>
                      <td
                        className={`py-3 pr-4 font-semibold ${
                          decision.financialImpact >= 0
                            ? "text-[#244B3B]"
                            : "text-[#b85d28]"
                        }`}
                      >
                        {formatSignedINR(decision.financialImpact)}
                      </td>
                      <td className="py-3 pr-4 text-[#252D28]">
                        {formatINR(decision.resultingBalance)}
                      </td>
                      <td className="py-3 text-[#747A70]">
                        {formatDate(decision.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="mt-4 text-sm text-[#747A70]">
              No decisions recorded yet. Start any story to build your history.
            </p>
          )}
        </section>
      </div>
    </AppShell>
  );
}
