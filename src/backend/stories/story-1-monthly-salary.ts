import {
  calculateLoanEmi,
  calculateSavingsGrowth,
} from "@/backend/finance/calculations";
import type { StoryDefinition } from "./types";

export const storyMonthlySalary: StoryDefinition = {
  meta: {
    slug: "the-monthly-salary",
    title: "The Monthly Salary",
    subtitle: "Balancing everyday lifestyle with your first steady paycheck",
    description:
      "Manage a ₹20,000 monthly salary across rent, food, transport, weekend plans, and an unexpected phone repair over a 6-month horizon.",
    category: "Budgeting & Savings",
    difficulty: "Beginner",
    estimatedDuration: "5 mins",
    characterName: "Aarav",
    characterRole: "Junior Operations Associate (First Job)",
    initialBalance: 9000,
    initialSavings: 0,
    initialDebt: 0,
    initialSetupItems: [
      { label: "Monthly Salary", amount: 20000, type: "income" },
      { label: "Rent", amount: 5000, type: "expense" },
      { label: "Food & Groceries", amount: 3000, type: "expense" },
      { label: "Transport", amount: 1000, type: "expense" },
      { label: "Other Essentials", amount: 2000, type: "expense" },
    ],
    learningObjectives: [
      "Separating fixed essentials from flexible surplus",
      "Building a dedicated emergency buffer before lifestyle upgrades",
      "Understanding how consistent monthly saving compounds over time",
      "Comparing cash buffers against high-cost short-term borrowing",
    ],
    assumptions: [
      {
        label: "Simulated Savings Interest",
        value: "6.0% p.a. (compounded monthly)",
        note: "Educational assumption for recurring savings deposits.",
      },
      {
        label: "Simulated Credit/BNPL Interest",
        value: "18.0% p.a. over 6 months",
        note: "Example rate used to illustrate financing costs.",
      },
      {
        label: "Disclaimer",
        value: "Educational Simulation Only",
        note: "Real bank rates and personal expenses vary.",
      },
    ],
  },
  startNodeId: "m1-surplus",
  totalSteps: 4,
  nodes: {
    "m1-surplus": {
      id: "m1-surplus",
      stepNumber: 1,
      title: "Month 1: Your ₹9,000 Surplus",
      timeframe: "Month 1 · Payday",
      situation:
        "After paying ₹5,000 rent, ₹3,000 food, ₹1,000 transport, and ₹2,000 other essentials from your ₹20,000 salary, you have ₹9,000 left in your account.",
      prompt: "How will you allocate your ₹9,000 surplus this month?",
      assumptionsHighlight: "Simulated savings account yields 6% p.a. compounded monthly.",
      choices: [
        {
          key: "save-6000-budget",
          label: "Save ₹6,000 first, keep ₹3,000 for leisure",
          summary: "Pay yourself first and cap entertainment at ₹3,000.",
          tag: "Disciplined",
          resolve: () => {
            const growth = calculateSavingsGrowth(0, 6000, 6, 1);
            return {
              nextNodeId: "m2-headphones",
              financialImpact: -6000 - 3000 + 9000, // next month's surplus added at transition
              savingsDelta: growth.finalBalance,
              interestDelta: growth.interestEarned,
              debtDelta: 0,
              scoreDelta: 25,
              immediateOutcome:
                "You moved ₹6,000 into savings immediately and enjoyed ₹3,000 guilt-free.",
              longTermConsequence:
                "At 6% p.a. simulated interest, your buffer starts growing while your Month 2 ₹9,000 surplus arrives.",
              explanation:
                "Paying yourself first ensures savings happen before discretionary spending eats up the surplus.",
              updatedFlags: { savedMonth1: true, monthlySavingPlan: 6000 },
            };
          },
        },
        {
          key: "save-3000-balanced",
          label: "Save ₹3,000 and spend ₹6,000 on dining & outings",
          summary: "Split your surplus between a modest cushion and social life.",
          tag: "Balanced",
          resolve: () => {
            const growth = calculateSavingsGrowth(0, 3000, 6, 1);
            return {
              nextNodeId: "m2-headphones",
              financialImpact: -3000 - 6000 + 9000,
              savingsDelta: growth.finalBalance,
              interestDelta: growth.interestEarned,
              debtDelta: 0,
              scoreDelta: 15,
              immediateOutcome:
                "You saved ₹3,000 and spent ₹6,000 catching up with friends.",
              longTermConsequence:
                "You have a small cushion, though less protection if an unexpected expense hits next month.",
              explanation:
                "Saving 33% of your surplus builds momentum, but a thinner buffer leaves less room for surprises.",
              updatedFlags: { savedMonth1: true, monthlySavingPlan: 3000 },
            };
          },
        },
        {
          key: "spend-all-celebrate",
          label: "Spend all ₹9,000 celebrating your first paycheck",
          summary: "Treat yourself to clothes, dinners, and weekend trips.",
          tag: "High Spend",
          resolve: () => ({
            nextNodeId: "m2-headphones",
            financialImpact: -9000 + 9000,
            savingsDelta: 0,
            interestDelta: 0,
            debtDelta: 0,
            scoreDelta: 0,
            immediateOutcome:
              "You had an unforgettable month, but ended Month 1 with ₹0 saved.",
            longTermConsequence:
              "You enter Month 2 relying entirely on your next ₹9,000 surplus with zero safety net.",
            explanation:
              "Lifestyle inflation consumes your entire surplus when there is no automated saving rule.",
            isMistake: true,
            betterAlternative:
              "Setting aside even ₹3,000–₹6,000 first leaves room for fun without sacrificing security.",
            updatedFlags: { savedMonth1: false, monthlySavingPlan: 0 },
          }),
        },
      ],
    },
    "m2-headphones": {
      id: "m2-headphones",
      stepNumber: 2,
      title: "Month 2: The ₹12,000 Gadget Temptation",
      timeframe: "Month 2 · Mid-month",
      situation:
        "A flash sale offers wireless headphones and a smartwatch bundle for ₹12,000. You also see a 'Zero-Down EMI' option at 18% p.a. simulated interest over 6 months.",
      prompt: "Your current Month 2 surplus is ₹9,000. How do you respond?",
      assumptionsHighlight: "Simulated EMI rate: 18% p.a. over 6 months.",
      choices: [
        {
          key: "skip-gadget-save",
          label: "Skip the bundle and save ₹5,000 for emergencies",
          summary: "Keep your focus on building a 1-month expense buffer.",
          tag: "Goal-Focused",
          resolve: (state) => {
            const growth = calculateSavingsGrowth(state.savings, 5000, 6, 1);
            const interestDelta = growth.finalBalance - state.savings - 5000;
            return {
              nextNodeId: "m3-repair",
              financialImpact: -5000 - 4000 + 9000,
              savingsDelta: 5000 + Math.max(0, interestDelta),
              interestDelta: Math.max(0, interestDelta),
              debtDelta: 0,
              scoreDelta: 25,
              immediateOutcome:
                "You skipped the impulse sale, spent ₹4,000 on routine wants, and added ₹5,000 to savings.",
              longTermConsequence:
                "Your emergency cushion grows stronger just before Month 3 arrives.",
              explanation:
                "Delaying non-essential purchases preserves liquidity and avoids locking future paychecks into EMIs.",
            };
          },
        },
        {
          key: "buy-emi-gadget",
          label: "Buy on 6-month simulated EMI (18% p.a.)",
          summary: "Take the ₹12,000 bundle now and pay monthly instalments.",
          tag: "Financed",
          resolve: () => {
            const emi = calculateLoanEmi(12000, 18, 6);
            return {
              nextNodeId: "m3-repair",
              financialImpact: -emi.monthlyEmi - 4000 + 9000,
              savingsDelta: 0,
              interestDelta: -emi.totalInterest,
              debtDelta: emi.totalRepayment - emi.monthlyEmi,
              scoreDelta: 5,
              immediateOutcome: `You paid the first EMI of ₹${emi.monthlyEmi.toLocaleString("en-IN")} and took home the gadgets.`,
              longTermConsequence: `Over 6 months you will pay ₹${emi.totalRepayment.toLocaleString("en-IN")} total — ₹${emi.totalInterest.toLocaleString("en-IN")} extra in simulated interest.`,
              explanation:
                "Even small monthly EMIs reduce future monthly surplus and add interest cost to depreciating items.",
              isMistake: true,
              betterAlternative:
                "Saving ₹4,000/month for 3 months lets you buy in cash with zero interest.",
              updatedFlags: { hasGadgetEmi: true, monthlyEmi: emi.monthlyEmi },
            };
          },
        },
        {
          key: "buy-budget-earphones",
          label: "Buy basic ₹1,500 wired earphones and save ₹4,000",
          summary: "Meet the practical need affordably without debt.",
          tag: "Pragmatic",
          resolve: (state) => {
            const growth = calculateSavingsGrowth(state.savings, 4000, 6, 1);
            const interestDelta = growth.finalBalance - state.savings - 4000;
            return {
              nextNodeId: "m3-repair",
              financialImpact: -1500 - 4000 - 3500 + 9000,
              savingsDelta: 4000 + Math.max(0, interestDelta),
              interestDelta: Math.max(0, interestDelta),
              debtDelta: 0,
              scoreDelta: 20,
              immediateOutcome:
                "You spent ₹1,500 on practical earphones and still saved ₹4,000.",
              longTermConsequence:
                "You avoided debt while steadily expanding your savings reserve.",
              explanation:
                "Choosing a lower-cost functional alternative satisfies the need while protecting your savings rate.",
            };
          },
        },
      ],
    },
    "m3-repair": {
      id: "m3-repair",
      stepNumber: 3,
      title: "Month 3: Sudden ₹6,500 Phone Repair",
      timeframe: "Month 3 · Unexpected Event",
      situation:
        "Your smartphone screen cracked and needs an urgent ₹6,500 repair for work calls. You have your current balance and whatever emergency savings you built.",
      prompt: "How will you cover the ₹6,500 repair bill?",
      choices: [
        {
          key: "use-savings-buffer",
          label: "Use your emergency savings (or current surplus) to pay cash",
          summary: "Avoid borrowing by using the buffer you built.",
          tag: "Self-Funded",
          resolve: (state) => {
            const fromSavings = Math.min(state.savings, 6500);
            const fromBalance = 6500 - fromSavings;
            const emiCharge = Number(state.flags.monthlyEmi || 0);
            return {
              nextNodeId: "m4-six-month-plan",
              financialImpact: -fromBalance - emiCharge + 9000,
              savingsDelta: -fromSavings,
              interestDelta: 0,
              debtDelta: -Math.min(state.debt, emiCharge),
              scoreDelta: state.savings >= 6500 ? 25 : 15,
              immediateOutcome:
                fromSavings >= 6500
                  ? "Your emergency fund covered the entire ₹6,500 repair without disrupting your monthly budget."
                  : `You used ₹${fromSavings.toLocaleString("en-IN")} from savings and ₹${fromBalance.toLocaleString("en-IN")} from monthly cash.`,
              longTermConsequence:
                "You stayed free of new emergency debt and kept your credit clean.",
              explanation:
                "This is the exact purpose of an emergency fund: absorbing shocks without high-interest borrowing.",
            };
          },
        },
        {
          key: "borrow-instant-app",
          label: "Take a ₹6,500 instant app loan (24% p.a. for 3 months)",
          summary: "Keep your cash for now and repay in 3 monthly EMIs.",
          tag: "High-Cost Debt",
          resolve: (state) => {
            const emi = calculateLoanEmi(6500, 24, 3);
            const existingEmi = Number(state.flags.monthlyEmi || 0);
            return {
              nextNodeId: "m4-six-month-plan",
              financialImpact: -existingEmi - emi.monthlyEmi + 9000,
              savingsDelta: 0,
              interestDelta: -emi.totalInterest,
              debtDelta: emi.totalRepayment - emi.monthlyEmi - Math.min(state.debt, existingEmi),
              scoreDelta: 0,
              immediateOutcome: `You borrowed ₹6,500 and paid Month 1 EMI of ₹${emi.monthlyEmi.toLocaleString("en-IN")}.`,
              longTermConsequence: `The 24% p.a. simulated loan adds ₹${emi.totalInterest.toLocaleString("en-IN")} in interest.`,
              explanation:
                "Borrowing at 24% p.a. while holding 6% savings loses money on the interest rate spread.",
              isMistake: true,
              betterAlternative:
                "Using 6% savings instead of taking a 24% loan saves you 18% net interest.",
            };
          },
        },
      ],
    },
    "m4-six-month-plan": {
      id: "m4-six-month-plan",
      stepNumber: 4,
      title: "Months 4–6: Planning Your Future Goal",
      timeframe: "Months 4–6 · Long-Term Habit",
      situation:
        "Over the next 3 months, your ₹20,000 salary continues with ₹11,000 fixed expenses (₹9,000 monthly surplus). You want to build a stable 6-month financial foundation.",
      prompt: "Choose your savings strategy for Months 4 to 6:",
      assumptionsHighlight: "Simulated 6% p.a. savings compounding over 3 months.",
      choices: [
        {
          key: "automate-5000-rd",
          label: "Automate ₹5,000/month into a goal savings plan",
          summary: "Build ₹15,000+ plus simulated interest over 3 months.",
          tag: "Wealth Builder",
          resolve: (state) => {
            const growth = calculateSavingsGrowth(state.savings, 5000, 6, 3);
            const interestDelta = growth.finalBalance - state.savings - 15000;
            const remainingDebt = Math.max(0, state.debt);
            return {
              nextNodeId: null,
              financialImpact: 3 * (9000 - 5000 - 3000) - remainingDebt,
              savingsDelta: 15000 + Math.max(0, interestDelta),
              interestDelta: Math.max(0, interestDelta),
              debtDelta: -remainingDebt,
              scoreDelta: 25,
              immediateOutcome:
                "You automated ₹5,000/month for 3 months and cleared any remaining short-term debt.",
              longTermConsequence: `Your savings reached ₹${growth.finalBalance.toLocaleString("en-IN")} with ₹${growth.interestEarned.toLocaleString("en-IN")} simulated interest earned.`,
              explanation:
                "Consistent monthly deposits + compound interest create reliable financial resilience.",
            };
          },
        },
        {
          key: "save-2000-spend-rest",
          label: "Save ₹2,000/month and upgrade lifestyle with the rest",
          summary: "Keep a modest savings pace while spending ₹7,000/month on wants.",
          tag: "Modest",
          resolve: (state) => {
            const growth = calculateSavingsGrowth(state.savings, 2000, 6, 3);
            const interestDelta = growth.finalBalance - state.savings - 6000;
            const remainingDebt = Math.max(0, state.debt);
            return {
              nextNodeId: null,
              financialImpact: 3 * (9000 - 2000 - 6000) - remainingDebt,
              savingsDelta: 6000 + Math.max(0, interestDelta),
              interestDelta: Math.max(0, interestDelta),
              debtDelta: -remainingDebt,
              scoreDelta: 12,
              immediateOutcome:
                "You saved ₹6,000 across 3 months while enjoying higher monthly discretionary spending.",
              longTermConsequence: `Your savings reached ₹${growth.finalBalance.toLocaleString("en-IN")}, leaving a smaller cushion for major goals.`,
              explanation:
                "Small savings are better than none, but higher lifestyle spending slows long-term goal achievement.",
            };
          },
        },
      ],
    },
  },
  buildEndingReport: (state) => {
    if (state.score >= 80 && state.debt === 0) {
      return {
        outcomeTitle: "Resilient Salary Planner",
        outcomeBadge: "Strong Financial Habit",
        summary:
          "You consistently paid yourself first, avoided unnecessary EMI debt, and used your emergency buffer when surprises struck.",
        lessonsLearned: [
          "Paying yourself first turns a ₹9,000 surplus into lasting security.",
          "Emergency funds prevent you from taking 18%–24% p.a. reactive loans.",
          "Small, consistent monthly deposits compound steadily over time.",
        ],
        keyTakeaway:
          "A budget is not about restriction — it is about deciding where your ₹9,000 surplus goes before it disappears.",
      };
    }
    if (state.score >= 50) {
      return {
        outcomeTitle: "Balanced Earner",
        outcomeBadge: "Steady Progress",
        summary:
          "You built partial savings and handled expenses, though some lifestyle or financing choices reduced your net wealth.",
        lessonsLearned: [
          "Even moderate EMIs reduce your future monthly flexibility.",
          "Maintaining at least 1 month of essential expenses (₹11,000) in liquid savings protects against shocks.",
        ],
        keyTakeaway:
          "Automating a fixed savings transfer on payday makes consistent saving effortless.",
      };
    }
    return {
      outcomeTitle: "Paycheck-to-Paycheck Strain",
      outcomeBadge: "Needs Stronger Buffer",
      summary:
        "High discretionary spending and interest-bearing debt left you vulnerable when unexpected expenses occurred.",
      lessonsLearned: [
        "Spending 100% of surplus leaves zero margin for emergencies.",
        "Borrowing for gadgets or repairs adds interest costs that shrink future paychecks.",
      ],
      keyTakeaway:
        "Start small: even ₹2,000–₹3,000 saved on payday breaks the paycheck-to-paycheck cycle.",
    };
  },
};
