import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { and, desc, eq } from "drizzle-orm";
import {
  AlertTriangle,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  LayoutDashboard,
  RotateCcw,
} from "lucide-react";
import { AppShell } from "@/frontend/components/layout/AppShell";
import { ResultCharts } from "@/frontend/components/stories/ResultCharts";
import { getDb } from "@/backend/db";
import {
  decisions,
  gameplaySessions,
  learningReports,
  stories,
} from "@/backend/db/schema";
import { requireAuth } from "@/backend/auth/session";
import { getStoryBySlug } from "@/backend/stories";
import { formatINR, formatSignedINR } from "@/frontend/utils";

export default async function StoryResultPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ sessionId?: string }>;
}) {
  const user = await requireAuth();
  const { slug } = await params;
  const { sessionId } = await searchParams;

  const storyDef = getStoryBySlug(slug);
  if (!storyDef) {
    notFound();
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

  const parsedSessionId = sessionId ? Number(sessionId) : null;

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

  const reportData = (reportRow?.reportData ?? {}) as {
    outcomeTitle?: string;
    outcomeBadge?: string;
    summary?: string;
    keyTakeaway?: string;
    mistakes?: Array<{
      step: number;
      decision: string;
      betterAlternative: string;
    }>;
    timeline?: Array<{
      step: number;
      label: string;
      balance: number;
      savings: number;
      debt: number;
    }>;
  };

  const lessonsLearned = reportRow?.lessonsLearned ?? [];
  const mistakes = reportData.mistakes ?? [];
  const timeline = reportData.timeline ?? [];

  return (
    <AppShell userName={user.name} userEmail={user.email}>
      <div className="space-y-6">
        {/* Header Banner */}
        <div className="rounded-2xl border border-[#E3E0D6] bg-[#244B3B] p-6 sm:p-8 text-[#FFFEFA]">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-md bg-[#FFFEFA]/15 px-2.5 py-1 text-xs font-semibold">
                <Award className="h-3.5 w-3.5 text-[#D9915B]" />
                {reportData.outcomeBadge ?? "Simulation Completed"}
              </span>
              <h1 className="mt-3 font-editorial text-2xl sm:text-3xl font-semibold">
                {reportData.outcomeTitle ?? `${storyDef.meta.title} — Learning Report`}
              </h1>
              <p className="mt-2 max-w-2xl text-sm text-[#EDEAE1]">
                {reportData.summary ??
                  "Here is your personalized financial debrief based on the decisions you made."}
              </p>
            </div>

            <div className="rounded-xl bg-[#FFFEFA]/10 px-5 py-4 text-center border border-[#FFFEFA]/20">
              <p className="text-xs uppercase tracking-wider text-[#EDEAE1]">
                Performance Score
              </p>
              <p className="mt-1 font-editorial text-4xl font-bold text-[#D9915B]">
                {session.score}
                <span className="text-lg font-normal text-[#EDEAE1]">/100</span>
              </p>
            </div>
          </div>
        </div>

        {/* Financial Metrics Summary */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {[
            {
              label: "Initial Balance",
              value: formatINR(session.initialBalance),
              tone: "text-[#252D28]",
            },
            {
              label: "Final Balance",
              value: formatINR(session.currentBalance),
              tone: "text-[#252D28]",
            },
            {
              label: "Total Savings",
              value: formatINR(session.totalSavings),
              tone: "text-[#244B3B]",
            },
            {
              label: "Interest Earned / Paid",
              value: formatSignedINR(session.totalInterest),
              tone:
                session.totalInterest >= 0
                  ? "text-[#244B3B]"
                  : "text-[#b85d28]",
            },
            {
              label: "Debt Accumulated",
              value: formatINR(session.totalDebt),
              tone:
                session.totalDebt > 0 ? "text-[#b85d28]" : "text-[#252D28]",
            },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-xl border border-[#E3E0D6] bg-[#FFFEFA] p-4"
            >
              <p className="text-xs text-[#747A70]">{stat.label}</p>
              <p className={`mt-1.5 font-editorial text-xl font-semibold ${stat.tone}`}>
                {stat.value}
              </p>
            </div>
          ))}
        </div>

        {/* Chart */}
        {timeline.length > 0 && (
          <div className="rounded-2xl border border-[#E3E0D6] bg-[#FFFEFA] p-6">
            <h2 className="font-editorial text-lg font-semibold text-[#252D28]">
              Financial Trajectory Across Decisions
            </h2>
            <p className="mt-1 text-xs text-[#747A70]">
              Simulated liquid balance, savings, and debt at each step.
            </p>
            <div className="mt-4">
              <ResultCharts timeline={timeline} />
            </div>
          </div>
        )}

        {/* Lessons & Mistakes */}
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-[#E3E0D6] bg-[#FFFEFA] p-6">
            <h2 className="font-editorial text-lg font-semibold text-[#252D28]">
              Key Lessons Learned
            </h2>
            <ul className="mt-4 space-y-3">
              {lessonsLearned.map((lesson) => (
                <li key={lesson} className="flex items-start gap-2.5 text-sm">
                  <CheckCircle2 className="h-4 w-4 text-[#244B3B] shrink-0 mt-0.5" />
                  <span className="text-[#252D28] leading-relaxed">{lesson}</span>
                </li>
              ))}
            </ul>
            {reportData.keyTakeaway && (
              <div className="mt-5 rounded-xl bg-[#EDEAE1]/70 p-4 border border-[#E3E0D6]">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#244B3B]">
                  Core Takeaway
                </p>
                <p className="mt-1 text-sm font-medium text-[#252D28]">
                  {reportData.keyTakeaway}
                </p>
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-[#E3E0D6] bg-[#FFFEFA] p-6">
            <h2 className="font-editorial text-lg font-semibold text-[#252D28]">
              Financial Mistakes &amp; Better Alternatives
            </h2>
            {mistakes.length > 0 ? (
              <div className="mt-4 space-y-3">
                {mistakes.map((m) => (
                  <div
                    key={`${m.step}-${m.decision}`}
                    className="rounded-xl border border-[#D9915B]/40 bg-[#D9915B]/5 p-4"
                  >
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#b85d28]">
                      <AlertTriangle className="h-4 w-4" />
                      Step {m.step}: {m.decision}
                    </div>
                    {m.betterAlternative && (
                      <p className="mt-1.5 text-xs text-[#252D28] leading-relaxed">
                        <strong>Better Alternative:</strong>{" "}
                        {m.betterAlternative}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="mt-4 rounded-xl bg-[#244B3B]/5 border border-[#91A58C]/40 p-5">
                <p className="text-sm font-medium text-[#244B3B]">
                  No major financial mistakes detected!
                </p>
                <p className="mt-1 text-xs text-[#747A70]">
                  You avoided high-cost borrowing traps and preserved financial
                  resilience throughout this story.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Decision Log */}
        <div className="rounded-2xl border border-[#E3E0D6] bg-[#FFFEFA] p-6">
          <h2 className="font-editorial text-lg font-semibold text-[#252D28]">
            Decision Breakdown ({sessionDecisions.length} decisions)
          </h2>
          <div className="mt-4 space-y-3">
            {sessionDecisions.map((d) => (
              <div
                key={d.id}
                className="rounded-xl border border-[#E3E0D6] bg-[#F5F3EC]/60 p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#244B3B]">
                    Step {d.stepNumber}
                  </span>
                  <span className="text-xs font-medium text-[#747A70]">
                    Net Balance Impact:{" "}
                    <strong className="text-[#252D28]">
                      {formatSignedINR(d.financialImpact)}
                    </strong>{" "}
                    → {formatINR(d.resultingBalance)}
                  </span>
                </div>
                <p className="mt-1 text-sm font-semibold text-[#252D28]">
                  {d.decisionLabel}
                </p>
                <p className="mt-1 text-xs text-[#747A70]">{d.explanation}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#E3E0D6] bg-[#EDEAE1]/60 p-5">
          <p className="text-xs text-[#747A70]">
            Educational Simulation Only · Results are based on clearly labelled
            example rates.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link
              href={`/stories/${slug}`}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E3E0D6] bg-[#FFFEFA] px-4 py-2 text-xs font-semibold text-[#252D28] hover:bg-[#EDEAE1]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Play Again
            </Link>
            <Link
              href="/stories"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E3E0D6] bg-[#FFFEFA] px-4 py-2 text-xs font-semibold text-[#252D28] hover:bg-[#EDEAE1]"
            >
              <BookOpen className="h-3.5 w-3.5" />
              Explore Another Story
            </Link>
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#244B3B] px-4 py-2 text-xs font-semibold text-[#FFFEFA] hover:bg-[#1B392D]"
            >
              <LayoutDashboard className="h-3.5 w-3.5" />
              Back to Dashboard
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
