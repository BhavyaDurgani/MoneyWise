import { AlertTriangle } from "lucide-react";

export function DatabaseBanner() {
  return (
    <div className="mb-6 rounded-xl border border-[#D9915B]/50 bg-[#FFFEFA] p-4 shadow-xs">
      <div className="flex items-start gap-3">
        <AlertTriangle className="h-5 w-5 text-[#D9915B] shrink-0 mt-0.5" />
        <div className="text-sm">
          <p className="font-semibold text-[#252D28]">
            Neon PostgreSQL Not Connected Yet
          </p>
          <p className="mt-1 text-[#747A70]">
            Add your <code className="rounded bg-[#EDEAE1] px-1.5 py-0.5 text-xs">DATABASE_URL</code> and{" "}
            <code className="rounded bg-[#EDEAE1] px-1.5 py-0.5 text-xs">SESSION_SECRET</code> in{" "}
            <code className="rounded bg-[#EDEAE1] px-1.5 py-0.5 text-xs">.env</code>, then run{" "}
            <code className="rounded bg-[#EDEAE1] px-1.5 py-0.5 text-xs">npm run db:push</code> and{" "}
            <code className="rounded bg-[#EDEAE1] px-1.5 py-0.5 text-xs">npm run db:seed</code> to enable accounts and persistent gameplay.
          </p>
        </div>
      </div>
    </div>
  );
}
