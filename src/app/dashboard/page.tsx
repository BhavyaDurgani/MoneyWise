import Link from "next/link";
import { desc, eq } from "drizzle-orm";
import { ArrowUpRight, Check } from "lucide-react";
import { AppShell } from "@/frontend/components/layout/AppShell";
import { DatabaseBanner } from "@/frontend/components/ui/DatabaseBanner";
import { ChapterArtBackdrop } from "@/frontend/components/ui/ChapterArtBackdrop";
import { MoneyRiver } from "@/frontend/components/viz/MoneyRiver";
import { PillMatrixChart } from "@/frontend/components/viz/PillMatrixChart";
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
    .innerJoin(gameplaySessions, eq(decisions.gameplaySessionId, gameplaySessions.id))
    .innerJoin(stories, eq(gameplaySessions.storyId, stories.id))
    .where(eq(gameplaySessions.userId, user.id))
    .orderBy(desc(decisions.createdAt))
    .limit(6);

  const completedSlugs = new Set(
    progressRows.filter((r) => r.progress.status === "completed").map((r) => r.storySlug)
  );
  const inProgressBySlug = new Map(
    userSessions
      .filter((s) => s.session.status === "in_progress")
      .map((s) => [s.storySlug, s])
  );
  const completedSessions = userSessions.filter((s) => s.session.status === "completed");

  const bestRunBySlug = new Map<string, (typeof completedSessions)[number]>();
  for (const run of completedSessions) {
    const prev = bestRunBySlug.get(run.storySlug);
    if (!prev || run.session.score > prev.session.score) {
      bestRunBySlug.set(run.storySlug, run);
    }
  }
  const bestRuns = Array.from(bestRunBySlug.values());
  const bestSimulatedSavings = bestRuns.reduce((sum, s) => sum + s.session.totalSavings, 0);
  const bestTotalDebt = bestRuns.reduce((sum, s) => sum + s.session.totalDebt, 0);
  const bestLearningPoints = bestRuns.reduce((sum, s) => sum + s.session.score, 0);
  const avgBestScore =
    bestRuns.length > 0 ? Math.round(bestLearningPoints / bestRuns.length) : 0;

  return (
    <AppShell
      userName={user.name}
      userEmail={user.email}
      completedChapters={completedSlugs.size}
    >
      {!dbReady && <DatabaseBanner />}

      {/* Open Executive Header + Hairline KPI Strip (Zero Box Soup) */}
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-[10px] font-mono-num uppercase tracking-[0.16em] text-[var(--mw-pulse-text)] font-semibold">
              Command Center · Best-Run Portfolio
            </p>
            <h1 className="mt-1 font-display text-4xl sm:text-5xl text-[var(--mw-text)] leading-[1.0]">
              Welcome back, {user.name.split(" ")[0]}.
            </h1>
          </div>

          <Link
            href="/stories"
            className="inline-flex items-center gap-1.5 self-start sm:self-end rounded-full bg-[var(--mw-cta-bg)] px-5 py-2.5 text-xs font-semibold text-[var(--mw-cta-ink)] hover:bg-[var(--mw-cta-hover)] transition-colors"
          >
            Open Story Folios
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {/* Single Open Hairline Balance Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 border-t border-b border-[var(--mw-border-strong)] divide-y lg:divide-y-0 lg:divide-x divide-[var(--mw-border)]">
          <div className="py-5 pr-5">
            <p className="text-[10px] font-mono-num uppercase tracking-[0.14em] text-[var(--mw-muted)]">
              Best Simulated Savings
            </p>
            <p className="mt-1.5 font-mono-num text-3xl sm:text-4xl font-normal text-[var(--mw-growth)]">
              {formatINR(bestSimulatedSavings)}
            </p>
          </div>
          <div className="py-5 pl-5 lg:px-5">
            <p className="text-[10px] font-mono-num uppercase tracking-[0.14em] text-[var(--mw-muted)]">
              Chapters Complete
            </p>
            <p className="mt-1.5 font-mono-num text-3xl sm:text-4xl font-normal text-[var(--mw-text)]">
              {completedSlugs.size}
              <span className="text-lg text-[var(--mw-muted)]"> / {ALL_STORIES.length}</span>
            </p>
          </div>
          <div className="py-5 pr-5 lg:px-5">
            <p className="text-[10px] font-mono-num uppercase tracking-[0.14em] text-[var(--mw-muted)]">
              Average Best Score
            </p>
            <p className="mt-1.5 font-mono-num text-3xl sm:text-4xl font-normal text-[var(--mw-pulse-text)]">
              {avgBestScore}
              <span className="text-lg text-[var(--mw-muted)]"> / 100</span>
            </p>
          </div>
          <div className="py-5 pl-5">
            <p className="text-[10px] font-mono-num uppercase tracking-[0.14em] text-[var(--mw-muted)]">
              Closing Debt Exposure
            </p>
            <p
              className={`mt-1.5 font-mono-num text-3xl sm:text-4xl font-normal ${
                bestTotalDebt > 0 ? "text-[var(--mw-risk)]" : "text-[var(--mw-text)]"
              }`}
            >
              {formatINR(bestTotalDebt)}
            </p>
          </div>
        </div>

        {/* Visual Chapter Launchpad with Real Chapter Photography */}
        <section>
          <div className="flex items-baseline justify-between mb-4">
            <h2 className="font-display text-2xl sm:text-3xl text-[var(--mw-text)]">
              Your 4 Chapters
            </h2>
            <span className="text-[10px] font-mono-num uppercase tracking-[0.14em] text-[var(--mw-muted)]">
              Click any scene to play or resume
            </span>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {ALL_STORIES.map((story) => {
              const isDone = completedSlugs.has(story.meta.slug);
              const best = bestRunBySlug.get(story.meta.slug);
              const activeRun = inProgressBySlug.get(story.meta.slug);

              return (
                <Link
                  key={story.meta.slug}
                  href={`/stories/${story.meta.slug}`}
                  className="group relative h-52 rounded-[20px] border border-[var(--mw-border-strong)] overflow-hidden flex flex-col justify-between p-4 text-[var(--mw-focal-text)] transition-transform duration-200 hover:-translate-y-1 hover:border-[var(--mw-pulse-text)]/60"
                >
                  <ChapterArtBackdrop
                    slug={story.meta.slug}
                    className="opacity-85 transition-transform duration-500 group-hover:scale-105"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[#121210]/95 via-[#121210]/60 to-[#121210]/30"
                  />

                  <div className="relative z-10 flex items-center justify-between gap-2">
                    <span className="font-mono-num text-[11px] font-semibold tracking-[0.14em] text-[var(--mw-pulse)]">
                      {story.meta.chapterCode}
                    </span>
                    {isDone ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[var(--mw-growth)]/25 border border-[var(--mw-growth)]/50 px-2 py-0.5 text-[10px] font-mono-num font-semibold text-[#E8F5E5]">
                        <Check className="h-3 w-3" />
                        {best ? `${best.session.score}` : "Done"}
                      </span>
                    ) : activeRun ? (
                      <span className="rounded-full bg-[var(--mw-caution)]/30 border border-[var(--mw-caution)]/60 px-2 py-0.5 text-[10px] font-mono-num font-semibold text-[#FFF4DC]">
                        Step {activeRun.session.stepIndex + 1}
                      </span>
                    ) : (
                      <span className="rounded-full bg-black/35 border border-white/15 px-2 py-0.5 text-[10px] font-mono-num text-white/80">
                        Play
                      </span>
                    )}
                  </div>

                  <div className="relative z-10">
                    <h3 className="font-display text-2xl leading-tight text-white">
                      {story.meta.title}
                    </h3>
                    <div className="mt-2 flex items-center justify-between text-[10px] font-mono-num text-white/75">
                      <span>{story.meta.characterName}</span>
                      <span className="inline-flex items-center gap-1 text-[var(--mw-pulse)]">
                        {activeRun ? "Resume" : isDone ? "Replay" : "Start"}
                        <ArrowUpRight className="h-3 w-3" />
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Live Savings Stream + Chapter Score Pill Matrix */}
        <div className="grid gap-6 lg:grid-cols-12 pt-2">
          <div className="lg:col-span-7 rounded-[24px] border border-[var(--mw-border-strong)] mw-glass p-6">
            <div className="flex items-start justify-between gap-2 mb-3">
              <div>
                <p className="text-[10px] font-mono-num uppercase tracking-wider text-[var(--mw-muted)]">
                  Best-Run Savings Stream
                </p>
                <h2 className="mt-0.5 font-display text-2xl text-[var(--mw-text)]">
                  Where You Built Reserves
                </h2>
              </div>
              <span className="text-[10px] font-mono-num text-[var(--mw-muted)]">
                Simulated INR
              </span>
            </div>

            {bestSimulatedSavings > 0 ? (
              <MoneyRiver
                sourceLabel="Best Saved"
                sourceSublabel={`${bestRuns.length} chapter${bestRuns.length === 1 ? "" : "s"}`}
                sourceAmount={bestSimulatedSavings}
                flows={bestRuns.map((r, i) => ({
                  id: r.storySlug,
                  label: r.storyTitle.replace("The ", ""),
                  amount: r.session.totalSavings,
                  tone:
                    i === 0
                      ? ("growth" as const)
                      : i === 1
                      ? ("pulse" as const)
                      : i === 2
                      ? ("caution" as const)
                      : ("neutral" as const),
                }))}
              />
            ) : (
              <div className="py-10 text-center space-y-3">
                <p className="text-sm text-[var(--mw-muted)]">
                  Complete any chapter to light up your personal savings stream.
                </p>
                <Link
                  href="/stories/the-monthly-salary"
                  className="inline-flex items-center gap-1.5 rounded-full bg-[var(--mw-cta-bg)] px-5 py-2 text-xs font-semibold text-[var(--mw-cta-ink)]"
                >
                  Launch CH.01
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            )}
          </div>

          <div className="lg:col-span-5 rounded-[24px] border border-[var(--mw-focal-border)] bg-[var(--mw-focal)] p-6 text-[var(--mw-focal-text)] flex flex-col justify-between">
            <div className="flex items-start justify-between gap-2 mb-5">
              <div>
                <p className="text-[10px] font-mono-num uppercase tracking-[0.14em] text-[var(--mw-focal-muted)]">
                  Score Forecast
                </p>
                <h2 className="mt-1 font-display text-2xl sm:text-3xl">Best Run per Story</h2>
              </div>
              <span className="rounded-full bg-black/25 border border-white/15 px-2.5 py-0.5 text-[10px] font-mono-num text-[var(--mw-pulse)]">
                Target 80+
              </span>
            </div>
            <PillMatrixChart
              maxBricks={10}
              maxValue={100}
              heightClass="h-44"
              onDarkFocal
              columns={ALL_STORIES.map((story) => {
                const best = bestRunBySlug.get(story.meta.slug)?.session.score ?? 0;
                return {
                  label: story.meta.chapterCode,
                  value: best,
                  displayValue: best > 0 ? `${best}` : "—",
                  highlight:
                    best >= 80
                      ? ("pulse" as const)
                      : best > 0
                      ? ("caution" as const)
                      : ("normal" as const),
                };
              })}
            />
          </div>
        </div>

        {/* Open Hairline Recent Moves */}
        <section className="border-t border-[var(--mw-border-strong)] pt-6">
          <div className="flex items-center justify-between pb-3 border-b border-[var(--mw-border)]">
            <h2 className="font-display text-2xl text-[var(--mw-text)]">Recent Moves</h2>
            <Link
              href="/progress#history"
              className="text-[11px] font-mono-num text-[var(--mw-pulse-text)] font-medium hover:underline"
            >
              View full ledger →
            </Link>
          </div>

          {recentDecisions.length > 0 ? (
            <ul className="divide-y divide-[var(--mw-border)] text-xs">
              {recentDecisions.map(({ decision, storyTitle, storySlug }) => (
                <li
                  key={decision.id}
                  className="py-3.5 grid gap-2 sm:grid-cols-12 sm:items-baseline"
                >
                  <Link
                    href={`/stories/${storySlug}`}
                    className="sm:col-span-3 font-mono-num text-[11px] uppercase text-[var(--mw-growth)] hover:underline truncate"
                  >
                    {storyTitle}
                  </Link>
                  <span className="sm:col-span-5 text-[var(--mw-text)]">
                    {decision.decisionLabel}
                  </span>
                  <span
                    className={`sm:col-span-2 sm:text-right font-mono-num font-semibold ${
                      decision.financialImpact >= 0
                        ? "text-[var(--mw-growth)]"
                        : "text-[var(--mw-risk)]"
                    }`}
                  >
                    {formatSignedINR(decision.financialImpact)}
                  </span>
                  <span className="sm:col-span-2 sm:text-right font-mono-num text-[11px] text-[var(--mw-muted)]">
                    {formatDate(decision.createdAt)}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="py-6 text-sm text-[var(--mw-muted)]">
              No moves recorded yet — pick any chapter scene above to begin.
            </p>
          )}
        </section>
      </div>
    </AppShell>
  );
}
