import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Navbar } from "@/frontend/components/layout/Navbar";
import { Footer } from "@/frontend/components/layout/Footer";
import { LandingIntroScene } from "@/frontend/components/motion/LandingIntroScene";
import { MoneyRiverHero } from "@/frontend/components/landing/MoneyRiverHero";
import { BanknoteFolioDeck } from "@/frontend/components/stories/BanknoteFolioDeck";
import { ThreeForcesLab } from "@/frontend/components/landing/ThreeForcesLab";
import { RevealBlock } from "@/frontend/components/motion/MotionPrimitives";
import { ALL_STORIES } from "@/backend/stories";
import { getCurrentUser } from "@/backend/auth/session";
import { isDatabaseConfigured } from "@/backend/env";

const ASSUMPTIONS = [
  { label: "Liquid & Goal Savings", rate: "5.5% – 7.0% p.a.", formula: "Monthly compounding", chapters: "01 · 03 · 04" },
  { label: "Consumer Inflation", rate: "6.0% p.a.", formula: "Cost × (1 + r)^t", chapters: "04" },
  { label: "Unsecured / Gadget EMI", rate: "18.0% p.a.", formula: "Reducing-balance EMI", chapters: "01 · 02 · 04" },
  { label: "Emergency Short-Term Debt", rate: "24.0% p.a.", formula: "Simple interest / 3-mo EMI", chapters: "01 · 02 · 03" },
  { label: "Missed-Payment Penalty", rate: "₹500/mo + 24% p.a.", formula: "Flat fee + penalty APR", chapters: "01 · 02 · 04" },
];

export default async function LandingPage() {
  const user = isDatabaseConfigured() ? await getCurrentUser() : null;
  const isAuthenticated = Boolean(user);

  return (
    <div className="min-h-screen flex flex-col bg-transparent text-[var(--mw-text)]">
      <LandingIntroScene />
      <Navbar isAuthenticated={isAuthenticated} />

      <main className="flex-1">
        {/* Product-Is-The-Demo Live MoneyRiver Hero */}
        <MoneyRiverHero />

        <div className="hatch-divider" />

        {/* Stacked Banknote Folio Deck — replaces 2x2 Bento Card Grid */}
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8 mw-edge-frame">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-[10px] font-mono-num uppercase tracking-[0.16em] text-[var(--mw-pulse-text)]">
                Simulated Chapters · Folio Deck
              </p>
              <h2 className="mt-2 font-display text-4xl sm:text-5xl leading-[1.03]">
                Four households. Four real traps.
              </h2>
            </div>
            <Link
              href="/stories"
              className="inline-flex items-center gap-1.5 text-xs font-mono-num uppercase tracking-wider text-[var(--mw-muted)] hover:text-[var(--mw-pulse-text)] transition-colors"
            >
              Filter chapters
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <RevealBlock>
            <BanknoteFolioDeck stories={ALL_STORIES.map((s) => s.meta)} />
          </RevealBlock>
        </section>

        <div className="hatch-divider" />

        {/* Interactive Three Forces Focal Lab */}
        <ThreeForcesLab />

        <div className="hatch-divider" />

        {/* Open Hairline Assumptions Matrix */}
        <section
          id="assumptions"
          className="scroll-mt-20 mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8 mw-edge-frame"
        >
          <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-4 space-y-4">
              <p className="text-[10px] font-mono-num uppercase tracking-[0.16em] text-[var(--mw-growth)]">
                Radical Transparency
              </p>
              <h2 className="font-display text-3xl sm:text-4xl leading-[1.06]">
                Every assumption labelled upfront.
              </h2>
              <p className="text-sm leading-relaxed text-[var(--mw-muted)]">
                MoneyWise never hides rates behind black-box scoring. Every
                decision prints a plain-language audit slip with exact formulas
                and a counterfactual optimal path.
              </p>
              <span className="inline-flex rounded-full bg-[var(--mw-caution-soft)] px-3 py-1 text-[10px] font-mono-num uppercase tracking-wider text-[var(--mw-caution)]">
                Education Only · Simulated INR
              </span>
            </div>

            <div className="lg:col-span-8 overflow-x-auto border-t border-b border-[var(--mw-border-strong)]">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[var(--mw-border)] text-[10px] font-mono-num uppercase tracking-wider text-[var(--mw-muted)]">
                    <th className="py-3.5 pr-4 font-medium">Assumption</th>
                    <th className="py-3.5 px-4 font-medium">Example Rate</th>
                    <th className="py-3.5 px-4 font-medium">Model</th>
                    <th className="py-3.5 pl-4 font-medium text-right">Chapters</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--mw-border)]">
                  {ASSUMPTIONS.map((row) => (
                    <tr key={row.label} className="hover:bg-[var(--mw-card)]/35 transition-colors">
                      <td className="py-4 pr-4 font-medium text-[var(--mw-text)]">{row.label}</td>
                      <td className="py-4 px-4 font-mono-num font-semibold text-[var(--mw-growth)] whitespace-nowrap">
                        {row.rate}
                      </td>
                      <td className="py-4 px-4 font-mono-num text-[var(--mw-muted)]">{row.formula}</td>
                      <td className="py-4 pl-4 font-mono-num text-[var(--mw-muted)] text-right whitespace-nowrap">
                        {row.chapters}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
