import { ProofBar } from "@/frontend/components/motion/TreasurySkeleton";

export default function ProgressLoading() {
  return (
    <div className="min-h-screen bg-transparent">
      <div className="mx-auto max-w-6xl px-4 py-7 sm:px-8 sm:py-9 space-y-6" role="status" aria-label="Loading progress">
        <div className="border-b border-[var(--mw-border-strong)] pb-5 space-y-2.5">
          <ProofBar className="h-2.5 w-36" />
          <ProofBar className="h-10 w-72" />
          <ProofBar className="h-3 w-full max-w-lg" />
        </div>
        <div className="grid gap-0 sm:grid-cols-3 border-t border-b border-[var(--mw-border-strong)] divide-y sm:divide-y-0 sm:divide-x divide-[var(--mw-border)]">
          {[0, 1, 2].map((i) => (
            <div key={i} className="py-5 sm:px-6 first:pl-0 last:pr-0 space-y-2">
              <ProofBar className="h-2.5 w-24" />
              <ProofBar className="h-9 w-28" />
            </div>
          ))}
        </div>
        <div className="mw-proof-plate rounded-[24px] h-72" />
        <div className="mw-proof-plate rounded-[20px] h-56" />
      </div>
    </div>
  );
}
