import { Navbar } from "@/frontend/components/layout/Navbar";
import { AlertStageSkeleton, ProofBar } from "@/frontend/components/motion/TreasurySkeleton";

export default function StoryGameplayLoading() {
  return (
    <div className="min-h-screen flex flex-col bg-transparent">
      <Navbar isAuthenticated={false} />
      <main className="flex-1 mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8 mw-edge-frame space-y-4">
        <div className="flex items-center justify-between gap-4">
          <ProofBar className="h-8 w-64" />
          <ProofBar className="h-6 w-28" />
        </div>
        <AlertStageSkeleton />
      </main>
    </div>
  );
}
