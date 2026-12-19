import { storyMonthlySalary } from "./story-1-monthly-salary";
import { storyUnexpectedEmergency } from "./story-2-unexpected-emergency";
import { storySeasonalWorker } from "./story-3-seasonal-worker";
import { storyBuyNowSaveLater } from "./story-4-buy-now-save-later";
import type {
  ChoiceResolution,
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
  return {
    balance: story.meta.initialBalance,
    savings: story.meta.initialSavings,
    interest: 0,
    debt: story.meta.initialDebt,
    score: 20,
    flags: {},
    timeline: [
      {
        step: 0,
        label: "Start",
        balance: story.meta.initialBalance,
        savings: story.meta.initialSavings,
        debt: story.meta.initialDebt,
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
    timeline: [
      ...currentState.timeline,
      {
        step: node.stepNumber,
        label: `Step ${node.stepNumber}`,
        balance: nextBalance,
        savings: nextSavings,
        debt: nextDebt,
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

export * from "./types";
