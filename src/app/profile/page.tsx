import { AppShell } from "@/frontend/components/layout/AppShell";
import { requireAuth } from "@/backend/auth/session";
import { formatDate } from "@/frontend/utils";

export default async function ProfilePage() {
  const user = await requireAuth();

  return (
    <AppShell userName={user.name} userEmail={user.email}>
      <div className="max-w-2xl space-y-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#244B3B]">
            Account Profile
          </p>
          <h1 className="mt-1 font-editorial text-3xl font-semibold text-[#252D28]">
            Learner Settings
          </h1>
        </div>

        <div className="rounded-2xl border border-[#E3E0D6] bg-[#FFFEFA] p-6 space-y-4">
          <div>
            <p className="text-xs text-[#747A70]">Full Name</p>
            <p className="mt-0.5 text-sm font-semibold text-[#252D28]">
              {user.name}
            </p>
          </div>
          <div className="border-t border-[#E3E0D6] pt-4">
            <p className="text-xs text-[#747A70]">Email Address</p>
            <p className="mt-0.5 text-sm font-semibold text-[#252D28]">
              {user.email}
            </p>
          </div>
          <div className="border-t border-[#E3E0D6] pt-4">
            <p className="text-xs text-[#747A70]">Member Since</p>
            <p className="mt-0.5 text-sm font-semibold text-[#252D28]">
              {formatDate(user.createdAt)}
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-[#E3E0D6] bg-[#EDEAE1]/60 p-6">
          <h2 className="text-sm font-semibold text-[#252D28]">
            Educational Simulation Notice
          </h2>
          <p className="mt-1.5 text-xs leading-relaxed text-[#747A70]">
            MoneyWise stores only your learning profile, simulated story
            decisions, and educational scores in PostgreSQL. We never collect
            real banking details, card numbers, or payment credentials.
          </p>
        </div>
      </div>
    </AppShell>
  );
}
