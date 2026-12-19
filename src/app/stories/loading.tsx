import { Navbar } from "@/frontend/components/layout/Navbar";
import { FolioDeckSkeleton, ProofBar } from "@/frontend/components/motion/TreasurySkeleton";

export default function StoriesLoading() {
  return (
    <div className="min-h-screen flex flex-col bg-transparent">
      <Navbar isAuthenticated={false} />
      <main className="flex-1 mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8 mw-edge-frame space-y-8">
        <div className="pb-6 border-b border-[var(--mw-border-strong)] space-y-3">
          <ProofBar className="h-2.5 w-36" />
          <ProofBar className="h-12 w-3/4 max-w-lg" />
          <ProofBar className="h-3.5 w-full max-w-xl" />
        </div>
        <FolioDeckSkeleton />
      </main>
    </div>
  );
}
