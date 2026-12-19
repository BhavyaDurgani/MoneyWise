import { storyMonthlySalary } from "./story-1-monthly-salary";
import { storyUnexpectedEmergency } from "./story-2-unexpected-emergency";
import { storySeasonalWorker } from "./story-3-seasonal-worker";
import { storyBuyNowSaveLater } from "./story-4-buy-now-save-later";
import type {
  ChoiceResolution,
  LedgerEntry,
  OptimalPathResult,
  StoryDefinition,
  StorySimulationState,
} from "./types";

export const ALL_STORIES: StoryDefinition[] = [
  storyMonthlySalary,
  storyUnexpectedEmergency,
  storySeasonalWorker,
  storyBuyNowSaveLater,
];

export const STORIES_BY_SLUG: Record<string, StoryDefinition> = Object.fromEntries(
  ALL_STORIES.map((story) => [story.meta.slug, story])
);

export function getStoryBySlug(slug: string): StoryDefinition | undefined {
  return STORIES_BY_SLUG[slug];
}

export function createInitialStoryState(story: StoryDefinition): StorySimulationState {
  const initialNetWorth =
    story.meta.initialBalance + story.meta.initialSavings - story.meta.initialDebt;

  const initialLedger: LedgerEntry[] = [];
  if (story.meta.initialBalance > 0) {
    initialLedger.push({
      step: 0,
      period: "START",
      label: "Opening cash in hand",
      type: "income",
      amount: story.meta.initialBalance,
    });
  }
  if (story.meta.initialSavings > 0) {
    initialLedger.push({
      step: 0,
      period: "START",
      label: "Opening savings reserve",
      type: "saving",
      amount: story.meta.initialSavings,
    });
  }

  return {
    balance: story.meta.initialBalance,
    savings: story.meta.initialSavings,
    interest: 0,
    debt: story.meta.initialDebt,
    score: 20,
    flags: {},
    totalInterestEarned: 0,
    totalInterestPaid: 0,
    totalPenaltiesPaid: 0,
    totalInflationLoss: 0,
    ledger: initialLedger,
    timeline: [
      {
        step: 0,
        label: "Start",
        balance: story.meta.initialBalance,
        savings: story.meta.initialSavings,
        debt: story.meta.initialDebt,
        netWorth: initialNetWorth,
      },
    ],
  };
}

export function applyStoryChoice(
  story: StoryDefinition,
  currentNodeId: string,
  choiceKey: string,
  currentState: StorySimulationState
): {
  resolution: ChoiceResolution;
  nextState: StorySimulationState;
  choiceLabel: string;
  stepNumber: number;
} {
  const node = story.nodes[currentNodeId];
  if (!node) {
    throw new Error(`Invalid story node "${currentNodeId}" for story "${story.meta.slug}".`);
  }

  const choice = node.choices.find((c) => c.key === choiceKey);
  if (!choice) {
    throw new Error(`Invalid choice "${choiceKey}" for node "${currentNodeId}".`);
  }

  const resolution = choice.resolve(currentState);
  const nextBalance = Math.round(currentState.balance + resolution.financialImpact);
  const nextSavings = Math.max(0, Math.round(currentState.savings + resolution.savingsDelta));
  const nextInterest = Math.round(currentState.interest + resolution.interestDelta);
  const nextDebt = Math.max(0, Math.round(currentState.debt + resolution.debtDelta));
  const nextScore = Math.max(0, Math.min(100, currentState.score + resolution.scoreDelta));
  const nextNetWorth = nextBalance + nextSavings - nextDebt;

  const earnedDelta = resolution.interestDelta > 0 ? Math.round(resolution.interestDelta) : 0;
  const paidDelta = resolution.interestDelta < 0 ? Math.round(Math.abs(resolution.interestDelta)) : 0;
  const penaltyDelta = Math.max(0, Math.round(resolution.penaltyAdded ?? 0));
  const inflationDelta = Math.max(0, Math.round(resolution.inflationLossAdded ?? 0));

  const newLedgerEntries: LedgerEntry[] = (resolution.ledgerEntries ?? []).map((entry) => ({
    ...entry,
    step: node.stepNumber,
  }));

  const prevLedger = Array.isArray(currentState.ledger) ? currentState.ledger : [];
  const prevEarned = Number.isFinite(currentState.totalInterestEarned)
    ? currentState.totalInterestEarned
    : 0;
  const prevPaid = Number.isFinite(currentState.totalInterestPaid)
    ? currentState.totalInterestPaid
    : 0;
  const prevPenalties = Number.isFinite(currentState.totalPenaltiesPaid)
    ? currentState.totalPenaltiesPaid
    : 0;
  const prevInflation = Number.isFinite(currentState.totalInflationLoss)
    ? currentState.totalInflationLoss
    : 0;

  const nextState: StorySimulationState = {
    balance: nextBalance,
    savings: nextSavings,
    interest: nextInterest,
    debt: nextDebt,
    score: nextScore,
    flags: {
      ...currentState.flags,
      ...(resolution.updatedFlags ?? {}),
    },
    totalInterestEarned: prevEarned + earnedDelta,
    totalInterestPaid: prevPaid + Math.max(0, paidDelta - penaltyDelta),
    totalPenaltiesPaid: prevPenalties + penaltyDelta,
    totalInflationLoss: prevInflation + inflationDelta,
    ledger: [...prevLedger, ...newLedgerEntries],
    timeline: [
      ...currentState.timeline,
      {
        step: node.stepNumber,
        label: `Step ${node.stepNumber}`,
        balance: nextBalance,
        savings: nextSavings,
        debt: nextDebt,
        netWorth: nextNetWorth,
      },
    ],
  };

  return {
    resolution,
    nextState,
    choiceLabel: choice.label,
    stepNumber: node.stepNumber,
  };
}

/**
 * Exhaustively explores the small deterministic story DAG to find the
 * highest net-worth (tie-broken by score) learning path for counterfactual comparison.
 */
export function computeOptimalPath(story: StoryDefinition): OptimalPathResult {
  let best: OptimalPathResult | null = null;

  function dfs(
    nodeId: string,
    state: StorySimulationState,
    path: OptimalPathResult["path"],
    depth: number
  ) {
    if (depth > 8) return;
    const node = story.nodes[nodeId];
    if (!node) return;

    for (const choice of node.choices) {
      const { resolution, nextState, choiceLabel, stepNumber } = applyStoryChoice(
        story,
        nodeId,
        choice.key,
        state
      );
      const nextPath = [...path, { step: stepNumber, nodeId, choiceKey: choice.key, choiceLabel }];

      if (resolution.nextNodeId === null) {
        const netWorth = nextState.balance + nextState.savings - nextState.debt;
        if (
          !best ||
          nextState.score > best.score ||
          (nextState.score === best.score && netWorth > best.netWorth)
        ) {
          best = { state: nextState, path: nextPath, netWorth, score: nextState.score };
        }
      } else {
        dfs(resolution.nextNodeId, nextState, nextPath, depth + 1);
      }
    }
  }

  dfs(story.startNodeId, createInitialStoryState(story), [], 0);
  if (!best) {
    const initial = createInitialStoryState(story);
    return { state: initial, path: [], netWorth: initial.balance + initial.savings - initial.debt, score: initial.score };
  }
  return best;
}

export * from "./types";
