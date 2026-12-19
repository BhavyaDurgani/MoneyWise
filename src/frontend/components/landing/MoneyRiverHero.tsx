"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, RotateCcw } from "lucide-react";
import { calculateLoanEmi, calculateSavingsGrowth } from "@/backend/finance/calculations";
import { MoneyRiver, type RiverFlow } from "@/frontend/components/viz/MoneyRiver";
import { triggerLandingIntroReplay } from "@/frontend/components/motion/LandingIntroScene";

const INR = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });
function fmtINR(n: number): string {
  return `₹${INR.format(Math.max(0, Math.round(n)))}`;
}

const PRESETS = [
  { label: "Safe Saver", savings: 6000, emiPrincipal: 0 },
  { label: "Balanced", savings: 3000, emiPrincipal: 0 },
  { label: "EMI Trap", savings: 1000, emiPrincipal: 12000 },
] as const;

const EASE = [0.22, 1, 0.36, 1] as const;

export function MoneyRiverHero() {
  const [savingsTarget, setSavingsTarget] = useState(5000);
  const [emiPrincipal, setEmiPrincipal] = useState(0);

  const calc = useMemo(() => {
    const salary = 20000;
    const essentials = 11000;
    const emi = emiPrincipal > 0 ? calculateLoanEmi(emiPrincipal, 18, 6) : null;
    const emiMonthly = emi ? emi.monthlyEmi : 0;
    const actualSavings = Math.max(0, Math.min(savingsTarget, salary - essentials - emiMonthly));
    const lifestyle = Math.max(0, salary - essentials - actualSavings - emiMonthly);
    const yearGrowth = calculateSavingsGrowth(0, actualSavings, 6, 12);
    const totalInterestLeak = emi ? emi.totalInterest : 0;

    const flows: RiverFlow[] = [
      {
        id: "essentials",
        label: "Fixed Essentials",
        amount: essentials,
        tone: "neutral",
        sublabel: "Rent, food, transport",
      },
      {
        id: "savings",
        label: "Safety Reserve",
        amount: actualSavings,
        tone: "growth",
        sublabel: `+${fmtINR(yearGrowth.interestEarned)} yr interest @ 6%`,
      },
      {
        id: "lifestyle",
        label: "Flexible Wants",
        amount: lifestyle,
        tone: "pulse",
        sublabel: "Dining & weekends",
      },
    ];
    if (emiMonthly > 0) {
      flows.push({
        id: "emi",
        label: "Gadget EMI Slice",
        amount: emiMonthly,
        tone: "risk",
        sublabel: `${fmtINR(totalInterestLeak)} total interest @ 18%`,
      });
    }

    return {
      salary,
      actualSavings,
      emiMonthly,
      lifestyle,
      yearEndSavings: yearGrowth.finalBalance,
      yearInterestEarned: yearGrowth.interestEarned,
      totalInterestLeak,
      flows,
    };
  }, [savingsTarget, emiPrincipal]);

  return (
    <section className="relative overflow-hidden canopy-mesh">
      <div aria-hidden="true" className="mw-hero-guilloche pointer-events-none absolute inset-0" />
      <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 mw-edge-frame">
        {/* Top Masthead — Choreographed Baseline Line-Mask Sequence */}
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between pb-10">
          <div className="max-w-3xl space-y-4">
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.42, ease: EASE }}
              className="inline-flex items-center gap-2 rounded-full border border-[var(--mw-border-strong)] bg-[var(--mw-card-elevated)]/80 px-3 py-1 text-[10px] font-mono-num uppercase tracking-[0.14em] text-[var(--mw-muted)]"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--mw-pulse-ribbon)] mw-live-dot" />
              FIN02 · Education Only · Zero Real Money
            </motion.div>

            <h1 className="font-display text-5xl sm:text-6xl lg:text-[4.6rem] leading-[0.95] text-[var(--mw-text)]">
              <span className="block overflow-hidden">
                <motion.span
                  className="block"
                  initial={{ y: "105%", opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ duration: 0.58, delay: 0.08, ease: EASE }}
                >
                  See where every rupee
                </motion.span>
              </span>
              <span className="block overflow-hidden">
                <motion.span
                  className="block"
                  initial={{ y: "105%", opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ duration: 0.58, delay: 0.18, ease: EASE }}
                >
                  <span className="italic text-[var(--mw-growth)]">actually</span> flows.
                </motion.span>
              </span>
            </h1>

            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.28, ease: EASE }}
              className="max-w-xl text-base leading-relaxed text-[var(--mw-muted)]"
            >
              Play four realistic Indian household stories — salary surplus, urgent
              bills, seasonal dips, and inflation vs. EMI loans — through live
              money streams and incoming bank alerts.
            </motion.p>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.34, ease: EASE }}
            className="flex flex-wrap items-center gap-3 shrink-0"
          >
            <Link
              href="/stories/the-monthly-salary"
              className="inline-flex items-center gap-2 rounded-full bg-[var(--mw-cta-bg)] px-6 py-3 text-sm font-semibold text-[var(--mw-cta-ink)] hover:bg-[var(--mw-cta-hover)] transition-colors"
            >
              Play CH.01 Free
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/stories"
              className="inline-flex items-center gap-2 rounded-full border border-[var(--mw-border-strong)] bg-[var(--mw-card)]/60 px-5 py-3 text-sm font-medium text-[var(--mw-text)] hover:border-[var(--mw-pulse-text)] transition-colors"
            >
              4 Chapters
            </Link>
          </motion.div>
        </div>

        {/* Open Product-Is-The-Demo Live MoneyRiver Stage — Left-to-Right Stream Draw */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.38, ease: EASE }}
          className="pt-6 pb-8 border-t border-b border-[var(--mw-border-strong)]"
        >
          <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
            <div className="flex flex-wrap items-center gap-2">
              {PRESETS.map((preset) => {
                const active =
                  savingsTarget === preset.savings && emiPrincipal === preset.emiPrincipal;
                return (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => {
                      setSavingsTarget(preset.savings);
                      setEmiPrincipal(preset.emiPrincipal);
                    }}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-mono-num transition-all cursor-pointer border ${
                      active
                        ? "border-transparent bg-[var(--mw-pulse)] text-[var(--mw-pulse-ink)] font-semibold shadow-sm"
                        : "border-[var(--mw-border-strong)] text-[var(--mw-text-soft)] hover:text-[var(--mw-text)] hover:border-[var(--mw-pulse-text)]"
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-1 text-xs font-mono-num">
              <span className="text-[var(--mw-muted)]">
                12-mo Reserve:{" "}
                <strong className="text-[var(--mw-growth)] font-medium">
                  {fmtINR(calc.yearEndSavings)}
                </strong>
              </span>
              {calc.totalInterestLeak > 0 && (
                <span className="text-[var(--mw-risk)]">
                  EMI interest leak: −{fmtINR(calc.totalInterestLeak)}
                </span>
              )}
            </div>
          </div>

          <motion.div
            initial={{ clipPath: "inset(0% 100% 0% 0%)" }}
            animate={{ clipPath: "inset(0% 0% 0% 0%)" }}
            transition={{ duration: 0.9, delay: 0.45, ease: EASE }}
          >
            <MoneyRiver
              sourceLabel="Monthly Salary"
              sourceSublabel="Example · CH.01 Aarav"
              sourceAmount={calc.salary}
              flows={calc.flows}
            />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.65, ease: EASE }}
            className="mt-6 pt-5 border-t border-[var(--mw-border)] grid gap-6 sm:grid-cols-2"
          >
            <div>
              <div className="flex items-baseline justify-between text-xs font-mono-num mb-2">
                <label
                  htmlFor="hero-save-slider"
                  className="text-[var(--mw-muted)] uppercase tracking-[0.12em]"
                >
                  Pay Yourself First (Savings · 6% p.a. example)
                </label>
                <span className="text-[var(--mw-growth)]">
                  {fmtINR(calc.actualSavings)} / mo
                </span>
              </div>
              <input
                id="hero-save-slider"
                type="range"
                min={0}
                max={8000}
                step={500}
                value={savingsTarget}
                onChange={(e) => setSavingsTarget(Number(e.target.value))}
                className="mw-range"
              />
            </div>

            <div>
              <div className="flex items-baseline justify-between text-xs font-mono-num mb-2">
                <label
                  htmlFor="hero-emi-slider"
                  className="text-[var(--mw-muted)] uppercase tracking-[0.12em]"
                >
                  Gadget EMI Debt (18% p.a. · 6 mo example)
                </label>
                <span
                  className={
                    emiPrincipal > 0 ? "text-[var(--mw-risk)]" : "text-[var(--mw-muted)]"
                  }
                >
                  {emiPrincipal > 0 ? `${fmtINR(emiPrincipal)} financed` : "₹0 debt"}
                </span>
              </div>
              <input
                id="hero-emi-slider"
                type="range"
                min={0}
                max={24000}
                step={3000}
                value={emiPrincipal}
                onChange={(e) => setEmiPrincipal(Number(e.target.value))}
                className="mw-range mw-range-risk"
              />
            </div>
          </motion.div>
        </motion.div>

        {/* Quiet inline stats row + Replay Intro button */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.45, delay: 0.78 }}
          className="flex flex-wrap items-center justify-between gap-4 pt-6 text-xs font-mono-num text-[var(--mw-muted)]"
        >
          <div className="flex flex-wrap items-center gap-x-10 gap-y-3">
            <div>
              <span className="uppercase tracking-wider">Chapters</span>{" "}
              <strong className="ml-2 text-sm font-medium text-[var(--mw-text)]">04</strong>
            </div>
            <div>
              <span className="uppercase tracking-wider">Guest Mode</span>{" "}
              <strong className="ml-2 text-sm font-medium text-[var(--mw-growth)]">Instant</strong>
            </div>
            <div>
              <span className="uppercase tracking-wider">Rates</span>{" "}
              <strong className="ml-2 text-sm font-medium text-[var(--mw-caution)]">5.5%–24% (Example)</strong>
            </div>
          </div>

          <button
            type="button"
            onClick={triggerLandingIntroReplay}
            className="inline-flex items-center gap-1.5 uppercase tracking-[0.12em] text-[11px] text-[var(--mw-text-soft)] hover:text-[var(--mw-pulse-text)] transition-colors cursor-pointer"
          >
            <RotateCcw className="h-3 w-3" />
            Replay intro
          </button>
        </motion.div>
      </div>
    </section>
  );
}
