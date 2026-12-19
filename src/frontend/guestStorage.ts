import type {
  ChoiceResolution,
  LedgerEntry,
  OptimalPathResult,
  StorySimulationState,
} from "@/backend/stories/types";

export interface StoredDecisionRecord {
  id: string;
  stepNumber: number;
  nodeId: string;
  decisionKey: string;
  decisionLabel: string;
  financialImpact: number;
  resultingBalance: number;
  explanation: string;
  formula?: ChoiceResolution["formula"];
  isMistake: boolean;
  betterAlternative?: string | null;
  immediateOutcome: string;
  longTermConsequence: string;
  createdAt: string;
}

export interface GuestStoryRun {
  sessionId: string;
  storySlug: string;
  status: "in_progress" | "completed";
  currentNodeId: string;
  stepIndex: number;
  state: StorySimulationState;
  decisions: StoredDecisionRecord[];
  startedAt: string;
  updatedAt: string;
  endingReport?: {
    outcomeTitle: string;
    outcomeBadge: string;
    summary: string;
    lessonsLearned: string[];
    keyTakeaway: string;
  };
  optimal?: {
    score: number;
    netWorth: number;
    timeline: StorySimulationState["timeline"];
    path: OptimalPathResult["path"];
  };
}

interface GuestStore {
  activeRuns: Record<string, GuestStoryRun>;
  completedRuns: GuestStoryRun[];
}

const STORAGE_KEY = "moneywise_guest_ledger_v1";
const listeners = new Set<() => void>();

export function subscribeGuestStore(listener: () => void): () => void {
  listeners.add(listener);
  if (typeof window !== "undefined") {
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) listener();
    };
    window.addEventListener("storage", onStorage);
    return () => {
      listeners.delete(listener);
      window.removeEventListener("storage", onStorage);
    };
  }
  return () => {
    listeners.delete(listener);
  };
}

export function getGuestStoreRawSnapshot(): string {
  if (typeof window === "undefined") return "";
  try {
    return window.localStorage.getItem(STORAGE_KEY) ?? "";
  } catch {
    return "";
  }
}

export function getGuestServerRawSnapshot(): string {
  return "";
}

export function createGuestId(prefix: string): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${prefix}_${crypto.randomUUID()}`;
  }
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

function emitStoreChange(): void {
  for (const listener of listeners) listener();
}

function emptyStore(): GuestStore {
  return { activeRuns: {}, completedRuns: [] };
}

export function readGuestStore(): GuestStore {
  if (typeof window === "undefined") return emptyStore();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return emptyStore();
    const parsed = JSON.parse(raw) as Partial<GuestStore>;
    return {
      activeRuns: parsed.activeRuns ?? {},
      completedRuns: Array.isArray(parsed.completedRuns) ? parsed.completedRuns : [],
    };
  } catch {
    return emptyStore();
  }
}

export function writeGuestStore(store: GuestStore): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    emitStoreChange();
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function saveGuestActiveRun(run: GuestStoryRun): void {
  const store = readGuestStore();
  if (run.status === "completed") {
    delete store.activeRuns[run.storySlug];
    store.completedRuns = [
      run,
      ...store.completedRuns.filter((r) => r.sessionId !== run.sessionId),
    ].slice(0, 40);
  } else {
    store.activeRuns[run.storySlug] = run;
  }
  writeGuestStore(store);
}

export function getGuestActiveRun(slug: string): GuestStoryRun | null {
  const store = readGuestStore();
  return store.activeRuns[slug] ?? null;
}

export function clearGuestActiveRun(slug: string): void {
  const store = readGuestStore();
  delete store.activeRuns[slug];
  writeGuestStore(store);
}

export function getGuestCompletedRun(slug: string, sessionId?: string | null): GuestStoryRun | null {
  const store = readGuestStore();
  if (sessionId) {
    return (
      store.completedRuns.find(
        (r) => r.sessionId === sessionId && r.storySlug === slug
      ) ?? null
    );
  }
  return store.completedRuns.find((r) => r.storySlug === slug) ?? null;
}

export function getGuestSummaryBySlug(): {
  completedSlugs: string[];
  inProgressSlugs: string[];
  bestScoreBySlug: Record<string, number>;
} {
  const store = readGuestStore();
  const completedSet = new Set<string>();
  const bestScoreBySlug: Record<string, number> = {};
  for (const run of store.completedRuns) {
    completedSet.add(run.storySlug);
    const prev = bestScoreBySlug[run.storySlug] ?? 0;
    if (run.state.score > prev) bestScoreBySlug[run.storySlug] = run.state.score;
  }
  return {
    completedSlugs: Array.from(completedSet),
    inProgressSlugs: Object.keys(store.activeRuns),
    bestScoreBySlug,
  };
}

export type { LedgerEntry };
