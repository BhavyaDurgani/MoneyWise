export interface FinancialAssumption {
  label: string;
  value: string;
  note: string;
}

export type LedgerEntryType =
  | "income"
  | "expense"
  | "saving"
  | "debt"
  | "repayment"
  | "interest"
  | "penalty"
  | "inflation";

export interface LedgerEntry {
  step: number;
  period: string;
  label: string;
  type: LedgerEntryType;
  amount: number; // signed impact on net cash or informative amount for inflation
  note?: string;
}

export interface TimelinePoint {
  step: number;
  label: string;
  balance: number; // Cash in hand / checking (NOT including savings)
  savings: number; // Dedicated reserve / interest-bearing savings
  debt: number; // Total outstanding debt
  netWorth: number; // balance + savings - debt
}

export interface StorySimulationState {
  balance: number;
  savings: number;
  interest: number; // cumulative positive = earned, negative = paid/owed
  debt: number;
  score: number;
  flags: Record<string, boolean | number | string>;
  timeline: TimelinePoint[];
  ledger: LedgerEntry[];
  totalInterestEarned: number;
  totalInterestPaid: number;
  totalPenaltiesPaid: number;
  totalInflationLoss: number;
}

export interface ChoiceResolution {
  nextNodeId: string | null;
  financialImpact: number; // net change to liquid balance (checking/cash)
  savingsDelta: number; // net change to dedicated savings bucket
  interestDelta: number; // + for earned, - for paid/owed
  debtDelta: number; // + for debt added, - for debt repaid
  scoreDelta: number;
  immediateOutcome: string;
  longTermConsequence: string;
  explanation: string;
  formula?: {
    title: string;
    expression: string;
    result: string;
  };
  ledgerEntries?: Omit<LedgerEntry, "step">[];
  penaltyAdded?: number;
  inflationLossAdded?: number;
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
  tone?: "positive" | "neutral" | "caution" | "risk";
  tradeoffHint?: string;
  resolve: (state: StorySimulationState) => ChoiceResolution;
}

export interface StoryNodeVisual {
  kind: "salary-split" | "emergency-bar" | "seasonal-wave" | "inflation-vs-emi" | "debt-snowball";
  activeMonth?: number;
  highlightAmount?: number;
  note?: string;
}

export interface StoryNode {
  id: string;
  stepNumber: number;
  title: string;
  timeframe: string;
  situation: string;
  prompt: string;
  assumptionsHighlight?: string;
  visual?: StoryNodeVisual;
  choices: StoryChoice[];
}

export interface StoryMetadata {
  slug: string;
  chapterCode: string; // "CH.01"
  title: string;
  subtitle: string;
  description: string;
  category: string;
  difficulty: "Beginner" | "Intermediate" | "Advanced";
  estimatedDuration: string;
  characterName: string;
  characterRole: string;
  coreConcepts: Array<"Surplus" | "Interest" | "Emergency" | "Default" | "Seasonal Dips" | "Inflation" | "EMI">;
  initialBalance: number;
  initialSavings: number;
  initialDebt: number;
  initialSetupItems: Array<{ label: string; amount: number; type: "income" | "expense" | "asset" }>;
  learningObjectives: string[];
  assumptions: FinancialAssumption[];
}

export interface OptimalPathResult {
  state: StorySimulationState;
  path: Array<{ step: number; nodeId: string; choiceKey: string; choiceLabel: string }>;
  netWorth: number;
  score: number;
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
