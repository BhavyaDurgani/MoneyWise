"use client";

import type { StoryNodeVisual } from "@/backend/stories/types";
import { PillMatrixChart } from "@/frontend/components/viz/PillMatrixChart";
import { formatINR } from "@/frontend/utils";

interface NodeVisualProps {
  visual: StoryNodeVisual;
  savings: number;
  balance: number;
  debt: number;
}

export function NodeVisual({ visual, savings, balance, debt }: NodeVisualProps) {
  if (visual.kind === "salary-split") {
    const isSixMonth = (visual.highlightAmount ?? 9000) > 15000;
    const totalIncome = isSixMonth ? 60000 : 20000;
    const essentials = isSixMonth ? 33000 : 11000;
    const surplus = totalIncome - essentials;
    const essPct = Math.round((essentials / totalIncome) * 100);

    return (
      <div className="rounded-2xl border border-[var(--mw-border)] bg-[var(--mw-card-elevated)] p-4">
        <div className="flex items-center justify-between text-[10px] font-mono-num uppercase tracking-wider text-[var(--mw-muted)]">
          <span>Paycheck Allocation</span>
          <span>Total {formatINR(totalIncome)}</span>
        </div>
        <div className="mt-3 flex h-7 w-full overflow-hidden rounded-full bg-[var(--mw-border)] p-[2px] gap-[2px]">
          <div
            className="flex items-center justify-center rounded-full bg-[var(--mw-text-soft)]/35 text-[10px] font-mono-num text-[var(--mw-text)] font-medium"
            style={{ width: `${essPct}%` }}
          >
            Essentials {essPct}%
          </div>
          <div
            className="flex items-center justify-center rounded-full bg-[var(--mw-growth)] text-[10px] font-mono-num font-semibold text-[#11120E]"
            style={{ width: `${100 - essPct}%` }}
          >
            Surplus {formatINR(surplus)}
          </div>
        </div>
        {visual.note && <p className="mt-2.5 text-xs text-[var(--mw-muted)]">{visual.note}</p>}
      </div>
    );
  }

  if (visual.kind === "seasonal-wave") {
    return (
      <div className="rounded-2xl border border-[var(--mw-focal-border)] bg-[var(--mw-focal)] p-5 text-[var(--mw-focal-text)]">
        <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono-num uppercase tracking-wider text-[var(--mw-focal-muted)] mb-4">
          <span>4-Month Income Wave vs ₹10k Floor</span>
          <span>Total ₹56k vs ₹40k bills</span>
        </div>
        <PillMatrixChart
          maxBricks={10}
          heightClass="h-32"
          onDarkFocal
          columns={[
            { label: "M1 Peak", value: 25, displayValue: "₹25k", highlight: visual.activeMonth === 1 ? "pulse" : "normal" },
            { label: "M2 Dip", value: 8, displayValue: "₹8k", highlight: visual.activeMonth === 2 ? "risk" : "caution" },
            { label: "M3 Mid", value: 18, displayValue: "₹18k", highlight: visual.activeMonth === 3 ? "pulse" : "normal" },
            { label: "M4 Lean", value: 5, displayValue: "₹5k", highlight: visual.activeMonth === 4 ? "risk" : "caution" },
          ]}
        />
        {visual.note && (
          <p className="mt-3 text-xs text-[var(--mw-focal-muted)]">{visual.note}</p>
        )}
      </div>
    );
  }

  if (visual.kind === "emergency-bar") {
    const bill = visual.highlightAmount ?? 10000;
    const totalLiquid = balance + savings;
    const maxScale = Math.max(bill, totalLiquid, 12000);
    const covered = totalLiquid >= bill;

    return (
      <div className="rounded-2xl border border-[var(--mw-border)] bg-[var(--mw-card-elevated)] p-4">
        <div className="flex items-center justify-between text-[10px] font-mono-num uppercase tracking-wider mb-3">
          <span className="text-[var(--mw-muted)]">Shock Coverage Check</span>
          <span className={covered ? "text-[var(--mw-growth)] font-semibold" : "text-[var(--mw-risk)] font-semibold"}>
            {covered ? "COVERABLE IN CASH" : `SHORT BY ${formatINR(bill - totalLiquid)}`}
          </span>
        </div>
        <div className="space-y-2.5 text-xs font-mono-num">
          <div>
            <div className="flex justify-between mb-1">
              <span className="text-[var(--mw-muted)]">Wallet + Safety Pot</span>
              <span className="text-[var(--mw-growth)] font-semibold">{formatINR(totalLiquid)}</span>
            </div>
            <div className="h-3 w-full rounded-full bg-[var(--mw-border)] overflow-hidden">
              <div
                className="h-full rounded-full bg-[var(--mw-growth)] transition-all"
                style={{ width: `${Math.min(100, Math.round((totalLiquid / maxScale) * 100))}%` }}
              />
            </div>
          </div>
          <div>
            <div className="flex justify-between mb-1">
              <span className="text-[var(--mw-muted)]">Immediate Bill</span>
              <span className="text-[var(--mw-risk)] font-semibold">{formatINR(bill)}</span>
            </div>
            <div className="h-3 w-full rounded-full bg-[var(--mw-border)] overflow-hidden">
              <div
                className="h-full rounded-full bg-[var(--mw-risk)] transition-all"
                style={{ width: `${Math.min(100, Math.round((bill / maxScale) * 100))}%` }}
              />
            </div>
          </div>
        </div>
        {visual.note && <p className="mt-2.5 text-xs text-[var(--mw-muted)]">{visual.note}</p>}
      </div>
    );
  }

  if (visual.kind === "debt-snowball") {
    const baseDebt = Math.max(debt, 6000);
    const lateFee = 1000;
    const penInterest = Math.round((baseDebt * 0.24 * 2) / 12);
    const total = baseDebt + lateFee + penInterest;

    return (
      <div className="rounded-2xl border border-[var(--mw-risk)]/40 bg-[var(--mw-risk-soft)] p-4">
        <div className="flex items-center justify-between text-[10px] font-mono-num uppercase tracking-wider text-[var(--mw-risk)]">
          <span>If 2 Payments Are Missed (Example)</span>
          <span className="font-semibold">Total {formatINR(total)}</span>
        </div>
        <div className="mt-3 flex h-7 w-full overflow-hidden rounded-full gap-[2px] text-[10px] font-mono-num">
          <div
            className="flex items-center justify-center rounded-l-full bg-[var(--mw-focal)] text-white"
            style={{ width: `${Math.round((baseDebt / total) * 100)}%` }}
          >
            {formatINR(baseDebt)}
          </div>
          <div
            className="flex items-center justify-center bg-[var(--mw-risk)] text-white font-semibold"
            style={{ width: `${Math.max(14, Math.round((lateFee / total) * 100))}%` }}
          >
            FEE
          </div>
          <div
            className="flex items-center justify-center rounded-r-full bg-[var(--mw-caution)] text-[#1A1204] font-semibold"
            style={{ width: `${Math.max(12, Math.round((penInterest / total) * 100))}%` }}
          >
            APR
          </div>
        </div>
        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[11px] font-mono-num text-[var(--mw-muted)]">
          <span>Base {formatINR(baseDebt)}</span>
          <span className="text-[var(--mw-risk)]">+{formatINR(lateFee)} late fees</span>
          <span className="text-[var(--mw-caution)]">+{formatINR(penInterest)} penalty int.</span>
        </div>
      </div>
    );
  }

  // inflation-vs-emi
  const base = visual.highlightAmount ?? 40000;
  const isSmall = base < 20000;
  const emiExtra = isSmall ? 633 : 3204;
  const infExtra = isSmall ? 536 : 1787;
  const maxRef = base + emiExtra;

  return (
    <div className="rounded-2xl border border-[var(--mw-border)] bg-[var(--mw-card-elevated)] p-4">
      <div className="flex items-center justify-between text-[10px] font-mono-num uppercase tracking-wider text-[var(--mw-muted)] mb-3">
        <span>Rate Spread Snapshot</span>
        <span>Base {formatINR(base)}</span>
      </div>
      <div className="space-y-2.5 text-xs font-mono-num">
        <div className="flex items-center gap-3">
          <span className="w-24 shrink-0 text-[var(--mw-muted)]">18% EMI</span>
          <div className="flex-1 flex h-3.5 rounded-full overflow-hidden bg-[var(--mw-border)] gap-[2px]">
            <div className="bg-[var(--mw-text-soft)]/45 h-full" style={{ width: `${(base / maxRef) * 100}%` }} />
            <div className="bg-[var(--mw-risk)] h-full" style={{ width: `${(emiExtra / maxRef) * 100}%` }} />
          </div>
          <span className="w-18 text-right font-semibold text-[var(--mw-risk)]">
            +{formatINR(emiExtra)}
          </span>
        </div>
        <div className="flex items-center gap-3">
          <span className="w-24 shrink-0 text-[var(--mw-muted)]">6% Inflation</span>
          <div className="flex-1 flex h-3.5 rounded-full overflow-hidden bg-[var(--mw-border)] gap-[2px]">
            <div className="bg-[var(--mw-text-soft)]/45 h-full" style={{ width: `${(base / maxRef) * 100}%` }} />
            <div className="bg-[var(--mw-caution)] h-full" style={{ width: `${(infExtra / maxRef) * 100}%` }} />
          </div>
          <span className="w-18 text-right font-semibold text-[var(--mw-caution)]">
            +{formatINR(infExtra)}
          </span>
        </div>
      </div>
      {visual.note && <p className="mt-2.5 text-xs text-[var(--mw-muted)]">{visual.note}</p>}
    </div>
  );
}
