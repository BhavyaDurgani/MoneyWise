"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  calculateDefaultConsequences,
  calculateInflationImpact,
  calculateSavingsGrowth,
} from "@/backend/finance/calculations";
import { RollingINR } from "@/frontend/components/motion/MotionPrimitives";
import { PillMatrixChart } from "@/frontend/components/viz/PillMatrixChart";
import { RunwayBattery } from "@/frontend/components/viz/RunwayBattery";
import { formatINR } from "@/frontend/utils";

type LabTab = "interest" | "inflation" | "default";

export function ThreeForcesLab() {
  const [tab, setTab] = useState<LabTab>("interest");

  // 01 Interest
  const [monthlyDeposit, setMonthlyDeposit] = useState(4000);
  const [savingsRate, setSavingsRate] = useState(7);
  const [years, setYears] = useState(6);

  // 02 Inflation
  const [idleAmount, setIdleAmount] = useState(40000);
  const [infRate, setInfRate] = useState(6);
  const [infYears, setInfYears] = useState(5);

  // 03 Default
  const [unpaidDebt, setUnpaidDebt] = useState(12000);
  const [missedMonths, setMissedMonths] = useState(3);
  const [lateFee, setLateFee] = useState(500);
  const [penaltyApr, setPenaltyApr] = useState(24);

  const interestData = useMemo(() => {
    const growth = calculateSavingsGrowth(0, monthlyDeposit, savingsRate, years * 12);
    const cols = Array.from({ length: Math.min(years, 8) }, (_, i) => {
      const y = years <= 8 ? i + 1 : Math.round(((i + 1) / 8) * years);
      const snap = calculateSavingsGrowth(0, monthlyDeposit, savingsRate, y * 12);
      return {
        label: `Y${y}`,
        value: snap.finalBalance,
        displayValue: `${Math.round(snap.finalBalance / 1000)}k`,
        highlight: i === Math.min(years, 8) - 1 ? ("pulse" as const) : ("normal" as const),
      };
    });
    return { growth, cols };
  }, [monthlyDeposit, savingsRate, years]);

  const inflationData = useMemo(() => {
    const result = calculateInflationImpact(idleAmount, infRate, infYears);
    const points = Array.from({ length: infYears + 1 }, (_, y) => {
      const inf = calculateInflationImpact(idleAmount, infRate, y);
      const saved = calculateSavingsGrowth(idleAmount, 0, 7, y * 12);
      const realSaved = Math.round(saved.finalBalance / Math.pow(1 + infRate / 100, y));
      return { year: y, realIdle: inf.purchasingPowerOfCurrentAmount, realSaved };
    });
    return { result, points };
  }, [idleAmount, infRate, infYears]);

  const defaultData = useMemo(() => {
    const result = calculateDefaultConsequences(unpaidDebt, missedMonths, lateFee, penaltyApr);
    const cols = Array.from({ length: 7 }, (_, m) => {
      const d = calculateDefaultConsequences(unpaidDebt, m, lateFee, penaltyApr);
      return {
        label: `M${m}`,
        value: d.totalOutstandingAfterDefault,
        displayValue: `${Math.round(d.totalOutstandingAfterDefault / 1000)}k`,
        highlight: m === missedMonths && m > 0 ? ("risk" as const) : m > missedMonths ? ("caution" as const) : ("normal" as const),
      };
    });
    const ratioPenalty =
      unpaidDebt > 0
        ? (result.totalLateFees + result.penaltyInterest) / unpaidDebt
        : 0;
    return { result, cols, ratioPenalty };
  }, [unpaidDebt, missedMonths, lateFee, penaltyApr]);

  const isRiskTab = tab === "default" && missedMonths > 0;

  return (
    <section id="lab" className="scroll-mt-20 mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8 mw-edge-frame">
      <div
        className={`rounded-[26px] border p-6 sm:p-9 transition-colors duration-300 ${
          isRiskTab
            ? "bg-[var(--mw-focal-risk)] border-[var(--mw-focal-risk-border)]"
            : "bg-[var(--mw-focal)] border-[var(--mw-focal-border)]"
        } text-[var(--mw-focal-text)]`}
      >
        {/* Header + Segmented Pill Switcher */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-white/12 pb-6">
          <div>
            <p className="text-[10px] font-mono-num uppercase tracking-[0.16em] text-[var(--mw-pulse)]">
              Three Forces Sandbox · Interactive Math
            </p>
            <h2 className="mt-2 font-display text-3xl sm:text-5xl leading-[1.04]">
              Pull the levers. Watch time multiply{" "}
              <span className="italic opacity-80">everything.</span>
            </h2>
          </div>

          <div className="inline-flex rounded-full border border-white/15 bg-black/20 p-1 self-start">
            {[
              { id: "interest" as const, label: "01 Interest" },
              { id: "inflation" as const, label: "02 Inflation" },
              { id: "default" as const, label: "03 Default" },
            ].map((item) => {
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`relative rounded-full px-4 py-1.5 text-xs font-mono-num transition-colors cursor-pointer ${
                    active
                      ? item.id === "default"
                        ? "text-[#FFF7F5] font-semibold"
                        : "text-[var(--mw-pulse-ink)] font-semibold"
                      : "text-[var(--mw-focal-muted)] hover:text-white"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="lab-tab-pill"
                      transition={{ type: "spring", stiffness: 420, damping: 32 }}
                      className={`absolute inset-0 rounded-full ${
                        item.id === "default" ? "bg-[var(--mw-risk)]" : "bg-[var(--mw-pulse)]"
                      }`}
                    />
                  )}
                  <span className="relative z-10">{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Tab 01: Compound Interest */}
        {tab === "interest" && (
          <div className="mt-8 grid gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-5 space-y-5">
              <div>
                <p className="text-[10px] font-mono-num uppercase tracking-wider text-[var(--mw-focal-muted)]">
                  Projected Value ({years} yr)
                </p>
                <p className="mt-1 font-mono-num text-4xl font-normal tracking-tight">
                  <RollingINR value={interestData.growth.finalBalance} />
                </p>
                <p className="mt-1 text-xs font-mono-num text-[var(--mw-pulse)]">
                  +{formatINR(interestData.growth.interestEarned)} compounded interest
                </p>
              </div>

              <div className="space-y-4 pt-2">
                <label className="block">
                  <div className="flex justify-between text-xs font-mono-num mb-2">
                    <span className="text-[var(--mw-focal-muted)]">Monthly Deposit</span>
                    <span>{formatINR(monthlyDeposit)}</span>
                  </div>
                  <input
                    type="range"
                    min={1000}
                    max={10000}
                    step={500}
                    value={monthlyDeposit}
                    onChange={(e) => setMonthlyDeposit(Number(e.target.value))}
                    className="mw-range"
                  />
                </label>

                <label className="block">
                  <div className="flex justify-between text-xs font-mono-num mb-2">
                    <span className="text-[var(--mw-focal-muted)]">Example Annual Rate</span>
                    <span>{savingsRate}% p.a.</span>
                  </div>
                  <input
                    type="range"
                    min={4}
                    max={12}
                    step={0.5}
                    value={savingsRate}
                    onChange={(e) => setSavingsRate(Number(e.target.value))}
                    className="mw-range"
                  />
                </label>

                <label className="block">
                  <div className="flex justify-between text-xs font-mono-num mb-2">
                    <span className="text-[var(--mw-focal-muted)]">Horizon</span>
                    <span>{years} years</span>
                  </div>
                  <input
                    type="range"
                    min={2}
                    max={10}
                    step={1}
                    value={years}
                    onChange={(e) => setYears(Number(e.target.value))}
                    className="mw-range"
                  />
                </label>
              </div>

              <p className="text-[11px] font-mono-num text-[var(--mw-focal-muted)] pt-2 border-t border-white/10">
                Deposited {formatINR(interestData.growth.totalDeposited)} · Interest share{" "}
                {Math.round(
                  (interestData.growth.interestEarned /
                    Math.max(1, interestData.growth.finalBalance)) *
                    100
                )}
                %
              </p>
            </div>

            <div className="lg:col-span-7 rounded-2xl border border-white/10 bg-[var(--mw-focal-inner)] p-5 sm:p-6">
              <div className="flex items-center justify-between text-[10px] font-mono-num uppercase tracking-wider text-[var(--mw-focal-muted)] mb-5">
                <span>Pill-Matrix Growth Forecast</span>
                <span className="text-[var(--mw-pulse)]">Final Year Highlighted</span>
              </div>
              <PillMatrixChart
                columns={interestData.cols}
                maxBricks={12}
                heightClass="h-52"
                onDarkFocal
              />
            </div>
          </div>
        )}

        {/* Tab 02: Inflation Erosion */}
        {tab === "inflation" && (
          <div className="mt-8 grid gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-5 space-y-5">
              <div>
                <p className="text-[10px] font-mono-num uppercase tracking-wider text-[var(--mw-focal-muted)]">
                  Real Buying Power of {formatINR(idleAmount)}
                </p>
                <p className="mt-1 font-mono-num text-4xl font-normal tracking-tight text-[var(--mw-caution)]">
                  <RollingINR value={inflationData.result.purchasingPowerOfCurrentAmount} />
                </p>
                <p className="mt-1 text-xs font-mono-num text-[var(--mw-focal-muted)]">
                  Same item costs{" "}
                  <strong className="text-white">
                    {formatINR(inflationData.result.futurePrice)}
                  </strong>{" "}
                  in {infYears} yr
                </p>
              </div>

              <div className="space-y-4 pt-2">
                <label className="block">
                  <div className="flex justify-between text-xs font-mono-num mb-2">
                    <span className="text-[var(--mw-focal-muted)]">Idle Cash Today</span>
                    <span>{formatINR(idleAmount)}</span>
                  </div>
                  <input
                    type="range"
                    min={10000}
                    max={100000}
                    step={5000}
                    value={idleAmount}
                    onChange={(e) => setIdleAmount(Number(e.target.value))}
                    className="mw-range mw-range-caution"
                  />
                </label>

                <label className="block">
                  <div className="flex justify-between text-xs font-mono-num mb-2">
                    <span className="text-[var(--mw-focal-muted)]">Example Inflation</span>
                    <span>{infRate}% p.a.</span>
                  </div>
                  <input
                    type="range"
                    min={3}
                    max={12}
                    step={0.5}
                    value={infRate}
                    onChange={(e) => setInfRate(Number(e.target.value))}
                    className="mw-range mw-range-caution"
                  />
                </label>

                <label className="block">
                  <div className="flex justify-between text-xs font-mono-num mb-2">
                    <span className="text-[var(--mw-focal-muted)]">Years Held Idle</span>
                    <span>{infYears} years</span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={15}
                    step={1}
                    value={infYears}
                    onChange={(e) => setInfYears(Number(e.target.value))}
                    className="mw-range mw-range-caution"
                  />
                </label>
              </div>

              <p className="text-[11px] font-mono-num text-[var(--mw-focal-muted)] pt-2 border-t border-white/10">
                Future = {formatINR(idleAmount)} × (1 + {(infRate / 100).toFixed(3)})^{infYears}
              </p>
            </div>

            <div className="lg:col-span-7 rounded-2xl border border-white/10 bg-[var(--mw-focal-inner)] p-5 sm:p-6">
              <div className="flex items-center justify-between text-[10px] font-mono-num uppercase tracking-wider text-[var(--mw-focal-muted)] mb-3">
                <span>Real Value: 7% Savings vs 0% Idle</span>
                <span>Constant Today&apos;s ₹</span>
              </div>
              <svg viewBox="0 0 520 220" className="w-full h-56" aria-label="Inflation curve comparison">
                {[40, 100, 160].map((y) => (
                  <line
                    key={y}
                    x1="28"
                    y1={y}
                    x2="480"
                    y2={y}
                    stroke="#FFFFFF"
                    strokeOpacity="0.09"
                    strokeDasharray="4 4"
                  />
                ))}
                {(() => {
                  const maxY = Math.max(idleAmount * 1.25, ...inflationData.points.map((p) => p.realSaved));
                  const toX = (i: number) => 28 + (i / Math.max(1, infYears)) * 420;
                  const toY = (v: number) => 188 - (v / maxY) * 150;
                  const idlePath = inflationData.points
                    .map((p, i) => `${i === 0 ? "M" : "L"} ${toX(i)} ${toY(p.realIdle)}`)
                    .join(" ");
                  const savedPath = inflationData.points
                    .map((p, i) => `${i === 0 ? "M" : "L"} ${toX(i)} ${toY(p.realSaved)}`)
                    .join(" ");
                  const lastIdle = inflationData.points[inflationData.points.length - 1];
                  const lastSaved = inflationData.points[inflationData.points.length - 1];

                  return (
                    <>
                      <path d={savedPath} stroke="#D4B47A" strokeWidth="3" fill="none" strokeLinecap="round" />
                      <circle cx={toX(infYears)} cy={toY(lastSaved.realSaved)} r="4.5" fill="#D4B47A" />
                      <text
                        x={Math.max(36, toX(infYears) - 96)}
                        y={Math.max(18, toY(lastSaved.realSaved) - 10)}
                        fill="#D4B47A"
                        fontSize="11"
                        fontFamily="monospace"
                      >
                        7%: {formatINR(lastSaved.realSaved)}
                      </text>

                      <path d={idlePath} stroke="#CF6850" strokeWidth="3" fill="none" strokeLinecap="round" />
                      <circle cx={toX(infYears)} cy={toY(lastIdle.realIdle)} r="4.5" fill="#CF6850" />
                      <text
                        x={Math.max(36, toX(infYears) - 96)}
                        y={Math.min(204, toY(lastIdle.realIdle) + 18)}
                        fill="#CF6850"
                        fontSize="11"
                        fontFamily="monospace"
                      >
                        0%: {formatINR(lastIdle.realIdle)}
                      </text>
                    </>
                  );
                })()}
                <line x1="28" y1="188" x2="480" y2="188" stroke="#FFFFFF" strokeOpacity="0.22" />
                <text x="28" y="208" fill="#AFC2B8" fontSize="10" fontFamily="monospace">
                  Today
                </text>
                <text x="424" y="208" fill="#AFC2B8" fontSize="10" fontFamily="monospace">
                  Year {infYears}
                </text>
              </svg>
            </div>
          </div>
        )}

        {/* Tab 03: Default Snowball */}
        {tab === "default" && (
          <div className="mt-8 grid gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-5 space-y-5">
              <div>
                <p className="text-[10px] font-mono-num uppercase tracking-wider text-[var(--mw-focal-muted)]">
                  Total Owed After {missedMonths} Missed Months
                </p>
                <p className="mt-1 font-mono-num text-4xl font-normal tracking-tight text-[var(--mw-risk)]">
                  <RollingINR value={defaultData.result.totalOutstandingAfterDefault} />
                </p>
                <p className="mt-1 text-xs font-mono-num text-[var(--mw-focal-muted)]">
                  Fees +{formatINR(defaultData.result.totalLateFees)} · Penalty int. +
                  {formatINR(defaultData.result.penaltyInterest)}
                </p>
              </div>

              <div className="space-y-4 pt-2">
                <label className="block">
                  <div className="flex justify-between text-xs font-mono-num mb-2">
                    <span className="text-[var(--mw-focal-muted)]">Unpaid Debt Principal</span>
                    <span>{formatINR(unpaidDebt)}</span>
                  </div>
                  <input
                    type="range"
                    min={5000}
                    max={40000}
                    step={1000}
                    value={unpaidDebt}
                    onChange={(e) => setUnpaidDebt(Number(e.target.value))}
                    className="mw-range mw-range-risk"
                  />
                </label>

                <label className="block">
                  <div className="flex justify-between text-xs font-mono-num mb-2">
                    <span className="text-[var(--mw-focal-muted)]">Missed Months</span>
                    <span className="text-[var(--mw-risk)]">{missedMonths} mo</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={6}
                    step={1}
                    value={missedMonths}
                    onChange={(e) => setMissedMonths(Number(e.target.value))}
                    className="mw-range mw-range-risk"
                  />
                </label>

                <div className="grid grid-cols-2 gap-4">
                  <label className="block">
                    <div className="flex justify-between text-[10px] font-mono-num mb-2">
                      <span className="text-[var(--mw-focal-muted)]">Late Fee/Mo</span>
                      <span>{formatINR(lateFee)}</span>
                    </div>
                    <input
                      type="range"
                      min={250}
                      max={1000}
                      step={250}
                      value={lateFee}
                      onChange={(e) => setLateFee(Number(e.target.value))}
                      className="mw-range mw-range-risk"
                    />
                  </label>
                  <label className="block">
                    <div className="flex justify-between text-[10px] font-mono-num mb-2">
                      <span className="text-[var(--mw-focal-muted)]">Penalty APR</span>
                      <span>{penaltyApr}%</span>
                    </div>
                    <input
                      type="range"
                      min={18}
                      max={36}
                      step={2}
                      value={penaltyApr}
                      onChange={(e) => setPenaltyApr(Number(e.target.value))}
                      className="mw-range mw-range-risk"
                    />
                  </label>
                </div>
              </div>

              <RunwayBattery
                label="Penalty Overhead vs Original Debt"
                valueText={`+${Math.round(defaultData.ratioPenalty * 100)}% extra`}
                ratio={Math.min(1, defaultData.ratioPenalty * 2)}
                tone={missedMonths === 0 ? "growth" : missedMonths <= 2 ? "caution" : "risk"}
                onDarkFocal
              />
            </div>

            <div className="lg:col-span-7 rounded-2xl border border-white/10 bg-black/20 p-5 sm:p-6">
              <div className="flex items-center justify-between text-[10px] font-mono-num uppercase tracking-wider text-[var(--mw-focal-muted)] mb-5">
                <span>Month-by-Month Default Snowball</span>
                <span className="text-[var(--mw-risk)]">M{missedMonths} Active</span>
              </div>
              <PillMatrixChart
                columns={defaultData.cols}
                maxBricks={12}
                heightClass="h-56"
                onDarkFocal
              />
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
