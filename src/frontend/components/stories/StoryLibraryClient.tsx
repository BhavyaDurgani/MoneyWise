"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Clock, Search, Target } from "lucide-react";
import type { StoryMetadata } from "@/backend/stories";
import { formatINR } from "@/frontend/utils";

interface StoryLibraryClientProps {
  stories: StoryMetadata[];
  completedSlugs: string[];
  inProgressSlugs: string[];
  isAuthenticated: boolean;
}

export function StoryLibraryClient({
  stories,
  completedSlugs,
  inProgressSlugs,
  isAuthenticated,
}: StoryLibraryClientProps) {
  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  const categories = useMemo(
    () => ["All", ...Array.from(new Set(stories.map((s) => s.category)))],
    [stories]
  );

  const filtered = useMemo(() => {
    return stories.filter((s) => {
      const matchesCat =
        selectedCategory === "All" || s.category === selectedCategory;
      const q = query.trim().toLowerCase();
      const matchesQuery =
        !q ||
        s.title.toLowerCase().includes(q) ||
        s.description.toLowerCase().includes(q) ||
        s.learningObjectives.some((obj) => obj.toLowerCase().includes(q));
      return matchesCat && matchesQuery;
    });
  }, [stories, selectedCategory, query]);

  return (
    <div>
      {/* Filters */}
      <div className="mt-6 flex flex-col sm:flex-row gap-3 sm:items-center justify-between">
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                selectedCategory === cat
                  ? "bg-[#244B3B] text-[#FFFEFA]"
                  : "border border-[#E3E0D6] bg-[#FFFEFA] text-[#747A70] hover:text-[#252D28]"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#747A70]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search stories..."
            className="w-full rounded-lg border border-[#E3E0D6] bg-[#FFFEFA] pl-9 pr-3 py-2 text-sm text-[#252D28] placeholder:text-[#747A70]/60 focus:border-[#244B3B] focus:outline-none"
          />
        </div>
      </div>

      {/* Story Cards */}
      {filtered.length === 0 ? (
        <div className="mt-8 rounded-xl border border-dashed border-[#E3E0D6] bg-[#FFFEFA] p-10 text-center">
          <p className="text-sm font-medium text-[#252D28]">
            No matching stories found
          </p>
          <p className="mt-1 text-xs text-[#747A70]">
            Try clearing your search or selecting &ldquo;All&rdquo; categories.
          </p>
        </div>
      ) : (
        <div className="mt-6 grid gap-6 md:grid-cols-2">
          {filtered.map((story) => {
            const isCompleted = completedSlugs.includes(story.slug);
            const isInProgress = inProgressSlugs.includes(story.slug);

            return (
              <div
                key={story.slug}
                className="flex flex-col justify-between rounded-2xl border border-[#E3E0D6] bg-[#FFFEFA] p-6 transition-all hover:border-[#91A58C] hover:shadow-sm"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-md bg-[#EDEAE1] px-2.5 py-1 text-xs font-medium text-[#244B3B]">
                      {story.category}
                    </span>
                    <div className="flex items-center gap-2.5 text-xs text-[#747A70]">
                      <span>{story.difficulty}</span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" />
                        {story.estimatedDuration}
                      </span>
                    </div>
                  </div>

                  <div className="mt-4 flex items-start justify-between gap-2">
                    <h2 className="font-editorial text-xl font-semibold text-[#252D28]">
                      {story.title}
                    </h2>
                    {isCompleted && (
                      <span className="inline-flex items-center gap-1 rounded-md bg-[#244B3B]/10 px-2 py-0.5 text-[11px] font-semibold text-[#244B3B]">
                        <CheckCircle2 className="h-3 w-3" />
                        Completed
                      </span>
                    )}
                    {!isCompleted && isInProgress && (
                      <span className="inline-flex items-center gap-1 rounded-md bg-[#D9915B]/15 px-2 py-0.5 text-[11px] font-semibold text-[#b85d28]">
                        In Progress
                      </span>
                    )}
                  </div>

                  <p className="mt-2 text-sm leading-relaxed text-[#747A70]">
                    {story.description}
                  </p>

                  <div className="mt-4 rounded-xl bg-[#F5F3EC] p-3.5 border border-[#E3E0D6]">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#747A70] flex items-center gap-1.5">
                      <Target className="h-3.5 w-3.5 text-[#244B3B]" />
                      Learning Objectives
                    </p>
                    <ul className="mt-2 space-y-1">
                      {story.learningObjectives.slice(0, 3).map((obj) => (
                        <li
                          key={obj}
                          className="text-xs text-[#252D28] flex items-start gap-2"
                        >
                          <span className="text-[#244B3B]">•</span>
                          <span>{obj}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-[#E3E0D6] flex items-center justify-between gap-3">
                  <div className="text-xs text-[#747A70]">
                    Character:{" "}
                    <strong className="text-[#252D28]">
                      {story.characterName}
                    </strong>{" "}
                    · Start:{" "}
                    <strong className="text-[#252D28]">
                      {formatINR(story.initialBalance)}
                    </strong>
                  </div>

                  <Link
                    href={
                      isAuthenticated
                        ? `/stories/${story.slug}`
                        : `/login`
                    }
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#244B3B] px-4 py-2 text-xs font-semibold text-[#FFFEFA] hover:bg-[#1B392D] transition-colors shrink-0"
                  >
                    {isInProgress
                      ? "Continue Story"
                      : isCompleted
                      ? "Play Again"
                      : isAuthenticated
                      ? "Start Story"
                      : "Sign in to Play"}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
