"use client";

export interface PillMatrixColumn {
  label: string;
  value: number;
  highlight?: "pulse" | "risk" | "caution" | "normal";
  displayValue?: string;
}

interface PillMatrixChartProps {
  columns: PillMatrixColumn[];
  maxBricks?: number;
  maxValue?: number;
  heightClass?: string;
  onDarkFocal?: boolean;
  brickGap?: string;
  className?: string;
}

/**
 * Discrete stacked pill-brick chart inspired by modern treasury volume meters.
 * Lets learners visually count relative surpluses, shortfalls, and compounding jumps.
 */
export function PillMatrixChart({
  columns,
  maxBricks = 10,
  maxValue,
  heightClass = "h-36",
  onDarkFocal = true,
  className = "",
}: PillMatrixChartProps) {
  const peak = maxValue ?? Math.max(...columns.map((c) => Math.max(0, c.value)), 1);

  return (
    <div className={`flex items-end gap-2 sm:gap-2.5 ${heightClass} ${className}`}>
      {columns.map((col) => {
        const ratio = Math.max(0, Math.min(1, col.value / peak));
        const filledCount = col.value > 0 ? Math.max(1, Math.round(ratio * maxBricks)) : 0;

        const filledColor =
          col.highlight === "pulse"
            ? "bg-[var(--mw-pulse)]"
            : col.highlight === "risk"
            ? "bg-[var(--mw-risk)]"
            : col.highlight === "caution"
            ? "bg-[var(--mw-caution)]"
            : onDarkFocal
            ? "bg-[#E6EFEA]"
            : "bg-[var(--mw-growth)]";

        const emptyColor = onDarkFocal
          ? "bg-[var(--mw-brick-empty)]"
          : "bg-[var(--mw-border)]/70";

        return (
          <div
            key={col.label}
            className="flex-1 flex flex-col items-center justify-end h-full min-w-0 group"
          >
            {col.displayValue && (
              <span
                className={`mb-1.5 text-[10px] font-mono-num whitespace-nowrap ${
                  col.highlight === "pulse"
                    ? onDarkFocal
                      ? "text-[var(--mw-pulse)] font-semibold"
                      : "text-[var(--mw-pulse-text)] font-semibold"
                    : col.highlight === "risk"
                    ? "text-[var(--mw-risk)] font-semibold"
                    : onDarkFocal
                    ? "text-[var(--mw-focal-muted)]"
                    : "text-[var(--mw-muted)]"
                }`}
              >
                {col.displayValue}
              </span>
            )}
            <div className="flex-1 w-full flex flex-col-reverse justify-start gap-[3px] min-h-0">
              {Array.from({ length: maxBricks }, (_, idx) => {
                const isFilled = idx < filledCount;
                return (
                  <span
                    key={idx}
                    style={
                      isFilled
                        ? { animationDelay: `${Math.min(idx * 24, 240)}ms` }
                        : undefined
                    }
                    className={`w-full flex-1 max-h-[9px] rounded-full transition-colors duration-200 ${
                      isFilled ? `${filledColor} mw-brick-filled` : emptyColor
                    }`}
                  />
                );
              })}
            </div>
            <span
              className={`mt-2 text-[10px] font-mono-num truncate max-w-full ${
                col.highlight === "pulse" || col.highlight === "risk"
                  ? "text-[var(--mw-focal-text)] font-semibold"
                  : onDarkFocal
                  ? "text-[var(--mw-focal-muted)]"
                  : "text-[var(--mw-muted)]"
              }`}
            >
              {col.label}
            </span>
          </div>
        );
      })}
    </div>
  );
}
