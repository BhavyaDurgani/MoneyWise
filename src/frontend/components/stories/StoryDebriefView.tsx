"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, AlertTriangle, Check, RotateCcw, TrendingUp } from "lucide-react";
import type { OptimalPathResult, StoryMetadata, TimelinePoint } from "@/backend/stories/types";
import { MoneyRiver, type RiverFlow } from "@/frontend/components/viz/MoneyRiver";
import { BentoTreemap } from "@/frontend/components/viz/BentoTreemap";
import { RunwayBattery } from "@/frontend/components/viz/RunwayBattery";
import { ResultCharts } from "./ResultCharts";
import { formatINR, formatSignedINR } from "@/frontend/utils";

export interface DebriefDecision {
  id: string;
  stepNumber: number;
  decisionLabel: string;
  financialImpact: number;
  resultingBalance: number;
  explanation: string;
  isMistake?: boolean;
  betterAlternative?: string | null;
}

export interface DebriefProps {
  storyMeta: StoryMetadata;
  score: number;
  finalBalance: number;
  totalSavings: number;
  totalDebt: number;
  interestEarned: number;
  interestPaid: number;
  penaltiesPaid: number;
  inflationLoss: number;
  outcomeTitle: string;
  outcomeBadge: string;
  summary: string;
  keyTakeaway: string;
  lessonsLearned: string[];
  mistakes: Array<{ step: number; decision: string; betterAlternative: string }>;
  decisions: DebriefDecision[];
  timeline: TimelinePoint[];
  optimal?: {
    score: number;
    netWorth: number;
    timeline: TimelinePoint[];
    path: OptimalPathResult["path"];
  };
  isGuest: boolean;
}

export function StoryDebriefView({
  storyMeta,
  score,
  finalBalance,
  totalSavings,
  totalDebt,
  interestEarned,
  interestPaid,
  penaltiesPaid,
  inflationLoss,
  outcomeTitle,
  outcomeBadge,
  summary,
  keyTakeaway,
  lessonsLearned,
  mistakes,
  decisions,
  timeline,
  optimal,
  isGuest,
}: DebriefProps) {
  const netWorth = finalBalance + totalSavings - totalDebt;
  const gapVsOptimal = optimal ? netWorth - optimal.netWorth : 0;
  const hasDefaulted = penaltiesPaid > 0;

  const maxStepIdx = Math.max(0, timeline.length - 1);
  const [scrubStep, setScrubStep] = useState<number>(maxStepIdx);
  const clampedScrub = Math.min(scrubStep, maxStepIdx);
  const activePoint = timeline[clampedScrub] ?? {
    step: 0,
    label: "Closing",
    balance: finalBalance,
    savings: totalSavings,
    debt: totalDebt,
    netWorth,
  };
  const optimalPoint = optimal
    ? optimal.timeline[Math.min(clampedScrub, Math.max(0, optimal.timeline.length - 1))] ??
      optimal.timeline[0]
    : null;

  const riverFlows: RiverFlow[] = [];
  if (activePoint.balance > 0) {
    riverFlows.push({
      id: "wallet",
      label: "Cash in Hand",
      amount: activePoint.balance,
      tone: "pulse",
      sublabel: "Checking wallet",
    });
  }
  if (activePoint.savings > 0) {
    riverFlows.push({
      id: "reserve",
      label: "Safety Reserve",
      amount: activePoint.savings,
      tone: "growth",
      sublabel: clampedScrub === maxStepIdx && interestEarned > 0 ? `+${formatINR(interestEarned)} interest` : "Dedicated pot",
    });
  }
  if (activePoint.debt > 0) {
    riverFlows.push({
      id: "debt",
      label: "Debt / EMI Owed",
      amount: activePoint.debt,
      tone: "risk",
      sublabel: clampedScrub === maxStepIdx && penaltiesPaid > 0 ? `incl. ${formatINR(penaltiesPaid)} fees` : "Outstanding balance",
    });
  }
  if (clampedScrub === maxStepIdx && interestPaid + penaltiesPaid > 0) {
    riverFlows.push({
      id: "leak",
      label: "Interest & Fees Paid",
      amount: interestPaid + penaltiesPaid,
      tone: "caution",
      sublabel: "Permanent leak",
    });
  }

  return (
    <div className="space-y-8">
      {/* Verdict Focal Header */}
      <div
        className={`relative overflow-hidden rounded-[26px] border p-6 sm:p-8 text-[var(--mw-focal-text)] ${
          hasDefaulted
            ? "bg-[var(--mw-focal-risk)] border-[var(--mw-focal-risk-border)]"
            : "bg-[var(--mw-focal)] border-[var(--mw-focal-border)]"
        }`}
      >
        <div className="grid gap-6 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-8 space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`rounded-full px-3 py-0.5 text-[10px] font-mono-num uppercase tracking-wider font-semibold ${
                  hasDefaulted
                    ? "bg-[var(--mw-risk)] text-white"
                    : "bg-[var(--mw-pulse)] text-[var(--mw-pulse-ink)]"
                }`}
              >
                {outcomeBadge}
              </span>
              <span className="text-[11px] font-mono-num text-[var(--mw-focal-muted)]">
                {storyMeta.chapterCode} · {storyMeta.title}
              </span>
            </div>

            <h1 className="font-display text-4xl sm:text-5xl leading-[1.02]">
              {outcomeTitle}
            </h1>
            <p className="max-w-2xl text-sm sm:text-base leading-relaxed text-[var(--mw-focal-muted)]">
              {summary}
            </p>
          </div>

          <div className="lg:col-span-4">
            <RunwayBattery
              label="Resilience Score"
              valueText={`${score} / 100`}
              sublabel={
                optimal
                  ? gapVsOptimal === 0
                    ? "Optimal tied"
                    : `${formatSignedINR(gapVsOptimal)} vs best`
                  : "Simulated"
              }
              ratio={score / 100}
              tone={hasDefaulted ? "risk" : score >= 80 ? "pulse" : "caution"}
              onDarkFocal
            />
          </div>
        </div>
      </div>

      {/* Split-Reality Timeline Scrubber + Live River */}
      {timeline.length > 0 && (
        <section className="rounded-[24px] border border-[var(--mw-border-strong)] mw-glass p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <p className="text-[10px] font-mono-num uppercase tracking-[0.16em] text-[var(--mw-pulse-text)]">
                Split-Reality Timeline Scrubber
              </p>
              <h2 className="mt-1 font-display text-3xl text-[var(--mw-text)]">
                Scrub every month: {activePoint.label}
              </h2>
            </div>
            {optimalPoint && (
              <span className="text-xs font-mono-num text-[var(--mw-text-soft)]">
                Gap vs Best Path:{" "}
                <strong
                  className={
                    activePoint.netWorth >= optimalPoint.netWorth
                      ? "text-[var(--mw-growth)]"
                      : "text-[var(--mw-risk)]"
                  }
                >
                  {activePoint.netWorth === optimalPoint.netWorth
                    ? "Matched!"
                    : formatSignedINR(activePoint.netWorth - optimalPoint.netWorth)}
                </strong>
              </span>
            )}
          </div>

          {maxStepIdx > 0 && (
            <div>
              <input
                type="range"
                min={0}
                max={maxStepIdx}
                step={1}
                value={clampedScrub}
                onChange={(e) => setScrubStep(Number(e.target.value))}
                className="mw-range"
              />
              <div className="mt-2 flex justify-between text-[10px] font-mono-num text-[var(--mw-muted)]">
                {timeline.map((pt, i) => (
                  <button
                    key={`${pt.step}-${i}`}
                    type="button"
                    onClick={() => setScrubStep(i)}
                    className={`cursor-pointer transition-colors ${
                      i === clampedScrub ? "text-[var(--mw-pulse-text)] font-semibold" : "hover:text-[var(--mw-text)]"
                    }`}
                  >
                    {pt.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Side-by-side bare numbers strip */}
          <div className="grid gap-6 sm:grid-cols-2 py-5 border-t border-b border-[var(--mw-border)]">
            <div>
              <p className="text-[10px] font-mono-num uppercase tracking-[0.16em] text-[var(--mw-muted)]">
                Your Reality · {activePoint.label}
              </p>
              <p
                className={`mt-1 font-display text-5xl tabular-nums ${
                  activePoint.netWorth < 0 ? "text-[var(--mw-risk)]" : "text-[var(--mw-text)]"
                }`}
              >
                {formatINR(activePoint.netWorth)}
              </p>
              <div className="mt-2 flex flex-wrap gap-4 text-xs font-mono-num text-[var(--mw-muted)]">
                <span>Wallet {formatINR(activePoint.balance)}</span>
                <span className="text-[var(--mw-growth)]">Pot {formatINR(activePoint.savings)}</span>
                <span className={activePoint.debt > 0 ? "text-[var(--mw-risk)]" : ""}>
                  Debt {formatINR(activePoint.debt)}
                </span>
              </div>
            </div>

            {optimalPoint && (
              <div className="sm:border-l sm:border-[var(--mw-border)] sm:pl-6">
                <p className="text-[10px] font-mono-num uppercase tracking-[0.16em] text-[var(--mw-growth)] flex items-center gap-1.5">
                  <TrendingUp className="h-3.5 w-3.5" />
                  Optimal Counterfactual · {optimalPoint.label}
                </p>
                <p className="mt-1 font-display text-5xl tabular-nums text-[var(--mw-growth)]">
                  {formatINR(optimalPoint.netWorth)}
                </p>
                <div className="mt-2 flex flex-wrap gap-4 text-xs font-mono-num text-[var(--mw-muted)]">
                  <span>Wallet {formatINR(optimalPoint.balance)}</span>
                  <span className="text-[var(--mw-growth)]">Pot {formatINR(optimalPoint.savings)}</span>
                  <span>Debt {formatINR(optimalPoint.debt)}</span>
                </div>
              </div>
            )}
          </div>

          <MoneyRiver
            sourceLabel={`Snapshot · ${activePoint.label}`}
            sourceSublabel="Cash + Pot + Debt"
            sourceAmount={Math.max(
              activePoint.balance + activePoint.savings + activePoint.debt,
              1
            )}
            flows={riverFlows}
          />
        </section>
      )}

      {/* Trajectory Chart + Bento Treemap */}
      <div className="grid gap-8 lg:grid-cols-12 pt-2">
        <div className="lg:col-span-7 border-t border-[var(--mw-border-strong)] pt-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
            <div>
              <p className="text-[10px] font-mono-num uppercase tracking-wider text-[var(--mw-muted)]">
                Trajectory Over Time
              </p>
              <h2 className="mt-0.5 font-display text-2xl text-[var(--mw-text)]">
                Your Path vs. Optimal
              </h2>
            </div>
            <span className="text-[10px] font-mono-num text-[var(--mw-muted)]">
              Net Worth = Wallet + Pot − Debt
            </span>
          </div>
          <ResultCharts timeline={timeline} optimalTimeline={optimal?.timeline} />
        </div>

        <div className="lg:col-span-5 border-t border-[var(--mw-border-strong)] pt-5 flex flex-col justify-between">
          <div>
            <p className="text-[10px] font-mono-num uppercase tracking-wider text-[var(--mw-muted)]">
              Rupee Breakdown
            </p>
            <h2 className="mt-0.5 font-display text-2xl text-[var(--mw-text)]">
              Where Forces Pulled
            </h2>
          </div>

          <div className="mt-5">
            <BentoTreemap
              emptyText="No interest, fee, or inflation deltas recorded in this run."
              items={[
                { label: "Interest Earned", amount: interestEarned, tone: "growth", note: "Compounding return" },
                { label: "Loan Interest", amount: interestPaid, tone: "risk", note: "Cost of borrowing" },
                { label: "Late Fees + APR", amount: penaltiesPaid, tone: "risk", note: "Default penalty" },
                { label: "Inflation Drag", amount: inflationLoss, tone: "caution", note: "Price / power loss" },
              ]}
            />
          </div>
        </div>
      </div>

      {/* Key Lessons + Cost Lessons (open hairline columns) */}
      <div className="grid gap-8 lg:grid-cols-2 border-t border-[var(--mw-border-strong)] pt-8">
        <div className="space-y-4">
          <h2 className="font-display text-2xl text-[var(--mw-text)]">Key Lessons Learned</h2>
          <ul className="space-y-3">
            {lessonsLearned.map((lesson) => (
              <li key={lesson} className="flex items-start gap-2.5 text-sm">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--mw-growth-soft)] text-[var(--mw-growth)]">
                  <Check className="h-3 w-3" />
                </span>
                <span className="text-[var(--mw-text-soft)] leading-relaxed">{lesson}</span>
              </li>
            ))}
          </ul>
          <div className="border-l-2 border-[var(--mw-growth)] pl-4 pt-1">
            <p className="text-[10px] font-mono-num uppercase tracking-wider font-semibold text-[var(--mw-growth)]">
              Takeaway Rule
            </p>
            <p className="mt-1 text-sm font-medium text-[var(--mw-text)]">{keyTakeaway}</p>
          </div>
        </div>

        <div className="space-y-4">
          <h2 className="font-display text-2xl text-[var(--mw-text)]">
            Costly Choices &amp; Alternatives
          </h2>
          {mistakes.length > 0 ? (
            <div className="divide-y divide-[var(--mw-border)] border-t border-b border-[var(--mw-border)]">
              {mistakes.map((m) => (
                <div key={`${m.step}-${m.decision}`} className="py-4">
                  <div className="flex items-center gap-2 text-[10px] font-mono-num uppercase tracking-wider font-semibold text-[var(--mw-risk)]">
                    <AlertTriangle className="h-3.5 w-3.5" />
                    Step {m.step} Cost Lesson
                  </div>
                  <p className="mt-1 text-sm font-medium text-[var(--mw-text)]">{m.decision}</p>
                  {m.betterAlternative && (
                    <p className="mt-1 text-xs text-[var(--mw-muted)] leading-relaxed">
                      <strong className="text-[var(--mw-text-soft)]">Try instead:</strong>{" "}
                      {m.betterAlternative}
                    </p>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="border-l-2 border-[var(--mw-growth)] pl-4 py-2">
              <p className="text-sm font-semibold text-[var(--mw-growth)]">
                No high-cost borrowing traps triggered.
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[var(--mw-text-soft)]">
                Try replaying and choosing an EMI or missed-payment branch to see
                the default snowball math firsthand.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Annotated Decision Log */}
      <div className="border-t border-[var(--mw-border-strong)] pt-8">
        <h2 className="font-display text-2xl text-[var(--mw-text)]">
          Annotated Decision Log ({decisions.length})
        </h2>
        <div className="mt-4 divide-y divide-[var(--mw-border)] border-b border-[var(--mw-border)]">
          {decisions.map((d) => (
            <div key={d.id} className="py-4 grid gap-2 sm:grid-cols-12 sm:items-start">
              <span className="sm:col-span-1 font-mono-num text-xs font-semibold text-[var(--mw-pulse-text)]">
                M{d.stepNumber}
              </span>
              <div className="sm:col-span-8">
                <p className="text-sm font-semibold text-[var(--mw-text)]">{d.decisionLabel}</p>
                <p className="mt-1 text-xs text-[var(--mw-muted)] leading-relaxed">{d.explanation}</p>
              </div>
              <div className="sm:col-span-3 sm:text-right font-mono-num text-xs">
                <p className={d.financialImpact >= 0 ? "text-[var(--mw-growth)]" : "text-[var(--mw-risk)]"}>
                  Wallet {formatSignedINR(d.financialImpact)}
                </p>
                <p className="text-[10px] text-[var(--mw-muted)] mt-0.5">
                  Closing: {formatINR(d.resultingBalance)}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
        <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--mw-muted)]">
          <span className="rounded-full bg-[var(--mw-caution-soft)] px-2.5 py-0.5 text-[10px] font-mono-num text-[var(--mw-caution)]">
            Education Only
          </span>
          <span>
            {isGuest
              ? "Saved in this browser. Sign in anytime to sync across devices."
              : "Saved to your account ledger."}
          </span>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link
            href={`/stories/${storyMeta.slug}`}
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--mw-border-strong)] px-4 py-2 text-xs font-medium text-[var(--mw-text)] hover:border-[var(--mw-pulse-text)] transition-colors"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Replay Chapter
          </Link>
          <Link
            href="/stories"
            className="inline-flex items-center gap-1.5 rounded-full bg-[var(--mw-cta-bg)] px-5 py-2 text-xs font-semibold text-[var(--mw-cta-ink)] hover:bg-[var(--mw-cta-hover)] transition-colors"
          >
            Next Chapter
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
