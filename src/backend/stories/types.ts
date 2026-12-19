export interface FinancialAssumption {
  label: string;
  value: string;
  note: string;
}

export interface StorySimulationState {
  balance: number;
  savings: number;
  interest: number; // positive = earned, negative = paid/owed
  debt: number;
  score: number;
  flags: Record<string, boolean | number | string>;
  timeline: Array<{
    step: number;
    label: string;
    balance: number;
    savings: number;
    debt: number;
  }>;
}

export interface ChoiceResolution {
  nextNodeId: string | null;
  financialImpact: number; // net change to liquid balance
  savingsDelta: number;
  interestDelta: number; // + for earned, - for paid
  debtDelta: number;
  scoreDelta: number;
  immediateOutcome: string;
  longTermConsequence: string;
  explanation: string;
  isMistake?: boolean;
  betterAlternative?: string;
  updatedFlags?: Record<string, boolean | number | string>;
  impactBreakdown?: Record<string, string | number>;
}

export interface StoryChoice {
  key: string;
  label: string;
  summary: string;
  tag: string;
  resolve: (state: StorySimulationState) => ChoiceResolution;
}

export interface StoryNode {
  id: string;
  stepNumber: number;
  title: string;
  timeframe: string;
  situation: string;
  prompt: string;
  assumptionsHighlight?: string;
  choices: StoryChoice[];
}

export interface StoryMetadata {
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  category: string;
  difficulty: "Beginner" | "Intermediate" | "Advanced";
  estimatedDuration: string;
  characterName: string;
  characterRole: string;
  initialBalance: number;
  initialSavings: number;
  initialDebt: number;
  initialSetupItems: Array<{ label: string; amount: number; type: "income" | "expense" | "asset" }>;
  learningObjectives: string[];
  assumptions: FinancialAssumption[];
}

export interface StoryDefinition {
  meta: StoryMetadata;
  startNodeId: string;
  totalSteps: number;
  nodes: Record<string, StoryNode>;
  buildEndingReport: (state: StorySimulationState, decisionsCount: number) => {
    outcomeTitle: string;
    outcomeBadge: string;
    summary: string;
    lessonsLearned: string[];
    keyTakeaway: string;
  };
}
