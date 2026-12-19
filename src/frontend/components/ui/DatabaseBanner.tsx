import { AlertTriangle } from "lucide-react";

export function DatabaseBanner() {
  return (
    <div className="mb-6 rounded-2xl border border-[var(--mw-caution)]/45 bg-[var(--mw-caution-soft)] p-4">
      <div className="flex items-start gap-3">
        <AlertTriangle className="h-4 w-4 text-[var(--mw-caution)] shrink-0 mt-0.5" />
        <div className="text-xs leading-relaxed">
          <p className="font-mono-num uppercase tracking-wider font-semibold text-[var(--mw-caution)]">
            Neon PostgreSQL Not Connected
          </p>
          <p className="mt-1 text-[var(--mw-text-soft)]">
            Guest Mode still works immediately on every story. To enable accounts and cloud sync, set{" "}
            <code className="rounded bg-[var(--mw-card)] border border-[var(--mw-border)] px-1 py-0.5 font-mono-num">
              DATABASE_URL
            </code>{" "}
            and{" "}
            <code className="rounded bg-[var(--mw-card)] border border-[var(--mw-border)] px-1 py-0.5 font-mono-num">
              SESSION_SECRET
            </code>{" "}
            in <code className="font-mono-num">.env</code>, then run{" "}
            <code className="font-mono-num">npm run db:push</code> and{" "}
            <code className="font-mono-num">npm run db:seed</code>.
          </p>
        </div>
      </div>
    </div>
  );
}
