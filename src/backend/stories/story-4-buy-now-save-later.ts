import {
  calculateInflationImpact,
  calculateLoanEmi,
  calculateSavingsGrowth,
} from "@/backend/finance/calculations";
import type { StoryDefinition } from "./types";

export const storyBuyNowSaveLater: StoryDefinition = {
  meta: {
    slug: "buy-now-or-save-later",
    title: "Buy Now or Save Later",
    subtitle: "Comparing EMI loans, inflation, and delayed gratification on a ₹40,000 laptop",
    description:
      "You want a ₹40,000 laptop for upskilling. Compare buying immediately on an 18% p.a. loan, saving for 10 months, choosing a ₹26,000 alternative, or delaying while inflation runs at 6% p.a.",
    category: "Inflation, Interest & Choices",
    difficulty: "Advanced",
    estimatedDuration: "6 mins",
    characterName: "Ananya",
    characterRole: "College Senior & Part-Time Intern",
    initialBalance: 8000,
    initialSavings: 8000,
    initialDebt: 0,
    initialSetupItems: [
      { label: "Target Laptop Price Today", amount: 40000, type: "expense" },
      { label: "Current Savings", amount: 8000, type: "asset" },
      { label: "Monthly Saving Capacity", amount: 4000, type: "income" },
    ],
    learningObjectives: [
      "Calculating Future Cost = Current Cost × (1 + Inflation Rate)^Years",
      "Distinguishing nominal money value from real purchasing power",
      "Comparing loan interest cost (18% p.a.) vs inflation (6% p.a.)",
      "Evaluating lower-cost functional alternatives vs delayed gratification",
    ],
    assumptions: [
      {
        label: "Simulated Inflation Rate",
        value: "6.0% p.a.",
        note: "Educational assumption: Future Cost = Current Cost × (1 + 0.06)^Years.",
      },
      {
        label: "Simulated Laptop Loan Rate",
        value: "18.0% p.a. for 12 months",
        note: "Educational assumption for consumer durable financing.",
      },
      {
        label: "Simulated Savings Return",
        value: "7.0% p.a. (compounded monthly)",
        note: "Educational assumption for disciplined goal savings.",
      },
    ],
  },
  startNodeId: "bn-goal",
  totalSteps: 3,
  nodes: {
    "bn-goal": {
      id: "bn-goal",
      stepNumber: 1,
      title: "The ₹40,000 Laptop Decision",
      timeframe: "Month 0 · Purchase Decision",
      situation:
        "You have ₹8,000 saved and can set aside ₹4,000/month. The laptop you want costs ₹40,000 today. Under our educational assumption, consumer prices rise at 6% p.a. inflation.",
      prompt: "Which path will you choose to acquire a laptop?",
      assumptionsHighlight:
        "Loan: 18% p.a. (12 mos) | Savings: 7% p.a. | Inflation: 6% p.a.",
      choices: [
        {
          key: "buy-now-loan",
          label: "Buy now with ₹8,000 down + ₹32,000 loan (18% p.a., 12 months)",
          summary: "Get the ₹40,000 laptop today and pay monthly EMIs.",
          tag: "Immediate Loan",
          resolve: () => {
            const emi = calculateLoanEmi(32000, 18, 12);
            return {
              nextNodeId: "bn-midyear-inflation",
              financialImpact: -8000,
              savingsDelta: -8000,
              interestDelta: -emi.totalInterest,
              debtDelta: emi.totalRepayment,
              scoreDelta: 10,
              immediateOutcome: `You paid ₹8,000 down and took a ₹32,000 loan. Monthly EMI: ₹${emi.monthlyEmi.toLocaleString("en-IN")}.`,
              longTermConsequence: `Total loan repayment is ₹${emi.totalRepayment.toLocaleString("en-IN")} — costing ₹${emi.totalInterest.toLocaleString("en-IN")} in extra interest (total laptop cost: ₹${(8000 + emi.totalRepayment).toLocaleString("en-IN")}).`,
              explanation:
                "Borrowing at 18% p.a. costs far more than 6% p.a. inflation, though you get immediate use.",
              isMistake: true,
              betterAlternative:
                "If you can wait 8–10 months or buy a ₹26,000 model, you avoid ₹3,200+ in interest.",
              updatedFlags: { path: "loan", monthlyEmi: emi.monthlyEmi },
            };
          },
        },
        {
          key: "save-10-months",
          label: "Wait & save ₹4,000/month for 9 months at 7% p.a. simulated return",
          summary: "Delay the purchase and earn interest while prices inflate at 6% p.a.",
          tag: "Save & Wait",
          resolve: () => {
            const savings = calculateSavingsGrowth(8000, 4000, 7, 9);
            const inflated = calculateInflationImpact(40000, 6, 0.75);
            return {
              nextNodeId: "bn-midyear-inflation",
              financialImpact: 0,
              savingsDelta: savings.finalBalance - 8000,
              interestDelta: savings.interestEarned,
              debtDelta: 0,
              scoreDelta: 30,
              immediateOutcome: `After 9 months of saving ₹4,000/month, your fund grew to ₹${savings.finalBalance.toLocaleString("en-IN")} (including ₹${savings.interestEarned.toLocaleString("en-IN")} interest).`,
              longTermConsequence: `At 6% p.a. inflation, the laptop's future price is ₹${inflated.futurePrice.toLocaleString("en-IN")} — your savings beat inflation and you buy debt-free!`,
              explanation:
                "Because your 7% p.a. savings rate plus monthly deposits outpaced 6% p.a. inflation, your real purchasing power increased.",
              updatedFlags: {
                path: "save",
                inflatedPrice: inflated.futurePrice,
                savedTotal: savings.finalBalance,
              },
            };
          },
        },
        {
          key: "buy-budget-alternative",
          label: "Buy a ₹26,000 refurbished/budget laptop in 5 months (no loan)",
          summary: "Lower your target cost by ₹14,000 and save for 5 months.",
          tag: "Value Choice",
          resolve: () => {
            const savings = calculateSavingsGrowth(8000, 4000, 7, 5);
            const inflatedBudget = calculateInflationImpact(26000, 6, 5 / 12);
            return {
              nextNodeId: "bn-midyear-inflation",
              financialImpact: 0,
              savingsDelta: savings.finalBalance - 8000,
              interestDelta: savings.interestEarned,
              debtDelta: 0,
              scoreDelta: 30,
              immediateOutcome: `In 5 months you saved ₹${savings.finalBalance.toLocaleString("en-IN")} and bought a ₹${inflatedBudget.futurePrice.toLocaleString("en-IN")} laptop outright.`,
              longTermConsequence:
                "You stayed 100% debt-free and kept surplus cash for future goals.",
              explanation:
                "Choosing a fit-for-purpose alternative cuts both waiting time and inflation exposure.",
              updatedFlags: {
                path: "budget",
                inflatedPrice: inflatedBudget.futurePrice,
              },
            };
          },
        },
      ],
    },
    "bn-midyear-inflation": {
      id: "bn-midyear-inflation",
      stepNumber: 2,
      title: "Understanding Purchasing Power & Inflation",
      timeframe: "Year 1–2 · Inflation Check",
      situation:
        "Suppose someone kept ₹40,000 idle in cash (0% return) for 2 years while inflation stayed at 6% p.a. Using Future Cost = ₹40,000 × (1 + 0.06)², the laptop would cost ₹44,944.",
      prompt: "How will you protect your remaining cash from losing purchasing power?",
      assumptionsHighlight: "2-year inflation at 6% p.a.: ₹40,000 → ₹44,944.",
      choices: [
        {
          key: "invest-above-inflation",
          label: "Keep surplus in an interest-bearing account (7% p.a.) rather than idle cash",
          summary: "Ensure your money grows faster than 6% p.a. inflation.",
          tag: "Beats Inflation",
          resolve: (state) => {
            const base = Math.max(4000, state.savings);
            const growth = calculateSavingsGrowth(base, 0, 7, 12);
            const interestDelta = Math.max(0, growth.finalBalance - base);
            return {
              nextNodeId: "bn-final-outcome",
              financialImpact: 0,
              savingsDelta: interestDelta,
              interestDelta,
              debtDelta: 0,
              scoreDelta: 25,
              immediateOutcome: `Your money earned ₹${interestDelta.toLocaleString("en-IN")} over 12 months at 7% p.a.`,
              longTermConsequence:
                "Earning 7% p.a. against 6% p.a. inflation preserves your real purchasing power.",
              explanation:
                "Nominal rupees stay the same in a drawer, but real purchasing power shrinks unless your return beats inflation.",
            };
          },
        },
        {
          key: "hold-idle-cash",
          label: "Keep ₹20,000 in idle cash (0% return) for convenience",
          summary: "Avoid moving money into interest-bearing savings.",
          tag: "Inflation Drag",
          resolve: () => {
            const inf = calculateInflationImpact(20000, 6, 2);
            return {
              nextNodeId: "bn-final-outcome",
              financialImpact: 0,
              savingsDelta: 0,
              interestDelta: 0,
              debtDelta: 0,
              scoreDelta: 5,
              immediateOutcome: `Your ₹20,000 still shows ₹20,000 nominally, but in 2 years its purchasing power drops to ₹${inf.purchasingPowerOfCurrentAmount.toLocaleString("en-IN")}.`,
              longTermConsequence:
                "Inflation silently erodes idle cash every year.",
              explanation:
                "Nominal value is the number on the note; purchasing power is what that note can actually buy.",
              isMistake: true,
              betterAlternative:
                "Park emergency and goal funds in accounts that earn at or above inflation.",
            };
          },
        },
      ],
    },
    "bn-final-outcome": {
      id: "bn-final-outcome",
      stepNumber: 3,
      title: "Completing Your Purchase Strategy",
      timeframe: "Cycle Complete · Settlement",
      situation:
        "You have reached the end of the laptop purchase cycle. Let's settle your final balance and review total cost.",
      prompt: "Confirm your final financial wrap-up:",
      choices: [
        {
          key: "complete-settlement",
          label: "Finalize purchase / clear remaining EMI and review net outcome",
          summary: "Calculate your total net wealth impact.",
          tag: "Final Summary",
          resolve: (state) => {
            const path = state.flags.path;
            if (path === "loan") {
              return {
                nextNodeId: null,
                financialImpact: -Math.min(state.balance, 4000),
                savingsDelta: 0,
                interestDelta: 0,
                debtDelta: -state.debt,
                scoreDelta: 15,
                immediateOutcome:
                  "You completed all 12 EMIs and now own the laptop free of debt.",
                longTermConsequence:
                  "You gained immediate laptop access, but paid significant loan interest.",
                explanation:
                  "Loans trade future money (principal + interest) for immediate possession.",
              };
            }
            const price = Number(state.flags.inflatedPrice || 40000);
            const paid = Math.min(state.savings, price);
            return {
              nextNodeId: null,
              financialImpact: 0,
              savingsDelta: -paid,
              interestDelta: 0,
              debtDelta: 0,
              scoreDelta: 25,
              immediateOutcome: `You paid ₹${paid.toLocaleString("en-IN")} in cash for the laptop with ₹0 debt.`,
              longTermConsequence:
                "You avoided 18% p.a. borrowing costs and kept your remaining savings intact.",
              explanation:
                "Delayed gratification + interest-earning savings is the lowest-cost way to buy big-ticket items.",
            };
          },
        },
      ],
    },
  },
  buildEndingReport: (state) => {
    const path = state.flags.path;
    if (path === "save" || path === "budget") {
      return {
        outcomeTitle: "Smart Delayed-Gratification Buyer",
        outcomeBadge: "Interest & Inflation Aware",
        summary:
          "You avoided an 18% p.a. consumer loan, earned 7% p.a. on your savings, and beat 6% p.a. inflation.",
        lessonsLearned: [
          "Future Cost = Current Cost × (1 + Inflation)^Years shows why idle cash loses purchasing power.",
          "Saving at 7% p.a. while avoiding an 18% p.a. loan creates a massive net financial advantage.",
          "A lower-cost alternative can deliver the same utility months earlier without debt.",
        ],
        keyTakeaway:
          "Always compare the interest rate of borrowing (18%) against the rate of inflation (6%) before choosing EMI.",
      };
    }
    return {
      outcomeTitle: "Immediate Ownership at Higher Cost",
      outcomeBadge: "Borrowing Cost Observed",
      summary:
        "Buying on EMI gave immediate access to the laptop, but 18% p.a. interest substantially raised the total purchase price.",
      lessonsLearned: [
        "18% p.a. loan interest is 3× higher than 6% p.a. simulated inflation.",
        "Saving ahead or choosing a ₹26,000 alternative eliminates interest leakage.",
      ],
      keyTakeaway:
        "Convenience today via EMI has a measurable rupee cost tomorrow.",
    };
  },
};
