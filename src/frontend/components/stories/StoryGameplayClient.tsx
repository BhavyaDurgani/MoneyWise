"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  AlertTriangle,
  Bell,
  Check,
  ChevronDown,
  Loader2,
  RotateCcw,
  Smartphone,
} from "lucide-react";
import {
  applyStoryChoice,
  computeOptimalPath,
  createInitialStoryState,
  getStoryBySlug,
  type ChoiceResolution,
  type LedgerEntry,
  type StoryNode,
  type StorySimulationState,
} from "@/backend/stories";
import {
  clearGuestActiveRun,
  createGuestId,
  getGuestActiveRun,
  saveGuestActiveRun,
  type GuestStoryRun,
  type StoredDecisionRecord,
} from "@/frontend/guestStorage";
import { MoneyRiver, type RiverFlow } from "@/frontend/components/viz/MoneyRiver";
import { AlertStageSkeleton } from "@/frontend/components/motion/TreasurySkeleton";
import { ChapterArtBackdrop } from "@/frontend/components/ui/ChapterArtBackdrop";
import { RollingINR } from "@/frontend/components/motion/MotionPrimitives";
import { LiveTrajectoryChart } from "./LiveTrajectoryChart";
import { formatINR, formatSignedINR } from "@/frontend/utils";

interface StoryGameplayClientProps {
  slug: string;
  mode: "auth" | "guest";
}

interface PendingReceipt {
  resolution: ChoiceResolution;
  choiceLabel: string;
  choiceKey: string;
  completed: boolean;
  before: { balance: number; savings: number; debt: number; netWorth: number };
  after: { balance: number; savings: number; debt: number; netWorth: number };
}

const LETTER_KEYS = ["A", "B", "C", "D"];

const MONTHLY_ESSENTIALS_MAP: Record<string, number> = {
  "the-monthly-salary": 11000,
  "the-unexpected-emergency": 6000,
  "the-seasonal-worker": 10000,
  "buy-now-or-save-later": 4000,
};

function deriveAlertMeta(node: StoryNode): {
  sender: string;
  channel: string;
  stamp: string;
  tone: "growth" | "pulse" | "caution" | "risk";
} {
  const hay = `${node.id} ${node.title} ${node.timeframe}`.toLowerCase();
  if (hay.includes("default") || hay.includes("crunch") || hay.includes("overdue") || hay.includes("penalty")) {
    return { sender: "InstantRupee App", channel: "Overdue Warning", stamp: "11:04 AM", tone: "risk" };
  }
  if (hay.includes("repair") || hay.includes("clinic") || hay.includes("medical") || hay.includes("emergency") || hay.includes("hospital")) {
    return { sender: "Service & Billing Desk", channel: "Urgent Bill Alert", stamp: "02:18 PM", tone: "risk" };
  }
  if (hay.includes("sale") || hay.includes("headphone") || hay.includes("laptop") || hay.includes("buy") || hay.includes("emi") || hay.includes("gadget")) {
    return { sender: "Store · EMI Offer", channel: "Promo Notification", stamp: "07:45 PM", tone: "caution" };
  }
  if (hay.includes("dip") || hay.includes("slow") || hay.includes("off-season") || hay.includes("lean")) {
    return { sender: "Client Payout Desk", channel: "Low Season Update", stamp: "04:30 PM", tone: "caution" };
  }
  if (hay.includes("inflation") || hay.includes("review") || hay.includes("goal") || hay.includes("wrap")) {
    return { sender: "MoneyWise Ledger", channel: "Checkpoint Summary", stamp: "06:00 PM", tone: "growth" };
  }
  return { sender: "Bank · Salary Credit", channel: "UPI / Account Alert", stamp: "09:12 AM", tone: "growth" };
}

function buildStateFlows(state: StorySimulationState): RiverFlow[] {
  const flows: RiverFlow[] = [];
  if (state.balance > 0) {
    flows.push({
      id: "cash",
      label: "Cash in Hand",
      amount: state.balance,
      tone: "pulse",
      sublabel: "Checking wallet",
    });
  }
  if (state.savings > 0) {
    flows.push({
      id: "savings",
      label: "Safety Reserve",
      amount: state.savings,
      tone: "growth",
      sublabel:
        state.totalInterestEarned > 0
          ? `+${formatINR(state.totalInterestEarned)} interest`
          : "Dedicated savings pot",
    });
  }
  if (state.debt > 0) {
    flows.push({
      id: "debt",
      label: "Debt / EMI Owed",
      amount: state.debt,
      tone: "risk",
      sublabel:
        state.totalPenaltiesPaid > 0
          ? `incl. ${formatINR(state.totalPenaltiesPaid)} late fee`
          : "Draining future income",
    });
  }
  const leaks = state.totalInterestPaid + state.totalPenaltiesPaid;
  if (leaks > 0) {
    flows.push({
      id: "leaks",
      label: "Interest & Fees Paid",
      amount: leaks,
      tone: "caution",
      sublabel: "Permanent money leak",
    });
  }
  return flows;
}

function ledgerToneClass(type: LedgerEntry["type"]): string {
  switch (type) {
    case "income":
    case "interest":
    case "saving":
      return "text-[var(--mw-growth)]";
    case "penalty":
    case "debt":
    case "inflation":
      return "text-[var(--mw-risk)]";
    default:
      return "text-[var(--mw-text)]";
  }
}

export function StoryGameplayClient({ slug, mode }: StoryGameplayClientProps) {
  const router = useRouter();
  const story = useMemo(() => getStoryBySlug(slug), [slug]);

  const [sessionId, setSessionId] = useState<string | null>(null);
  const [simState, setSimState] = useState<StorySimulationState | null>(null);
  const [currentNodeId, setCurrentNodeId] = useState<string>("");
  const [stepIndex, setStepIndex] = useState<number>(0);
  const [status, setStatus] = useState<"in_progress" | "completed">("in_progress");
  const [decisionsLog, setDecisionsLog] = useState<StoredDecisionRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [resumed, setResumed] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pendingReceipt, setPendingReceipt] = useState<PendingReceipt | null>(null);
  const [showFormula, setShowFormula] = useState(true);
  const [showLedger, setShowLedger] = useState(false);
  const [hoveredKey, setHoveredKey] = useState<string | null>(null);
  const [guestRunCache, setGuestRunCache] = useState<GuestStoryRun | null>(null);

  function buildFreshGuestRun(): GuestStoryRun | null {
    if (!story) return null;
    clearGuestActiveRun(story.meta.slug);
    const initial = createInitialStoryState(story);
    const now = new Date().toISOString();
    const newRun: GuestStoryRun = {
      sessionId: createGuestId("guest"),
      storySlug: story.meta.slug,
      status: "in_progress",
      currentNodeId: story.startNodeId,
      stepIndex: 0,
      state: initial,
      decisions: [],
      startedAt: now,
      updatedAt: now,
    };
    saveGuestActiveRun(newRun);
    return newRun;
  }

  function startGuestFresh() {
    const newRun = buildFreshGuestRun();
    if (!newRun) return;
    setGuestRunCache(newRun);
    setSessionId(newRun.sessionId);
    setSimState(newRun.state);
    setCurrentNodeId(newRun.currentNodeId);
    setStepIndex(0);
    setStatus("in_progress");
    setDecisionsLog([]);
    setResumed(false);
    setPendingReceipt(null);
    setHoveredKey(null);
    setLoading(false);
  }

  async function initAuthSession(restart = false) {
    if (!story) return;
    setLoading(true);
    setError(null);
    setPendingReceipt(null);
    setHoveredKey(null);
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
      const s = data.session;
      const snap = (s.stateSnapshot ?? createInitialStoryState(story)) as StorySimulationState;
      const normalized: StorySimulationState = {
        ...snap,
        ledger: Array.isArray(snap.ledger) ? snap.ledger : [],
        timeline: Array.isArray(snap.timeline)
          ? snap.timeline.map((t) => ({
              ...t,
              netWorth:
                typeof t.netWorth === "number" ? t.netWorth : t.balance + t.savings - t.debt,
            }))
          : [],
        totalInterestEarned: snap.totalInterestEarned ?? 0,
        totalInterestPaid: snap.totalInterestPaid ?? 0,
        totalPenaltiesPaid: snap.totalPenaltiesPaid ?? 0,
        totalInflationLoss: snap.totalInflationLoss ?? 0,
      };
      setSessionId(String(s.id));
      setSimState(normalized);
      setCurrentNodeId(s.currentNodeId);
      setStepIndex(s.stepIndex);
      setStatus(s.status === "completed" ? "completed" : "in_progress");
      setResumed(Boolean(data.resumed));
    } catch {
      setError("Network error while loading simulation.");
    } finally {
      setLoading(false);
    }
  }

  const isClient = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  useEffect(() => {
    if (!story || !isClient) return;
    if (mode === "guest") {
      const id = window.requestAnimationFrame(() => {
        const existing = getGuestActiveRun(story.meta.slug);
        if (existing && existing.status === "in_progress") {
          setGuestRunCache(existing);
          setSessionId(existing.sessionId);
          setSimState(existing.state);
          setCurrentNodeId(existing.currentNodeId);
          setStepIndex(existing.stepIndex);
          setStatus(existing.status);
          setDecisionsLog(existing.decisions);
          setResumed(existing.decisions.length > 0);
          setLoading(false);
        } else {
          startGuestFresh();
        }
      });
      return () => window.cancelAnimationFrame(id);
    }
    const id = window.requestAnimationFrame(() => {
      initAuthSession(false);
    });
    return () => window.cancelAnimationFrame(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug, mode, isClient]);

  async function handleRestart() {
    if (mode === "guest") {
      startGuestFresh();
    } else {
      await initAuthSession(true);
    }
  }

  async function handleSelectChoice(choiceKey: string, choiceLabel: string) {
    if (!story || !simState || !sessionId || submitting) return;
    setSubmitting(true);
    setError(null);
    setHoveredKey(null);

    const before = {
      balance: simState.balance,
      savings: simState.savings,
      debt: simState.debt,
      netWorth: simState.balance + simState.savings - simState.debt,
    };

    try {
      if (mode === "guest") {
        const { resolution, nextState, stepNumber } = applyStoryChoice(
          story,
          currentNodeId,
          choiceKey,
          simState
        );
        const completed = resolution.nextNodeId === null;
        const now = new Date().toISOString();
        const decisionRec: StoredDecisionRecord = {
          id: createGuestId(`dec_s${stepNumber}`),
          stepNumber,
          nodeId: currentNodeId,
          decisionKey: choiceKey,
          decisionLabel: choiceLabel,
          financialImpact: resolution.financialImpact,
          resultingBalance: nextState.balance,
          explanation: resolution.explanation,
          formula: resolution.formula,
          isMistake: Boolean(resolution.isMistake),
          betterAlternative: resolution.betterAlternative ?? null,
          immediateOutcome: resolution.immediateOutcome,
          longTermConsequence: resolution.longTermConsequence,
          createdAt: now,
        };
        const nextDecisions = [...decisionsLog, decisionRec];
        const endingReport = completed
          ? story.buildEndingReport(nextState, nextDecisions.length)
          : undefined;
        const optimal = completed ? computeOptimalPath(story) : undefined;

        const updatedRun: GuestStoryRun = {
          sessionId,
          storySlug: story.meta.slug,
          status: completed ? "completed" : "in_progress",
          currentNodeId: resolution.nextNodeId ?? "completed",
          stepIndex: stepNumber,
          state: nextState,
          decisions: nextDecisions,
          startedAt: guestRunCache?.startedAt ?? now,
          updatedAt: now,
          endingReport,
          optimal: optimal
            ? {
                score: optimal.score,
                netWorth: optimal.netWorth,
                timeline: optimal.state.timeline,
                path: optimal.path,
              }
            : undefined,
        };
        saveGuestActiveRun(updatedRun);
        setGuestRunCache(updatedRun);
        setSimState(nextState);
        setDecisionsLog(nextDecisions);
        setCurrentNodeId(updatedRun.currentNodeId);
        setStepIndex(stepNumber);
        setStatus(completed ? "completed" : "in_progress");
        setPendingReceipt({
          resolution,
          choiceLabel,
          choiceKey,
          completed,
          before,
          after: {
            balance: nextState.balance,
            savings: nextState.savings,
            debt: nextState.debt,
            netWorth: nextState.balance + nextState.savings - nextState.debt,
          },
        });
      } else {
        const res = await fetch("/api/gameplay/decide", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            sessionId: Number(sessionId),
            nodeId: currentNodeId,
            choiceKey,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          setError(data.error || "Could not process decision.");
          return;
        }
        const s = data.session;
        const nextState = s.stateSnapshot as StorySimulationState;
        const resolution = data.resolution as ChoiceResolution;
        const completed = Boolean(data.completed);

        setSimState(nextState);
        setCurrentNodeId(s.currentNodeId);
        setStepIndex(s.stepIndex);
        setStatus(completed ? "completed" : "in_progress");
        setPendingReceipt({
          resolution,
          choiceLabel,
          choiceKey,
          completed,
          before,
          after: {
            balance: nextState.balance,
            savings: nextState.savings,
            debt: nextState.debt,
            netWorth: nextState.balance + nextState.savings - nextState.debt,
          },
        });
      }
    } catch {
      setError("Could not record this decision. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  const currentNode = story && currentNodeId ? story.nodes[currentNodeId] : undefined;

  const hoverPreview = useMemo(() => {
    if (!story || !simState || !currentNode || !hoveredKey || pendingReceipt) return null;
    try {
      const res = applyStoryChoice(story, currentNode.id, hoveredKey, simState);
      return {
        label: res.choiceLabel,
        nextState: res.nextState,
        flows: buildStateFlows(res.nextState),
        sourceAmount: Math.max(
          res.nextState.balance + res.nextState.savings + res.nextState.debt,
          1
        ),
      };
    } catch {
      return null;
    }
  }, [story, simState, currentNode, hoveredKey, pendingReceipt]);

  const baseFlows = useMemo(
    () => (simState ? buildStateFlows(simState) : []),
    [simState]
  );

  if (!story) {
    return (
      <div className="rounded-2xl border border-[var(--mw-risk)] bg-[var(--mw-card)] p-8 text-center">
        <p className="font-display text-2xl">Story not found.</p>
        <Link href="/stories" className="mt-4 inline-block underline text-sm text-[var(--mw-growth)]">
          Back to Stories
        </Link>
      </div>
    );
  }

  if (loading || !simState) {
    return <AlertStageSkeleton />;
  }

  const currentStepDisplay = currentNode ? currentNode.stepNumber : story.totalSteps;
  const shownState = hoverPreview ? hoverPreview.nextState : simState;
  const shownNetWorth = shownState.balance + shownState.savings - shownState.debt;
  const baseSourceAmount = Math.max(simState.balance + simState.savings + simState.debt, 1);
  const monthlyEssentials = MONTHLY_ESSENTIALS_MAP[story.meta.slug] ?? 10000;
  const runwayMonths = Math.max(0, (shownState.balance + shownState.savings) / monthlyEssentials);
  const isStrained =
    shownState.totalPenaltiesPaid > 0 || Boolean(shownState.flags.defaulted);
  const alertMeta = currentNode ? deriveAlertMeta(currentNode) : null;

  const resultHref =
    mode === "guest"
      ? `/stories/${story.meta.slug}/result?guestSessionId=${encodeURIComponent(sessionId ?? "")}`
      : `/stories/${story.meta.slug}/result?sessionId=${encodeURIComponent(sessionId ?? "")}`;

  return (
    <div className="space-y-4">
      {/* Slim Story Breadcrumb Line */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5 text-xs">
          <Link
            href="/stories"
            className="inline-flex items-center gap-1 font-mono-num text-[11px] uppercase tracking-wider text-[var(--mw-muted)] hover:text-[var(--mw-text)] transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Folios
          </Link>
          <span className="text-[var(--mw-border-strong)]">/</span>
          <h1 className="font-display text-2xl sm:text-3xl leading-none text-[var(--mw-text)]">
            {story.meta.title}
          </h1>
          <span className="text-[11px] font-mono-num text-[var(--mw-muted)]">
            ({story.meta.characterName})
          </span>
        </div>

        <div className="flex items-center gap-2.5">
          <span
            className={`rounded-full px-2.5 py-0.5 text-[10px] font-mono-num uppercase tracking-wider ${
              mode === "guest"
                ? "bg-[var(--mw-caution-soft)] text-[var(--mw-caution)]"
                : "bg-[var(--mw-growth-soft)] text-[var(--mw-growth)]"
            }`}
          >
            {mode === "guest" ? "Guest · Local" : "Synced"}
            {resumed ? " · Resumed" : ""}
          </span>
          <button
            type="button"
            onClick={handleRestart}
            className="inline-flex items-center gap-1 rounded-full border border-[var(--mw-border)] px-3 py-1 text-[11px] font-mono-num text-[var(--mw-muted)] hover:text-[var(--mw-text)] hover:border-[var(--mw-border-strong)] cursor-pointer transition-colors"
          >
            <RotateCcw className="h-3 w-3" />
            Reset
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-[var(--mw-risk)] bg-[var(--mw-risk-soft)] px-4 py-3 text-sm text-[var(--mw-risk)]">
          {error}
        </div>
      )}

      {/* Single Sleek Living Money Table Shell */}
      <div
        className={`rounded-[24px] border mw-glass overflow-hidden transition-colors duration-300 ${
          isStrained
            ? "border-[var(--mw-focal-risk-border)]"
            : "border-[var(--mw-border-strong)]"
        }`}
        style={{ boxShadow: "var(--mw-card-shadow)" }}
      >
        {/* Persistent Top HUD */}
        <div className="px-5 sm:px-7 py-3.5 border-b border-[var(--mw-border)] bg-[var(--mw-card-elevated)]/65 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="font-mono-num text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--mw-pulse-text)]">
              {story.meta.chapterCode}
            </span>
            <div className="flex items-center gap-1">
              {Array.from({ length: story.totalSteps }, (_, idx) => {
                const sNum = idx + 1;
                const isDone = sNum <= stepIndex;
                const isNow = sNum === currentStepDisplay && status === "in_progress";
                return (
                  <span
                    key={sNum}
                    className={`flex h-6 min-w-6 items-center justify-center rounded-full px-1.5 font-mono-num text-[10px] font-semibold transition-all ${
                      isDone
                        ? "bg-[var(--mw-growth)] text-[#11120E]"
                        : isNow
                        ? "bg-[var(--mw-pulse)] text-[var(--mw-pulse-ink)]"
                        : "bg-[var(--mw-border)]/50 text-[var(--mw-muted)]"
                    }`}
                  >
                    {isDone ? <Check className="h-3 w-3" /> : `M${sNum}`}
                  </span>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 font-mono-num text-xs">
            <div>
              <span className="text-[var(--mw-muted)] mr-1.5">Cash</span>
              <span className="text-[var(--mw-text)] font-medium">
                {formatINR(shownState.balance)}
              </span>
            </div>
            <div>
              <span className="text-[var(--mw-muted)] mr-1.5">Reserve</span>
              <span className="text-[var(--mw-growth)] font-medium">
                {formatINR(shownState.savings)}
              </span>
            </div>
            <div>
              <span className="text-[var(--mw-muted)] mr-1.5">Debt</span>
              <span
                className={
                  shownState.debt > 0
                    ? "text-[var(--mw-risk)] font-medium"
                    : "text-[var(--mw-muted)]"
                }
              >
                {formatINR(shownState.debt)}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[var(--mw-muted)]">Score</span>
              <div className="w-16 h-2 rounded-full bg-[var(--mw-border)] overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{
                    width: `${Math.max(4, shownState.score)}%`,
                    backgroundColor:
                      shownState.score >= 65
                        ? "var(--mw-growth)"
                        : shownState.score >= 35
                        ? "var(--mw-caution)"
                        : "var(--mw-risk)",
                  }}
                />
              </div>
              <span className="text-[var(--mw-text)] w-6 text-right">{shownState.score}</span>
            </div>
          </div>
        </div>

        {/* Main Split Stage */}
        <div className="grid lg:grid-cols-12">
          {/* LEFT: Live MoneyRiver + Collapsible Ledger/Chart OR Receipt */}
          <div className="lg:col-span-7 p-5 sm:p-8 flex flex-col justify-between lg:border-r border-b lg:border-b-0 border-[var(--mw-border)]">
            <AnimatePresence mode="wait">
              {pendingReceipt ? (
                <motion.div
                  key={`receipt-${pendingReceipt.choiceKey}`}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                  className="space-y-5"
                >
                  <div className="flex items-center justify-between gap-2 pb-3 border-b border-[var(--mw-border)]">
                    <span
                      className={`inline-flex items-center gap-2 text-[11px] font-mono-num uppercase tracking-wider font-semibold ${
                        pendingReceipt.resolution.isMistake
                          ? "text-[var(--mw-risk)]"
                          : "text-[var(--mw-growth)]"
                      }`}
                    >
                      {pendingReceipt.resolution.isMistake ? (
                        <AlertTriangle className="h-3.5 w-3.5" />
                      ) : (
                        <Check className="h-3.5 w-3.5" />
                      )}
                      {pendingReceipt.resolution.isMistake ? "Cost Lesson Recorded" : "Decision Recorded"}
                    </span>
                    <span className="font-mono-num text-[10px] text-[var(--mw-muted)]">
                      Step {stepIndex} of {story.totalSteps}
                    </span>
                  </div>

                  <div>
                    <p className="text-[10px] font-mono-num uppercase tracking-wider text-[var(--mw-muted)]">
                      Committed Move
                    </p>
                    <h2 className="mt-1 font-display text-2xl sm:text-3xl leading-snug text-[var(--mw-text)]">
                      {pendingReceipt.choiceLabel}
                    </h2>
                  </div>

                  {/* Open hairline delta strip */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 border-t border-b border-[var(--mw-border)] divide-y sm:divide-y-0 sm:divide-x divide-[var(--mw-border)]">
                    {[
                      { label: "Wallet", b: pendingReceipt.before.balance, a: pendingReceipt.after.balance, invert: false },
                      { label: "Reserve", b: pendingReceipt.before.savings, a: pendingReceipt.after.savings, invert: false },
                      { label: "Debt", b: pendingReceipt.before.debt, a: pendingReceipt.after.debt, invert: true },
                      { label: "Net Worth", b: pendingReceipt.before.netWorth, a: pendingReceipt.after.netWorth, invert: false },
                    ].map((cell) => {
                      const delta = cell.a - cell.b;
                      const good = cell.invert ? delta < 0 : delta > 0;
                      const bad = cell.invert ? delta > 0 : delta < 0;
                      return (
                        <div key={cell.label} className="py-3.5 px-3 first:pl-0 last:pr-0">
                          <p className="text-[10px] font-mono-num uppercase text-[var(--mw-muted)]">
                            {cell.label}
                          </p>
                          <p className="mt-1 font-mono-num text-sm font-semibold text-[var(--mw-text)]">
                            {formatINR(cell.a)}
                          </p>
                          <p
                            className={`mt-0.5 font-mono-num text-[10px] ${
                              good
                                ? "text-[var(--mw-growth)]"
                                : bad
                                ? "text-[var(--mw-risk)]"
                                : "text-[var(--mw-muted)]"
                            }`}
                          >
                            {delta === 0 ? "No change" : formatSignedINR(delta)}
                          </p>
                        </div>
                      );
                    })}
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2 text-sm">
                    <div>
                      <p className="text-[10px] font-mono-num uppercase tracking-wider text-[var(--mw-muted)]">
                        Right Now
                      </p>
                      <p className="mt-1 leading-relaxed text-[var(--mw-text-soft)]">
                        {pendingReceipt.resolution.immediateOutcome}
                      </p>
                    </div>
                    <div className="sm:border-l sm:border-[var(--mw-border)] sm:pl-4">
                      <p className="text-[10px] font-mono-num uppercase tracking-wider text-[var(--mw-caution)]">
                        Longer-Term Effect
                      </p>
                      <p className="mt-1 leading-relaxed text-[var(--mw-text-soft)]">
                        {pendingReceipt.resolution.longTermConsequence}
                      </p>
                    </div>
                  </div>

                  {pendingReceipt.resolution.formula && (
                    <div className="rounded-xl border border-[var(--mw-border)] bg-[var(--mw-card-elevated)]/70 overflow-hidden">
                      <button
                        type="button"
                        onClick={() => setShowFormula((p) => !p)}
                        className="w-full flex items-center justify-between px-4 py-2.5 text-[10px] font-mono-num uppercase tracking-wider text-[var(--mw-muted)] hover:text-[var(--mw-text)] cursor-pointer"
                      >
                        <span>Formula · {pendingReceipt.resolution.formula.title}</span>
                        <ChevronDown
                          className={`h-3.5 w-3.5 transition-transform ${showFormula ? "rotate-180" : ""}`}
                        />
                      </button>
                      {showFormula && (
                        <div className="border-t border-[var(--mw-border)] px-4 py-2.5 font-mono-num text-xs flex flex-wrap items-baseline justify-between gap-2">
                          <span className="text-[var(--mw-muted)]">
                            {pendingReceipt.resolution.formula.expression}
                          </span>
                          <span className="text-[var(--mw-pulse-text)] font-semibold">
                            = {pendingReceipt.resolution.formula.result}
                          </span>
                        </div>
                      )}
                    </div>
                  )}

                  <div className="text-sm border-l-2 border-[var(--mw-growth)] pl-4 space-y-1.5">
                    <p className="text-[10px] font-mono-num uppercase tracking-wider text-[var(--mw-growth)] font-semibold">
                      Key Takeaway
                    </p>
                    <p className="text-[var(--mw-text-soft)] leading-relaxed">
                      {pendingReceipt.resolution.explanation}
                    </p>
                    {pendingReceipt.resolution.betterAlternative && (
                      <p className="text-xs text-[var(--mw-muted)]">
                        <strong className="text-[var(--mw-text)]">Alternative:</strong>{" "}
                        {pendingReceipt.resolution.betterAlternative}
                      </p>
                    )}
                  </div>

                  <div className="flex justify-end pt-2">
                    {pendingReceipt.completed ? (
                      <button
                        type="button"
                        onClick={() => router.push(resultHref)}
                        className="inline-flex items-center gap-2 rounded-full bg-[var(--mw-cta-bg)] px-6 py-2.5 text-xs font-semibold text-[var(--mw-cta-ink)] hover:bg-[var(--mw-cta-hover)] transition-colors cursor-pointer"
                      >
                        Open Split-Reality Debrief
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setPendingReceipt(null)}
                        className="inline-flex items-center gap-2 rounded-full bg-[var(--mw-cta-bg)] px-6 py-2.5 text-xs font-semibold text-[var(--mw-cta-ink)] hover:bg-[var(--mw-cta-hover)] transition-colors cursor-pointer"
                      >
                        Next Alert
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="river-view"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex flex-col justify-between h-full"
                >
                  <div>
                    <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
                      <span className="text-[10px] font-mono-num uppercase tracking-[0.16em] text-[var(--mw-muted)]">
                        {hoverPreview
                          ? "Hover Forecast (dashed = projected flow)"
                          : "Your Live Money Buckets"}
                      </span>
                      <span className="text-xs font-mono-num text-[var(--mw-muted)]">
                        Net Worth:{" "}
                        <strong
                          className={
                            shownNetWorth < 0
                              ? "text-[var(--mw-risk)] font-medium"
                              : "text-[var(--mw-text)] font-medium"
                          }
                        >
                          <RollingINR value={shownNetWorth} />
                        </strong>
                      </span>
                    </div>

                    <MoneyRiver
                      sourceLabel={hoverPreview ? "Projected Total" : "Active Balance"}
                      sourceSublabel={
                        hoverPreview
                          ? "After this move"
                          : `Runway ~${runwayMonths.toFixed(1)} mo`
                      }
                      sourceAmount={hoverPreview ? hoverPreview.sourceAmount : baseSourceAmount}
                      flows={baseFlows}
                      previewFlows={hoverPreview?.flows ?? null}
                      previewLabel={hoverPreview?.label}
                    />
                  </div>

                  {/* Quiet utility toggle for Ledger Tape + Trajectory */}
                  <div className="mt-6 pt-4 border-t border-[var(--mw-border)]">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-xs text-[var(--mw-muted)]">
                        Hover any response on the right to preview how your streams shift.
                      </p>
                      <button
                        type="button"
                        onClick={() => setShowLedger((p) => !p)}
                        className="inline-flex items-center gap-1.5 text-[11px] font-mono-num uppercase tracking-wider text-[var(--mw-pulse-text)] font-medium hover:opacity-80 cursor-pointer"
                      >
                        Ledger &amp; Chart ({simState.ledger.length})
                        <ChevronDown
                          className={`h-3.5 w-3.5 transition-transform ${showLedger ? "rotate-180" : ""}`}
                        />
                      </button>
                    </div>

                    {showLedger && (
                      <div className="mt-4 space-y-4">
                        <LiveTrajectoryChart timeline={simState.timeline} />
                        <ul className="max-h-36 overflow-y-auto divide-y divide-[var(--mw-border)] text-[11px] font-mono-num pr-1">
                          {simState.ledger.slice(-8).reverse().map((entry, idx) => (
                            <li
                              key={`${entry.period}-${entry.label}-${idx}`}
                              className="py-1.5 flex items-center justify-between gap-2"
                            >
                              <span className="min-w-0 truncate">
                                <span className="text-[var(--mw-muted)] mr-1.5">{entry.period}</span>
                                <span className="text-[var(--mw-text-soft)]">{entry.label}</span>
                              </span>
                              <span className={`shrink-0 font-semibold ${ledgerToneClass(entry.type)}`}>
                                {entry.amount === 0 ? "—" : formatSignedINR(entry.amount)}
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* RIGHT: Incoming Bank / UPI / Bill Alert Rail */}
          <div className="lg:col-span-5 p-5 sm:p-7 flex flex-col justify-between bg-[var(--mw-rail)]/45">
            {currentNode && alertMeta && status === "in_progress" ? (
              <div>
                {/* Real Chapter Scene Banner + Strain Mood Tint */}
                <div className="relative h-28 rounded-2xl overflow-hidden border border-[var(--mw-border-strong)] mb-4">
                  <ChapterArtBackdrop slug={story.meta.slug} className="opacity-90 scale-[1.02]" />
                  <div
                    aria-hidden="true"
                    className={`absolute inset-0 transition-colors duration-300 ${
                      isStrained
                        ? "bg-gradient-to-r from-[#2B120E]/90 via-[#2B120E]/60 to-transparent"
                        : "bg-gradient-to-r from-[var(--mw-focal)]/90 via-[var(--mw-focal)]/55 to-transparent"
                    }`}
                  />
                  <div className="relative z-10 h-full p-4 flex flex-col justify-between text-[var(--mw-focal-text)]">
                    <span className="inline-flex self-start items-center gap-1.5 rounded-full bg-black/35 backdrop-blur-sm border border-white/15 px-2.5 py-0.5 text-[10px] font-mono-num uppercase tracking-wider text-[var(--mw-pulse)]">
                      {story.meta.chapterCode} · {currentNode.timeframe}
                    </span>
                    <div className="flex items-end justify-between gap-2">
                      <p className="font-display text-xl leading-none">
                        {story.meta.characterName}
                      </p>
                      <span className="text-[10px] font-mono-num text-[var(--mw-focal-text)]/80">
                        {isStrained ? "⚠ Default strain" : `Runway ${runwayMonths.toFixed(1)} mo`}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Simulated alert notification */}
                <div className="rounded-2xl border border-[var(--mw-border-strong)] bg-[var(--mw-card)] p-4 shadow-sm">
                  <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[var(--mw-border)]">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
                          alertMeta.tone === "risk"
                            ? "bg-[var(--mw-risk-soft)] text-[var(--mw-risk)]"
                            : alertMeta.tone === "caution"
                            ? "bg-[var(--mw-caution-soft)] text-[var(--mw-caution)]"
                            : "bg-[var(--mw-growth-soft)] text-[var(--mw-growth)]"
                        }`}
                      >
                        {alertMeta.tone === "risk" ? (
                          <Bell className="h-3.5 w-3.5" />
                        ) : (
                          <Smartphone className="h-3.5 w-3.5" />
                        )}
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-[var(--mw-text)] truncate">
                          {alertMeta.sender}
                        </p>
                        <p className="text-[10px] font-mono-num text-[var(--mw-muted)]">
                          {alertMeta.channel} · {currentNode.timeframe}
                        </p>
                      </div>
                    </div>
                    <span className="text-[10px] font-mono-num text-[var(--mw-muted)] shrink-0">
                      {alertMeta.stamp}
                    </span>
                  </div>

                  <h2 className="mt-3 text-base font-medium text-[var(--mw-text)] leading-snug">
                    {currentNode.title}
                  </h2>
                  <p className="mt-1.5 text-xs leading-relaxed text-[var(--mw-text-soft)]">
                    {currentNode.situation}
                  </p>
                </div>

                {/* Action Replies */}
                <p className="mt-5 mb-2.5 text-[10px] font-mono-num uppercase tracking-[0.14em] text-[var(--mw-muted)]">
                  {currentNode.prompt}
                </p>

                <div className="space-y-2.5">
                  {currentNode.choices.map((choice, idx) => {
                    const isHovered = hoveredKey === choice.key;
                    const tagColor =
                      choice.tone === "positive"
                        ? "text-[var(--mw-growth)]"
                        : choice.tone === "risk"
                        ? "text-[var(--mw-risk)]"
                        : choice.tone === "caution"
                        ? "text-[var(--mw-caution)]"
                        : "text-[var(--mw-pulse-text)]";
                    const hoverBorder =
                      choice.tone === "positive"
                        ? "hover:border-[var(--mw-growth)]"
                        : choice.tone === "risk"
                        ? "hover:border-[var(--mw-risk)]"
                        : "hover:border-[var(--mw-pulse-text)]";

                    return (
                      <button
                        key={choice.key}
                        type="button"
                        disabled={submitting}
                        onMouseEnter={() => setHoveredKey(choice.key)}
                        onMouseLeave={() => setHoveredKey(null)}
                        onFocus={() => setHoveredKey(choice.key)}
                        onBlur={() => setHoveredKey(null)}
                        onClick={() => handleSelectChoice(choice.key, choice.label)}
                        className={`tactile-choice w-full rounded-xl border p-3.5 text-left cursor-pointer disabled:opacity-60 ${
                          isHovered
                            ? "border-[var(--mw-pulse-text)] bg-[var(--mw-card-elevated)]"
                            : "border-[var(--mw-border)] bg-[var(--mw-card)]/80"
                        } ${hoverBorder}`}
                      >
                        <div className="flex items-start gap-3">
                          <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-[var(--mw-border-strong)] bg-[var(--mw-card-elevated)] font-mono-num text-[10px] font-semibold text-[var(--mw-text)]">
                            {submitting ? (
                              <Loader2 className="h-3 w-3 animate-spin" />
                            ) : (
                              LETTER_KEYS[idx] ?? "•"
                            )}
                          </span>
                          <div className="flex-1 min-w-0">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className={`text-[10px] font-mono-num uppercase tracking-[0.1em] ${tagColor}`}>
                                {choice.tag}
                              </span>
                              {choice.tradeoffHint && (
                                <span className="text-[10px] font-mono-num text-[var(--mw-muted)]">
                                  {choice.tradeoffHint}
                                </span>
                              )}
                            </div>
                            <p className="mt-1 text-xs sm:text-[13px] font-medium text-[var(--mw-text)] leading-snug">
                              {choice.label}
                            </p>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center text-center py-10 space-y-4">
                <p className="font-display text-3xl text-[var(--mw-text)]">
                  Chapter complete.
                </p>
                <p className="text-xs leading-relaxed text-[var(--mw-muted)] max-w-xs">
                  Open your Split-Reality Debrief to scrub every month against the
                  optimal counterfactual path.
                </p>
                <div className="flex flex-wrap justify-center gap-2.5">
                  <Link
                    href={resultHref}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[var(--mw-cta-bg)] px-5 py-2.5 text-xs font-semibold text-[var(--mw-cta-ink)]"
                  >
                    Open Debrief
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                  <button
                    type="button"
                    onClick={handleRestart}
                    className="rounded-full border border-[var(--mw-border-strong)] px-4 py-2.5 text-xs font-medium text-[var(--mw-text)] cursor-pointer"
                  >
                    Replay
                  </button>
                </div>
              </div>
            )}

            {/* Always-Visible Example Rates Footnote */}
            <div className="mt-6 pt-4 border-t border-[var(--mw-border)] space-y-1.5">
              <div className="flex items-center justify-between text-[10px] font-mono-num uppercase tracking-[0.12em]">
                <span className="text-[var(--mw-muted)]">
                  {currentNode?.assumptionsHighlight ? "Step Assumption" : "Example Rates"}
                </span>
                <span className="text-[var(--mw-caution)]">Education Only</span>
              </div>
              {currentNode?.assumptionsHighlight ? (
                <p className="text-[11px] font-mono-num text-[var(--mw-text-soft)]">
                  {currentNode.assumptionsHighlight}
                </p>
              ) : (
                <dl className="space-y-1 text-[11px]">
                  {story.meta.assumptions.slice(0, 3).map((item) => (
                    <div key={item.label} className="flex justify-between gap-3">
                      <dt className="text-[var(--mw-muted)] truncate">{item.label}</dt>
                      <dd className="font-mono-num text-[var(--mw-text)] shrink-0">{item.value}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
