"use client";

import { formatINR } from "@/frontend/utils";

export interface TreemapItem {
  label: string;
  amount: number;
  tone: "growth" | "pulse" | "caution" | "risk" | "neutral";
  note?: string;
}

interface BentoTreemapProps {
  items: TreemapItem[];
  emptyText?: string;
}

function tileToneClasses(tone: TreemapItem["tone"]): string {
  switch (tone) {
    case "growth":
      return "bg-[var(--mw-growth)] text-[#11120E]";
    case "pulse":
      return "bg-[var(--mw-pulse)] text-[#141F0E]";
    case "caution":
      return "bg-[var(--mw-caution)] text-[#1E1404]";
    case "risk":
      return "bg-[var(--mw-risk)] text-[#FFF7F5]";
    default:
      return "bg-[var(--mw-card-elevated)] text-[var(--mw-text)] border border-[var(--mw-border-strong)]";
  }
}

/**
 * Proportional rounded Bento Treemap replacing generic pie/donut charts.
 * Uses CSS flex ratios so every item renders cleanly on desktop & mobile.
 */
export function BentoTreemap({ items, emptyText = "No rupee flows recorded yet." }: BentoTreemapProps) {
  const nonZero = items.filter((i) => i.amount > 0).sort((a, b) => b.amount - a.amount);
  const total = nonZero.reduce((s, i) => s + i.amount, 0);

  if (nonZero.length === 0 || total === 0) {
    return (
      <div className="rounded-xl border border-dashed border-[var(--mw-border-strong)] bg-[var(--mw-card-elevated)] px-4 py-6 text-center text-xs text-[var(--mw-muted)]">
        {emptyText}
      </div>
    );
  }

  const primary = nonZero[0];
  const rest = nonZero.slice(1);
  const primaryPct = Math.round((primary.amount / total) * 100);
  const primaryGrow = Math.max(1.15, Math.min(2.6, primary.amount / Math.max(1, total - primary.amount)));

  return (
    <div className="flex flex-col sm:flex-row gap-2 min-h-[156px]">
      <div
        className={`rounded-2xl p-4 flex flex-col justify-between transition-transform hover:scale-[1.01] ${tileToneClasses(primary.tone)}`}
        style={{ flex: rest.length > 0 ? `${primaryGrow} 1 0%` : "1 1 100%" }}
      >
        <div className="flex items-start justify-between gap-2">
          <span className="text-[11px] font-mono-num uppercase tracking-wider opacity-85">
            {primary.label}
          </span>
          <span className="font-mono-num text-xs font-semibold opacity-80">
            {primaryPct}%
          </span>
        </div>
        <div className="mt-4">
          <p className="font-mono-num text-2xl font-semibold tracking-tight">
            {formatINR(primary.amount)}
          </p>
          {primary.note && (
            <p className="mt-0.5 text-[11px] opacity-80">{primary.note}</p>
          )}
        </div>
      </div>

      {rest.length > 0 && (
        <div className="flex-1 flex flex-col gap-2 min-w-0">
          {rest.map((item) => {
            const pct = Math.max(1, Math.round((item.amount / total) * 100));
            return (
              <div
                key={item.label}
                className={`rounded-xl px-3.5 py-2.5 flex items-center justify-between gap-3 transition-transform hover:scale-[1.01] ${tileToneClasses(item.tone)}`}
                style={{ flex: `${Math.max(0.7, item.amount)} 1 0%` }}
              >
                <div className="min-w-0">
                  <p className="text-[10px] font-mono-num uppercase tracking-wider opacity-85 truncate">
                    {item.label}
                  </p>
                  <p className="font-mono-num text-sm font-semibold">
                    {formatINR(item.amount)}
                  </p>
                </div>
                <span className="font-mono-num text-xs font-semibold opacity-80 shrink-0">
                  {pct}%
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
