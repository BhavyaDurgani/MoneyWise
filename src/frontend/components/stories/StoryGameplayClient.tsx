"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Info,
  Loader2,
  RotateCcw,
  Wallet,
  PiggyBank,
  Percent,
  CreditCard,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import type { ChoiceResolution, StoryMetadata } from "@/backend/stories/types";
import { formatINR, formatSignedINR } from "@/frontend/utils";

export interface SerializableChoice {
  key: string;
  label: string;
  summary: string;
  tag: string;
}

export interface SerializableNode {
  id: string;
  stepNumber: number;
  title: string;
  timeframe: string;
  situation: string;
  prompt: string;
  assumptionsHighlight?: string;
  choices: SerializableChoice[];
}

export interface SerializableStory {
  meta: StoryMetadata;
  startNodeId: string;
  totalSteps: number;
  nodes: Record<string, SerializableNode>;
}

interface SessionState {
  id: number;
  currentBalance: number;
  totalSavings: number;
  totalInterest: number;
  totalDebt: number;
  score: number;
  currentNodeId: string;
  stepIndex: number;
  status: string;
}

interface StoryGameplayClientProps {
  story: SerializableStory;
}

export function StoryGameplayClient({ story }: StoryGameplayClientProps) {
  const router = useRouter();
  const [session, setSession] = useState<SessionState | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resumed, setResumed] = useState(false);
  const [pendingResult, setPendingResult] = useState<{
    resolution: ChoiceResolution;
    completed: boolean;
    choiceLabel: string;
  } | null>(null);
  const [showAssumptions, setShowAssumptions] = useState(false);

  async function initSession(restart = false) {
    setLoading(true);
    setError(null);
    setPendingResult(null);
    try {
      const res = await fetch("/api/gameplay/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug: story.meta.slug, restart }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to load story session.");
        return;
      }
      setSession(data.session);
      setResumed(Boolean(data.resumed));
    } catch {
      setError("Network error while loading simulation.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let cancelled = false;
    async function loadInitialSession() {
      try {
        const res = await fetch("/api/gameplay/start", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ slug: story.meta.slug, restart: false }),
        });
        const data = await res.json();
        if (cancelled) return;
        if (!res.ok) {
          setError(data.error || "Unable to load story session.");
          return;
        }
        setSession(data.session);
        setResumed(Boolean(data.resumed));
      } catch {
        if (!cancelled) {
          setError("Network error while loading simulation.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }
    loadInitialSession();
    return () => {
      cancelled = true;
    };
  }, [story.meta.slug]);

  async function handleSelectChoice(choiceKey: string, choiceLabel: string) {
    if (!session || submitting) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/gameplay/decide", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId: session.id,
          nodeId: session.currentNodeId,
          choiceKey,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not process decision.");
        return;
      }
      setSession(data.session);
      setPendingResult({
        resolution: data.resolution,
        completed: Boolean(data.completed),
        choiceLabel,
      });
    } catch {
      setError("Network error while recording decision.");
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-56 animate-pulse rounded-lg bg-[#EDEAE1]" />
        <div className="grid gap-3 sm:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-24 animate-pulse rounded-xl bg-[#EDEAE1]" />
          ))}
        </div>
        <div className="h-72 animate-pulse rounded-2xl bg-[#EDEAE1]" />
      </div>
    );
  }

  if (error && !session) {
    return (
      <div className="rounded-2xl border border-[#D9915B] bg-[#FFFEFA] p-6">
        <p className="text-sm font-semibold text-[#252D28]">{error}</p>
        <div className="mt-4 flex gap-3">
          <button
            type="button"
            onClick={() => initSession(false)}
            className="rounded-lg bg-[#244B3B] px-4 py-2 text-xs font-semibold text-[#FFFEFA]"
          >
            Try Again
          </button>
          <Link
            href="/stories"
            className="rounded-lg border border-[#E3E0D6] px-4 py-2 text-xs font-semibold text-[#252D28]"
          >
            Back to Stories
          </Link>
        </div>
      </div>
    );
  }

  const currentNode = session ? story.nodes[session.currentNodeId] : undefined;
  const currentStepDisplay = currentNode
    ? currentNode.stepNumber
    : story.totalSteps;
  const progressPct = Math.min(
    100,
    Math.round(((session?.stepIndex ?? 0) / story.totalSteps) * 100)
  );

  return (
    <div className="space-y-6">
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Link
            href="/stories"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#747A70] hover:text-[#244B3B]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Story Library
          </Link>
          <h1 className="mt-1 font-editorial text-2xl sm:text-3xl font-semibold text-[#252D28]">
            {story.meta.title}
          </h1>
          <p className="text-xs text-[#747A70]">
            Playing as <strong className="text-[#252D28]">{story.meta.characterName}</strong> ({story.meta.characterRole})
            {resumed && " · Resumed saved progress"}
          </p>
        </div>

        <div className="flex items-center gap-2.5 self-start">
          <button
            type="button"
            onClick={() => setShowAssumptions((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E3E0D6] bg-[#FFFEFA] px-3 py-2 text-xs font-medium text-[#252D28] hover:bg-[#EDEAE1]"
          >
            <Info className="h-3.5 w-3.5 text-[#244B3B]" />
            Example Rates
          </button>
          <button
            type="button"
            onClick={() => initSession(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E3E0D6] bg-[#FFFEFA] px-3 py-2 text-xs font-medium text-[#747A70] hover:text-[#252D28]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Restart
          </button>
        </div>
      </div>

      {/* Educational Assumptions Panel */}
      {showAssumptions && (
        <div className="rounded-xl border border-[#91A58C] bg-[#FFFEFA] p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#244B3B]">
            Clearly Labelled Educational Assumptions
          </p>
          <div className="mt-3 grid gap-3 sm:grid-cols-3">
            {story.meta.assumptions.map((item) => (
              <div
                key={item.label}
                className="rounded-lg bg-[#F5F3EC] p-3 border border-[#E3E0D6]"
              >
                <p className="text-xs font-semibold text-[#252D28]">
                  {item.label}
                </p>
                <p className="mt-0.5 text-xs font-bold text-[#244B3B]">
                  {item.value}
                </p>
                <p className="mt-1 text-[11px] text-[#747A70]">{item.note}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Live Financial Ledger */}
      {session && (
        <div className="grid gap-3 grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-[#E3E0D6] bg-[#FFFEFA] p-4">
            <div className="flex items-center justify-between text-[#747A70]">
              <span className="text-xs">Liquid Balance</span>
              <Wallet className="h-4 w-4 text-[#244B3B]" />
            </div>
            <p className="mt-1.5 font-editorial text-xl font-semibold text-[#252D28]">
              {formatINR(session.currentBalance)}
            </p>
          </div>

          <div className="rounded-xl border border-[#E3E0D6] bg-[#FFFEFA] p-4">
            <div className="flex items-center justify-between text-[#747A70]">
              <span className="text-xs">Total Savings</span>
              <PiggyBank className="h-4 w-4 text-[#244B3B]" />
            </div>
            <p className="mt-1.5 font-editorial text-xl font-semibold text-[#244B3B]">
              {formatINR(session.totalSavings)}
            </p>
          </div>

          <div className="rounded-xl border border-[#E3E0D6] bg-[#FFFEFA] p-4">
            <div className="flex items-center justify-between text-[#747A70]">
              <span className="text-xs">Interest Earned/Paid</span>
              <Percent className="h-4 w-4 text-[#D9915B]" />
            </div>
            <p
              className={`mt-1.5 font-editorial text-xl font-semibold ${
                session.totalInterest >= 0 ? "text-[#244B3B]" : "text-[#b85d28]"
              }`}
            >
              {formatSignedINR(session.totalInterest)}
            </p>
          </div>

          <div className="rounded-xl border border-[#E3E0D6] bg-[#FFFEFA] p-4">
            <div className="flex items-center justify-between text-[#747A70]">
              <span className="text-xs">Outstanding Debt</span>
              <CreditCard className="h-4 w-4 text-[#D9915B]" />
            </div>
            <p
              className={`mt-1.5 font-editorial text-xl font-semibold ${
                session.totalDebt > 0 ? "text-[#b85d28]" : "text-[#252D28]"
              }`}
            >
              {formatINR(session.totalDebt)}
            </p>
          </div>
        </div>
      )}

      {/* Progress Bar */}
      <div className="rounded-xl border border-[#E3E0D6] bg-[#FFFEFA] px-4 py-3">
        <div className="flex items-center justify-between text-xs text-[#747A70]">
          <span>
            Scenario Progress: Step {currentStepDisplay} of {story.totalSteps}
          </span>
          <span className="font-semibold text-[#244B3B]">{progressPct}%</span>
        </div>
        <div className="mt-2 h-2 w-full rounded-full bg-[#EDEAE1]">
          <div
            className="h-2 rounded-full bg-[#244B3B] transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-[#D9915B] bg-[#D9915B]/10 p-4 text-sm text-[#252D28]">
          {error}
        </div>
      )}

      {/* Outcome Debrief Card OR Current Decision Node */}
      <AnimatePresence mode="wait">
        {pendingResult ? (
          <motion.div
            key="outcome"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="rounded-2xl border border-[#E3E0D6] bg-[#FFFEFA] p-6 sm:p-8 shadow-xs"
          >
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#244B3B]">
              {pendingResult.resolution.isMistake ? (
                <>
                  <AlertCircle className="h-4 w-4 text-[#D9915B]" />
                  <span className="text-[#b85d28]">Consequence Debrief</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-4 w-4 text-[#244B3B]" />
                  <span>Decision Recorded</span>
                </>
              )}
            </div>

            <h2 className="mt-2 font-editorial text-xl font-semibold text-[#252D28]">
              You chose: {pendingResult.choiceLabel}
            </h2>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl bg-[#F5F3EC] p-4 border border-[#E3E0D6]">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#747A70]">
                  Immediate Financial Consequence
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-[#252D28]">
                  {pendingResult.resolution.immediateOutcome}
                </p>
              </div>

              <div className="rounded-xl bg-[#F5F3EC] p-4 border border-[#E3E0D6]">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#747A70]">
                  Long-Term Consequence
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-[#252D28]">
                  {pendingResult.resolution.longTermConsequence}
                </p>
              </div>
            </div>

            <div className="mt-4 rounded-xl border border-[#91A58C]/50 bg-[#244B3B]/5 p-4">
              <p className="text-xs font-semibold text-[#244B3B]">
                Why This Matters
              </p>
              <p className="mt-1 text-sm leading-relaxed text-[#252D28]">
                {pendingResult.resolution.explanation}
              </p>
              {pendingResult.resolution.betterAlternative && (
                <p className="mt-2 text-xs text-[#747A70]">
                  <strong className="text-[#252D28]">Alternative to consider:</strong>{" "}
                  {pendingResult.resolution.betterAlternative}
                </p>
              )}
            </div>

            <div className="mt-6 flex justify-end">
              {pendingResult.completed ? (
                <button
                  type="button"
                  onClick={() =>
                    router.push(
                      `/stories/${story.meta.slug}/result?sessionId=${session?.id}`
                    )
                  }
                  className="inline-flex items-center gap-2 rounded-lg bg-[#244B3B] px-6 py-3 text-sm font-semibold text-[#FFFEFA] hover:bg-[#1B392D]"
                >
                  View Full Learning Report
                  <ArrowRight className="h-4 w-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setPendingResult(null)}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#244B3B] px-6 py-3 text-sm font-semibold text-[#FFFEFA] hover:bg-[#1B392D]"
                >
                  Next Scenario
                  <ArrowRight className="h-4 w-4" />
                </button>
              )}
            </div>
          </motion.div>
        ) : currentNode ? (
          <motion.div
            key={currentNode.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="rounded-2xl border border-[#E3E0D6] bg-[#FFFEFA] p-6 sm:p-8 shadow-xs"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="rounded-md bg-[#EDEAE1] px-2.5 py-1 text-xs font-medium text-[#244B3B]">
                {currentNode.timeframe}
              </span>
              {currentNode.assumptionsHighlight && (
                <span className="text-xs text-[#747A70]">
                  {currentNode.assumptionsHighlight}
                </span>
              )}
            </div>

            <h2 className="mt-4 font-editorial text-2xl font-semibold text-[#252D28]">
              {currentNode.title}
            </h2>
            <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#747A70]">
              {currentNode.situation}
            </p>

            <div className="mt-6 border-t border-[#E3E0D6] pt-6">
              <p className="text-sm font-semibold text-[#252D28]">
                {currentNode.prompt}
              </p>

              <div className="mt-4 space-y-3">
                {currentNode.choices.map((choice) => (
                  <button
                    key={choice.key}
                    type="button"
                    disabled={submitting}
                    onClick={() => handleSelectChoice(choice.key, choice.label)}
                    className="w-full text-left rounded-xl border border-[#E3E0D6] bg-[#F5F3EC]/60 p-4 transition-all hover:border-[#244B3B] hover:bg-[#FFFEFA] disabled:opacity-60 group"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-sm font-semibold text-[#252D28] group-hover:text-[#244B3B]">
                          {choice.label}
                        </p>
                        <p className="mt-1 text-xs text-[#747A70]">
                          {choice.summary}
                        </p>
                      </div>
                      <span className="shrink-0 rounded-md bg-[#EDEAE1] px-2 py-0.5 text-[11px] font-medium text-[#244B3B]">
                        {submitting ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          choice.tag
                        )}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        ) : (
          <div className="rounded-2xl border border-[#E3E0D6] bg-[#FFFEFA] p-8 text-center">
            <p className="text-sm text-[#747A70]">
              This simulation session is already completed.
            </p>
            <div className="mt-4 flex justify-center gap-3">
              <Link
                href={`/stories/${story.meta.slug}/result?sessionId=${session?.id}`}
                className="rounded-lg bg-[#244B3B] px-5 py-2.5 text-sm font-semibold text-[#FFFEFA]"
              >
                View Learning Report
              </Link>
              <button
                type="button"
                onClick={() => initSession(true)}
                className="rounded-lg border border-[#E3E0D6] px-5 py-2.5 text-sm font-semibold text-[#252D28]"
              >
                Play Again
              </button>
            </div>
          </div>
        )}
      </AnimatePresence>

      {/* Initial Financial Context Footer */}
      <div className="rounded-xl border border-[#E3E0D6] bg-[#EDEAE1]/50 p-4">
        <p className="text-xs font-semibold text-[#252D28]">
          Initial Scenario Baseline (Educational Simulation)
        </p>
        <div className="mt-2 flex flex-wrap gap-3">
          {story.meta.initialSetupItems.map((item) => (
            <span
              key={item.label}
              className="rounded-md border border-[#E3E0D6] bg-[#FFFEFA] px-2.5 py-1 text-xs text-[#747A70]"
            >
              {item.label}:{" "}
              <strong className="text-[#252D28]">{formatINR(item.amount)}</strong>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
