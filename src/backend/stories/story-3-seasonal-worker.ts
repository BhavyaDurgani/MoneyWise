import {
  calculateNetBalance,
  calculateSavingsGrowth,
  calculateSimpleInterest,
} from "@/backend/finance/calculations";
import type { StoryDefinition } from "./types";

export const storySeasonalWorker: StoryDefinition = {
  meta: {
    slug: "the-seasonal-worker",
    title: "The Seasonal Worker",
    subtitle: "Smoothing cashflow across boom months and lean seasons",
    description:
      "Earn irregular income across 4 months (₹25,000 → ₹8,000 → ₹18,000 → ₹5,000) while covering ₹10,000 monthly essential expenses without falling into debt.",
    category: "Variable Income & Planning",
    difficulty: "Intermediate",
    estimatedDuration: "6 mins",
    characterName: "Rohan",
    characterRole: "Seasonal Event & Tourism Technician",
    initialBalance: 0,
    initialSavings: 0,
    initialDebt: 0,
    initialSetupItems: [
      { label: "Month 1 Peak Income", amount: 25000, type: "income" },
      { label: "Month 2 Off-Season Income", amount: 8000, type: "income" },
      { label: "Month 3 Mid-Season Income", amount: 18000, type: "income" },
      { label: "Month 4 Lean Income", amount: 5000, type: "income" },
      { label: "Monthly Essential Expenses", amount: 10000, type: "expense" },
    ],
    learningObjectives: [
      "Budgeting around your lowest-income month rather than your highest",
      "Saving surplus during peak months to subsidize lean months",
      "Avoiding high-interest informal borrowing during seasonal dips",
      "Measuring net cashflow across an entire 4-month cycle",
    ],
    assumptions: [
      {
        label: "Monthly Essential Expenses",
        value: "₹10,000 / month",
        note: "Fixed housing, food, and utility baseline.",
      },
      {
        label: "Simulated Reserve Interest",
        value: "5.5% p.a. (liquid savings)",
        note: "Educational assumption for accessible emergency reserves.",
      },
      {
        label: "Simulated Informal Borrowing Rate",
        value: "24.0% p.a. simple interest",
        note: "Educational assumption for urgent short-term credit.",
      },
    ],
  },
  startNodeId: "sw-month1",
  totalSteps: 4,
  nodes: {
    "sw-month1": {
      id: "sw-month1",
      stepNumber: 1,
      title: "Month 1: Peak Season Windfall (₹25,000)",
      timeframe: "Month 1 · High Income",
      situation:
        "Festival events bring in ₹25,000 this month. After ₹10,000 in essential expenses, you have a ₹15,000 surplus — but off-season months are ahead.",
      prompt: "What will you do with your ₹15,000 peak-season surplus?",
      assumptionsHighlight: "Essential expenses: ₹10,000/month. Next month could be slow.",
      choices: [
        {
          key: "reserve-12000",
          label: "Lock ₹12,000 into a Seasonal Reserve, spend ₹3,000 on wants",
          summary: "Prepare for low-income months while enjoying a modest treat.",
          tag: "Forward-Looking",
          resolve: () => {
            const net = calculateNetBalance(25000, 10000, 0);
            const growth = calculateSavingsGrowth(0, 12000, 5.5, 1);
            return {
              nextNodeId: "sw-month2",
              financialImpact: net.netBalance - 12000 - 3000,
              savingsDelta: growth.finalBalance,
              interestDelta: growth.interestEarned,
              debtDelta: 0,
              scoreDelta: 30,
              immediateOutcome:
                "You reserved ₹12,000 for lean months and enjoyed ₹3,000 guilt-free.",
              longTermConsequence:
                "You enter Month 2 with a ₹12,000+ cushion ready to cover any shortfall.",
              explanation:
                "Treating peak-month surplus as future-month salary is the golden rule of irregular income.",
            };
          },
        },
        {
          key: "reserve-5000",
          label: "Save ₹5,000 and spend ₹10,000 on family gifts & upgrades",
          summary: "Save one-third of the surplus and enjoy the rest.",
          tag: "Moderate",
          resolve: () => {
            const growth = calculateSavingsGrowth(0, 5000, 5.5, 1);
            return {
              nextNodeId: "sw-month2",
              financialImpact: 0,
              savingsDelta: growth.finalBalance,
              interestDelta: growth.interestEarned,
              debtDelta: 0,
              scoreDelta: 15,
              immediateOutcome: "You saved ₹5,000 and spent ₹10,000 celebrating.",
              longTermConsequence:
                "Your reserve covers only a small dip, leaving less margin for a prolonged off-season.",
              explanation:
                "A ₹5,000 buffer helps, but seasonal workers often face multiple consecutive slow months.",
            };
          },
        },
        {
          key: "spend-entire-15000",
          label: "Spend all ₹15,000 assuming next month will be just as good",
          summary: "Upgrade your lifestyle to match your ₹25,000 peak month.",
          tag: "Risky",
          resolve: () => ({
            nextNodeId: "sw-month2",
            financialImpact: 0,
            savingsDelta: 0,
            interestDelta: 0,
            debtDelta: 0,
            scoreDelta: 0,
            immediateOutcome: "You spent the entire ₹15,000 surplus and saved ₹0.",
            longTermConsequence:
              "You enter Month 2 with zero reserve if bookings drop.",
            explanation:
              "Budgeting as if peak income is permanent creates an immediate cash crunch when demand slows.",
            isMistake: true,
            betterAlternative:
              "Save at least 60–80% of peak-month surplus to smooth out lean months.",
          }),
        },
      ],
    },
    "sw-month2": {
      id: "sw-month2",
      stepNumber: 2,
      title: "Month 2: Off-Season Dip (₹8,000 Income)",
      timeframe: "Month 2 · ₹2,000 Shortfall",
      situation:
        "Bookings drop sharply and you earn ₹8,000, while essential expenses remain ₹10,000. You face a ₹2,000 shortfall.",
      prompt: "How will you cover the ₹2,000 gap?",
      choices: [
        {
          key: "draw-seasonal-reserve",
          label: "Draw ₹2,000 from your Seasonal Reserve (or trim ₹2,000 expenses)",
          summary: "Bridge the dip without borrowing.",
          tag: "Debt-Free Bridge",
          resolve: (state) => {
            if (state.savings >= 2000) {
              return {
                nextNodeId: "sw-month3",
                financialImpact: 0,
                savingsDelta: -2000,
                interestDelta: 0,
                debtDelta: 0,
                scoreDelta: 25,
                immediateOutcome:
                  "Your Seasonal Reserve covered the ₹2,000 gap seamlessly.",
                longTermConsequence:
                  "You stayed 100% debt-free and avoided paying interest.",
                explanation:
                  "This is why you saved during Month 1: to keep essentials paid without borrowing.",
              };
            }
            return {
              nextNodeId: "sw-month3",
              financialImpact: 0,
              savingsDelta: 0,
              interestDelta: 0,
              debtDelta: 0,
              scoreDelta: 15,
              immediateOutcome:
                "With no reserve, you had to aggressively cut ₹2,000 of essentials/food budget.",
              longTermConsequence:
                "You avoided debt this time, though at the cost of tight living.",
              explanation:
                "Without savings, even a small ₹2,000 dip forces uncomfortable cutbacks.",
            };
          },
        },
        {
          key: "borrow-short-term",
          label: "Borrow ₹2,000 at 24% p.a. simulated interest for 3 months",
          summary: "Cover the gap with quick credit.",
          tag: "Costly Credit",
          resolve: () => {
            const si = calculateSimpleInterest(2000, 24, 0.25);
            return {
              nextNodeId: "sw-month3",
              financialImpact: 0,
              savingsDelta: 0,
              interestDelta: -si.interest,
              debtDelta: si.totalAmount,
              scoreDelta: 0,
              immediateOutcome: `You borrowed ₹2,000, creating a ₹${si.totalAmount.toLocaleString("en-IN")} repayment obligation.`,
              longTermConsequence:
                "Next month's income will now be reduced by debt repayment plus interest.",
              explanation:
                "Borrowing to cover routine living expenses creates a recurring drag on future months.",
              isMistake: true,
              betterAlternative:
                "Draw from peak-month reserves instead of paying 24% p.a. for routine bills.",
            };
          },
        },
      ],
    },
    "sw-month3": {
      id: "sw-month3",
      stepNumber: 3,
      title: "Month 3: Recovery Month (₹18,000 Income)",
      timeframe: "Month 3 · ₹8,000 Surplus",
      situation:
        "Work picks up again and you earn ₹18,000 against ₹10,000 essentials (₹8,000 surplus). Month 4 is historically the slowest month of the year.",
      prompt: "How will you allocate Month 3's ₹8,000 surplus?",
      choices: [
        {
          key: "clear-debt-save-rest",
          label: "Clear any debt first and reserve ₹6,000 for Month 4",
          summary: "Protect yourself ahead of the slowest month.",
          tag: "Prepared",
          resolve: (state) => {
            const debtPaid = Math.min(state.debt, 8000);
            const remaining = 8000 - debtPaid;
            const toSave = Math.min(6000, remaining);
            const growth = calculateSavingsGrowth(state.savings, toSave, 5.5, 1);
            const interestDelta = Math.max(0, growth.finalBalance - state.savings - toSave);
            return {
              nextNodeId: "sw-month4",
              financialImpact: remaining - toSave,
              savingsDelta: toSave + interestDelta,
              interestDelta,
              debtDelta: -debtPaid,
              scoreDelta: 25,
              immediateOutcome:
                debtPaid > 0
                  ? `You cleared ₹${debtPaid.toLocaleString("en-IN")} debt and reserved ₹${toSave.toLocaleString("en-IN")}.`
                  : `You added ₹${toSave.toLocaleString("en-IN")} to your Seasonal Reserve.`,
              longTermConsequence:
                "You enter the leanest month of the year with strong protection.",
              explanation:
                "Using recovery months to replenish reserves breaks the boom-and-bust stress cycle.",
            };
          },
        },
        {
          key: "spend-recovery-surplus",
          label: "Spend ₹6,000 on leisure and save only ₹2,000",
          summary: "Enjoy the rebound without preparing for Month 4.",
          tag: "Under-Prepared",
          resolve: (state) => {
            const growth = calculateSavingsGrowth(state.savings, 2000, 5.5, 1);
            const interestDelta = Math.max(0, growth.finalBalance - state.savings - 2000);
            return {
              nextNodeId: "sw-month4",
              financialImpact: 0,
              savingsDelta: 2000 + interestDelta,
              interestDelta,
              debtDelta: 0,
              scoreDelta: 8,
              immediateOutcome: "You saved ₹2,000 and spent ₹6,000.",
              longTermConsequence:
                "Month 4's low income could exceed your available reserve.",
              explanation:
                "Under-saving during good months leaves you exposed when the next dip arrives.",
            };
          },
        },
      ],
    },
    "sw-month4": {
      id: "sw-month4",
      stepNumber: 4,
      title: "Month 4: Deep Off-Season (₹5,000 Income)",
      timeframe: "Month 4 · ₹5,000 Shortfall",
      situation:
        "Income drops to ₹5,000 while ₹10,000 in essential bills are due — a ₹5,000 gap.",
      prompt: "How do you survive Month 4?",
      choices: [
        {
          key: "use-reserve-bridge",
          label: "Use your Seasonal Reserve to cover the ₹5,000 gap",
          summary: "Rely on the buffer built in Months 1 and 3.",
          tag: "Stabilized",
          resolve: (state) => {
            if (state.savings >= 5000) {
              return {
                nextNodeId: null,
                financialImpact: 0,
                savingsDelta: -5000,
                interestDelta: 0,
                debtDelta: 0,
                scoreDelta: 25,
                immediateOutcome:
                  "Your Seasonal Reserve covered the full ₹5,000 gap without any borrowing.",
                longTermConsequence:
                  "Across all 4 months, your essential needs were met smoothly despite 5x income swings.",
                explanation:
                  "Income smoothing turns volatile earnings into a steady, predictable lifestyle.",
              };
            }
            const shortfall = 5000 - state.savings;
            const si = calculateSimpleInterest(shortfall, 24, 0.5);
            return {
              nextNodeId: null,
              financialImpact: 0,
              savingsDelta: -state.savings,
              interestDelta: -si.interest,
              debtDelta: si.totalAmount,
              scoreDelta: 5,
              immediateOutcome: `Your reserve only covered ₹${state.savings.toLocaleString("en-IN")}; you had to borrow ₹${shortfall.toLocaleString("en-IN")} at 24% p.a.`,
              longTermConsequence: `You end the 4-month cycle with ₹${(state.debt + si.totalAmount).toLocaleString("en-IN")} in debt.`,
              explanation:
                "Insufficient peak-month savings forced expensive borrowing during the leanest month.",
              isMistake: true,
              betterAlternative:
                "Reserving ₹12,000 in Month 1 and ₹6,000 in Month 3 completely eliminates Month 4 borrowing.",
            };
          },
        },
        {
          key: "borrow-month4",
          label: "Borrow ₹5,000 at 24% p.a. for 6 months",
          summary: "Keep any remaining cash and finance the shortfall.",
          tag: "Debt Burden",
          resolve: () => {
            const si = calculateSimpleInterest(5000, 24, 0.5);
            return {
              nextNodeId: null,
              financialImpact: 0,
              savingsDelta: 0,
              interestDelta: -si.interest,
              debtDelta: si.totalAmount,
              scoreDelta: 0,
              immediateOutcome: `You borrowed ₹5,000, adding ₹${si.interest.toLocaleString("en-IN")} in interest.`,
              longTermConsequence:
                "You enter the next season carrying debt repayments.",
              explanation:
                "Using high-cost credit for recurring expenses reduces future net income.",
              isMistake: true,
              betterAlternative:
                "Use your own reserve first before paying 24% p.a. interest.",
            };
          },
        },
      ],
    },
  },
  buildEndingReport: (state) => {
    if (state.debt === 0 && state.score >= 80) {
      return {
        outcomeTitle: "Master of Income Smoothing",
        outcomeBadge: "Stable Through Volatility",
        summary:
          "Despite income swinging from ₹25,000 down to ₹5,000, you funded every month's essentials without a single rupee of debt.",
        lessonsLearned: [
          "Base your monthly lifestyle on your baseline needs (₹10,000), not peak income (₹25,000).",
          "Peak-season surpluses are meant to pre-fund off-season months.",
          "Liquid reserves eliminate the need for 24% p.a. emergency borrowing.",
        ],
        keyTakeaway:
          "With irregular income, your savings account is your personal payroll department.",
      };
    }
    return {
      outcomeTitle: "Volatile Cashflow Lesson",
      outcomeBadge: "Buffer Needs Strengthening",
      summary:
        "You experienced how quickly low-income months create shortfalls when peak-month surpluses are not reserved.",
      lessonsLearned: [
        "Total 4-month income (₹56,000) exceeded total 4-month essentials (₹40,000) by ₹16,000 — timing made all the difference.",
        "Saving during ₹25,000 and ₹18,000 months prevents debt during ₹8,000 and ₹5,000 months.",
      ],
      keyTakeaway:
        "Even when total seasonal income exceeds expenses, poor cashflow timing causes debt unless you save in peak months.",
    };
  },
};
