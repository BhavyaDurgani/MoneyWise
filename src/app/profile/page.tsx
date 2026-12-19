import { AppShell } from "@/frontend/components/layout/AppShell";
import { requireAuth } from "@/backend/auth/session";
import { formatDate } from "@/frontend/utils";

export default async function ProfilePage() {
  const user = await requireAuth();

  return (
    <AppShell userName={user.name} userEmail={user.email}>
      <div className="max-w-2xl space-y-6">
        <div className="border-b border-[var(--mw-border)] pb-4">
          <p className="text-[10px] font-mono-num uppercase tracking-[0.16em] text-[var(--mw-growth)]">
            Account Record
          </p>
          <h1 className="mt-1 font-display text-4xl text-[var(--mw-text)]">Learner Profile</h1>
        </div>

        <dl className="rounded-[24px] border border-[var(--mw-border)] bg-[var(--mw-card)] divide-y divide-[var(--mw-border)]">
          <div className="p-5 flex flex-col sm:flex-row sm:justify-between gap-1">
            <dt className="text-[11px] font-mono-num uppercase tracking-wider text-[var(--mw-muted)]">
              Full Name
            </dt>
            <dd className="text-sm font-semibold text-[var(--mw-text)]">{user.name}</dd>
          </div>
          <div className="p-5 flex flex-col sm:flex-row sm:justify-between gap-1">
            <dt className="text-[11px] font-mono-num uppercase tracking-wider text-[var(--mw-muted)]">
              Email Address
            </dt>
            <dd className="text-sm font-mono-num text-[var(--mw-text)]">{user.email}</dd>
          </div>
          <div className="p-5 flex flex-col sm:flex-row sm:justify-between gap-1">
            <dt className="text-[11px] font-mono-num uppercase tracking-wider text-[var(--mw-muted)]">
              Member Since
            </dt>
            <dd className="text-sm font-mono-num text-[var(--mw-text)]">{formatDate(user.createdAt)}</dd>
          </div>
        </dl>

        <div className="rounded-2xl border border-[var(--mw-caution)]/35 bg-[var(--mw-caution-soft)] p-5">
          <p className="text-[10px] font-mono-num uppercase tracking-wider font-semibold text-[var(--mw-caution)]">
            Education Only Notice
          </p>
          <p className="mt-1.5 text-xs leading-relaxed text-[var(--mw-text-soft)]">
            MoneyWise stores only your learning profile, simulated story choices,
            and educational scores. No real bank credentials, cards, or payment
            details are ever collected.
          </p>
        </div>
      </div>
    </AppShell>
  );
}
