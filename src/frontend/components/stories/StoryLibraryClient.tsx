"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import type { StoryMetadata } from "@/backend/stories";
import { BanknoteFolioDeck } from "./BanknoteFolioDeck";
import {
  getGuestServerRawSnapshot,
  getGuestStoreRawSnapshot,
  subscribeGuestStore,
  type GuestStoryRun,
} from "@/frontend/guestStorage";

interface StoryLibraryClientProps {
  stories: StoryMetadata[];
  completedSlugs: string[];
  inProgressSlugs: string[];
  isAuthenticated: boolean;
}

export function StoryLibraryClient({
  stories,
  completedSlugs: serverCompleted,
  inProgressSlugs: serverInProgress,
  isAuthenticated,
}: StoryLibraryClientProps) {
  const [query, setQuery] = useState("");
  const [selectedConcept, setSelectedConcept] = useState("All");
  const rawStore = useSyncExternalStore(
    subscribeGuestStore,
    getGuestStoreRawSnapshot,
    getGuestServerRawSnapshot
  );

  const guestSummary = useMemo(() => {
    if (isAuthenticated || !rawStore) {
      return {
        completedSlugs: [] as string[],
        inProgressSlugs: [] as string[],
        bestScoreBySlug: {} as Record<string, number>,
      };
    }
    try {
      const parsed = JSON.parse(rawStore) as {
        activeRuns?: Record<string, GuestStoryRun>;
        completedRuns?: GuestStoryRun[];
      };
      const completedSet = new Set<string>();
      const bestScoreBySlug: Record<string, number> = {};
      for (const run of parsed.completedRuns ?? []) {
        completedSet.add(run.storySlug);
        const prev = bestScoreBySlug[run.storySlug] ?? 0;
        if (run.state.score > prev) bestScoreBySlug[run.storySlug] = run.state.score;
      }
      return {
        completedSlugs: Array.from(completedSet),
        inProgressSlugs: Object.keys(parsed.activeRuns ?? {}),
        bestScoreBySlug,
      };
    } catch {
      return {
        completedSlugs: [] as string[],
        inProgressSlugs: [] as string[],
        bestScoreBySlug: {} as Record<string, number>,
      };
    }
  }, [isAuthenticated, rawStore]);

  const completedSlugs = isAuthenticated ? serverCompleted : guestSummary.completedSlugs;
  const inProgressSlugs = isAuthenticated ? serverInProgress : guestSummary.inProgressSlugs;

  const concepts = useMemo(() => {
    const set = new Set<string>();
    for (const s of stories) for (const c of s.coreConcepts) set.add(c);
    return ["All", ...Array.from(set)];
  }, [stories]);

  const filtered = useMemo(() => {
    return stories.filter((s) => {
      const matchesConcept =
        selectedConcept === "All" ||
        s.coreConcepts.includes(selectedConcept as StoryMetadata["coreConcepts"][number]);
      const q = query.trim().toLowerCase();
      const matchesQuery =
        !q ||
        s.title.toLowerCase().includes(q) ||
        s.description.toLowerCase().includes(q) ||
        s.characterName.toLowerCase().includes(q) ||
        s.learningObjectives.some((o) => o.toLowerCase().includes(q));
      return matchesConcept && matchesQuery;
    });
  }, [stories, selectedConcept, query]);

  return (
    <div className="mt-8 space-y-6">
      {/* Filter & Search Bar */}
      <div className="flex flex-col lg:flex-row gap-4 lg:items-center justify-between border-b border-[var(--mw-border)] pb-4">
        <div className="flex flex-wrap gap-x-5 gap-y-2">
          {concepts.map((concept) => {
            const active = selectedConcept === concept;
            return (
              <button
                key={concept}
                type="button"
                onClick={() => setSelectedConcept(concept)}
                className={`pb-1 text-xs font-mono-num uppercase tracking-[0.1em] border-b-2 transition-colors cursor-pointer ${
                  active
                    ? "border-[var(--mw-pulse-text)] text-[var(--mw-text)]"
                    : "border-transparent text-[var(--mw-muted)] hover:text-[var(--mw-text)]"
                }`}
              >
                {concept}
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-64">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[var(--mw-muted)]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search chapters..."
            className="w-full rounded-full border border-[var(--mw-border)] bg-[var(--mw-card)]/75 pl-9 pr-4 py-2 text-xs text-[var(--mw-text)] placeholder:text-[var(--mw-muted)] focus:border-[var(--mw-pulse-text)] focus:outline-none"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-[24px] border border-dashed border-[var(--mw-border-strong)] bg-[var(--mw-card)]/60 p-12 text-center">
          <p className="font-display text-2xl">No matching chapters</p>
          <p className="mt-1 text-xs text-[var(--mw-muted)]">
            Try clearing your search or selecting &ldquo;All&rdquo;.
          </p>
        </div>
      ) : (
        <BanknoteFolioDeck
          stories={filtered}
          completedSlugs={completedSlugs}
          inProgressSlugs={inProgressSlugs}
          bestScoreBySlug={guestSummary.bestScoreBySlug}
          showDebriefLink={!isAuthenticated}
        />
      )}

      {!isAuthenticated && (
        <div className="rounded-2xl border border-[var(--mw-caution)]/35 bg-[var(--mw-caution-soft)] px-4 py-3 text-xs text-[var(--mw-text-soft)]">
          <strong className="font-mono-num uppercase text-[var(--mw-caution)] mr-2">
            Guest Mode
          </strong>
          Every chapter launches immediately with zero sign-up and saves in this browser.{" "}
          <Link href="/register" className="text-[var(--mw-growth)] underline font-medium">
            Create an account
          </Link>{" "}
          only if you want cloud-synced history.
        </div>
      )}
    </div>
  );
}
