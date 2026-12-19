import Link from "next/link";
import { desc, eq } from "drizzle-orm";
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

  const allSessions = await db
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
    .innerJoin(gameplaySessions, eq(decisions.gameplaySessionId, gameplaySessions.id))
    .innerJoin(stories, eq(gameplaySessions.storyId, stories.id))
    .where(eq(gameplaySessions.userId, user.id))
    .orderBy(desc(decisions.createdAt))
    .limit(30);

  const completedOnly = allSessions.filter((s) => s.session.status === "completed");
  const completedSlugs = new Set(
    progressRows.filter((p) => p.progress.status === "completed").map((p) => p.storySlug)
  );

  const storyBestScores = ALL_STORIES.map((story) => {
    const runs = completedOnly.filter((s) => s.storySlug === story.meta.slug);
    const bestScore = runs.length > 0 ? Math.max(...runs.map((r) => r.session.score)) : 0;
    return {
      slug: story.meta.slug,
      chapter: story.meta.chapterCode,
      score: bestScore,
      attempts: runs.length,
    };
  });

  const attemptedChapters = storyBestScores.filter((s) => s.attempts > 0);
  const bestScoreTotal = attemptedChapters.reduce((sum, s) => sum + s.score, 0);
  const awarenessScore =
    attemptedChapters.length > 0 ? Math.round(bestScoreTotal / attemptedChapters.length) : 0;

  const milestones = [
    { code: "01", title: "First Simulation", desc: "Complete at least 1 chapter", unlocked: completedSlugs.size >= 1 },
    { code: "02", title: "Debt-Free Close", desc: "Finish any story with ₹0 debt", unlocked: completedOnly.some((s) => s.session.totalDebt === 0) },
    { code: "03", title: "Resilience 80+", desc: "Score 80 or above in any run", unlocked: completedOnly.some((s) => s.session.score >= 80) },
    { code: "04", title: "Full Curriculum", desc: "Complete all 4 FIN02 chapters", unlocked: completedSlugs.size === ALL_STORIES.length },
  ];

  return (
    <AppShell
      userName={user.name}
      userEmail={user.email}
      completedChapters={completedSlugs.size}
    >
      <div className="space-y-6">
        <div className="border-b border-[var(--mw-border-strong)] pb-5">
          <p className="text-[10px] font-mono-num uppercase tracking-[0.16em] text-[var(--mw-pulse-text)] font-semibold">
            Analytics &amp; Decision Log
          </p>
          <h1 className="mt-1 font-display text-4xl sm:text-5xl text-[var(--mw-text)]">
            Progress &amp; Milestones
          </h1>
          <p className="mt-1.5 text-sm text-[var(--mw-muted)]">
            Averages use your best score per chapter so exploring bad branches never penalizes your standing.
          </p>
        </div>

        {/* Open Hairline Summary KPI Strip */}
        <div className="grid gap-0 sm:grid-cols-3 border-t border-b border-[var(--mw-border-strong)] divide-y sm:divide-y-0 sm:divide-x divide-[var(--mw-border)]">
          <div className="py-5 sm:pr-6">
            <p className="text-[10px] font-mono-num uppercase tracking-[0.14em] text-[var(--mw-muted)]">
              Chapters Done
            </p>
            <p className="mt-1.5 font-mono-num text-3xl sm:text-4xl font-normal text-[var(--mw-text)]">
              {completedSlugs.size} / {ALL_STORIES.length}
            </p>
          </div>
          <div className="py-5 sm:px-6">
            <p className="text-[10px] font-mono-num uppercase tracking-[0.14em] text-[var(--mw-muted)]">
              Best Score Total
            </p>
            <p className="mt-1.5 font-mono-num text-3xl sm:text-4xl font-normal text-[var(--mw-growth)]">
              {bestScoreTotal} / {ALL_STORIES.length * 100}
            </p>
          </div>
          <div className="py-5 sm:pl-6">
            <p className="text-[10px] font-mono-num uppercase tracking-[0.14em] text-[var(--mw-muted)]">
              Average Best
            </p>
            <p className="mt-1.5 font-mono-num text-3xl sm:text-4xl font-normal text-[var(--mw-pulse-text)]">
              {awarenessScore} / 100
            </p>
          </div>
        </div>

        {/* Chart + Embossed Milestone Tokens */}
        <div className="grid gap-5 lg:grid-cols-12">
          <div className="lg:col-span-7 rounded-[24px] border border-[var(--mw-border)] bg-[var(--mw-card)] p-6">
            <div className="flex justify-between items-baseline mb-4">
              <h2 className="font-display text-2xl">Best Score by Chapter</h2>
              <span className="text-[10px] font-mono-num text-[var(--mw-caution)]">Dashed = 80 target</span>
            </div>
            {completedOnly.length > 0 ? (
              <ProgressCharts data={storyBestScores.map((s) => ({ name: s.chapter, score: s.score }))} />
            ) : (
              <div className="rounded-2xl border border-dashed border-[var(--mw-border-strong)] p-10 text-center">
                <p className="text-sm text-[var(--mw-muted)]">Complete a story to plot your best scores.</p>
                <Link
                  href="/stories"
                  className="mt-4 inline-block rounded-full bg-[var(--mw-cta-bg)] px-5 py-2 text-xs font-semibold text-[var(--mw-cta-ink)]"
                >
                  Open Story Index
                </Link>
              </div>
            )}
          </div>

          <div className="lg:col-span-5 grid grid-cols-2 gap-3 content-start">
            {milestones.map((m) => (
              <div
                key={m.code}
                className={`rounded-2xl border p-4 transition-all ${
                  m.unlocked
                    ? "border-[var(--mw-focal-border)] bg-[var(--mw-focal)] text-[var(--mw-focal-text)]"
                    : "border-[var(--mw-border)] bg-[var(--mw-card)] text-[var(--mw-muted)] opacity-60"
                }`}
              >
                <span
                  className={`inline-flex rounded-full px-2 py-0.5 text-[9px] font-mono-num uppercase ${
                    m.unlocked
                      ? "bg-[var(--mw-pulse)] text-[var(--mw-pulse-ink)] font-semibold"
                      : "bg-[var(--mw-card-elevated)] border border-[var(--mw-border)]"
                  }`}
                >
                  {m.unlocked ? "Unlocked" : `Lock ${m.code}`}
                </span>
                <p className="mt-3 text-sm font-semibold">{m.title}</p>
                <p
                  className={`mt-1 text-[11px] leading-relaxed ${
                    m.unlocked ? "text-[var(--mw-focal-muted)]" : "text-[var(--mw-muted)]"
                  }`}
                >
                  {m.desc}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Full History */}
        <section id="history" className="scroll-mt-20 border-t border-[var(--mw-border-strong)] pt-6">
          <h2 className="font-display text-2xl pb-3 border-b border-[var(--mw-border)]">
            Immutable Decision History
          </h2>
          {decisionHistory.length > 0 ? (
            <div className="mt-2 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[var(--mw-border)] text-[10px] font-mono-num uppercase tracking-wider text-[var(--mw-muted)]">
                    <th className="py-3 pr-4 font-medium">Chapter</th>
                    <th className="py-3 pr-4 font-medium">Decision</th>
                    <th className="py-3 pr-4 font-medium text-right">Wallet Δ</th>
                    <th className="py-3 pr-4 font-medium text-right">Closing</th>
                    <th className="py-3 font-medium text-right">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--mw-border)]">
                  {decisionHistory.map(({ decision, storyTitle, storySlug }) => (
                    <tr key={decision.id} className="hover:bg-[var(--mw-card-elevated)]/60">
                      <td className="py-3 pr-4 font-medium text-[var(--mw-growth)] whitespace-nowrap">
                        <Link href={`/stories/${storySlug}`} className="hover:underline">
                          {storyTitle}
                        </Link>
                      </td>
                      <td className="py-3 pr-4 text-[var(--mw-text)]">{decision.decisionLabel}</td>
                      <td
                        className={`py-3 pr-4 font-mono-num font-semibold text-right whitespace-nowrap ${
                          decision.financialImpact >= 0 ? "text-[var(--mw-growth)]" : "text-[var(--mw-risk)]"
                        }`}
                      >
                        {formatSignedINR(decision.financialImpact)}
                      </td>
                      <td className="py-3 pr-4 font-mono-num text-[var(--mw-text)] text-right whitespace-nowrap">
                        {formatINR(decision.resultingBalance)}
                      </td>
                      <td className="py-3 font-mono-num text-[11px] text-[var(--mw-muted)] text-right whitespace-nowrap">
                        {formatDate(decision.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="py-8 text-center text-sm text-[var(--mw-muted)]">
              No decisions recorded yet. Start any chapter to build your history.
            </p>
          )}
        </section>
      </div>
    </AppShell>
  );
}
