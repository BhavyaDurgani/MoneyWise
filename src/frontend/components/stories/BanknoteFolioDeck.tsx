"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight, Check } from "lucide-react";
import type { StoryMetadata } from "@/backend/stories/types";
import { ChapterArtBackdrop } from "@/frontend/components/ui/ChapterArtBackdrop";
import { formatINR } from "@/frontend/utils";

interface BanknoteFolioDeckProps {
  stories: StoryMetadata[];
  completedSlugs?: string[];
  inProgressSlugs?: string[];
  bestScoreBySlug?: Record<string, number>;
  showDebriefLink?: boolean;
}

export function BanknoteFolioDeck({
  stories,
  completedSlugs = [],
  inProgressSlugs = [],
  bestScoreBySlug = {},
  showDebriefLink = false,
}: BanknoteFolioDeckProps) {
  const [activeSlug, setActiveSlug] = useState<string>(stories[0]?.slug ?? "");

  const resolvedActiveSlug = stories.some((s) => s.slug === activeSlug)
    ? activeSlug
    : stories[0]?.slug ?? "";

  if (stories.length === 0) return null;

  return (
    <div className="flex flex-col lg:flex-row gap-3.5 lg:min-h-[380px]">
      {stories.map((story) => {
        const active = story.slug === resolvedActiveSlug;
        const isCompleted = completedSlugs.includes(story.slug);
        const isInProgress = inProgressSlugs.includes(story.slug);
        const bestScore = bestScoreBySlug[story.slug];
        const openingNet =
          story.initialBalance + story.initialSavings - story.initialDebt;
        const totalSetup = Math.max(
          story.initialSetupItems.reduce((a, b) => a + Math.abs(b.amount), 0),
          1
        );

        return (
          <motion.div
            key={story.slug}
            layout
            transition={{ type: "spring", stiffness: 260, damping: 30 }}
            onClick={() => setActiveSlug(story.slug)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                setActiveSlug(story.slug);
              }
            }}
            className={`group relative rounded-[24px] border overflow-hidden cursor-pointer flex flex-col justify-between p-5 sm:p-7 transition-colors text-left ${
              active
                ? "lg:flex-[3.4] border-[var(--mw-focal-border)] bg-[var(--mw-focal)] text-[var(--mw-focal-text)] shadow-[var(--mw-card-shadow)]"
                : "lg:flex-[0.95] border-[var(--mw-border-strong)] bg-[var(--mw-card)] text-[var(--mw-text)] hover:border-[var(--mw-pulse-text)]/60"
            }`}
          >
            {/* Real Dual-Theme Chapter Photography Backdrop */}
            <ChapterArtBackdrop
              slug={story.slug}
              className={`transition-all duration-500 ${
                active ? "opacity-55 scale-100" : "opacity-25 group-hover:opacity-40 scale-105"
              }`}
            />

            {/* Directional scrim so text always has razor-sharp contrast */}
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute inset-0 ${
                active
                  ? "bg-gradient-to-tr from-[var(--mw-focal)] via-[var(--mw-focal)]/88 to-[var(--mw-focal)]/35"
                  : "bg-gradient-to-t from-[var(--mw-card)] via-[var(--mw-card)]/82 to-[var(--mw-card)]/45"
              }`}
            />

            {/* Top row */}
            <div className="relative z-10 flex items-start justify-between gap-2">
              <span
                className={`font-mono-num text-xs font-semibold tracking-[0.16em] ${
                  active ? "text-[var(--mw-pulse)]" : "text-[var(--mw-pulse-text)]"
                }`}
              >
                {story.chapterCode}
              </span>

              <div className="flex items-center gap-2">
                {isCompleted ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[var(--mw-growth-soft)] px-2.5 py-0.5 text-[10px] font-mono-num font-semibold text-[var(--mw-growth)]">
                    <Check className="h-3 w-3" />
                    {active && typeof bestScore === "number" ? `${bestScore}/100` : "Done"}
                  </span>
                ) : isInProgress ? (
                  <span className="rounded-full bg-[var(--mw-caution-soft)] px-2.5 py-0.5 text-[10px] font-mono-num font-semibold text-[var(--mw-caution)]">
                    {active ? "In Progress" : "Live"}
                  </span>
                ) : active ? (
                  <span className="text-[10px] font-mono-num uppercase tracking-[0.12em] text-[var(--mw-focal-muted)]">
                    {story.estimatedDuration} · {story.difficulty}
                  </span>
                ) : null}
              </div>
            </div>

            {/* Body */}
            <div className="relative z-10 mt-8 lg:mt-0">
              <h3
                className={`font-display leading-[1.02] transition-all ${
                  active
                    ? "text-3xl sm:text-5xl text-[var(--mw-focal-text)]"
                    : "text-xl lg:text-2xl text-[var(--mw-text)]"
                }`}
              >
                {story.title}
              </h3>

              {active ? (
                <>
                  <p className="mt-3 text-sm leading-relaxed text-[var(--mw-focal-text)]/85 max-w-lg">
                    {story.description}
                  </p>

                  {/* Proportional banknote allocation bar */}
                  <div className="mt-5">
                    <div className="flex h-2.5 w-full rounded-full overflow-hidden gap-0.5 bg-black/25">
                      {story.initialSetupItems.map((item) => (
                        <span
                          key={item.label}
                          title={`${item.label}: ${formatINR(item.amount)}`}
                          style={{
                            width: `${(Math.abs(item.amount) / totalSetup) * 100}%`,
                          }}
                          className={
                            item.type === "income"
                              ? "bg-[var(--mw-pulse)]"
                              : item.type === "asset"
                              ? "bg-[var(--mw-growth)]"
                              : "bg-white/35"
                          }
                        />
                      ))}
                    </div>
                    <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[11px] font-mono-num text-[var(--mw-focal-muted)]">
                      <span>
                        {story.characterName} · Start {formatINR(openingNet)}
                      </span>
                      <span>{story.coreConcepts.join(" · ")}</span>
                    </div>
                  </div>

                  <div className="mt-6 flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-white/15">
                    <div className="flex flex-wrap gap-1.5">
                      {story.assumptions.slice(0, 2).map((a) => (
                        <span
                          key={a.label}
                          className="rounded-full border border-white/20 bg-black/25 px-2.5 py-0.5 text-[10px] font-mono-num text-[var(--mw-focal-text)]/85"
                        >
                          {a.label.replace("Simulated ", "")}: {a.value}
                        </span>
                      ))}
                    </div>

                    <div className="flex items-center gap-3">
                      {showDebriefLink && isCompleted && (
                        <Link
                          href={`/stories/${story.slug}/result`}
                          onClick={(e) => e.stopPropagation()}
                          className="text-[11px] font-mono-num underline text-[var(--mw-pulse)] hover:opacity-80"
                        >
                          Debrief
                        </Link>
                      )}
                      <Link
                        href={`/stories/${story.slug}`}
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[var(--mw-pulse)] px-5 py-2 text-xs font-mono-num uppercase tracking-[0.1em] text-[var(--mw-pulse-ink)] font-semibold hover:opacity-90 transition-opacity"
                      >
                        {isInProgress ? "Continue" : isCompleted ? "Replay" : "Play Free"}
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                </>
              ) : (
                <p className="mt-2 text-xs text-[var(--mw-muted)] line-clamp-2">
                  {story.characterName} · {story.category}
                </p>
              )}
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
