"use client";

import { useMemo } from "react";
import { motion } from "framer-motion";

export interface RiverFlow {
  id: string;
  label: string;
  amount: number;
  tone: "growth" | "pulse" | "caution" | "risk" | "neutral";
  sublabel?: string;
}

interface MoneyRiverProps {
  sourceLabel: string;
  sourceSublabel?: string;
  sourceAmount: number;
  flows: RiverFlow[];
  previewFlows?: RiverFlow[] | null;
  previewLabel?: string;
  className?: string;
}

const INR = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });
function fmt(n: number): string {
  return `₹${INR.format(Math.max(0, Math.round(n)))}`;
}

function toneFillColor(tone: RiverFlow["tone"]): string {
  switch (tone) {
    case "growth":
      return "var(--mw-growth)";
    case "pulse":
      return "var(--mw-pulse-ribbon)";
    case "caution":
      return "var(--mw-caution)";
    case "risk":
      return "var(--mw-risk)";
    default:
      return "var(--mw-text-soft)";
  }
}

function toneStrokeColor(tone: RiverFlow["tone"]): string {
  switch (tone) {
    case "growth":
      return "var(--mw-growth)";
    case "pulse":
      return "var(--mw-pulse-ribbon-stroke)";
    case "caution":
      return "var(--mw-caution)";
    case "risk":
      return "var(--mw-risk)";
    default:
      return "var(--mw-text-soft)";
  }
}

function toneTextColor(tone: RiverFlow["tone"]): string {
  switch (tone) {
    case "growth":
      return "var(--mw-growth)";
    case "pulse":
      return "var(--mw-pulse-text)";
    case "caution":
      return "var(--mw-caution)";
    case "risk":
      return "var(--mw-risk)";
    default:
      return "var(--mw-text)";
  }
}

/**
 * Proportional SVG flow diagram (Sankey-style) mapping one funding source
 * across destination buckets. Supports dashed preview overlays and uses
 * `--mw-pulse-text` for labels so light-mode contrast stays readable.
 */
export function MoneyRiver({
  sourceLabel,
  sourceSublabel,
  sourceAmount,
  flows,
  previewFlows,
  previewLabel,
  className = "",
}: MoneyRiverProps) {
  const activeFlows = (previewFlows ?? flows).filter((f) => f.amount > 0);
  const isPreviewing = Boolean(previewFlows);

  const layout = useMemo(() => {
    const W = 740;
    const H = 340;
    const srcX = 166;
    const dstX = 486;
    const nodeW = 10;
    const padY = 30;
    const gap = 20;
    const maxUsableH = H - padY * 2;

    const totalOut = activeFlows.reduce((acc, f) => acc + Math.max(0, f.amount), 0);
    const total = Math.max(totalOut, sourceAmount, 1);

    const srcH = Math.max(
      96,
      Math.min(maxUsableH - 12, (Math.max(sourceAmount, totalOut) / total) * (maxUsableH - 22))
    );
    const srcTop = (H - srcH) / 2;

    const totalGap = Math.max(0, activeFlows.length - 1) * gap;
    const availForNodes = Math.max(56, maxUsableH - totalGap);

    const rawHeights = activeFlows.map((f) =>
      Math.max(22, (f.amount / Math.max(totalOut, 1)) * availForNodes)
    );
    const sumRaw = rawHeights.reduce((a, b) => a + b, 0);
    const scaleH = sumRaw > availForNodes ? availForNodes / sumRaw : 1;
    const nodeHeights = rawHeights.map((h) => Math.max(18, h * scaleH));

    const stackH = nodeHeights.reduce((a, b) => a + b, 0) + totalGap;
    const ribbons: Array<
      RiverFlow & {
        d: string;
        centerPath: string;
        dY0: number;
        dY1: number;
        dstMidY: number;
        dstH: number;
        pct: number;
        dur: string;
        begin: string;
      }
    > = [];

    let dstCursor = (H - stackH) / 2;
    let srcCursor = srcTop;

    for (let idx = 0; idx < activeFlows.length; idx += 1) {
      const flow = activeFlows[idx];
      const dstH = nodeHeights[idx];
      const srcSlice = (flow.amount / Math.max(totalOut, 1)) * srcH;

      const sY0 = srcCursor;
      const sY1 = srcCursor + srcSlice;
      const sMid = (sY0 + sY1) / 2;
      const dY0 = dstCursor;
      const dY1 = dstCursor + dstH;
      const dMid = (dY0 + dY1) / 2;

      srcCursor = sY1;
      dstCursor = dY1 + gap;

      const c1X = srcX + (dstX - srcX) * 0.44;
      const c2X = srcX + (dstX - srcX) * 0.56;

      const d = [
        `M ${srcX + nodeW} ${sY0.toFixed(1)}`,
        `C ${c1X.toFixed(1)} ${sY0.toFixed(1)}, ${c2X.toFixed(1)} ${dY0.toFixed(1)}, ${dstX} ${dY0.toFixed(1)}`,
        `L ${dstX} ${dY1.toFixed(1)}`,
        `C ${c2X.toFixed(1)} ${dY1.toFixed(1)}, ${c1X.toFixed(1)} ${sY1.toFixed(1)}, ${srcX + nodeW} ${sY1.toFixed(1)}`,
        "Z",
      ].join(" ");

      const centerPath = `M ${srcX + nodeW} ${sMid.toFixed(1)} C ${c1X.toFixed(1)} ${sMid.toFixed(1)}, ${c2X.toFixed(1)} ${dMid.toFixed(1)}, ${dstX} ${dMid.toFixed(1)}`;

      ribbons.push({
        ...flow,
        d,
        centerPath,
        dY0,
        dY1,
        dstMidY: dMid,
        dstH,
        pct: Math.round((flow.amount / Math.max(totalOut, 1)) * 100),
        dur: flow.tone === "risk" ? "2.4s" : `${(3.4 + idx * 0.45).toFixed(2)}s`,
        begin: `${(idx * 0.4).toFixed(2)}s`,
      });
    }

    return { W, H, srcX, dstX, nodeW, srcTop, srcH, ribbons, totalOut };
  }, [activeFlows, sourceAmount]);

  return (
    <div className={`w-full select-none ${className}`}>
      {isPreviewing && previewLabel && (
        <div className="mb-2 flex items-center gap-2 text-[11px] font-mono-num uppercase tracking-[0.14em] text-[var(--mw-pulse-text)] font-medium">
          <span className="h-1.5 w-1.5 rounded-full bg-[var(--mw-pulse-ribbon)] mw-live-dot" />
          Previewing: {previewLabel}
        </div>
      )}

      <svg
        viewBox={`0 0 ${layout.W} ${layout.H}`}
        className="w-full h-auto"
        role="img"
        aria-label={`Money flow from ${sourceLabel}`}
      >
        <line
          x1={layout.srcX + layout.nodeW}
          y1={layout.H / 2}
          x2={layout.dstX}
          y2={layout.H / 2}
          stroke="var(--mw-border-strong)"
          strokeOpacity={0.4}
          strokeDasharray="3 5"
          strokeWidth={1}
        />

        {/* Source vertical bar */}
        <motion.rect
          initial={false}
          animate={{ y: layout.srcTop, height: layout.srcH }}
          transition={{ type: "spring", stiffness: 220, damping: 28 }}
          x={layout.srcX}
          width={layout.nodeW}
          rx={5}
          fill="var(--mw-pulse-ribbon)"
        />

        {/* Source typography on left */}
        <text
          x={layout.srcX - 18}
          y={layout.H / 2 - 20}
          textAnchor="end"
          fill="var(--mw-muted)"
          fontSize="11"
          fontFamily="var(--font-mono)"
          letterSpacing="1.4"
        >
          {sourceLabel.toUpperCase()}
        </text>
        <text
          x={layout.srcX - 18}
          y={layout.H / 2 + 12}
          textAnchor="end"
          fill="var(--mw-text)"
          fontSize="30"
          fontFamily="var(--font-mono)"
          fontWeight="600"
        >
          {fmt(sourceAmount)}
        </text>
        {sourceSublabel && (
          <text
            x={layout.srcX - 18}
            y={layout.H / 2 + 32}
            textAnchor="end"
            fill="var(--mw-muted)"
            fontSize="11"
            fontFamily="var(--font-sans)"
          >
            {sourceSublabel}
          </text>
        )}

        {/* Proportional ribbons + animated flow particles */}
        {layout.ribbons.map((r) => {
          const fillCol = toneFillColor(r.tone);
          const strokeCol = toneStrokeColor(r.tone);
          const textCol = toneTextColor(r.tone);
          return (
            <g key={r.id}>
              <motion.path
                initial={false}
                animate={{ d: r.d }}
                transition={{ type: "spring", stiffness: 210, damping: 28 }}
                fill={fillCol}
                fillOpacity={isPreviewing ? 0.48 : 0.36}
                stroke={strokeCol}
                strokeOpacity={isPreviewing ? 0.92 : 0.72}
                strokeWidth={isPreviewing ? 1.5 : 1.1}
                strokeDasharray={isPreviewing ? "5 4" : undefined}
              />

              {/* Flowing money bead along ribbon centerline */}
              <circle
                className="mw-flow-particle"
                r={r.tone === "risk" ? 3.5 : 3}
                fill={strokeCol}
                fillOpacity={0.9}
              >
                <animateMotion
                  dur={r.dur}
                  begin={r.begin}
                  repeatCount="indefinite"
                  path={r.centerPath}
                />
              </circle>

              {/* Target cap bar */}
              <motion.rect
                initial={false}
                animate={{ y: r.dY0, height: r.dstH }}
                transition={{ type: "spring", stiffness: 220, damping: 28 }}
                x={layout.dstX}
                width={layout.nodeW}
                rx={5}
                fill={strokeCol}
              />

              {/* Target high-contrast labels on right */}
              <motion.g
                initial={false}
                animate={{ y: r.dstMidY }}
                transition={{ type: "spring", stiffness: 220, damping: 28 }}
              >
                <text
                  x={layout.dstX + layout.nodeW + 16}
                  y={r.sublabel ? -8 : -4}
                  dominantBaseline="auto"
                  fill="var(--mw-text)"
                  fontSize="13.5"
                  fontFamily="var(--font-sans)"
                  fontWeight="600"
                >
                  {r.label}
                </text>
                <text
                  x={layout.dstX + layout.nodeW + 16}
                  y={r.sublabel ? 10 : 14}
                  dominantBaseline="auto"
                  fill={textCol}
                  fontSize="13"
                  fontFamily="var(--font-mono)"
                  fontWeight="600"
                >
                  {fmt(r.amount)} · {r.pct}%
                </text>
                {r.sublabel && (
                  <text
                    x={layout.dstX + layout.nodeW + 16}
                    y={24}
                    dominantBaseline="auto"
                    fill="var(--mw-muted)"
                    fontSize="10.5"
                    fontFamily="var(--font-mono)"
                  >
                    {r.sublabel}
                  </text>
                )}
              </motion.g>
            </g>
          );
        })}

        {layout.ribbons.length === 0 && (
          <text
            x={(layout.srcX + layout.dstX) / 2}
            y={layout.H / 2}
            textAnchor="middle"
            fill="var(--mw-muted)"
            fontSize="13"
            fontFamily="var(--font-sans)"
          >
            No active streams yet — hover or choose an action
          </text>
        )}
      </svg>
    </div>
  );
}
