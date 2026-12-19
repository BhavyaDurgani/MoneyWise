import { DashboardProofSkeleton } from "@/frontend/components/motion/TreasurySkeleton";

export default function DashboardLoading() {
  return (
    <div className="min-h-screen bg-transparent">
      <div className="mx-auto max-w-6xl px-4 py-7 sm:px-8 sm:py-9">
        <DashboardProofSkeleton />
      </div>
    </div>
  );
}
