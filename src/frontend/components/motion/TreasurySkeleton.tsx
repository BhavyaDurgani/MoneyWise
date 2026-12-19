/**
 * Shape-matched skeleton loaders styled with a subtle ruler grid,
 * diagonal sheen sweep, and dashed SVG traces for route/data transitions.
 */

function ProofCorners() {
  return (
    <>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-2.5 left-3 font-mono-num text-[10px] text-[var(--mw-border-strong)] select-none"
      >
        +
      </span>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-2.5 right-3 font-mono-num text-[10px] text-[var(--mw-border-strong)] select-none"
      >
        +
      </span>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-2.5 left-3 font-mono-num text-[10px] text-[var(--mw-border-strong)] select-none"
      >
        +
      </span>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-2.5 right-3 font-mono-num text-[10px] text-[var(--mw-border-strong)] select-none"
      >
        +
      </span>
    </>
  );
}

export function ProofBar({
  className = "h-3 w-32",
}: {
  className?: string;
}) {
  return <span aria-hidden="true" className={`mw-proof-bar block rounded-full ${className}`} />;
}

export function MoneyRiverSkeleton() {
  return (
    <div
      className="mw-proof-plate rounded-2xl p-5 sm:p-6"
      role="status"
      aria-label="Loading money stream"
    >
      <ProofCorners />
      <div className="flex items-center justify-between mb-4">
        <ProofBar className="h-2.5 w-32" />
        <ProofBar className="h-2.5 w-20" />
      </div>
      <svg viewBox="0 0 680 220" className="w-full h-auto" aria-hidden="true">
        <rect x={126} y={40} width={9} height={140} rx={4.5} fill="var(--mw-border-strong)" opacity={0.55} />
        <path
          d="M 135 66 C 290 66, 330 34, 480 34"
          fill="none"
          stroke="var(--mw-border-strong)"
          strokeWidth={2}
          className="mw-proof-stroke"
        />
        <path
          d="M 135 110 C 290 110, 330 108, 480 108"
          fill="none"
          stroke="var(--mw-growth)"
          strokeOpacity={0.55}
          strokeWidth={2.2}
          className="mw-proof-stroke"
        />
        <path
          d="M 135 154 C 290 154, 330 182, 480 182"
          fill="none"
          stroke="var(--mw-pulse-ribbon)"
          strokeOpacity={0.6}
          strokeWidth={2}
          className="mw-proof-stroke"
        />
        <rect x={480} y={16} width={9} height={36} rx={4.5} fill="var(--mw-border-strong)" opacity={0.45} />
        <rect x={480} y={88} width={9} height={40} rx={4.5} fill="var(--mw-growth)" opacity={0.35} />
        <rect x={480} y={162} width={9} height={40} rx={4.5} fill="var(--mw-pulse-ribbon)" opacity={0.35} />
        <rect x={34} y={92} width={76} height={10} rx={5} fill="var(--mw-border-strong)" opacity={0.45} />
        <rect x={22} y={110} width={88} height={22} rx={6} fill="var(--mw-border-strong)" opacity={0.55} />
        <rect x={504} y={24} width={112} height={10} rx={5} fill="var(--mw-border-strong)" opacity={0.45} />
        <rect x={504} y={40} width={78} height={8} rx={4} fill="var(--mw-border-strong)" opacity={0.3} />
        <rect x={504} y={96} width={104} height={10} rx={5} fill="var(--mw-border-strong)" opacity={0.45} />
        <rect x={504} y={112} width={84} height={8} rx={4} fill="var(--mw-border-strong)" opacity={0.3} />
        <rect x={504} y={170} width={120} height={10} rx={5} fill="var(--mw-border-strong)" opacity={0.45} />
        <rect x={504} y={186} width={72} height={8} rx={4} fill="var(--mw-border-strong)" opacity={0.3} />
      </svg>
    </div>
  );
}

export function FolioDeckSkeleton() {
  return (
    <div
      className="flex flex-col lg:flex-row gap-3.5 lg:min-h-[380px]"
      role="status"
      aria-label="Loading chapters"
    >
      <div className="mw-proof-plate lg:flex-[3.4] rounded-[24px] p-7 flex flex-col justify-between min-h-[260px]">
        <ProofCorners />
        <div className="flex justify-between">
          <ProofBar className="h-3 w-16" />
          <ProofBar className="h-3 w-24" />
        </div>
        <div className="space-y-4">
          <ProofBar className="h-9 w-2/3" />
          <ProofBar className="h-3 w-full max-w-md" />
          <ProofBar className="h-3 w-4/5 max-w-sm" />
          <div className="pt-3 flex items-center justify-between">
            <ProofBar className="h-2.5 w-40" />
            <ProofBar className="h-9 w-28" />
          </div>
        </div>
      </div>

      {[0, 1, 2].map((i) => (
        <div
          key={i}
          className="mw-proof-plate lg:flex-[0.95] rounded-[24px] p-6 flex flex-col justify-between min-h-[120px]"
        >
          <ProofCorners />
          <ProofBar className="h-3 w-12" />
          <div className="space-y-2">
            <ProofBar className="h-5 w-4/5" />
            <ProofBar className="h-2.5 w-2/3" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function AlertStageSkeleton() {
  return (
    <div
      className="rounded-[24px] border border-[var(--mw-border-strong)] overflow-hidden"
      role="status"
      aria-label="Loading simulation stage"
    >
      {/* Top HUD proof strip */}
      <div className="px-6 py-4 border-b border-[var(--mw-border)] flex flex-wrap items-center justify-between gap-4 bg-[var(--mw-card-elevated)]/60">
        <div className="flex items-center gap-3">
          <ProofBar className="h-4 w-14" />
          <ProofBar className="h-6 w-32" />
        </div>
        <div className="flex items-center gap-4">
          <ProofBar className="h-4 w-20" />
          <ProofBar className="h-4 w-20" />
          <ProofBar className="h-4 w-20" />
        </div>
      </div>

      <div className="grid lg:grid-cols-12">
        <div className="lg:col-span-7 p-6 sm:p-8 lg:border-r border-b lg:border-b-0 border-[var(--mw-border)]">
          <MoneyRiverSkeleton />
        </div>
        <div className="lg:col-span-5 p-6 sm:p-7 space-y-4 bg-[var(--mw-rail)]/40">
          <div className="mw-proof-plate rounded-2xl h-28" />
          <div className="mw-proof-plate rounded-2xl p-4 space-y-3">
            <ProofBar className="h-3 w-32" />
            <ProofBar className="h-4 w-4/5" />
            <ProofBar className="h-3 w-full" />
          </div>
          <div className="space-y-2.5 pt-2">
            {[0, 1, 2].map((idx) => (
              <div key={idx} className="mw-proof-plate rounded-xl p-4 space-y-2">
                <ProofBar className="h-2.5 w-24" />
                <ProofBar className="h-4 w-5/6" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function DashboardProofSkeleton() {
  return (
    <div className="space-y-6" role="status" aria-label="Loading dashboard">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-2">
          <ProofBar className="h-2.5 w-40" />
          <ProofBar className="h-10 w-64" />
        </div>
        <ProofBar className="h-9 w-36" />
      </div>

      {/* 4-column hairline KPI proof strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 border-t border-b border-[var(--mw-border-strong)] divide-y lg:divide-y-0 lg:divide-x divide-[var(--mw-border)]">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="py-5 px-4 first:pl-0 last:pr-0 space-y-2.5">
            <ProofBar className="h-2.5 w-24" />
            <ProofBar className="h-8 w-32" />
          </div>
        ))}
      </div>

      {/* 4 Chapter Launchpad plates */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="mw-proof-plate h-52 rounded-[20px] p-4 flex flex-col justify-between">
            <ProofCorners />
            <div className="flex justify-between">
              <ProofBar className="h-3 w-12" />
              <ProofBar className="h-4 w-12" />
            </div>
            <div className="space-y-2">
              <ProofBar className="h-6 w-4/5" />
              <ProofBar className="h-2.5 w-1/2" />
            </div>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <MoneyRiverSkeleton />
        </div>
        <div className="lg:col-span-5 mw-proof-plate rounded-[24px] p-6 min-h-[260px] flex flex-col justify-between">
          <ProofCorners />
          <ProofBar className="h-6 w-44" />
          <div className="flex items-end gap-3 h-36">
            {[45, 75, 55, 90].map((h, i) => (
              <div key={i} style={{ height: `${h}%` }} className="mw-proof-bar flex-1 rounded-xl" />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
