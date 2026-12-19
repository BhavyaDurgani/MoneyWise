"use client";

interface RunwayBatteryProps {
  label: string;
  valueText: string;
  ratio: number; // 0..1
  ticks?: number;
  tone?: "auto" | "growth" | "pulse" | "caution" | "risk";
  sublabel?: string;
  onDarkFocal?: boolean;
}

/**
 * Capsule meter composed of discrete vertical pill ticks.
 * Ideal for translating balances into "months of essentials" or chapter mastery.
 */
export function RunwayBattery({
  label,
  valueText,
  ratio,
  ticks = 22,
  tone = "auto",
  sublabel,
  onDarkFocal = false,
}: RunwayBatteryProps) {
  const clamped = Math.max(0, Math.min(1, ratio));
  const activeCount = Math.round(clamped * ticks);

  const resolvedTone =
    tone !== "auto"
      ? tone
      : clamped >= 0.6
      ? "pulse"
      : clamped >= 0.3
      ? "caution"
      : "risk";

  const tickColor =
    resolvedTone === "risk"
      ? "bg-[var(--mw-risk)]"
      : resolvedTone === "caution"
      ? "bg-[var(--mw-caution)]"
      : resolvedTone === "growth"
      ? "bg-[var(--mw-growth)]"
      : "bg-[var(--mw-pulse)]";

  return (
    <div
      className={`rounded-2xl border p-4 ${
        onDarkFocal
          ? "border-[var(--mw-focal-border)] bg-[var(--mw-focal-inner)] text-[var(--mw-focal-text)]"
          : "border-[var(--mw-border)] bg-[var(--mw-card-elevated)] text-[var(--mw-text)]"
      }`}
    >
      <div className="flex items-baseline justify-between gap-2">
        <span
          className={`text-[10px] font-mono-num uppercase tracking-[0.12em] ${
            onDarkFocal ? "text-[var(--mw-focal-muted)]" : "text-[var(--mw-muted)]"
          }`}
        >
          {label}
        </span>
        {sublabel && (
          <span
            className={`text-[10px] font-mono-num ${
              onDarkFocal ? "text-[var(--mw-focal-muted)]" : "text-[var(--mw-muted)]"
            }`}
          >
            {sublabel}
          </span>
        )}
      </div>

      <p className="mt-1 font-mono-num text-xl font-medium tracking-tight">
        {valueText}
      </p>

      <div className="mt-3 flex items-center gap-[3px] h-5" aria-hidden="true">
        {Array.from({ length: ticks }, (_, idx) => {
          const active = idx < activeCount;
          const opacity = active ? 0.5 + 0.5 * ((ticks - idx) / ticks) : 1;
          return (
            <span
              key={idx}
              style={{ opacity }}
              className={`h-full flex-1 rounded-full transition-colors duration-200 ${
                active
                  ? tickColor
                  : onDarkFocal
                  ? "bg-white/10"
                  : "bg-[var(--mw-border)]"
              }`}
            />
          );
        })}
      </div>
    </div>
  );
}
