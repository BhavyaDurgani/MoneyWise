"use client";

import { useMemo, useSyncExternalStore } from "react";
import Link from "next/link";
import { computeOptimalPath, getStoryBySlug } from "@/backend/stories";
import {
  getGuestServerRawSnapshot,
  getGuestStoreRawSnapshot,
  subscribeGuestStore,
  type GuestStoryRun,
} from "@/frontend/guestStorage";
import { StoryDebriefView } from "./StoryDebriefView";

export function GuestDebriefLoader({
  slug,
  guestSessionId,
}: {
  slug: string;
  guestSessionId?: string | null;
}) {
  const isClient = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );
  const rawStore = useSyncExternalStore(
    subscribeGuestStore,
    getGuestStoreRawSnapshot,
    getGuestServerRawSnapshot
  );

  const run = useMemo<GuestStoryRun | null>(() => {
    if (!rawStore) return null;
    try {
      const parsed = JSON.parse(rawStore) as { completedRuns?: GuestStoryRun[] };
      const list = Array.isArray(parsed.completedRuns) ? parsed.completedRuns : [];
      if (guestSessionId) {
        return list.find((r) => r.sessionId === guestSessionId) ?? null;
      }
      return list.find((r) => r.storySlug === slug) ?? null;
    } catch {
      return null;
    }
  }, [rawStore, slug, guestSessionId]);

  const story = getStoryBySlug(slug);
  if (!story) {
    return <p className="text-sm text-[var(--mw-muted)]">Story not found.</p>;
  }

  if (!isClient) {
    return <div className="h-64 animate-pulse rounded-[24px] bg-[var(--mw-card)]" />;
  }

  if (!run) {
    return (
      <div className="rounded-[24px] border border-[var(--mw-border)] bg-[var(--mw-card)] p-10 text-center">
        <h1 className="font-display text-3xl text-[var(--mw-text)]">No completed run found</h1>
        <p className="mt-2 text-sm text-[var(--mw-muted)]">
          Finish {story.meta.title} first to unlock your counterfactual debrief and treemap.
        </p>
        <Link
          href={`/stories/${slug}`}
          className="mt-5 inline-block rounded-full bg-[var(--mw-cta-bg)] px-6 py-2.5 text-xs font-semibold text-[var(--mw-cta-ink)]"
        >
          Play {story.meta.chapterCode}
        </Link>
      </div>
    );
  }

  const ending =
    run.endingReport ?? story.buildEndingReport(run.state, run.decisions.length);
  const optimal = run.optimal ?? (() => {
    const o = computeOptimalPath(story);
    return {
      score: o.score,
      netWorth: o.netWorth,
      timeline: o.state.timeline,
      path: o.path,
    };
  })();

  const mistakes = run.decisions
    .filter((d) => d.isMistake)
    .map((d) => ({
      step: d.stepNumber,
      decision: d.decisionLabel,
      betterAlternative: d.betterAlternative ?? "",
    }));

  return (
    <StoryDebriefView
      storyMeta={story.meta}
      score={run.state.score}
      finalBalance={run.state.balance}
      totalSavings={run.state.savings}
      totalDebt={run.state.debt}
      interestEarned={run.state.totalInterestEarned}
      interestPaid={run.state.totalInterestPaid}
      penaltiesPaid={run.state.totalPenaltiesPaid}
      inflationLoss={run.state.totalInflationLoss}
      outcomeTitle={ending.outcomeTitle}
      outcomeBadge={ending.outcomeBadge}
      summary={ending.summary}
      keyTakeaway={ending.keyTakeaway}
      lessonsLearned={ending.lessonsLearned}
      mistakes={mistakes}
      decisions={run.decisions}
      timeline={run.state.timeline}
      optimal={optimal}
      isGuest
    />
  );
}
