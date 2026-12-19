import {
  calculateDefaultConsequences,
  calculateLoanEmi,
} from "@/backend/finance/calculations";
import type { StoryDefinition } from "./types";

export const storyUnexpectedEmergency: StoryDefinition = {
  meta: {
    slug: "the-unexpected-emergency",
    title: "The Unexpected Emergency",
    subtitle: "Navigating a ₹10,000 crisis, loan terms, and default risk",
    description:
      "You have ₹12,000 saved when an urgent ₹10,000 expense hits. Compare using savings, borrowing from a friend, or taking a simulated loan — and see what happens if a payment is missed.",
    category: "Emergency & Borrowing",
    difficulty: "Intermediate",
    estimatedDuration: "6 mins",
    characterName: "Meera",
    characterRole: "Freelance Graphic Designer",
    initialBalance: 12000,
    initialSavings: 12000,
    initialDebt: 0,
    initialSetupItems: [
      { label: "Existing Emergency Savings", amount: 12000, type: "asset" },
      { label: "Unexpected Medical & Repair Bill", amount: 10000, type: "expense" },
      { label: "Monthly Disposable Cashflow", amount: 4000, type: "income" },
    ],
    learningObjectives: [
      "Understanding why emergency funds exist to be used in emergencies",
      "Calculating loan principal, EMI, and total interest",
      "Evaluating non-essential expense cuts during a cash crunch",
      "Seeing the real cost of missed payments, late fees, and default",
    ],
    assumptions: [
      {
        label: "Simulated Loan Rate",
        value: "18.0% p.a. for 6 months",
        note: "Educational assumption for an unsecured personal loan.",
      },
      {
        label: "Simulated Late Fee",
        value: "₹500 per missed month + 24% p.a. penalty interest",
        note: "Educational assumption to illustrate default consequences.",
      },
      {
        label: "Disclaimer",
        value: "Educational Simulation Only",
        note: "Actual lender terms, grace periods, and credit impact vary.",
      },
    ],
  },
  startNodeId: "em-shock",
  totalSteps: 4,
  nodes: {
    "em-shock": {
      id: "em-shock",
      stepNumber: 1,
      title: "The ₹10,000 Emergency Bill",
      timeframe: "Day 1 · Urgent Expense",
      situation:
        "You have ₹12,000 in savings. Suddenly, a family clinic visit and urgent scooter repair require ₹10,000 immediately.",
      prompt: "How will you fund the ₹10,000 emergency?",
      assumptionsHighlight: "Simulated personal loan: ₹10,000 at 18% p.a. for 6 months.",
      choices: [
        {
          key: "use-emergency-savings",
          label: "Use ₹10,000 from your ₹12,000 emergency savings",
          summary: "Pay the bill in full and keep ₹2,000 as a remaining buffer.",
          tag: "Zero Interest",
          resolve: () => ({
            nextNodeId: "em-month1-recovery",
            financialImpact: -10000,
            savingsDelta: -10000,
            interestDelta: 0,
            debtDelta: 0,
            scoreDelta: 30,
            immediateOutcome:
              "You paid the ₹10,000 bill immediately with ₹2,000 still left in savings and ₹0 debt.",
            longTermConsequence:
              "Because you avoided borrowing, your future monthly cashflow remains 100% yours to rebuild savings.",
            explanation:
              "Using your emergency fund for an actual emergency saves you from paying loan interest.",
            updatedFlags: { fundingMethod: "savings", hasLoan: false },
          }),
        },
        {
          key: "borrow-from-friend",
          label: "Borrow ₹10,000 from a close friend (0% interest, repay in 4 months)",
          summary: "Preserve your ₹12,000 savings but commit to ₹2,500/month repayment.",
          tag: "Informal Credit",
          resolve: () => ({
            nextNodeId: "em-month1-recovery",
            financialImpact: 0,
            savingsDelta: 0,
            interestDelta: 0,
            debtDelta: 10000,
            scoreDelta: 18,
            immediateOutcome:
              "Your friend lent ₹10,000 interest-free, leaving your ₹12,000 savings intact.",
            longTermConsequence:
              "You now owe ₹2,500/month for 4 months and carry a personal obligation.",
            explanation:
              "Interest-free borrowing avoids financial cost, but missing informal repayments can strain relationships.",
            updatedFlags: { fundingMethod: "friend", hasLoan: true, monthlyDue: 2500 },
          }),
        },
        {
          key: "take-simulated-loan",
          label: "Take a ₹10,000 simulated loan (18% p.a. for 6 months)",
          summary: "Keep your ₹12,000 untouched and repay via monthly EMIs.",
          tag: "Simulated Loan",
          resolve: () => {
            const emi = calculateLoanEmi(10000, 18, 6);
            return {
              nextNodeId: "em-month1-recovery",
              financialImpact: 0,
              savingsDelta: 0,
              interestDelta: -emi.totalInterest,
              debtDelta: emi.totalRepayment,
              scoreDelta: 8,
              immediateOutcome: `Loan approved: Principal ₹10,000, EMI ₹${emi.monthlyEmi.toLocaleString("en-IN")}/month, Total Repayment ₹${emi.totalRepayment.toLocaleString("en-IN")}.`,
              longTermConsequence: `You will pay ₹${emi.totalInterest.toLocaleString("en-IN")} in simulated interest while holding idle cash.`,
              explanation:
                "Taking an 18% loan when you already have ₹12,000 in cash costs extra interest for no net benefit.",
              isMistake: true,
              betterAlternative:
                "Use your ₹12,000 emergency fund first, then rebuild it with the ₹1,755/month you would have paid in EMIs.",
              updatedFlags: {
                fundingMethod: "loan",
                hasLoan: true,
                monthlyDue: emi.monthlyEmi,
                loanPrincipal: 10000,
              },
            };
          },
        },
      ],
    },
    "em-month1-recovery": {
      id: "em-month1-recovery",
      stepNumber: 2,
      title: "Month 1: Tight Cashflow & Expense Cuts",
      timeframe: "Month 1 · Recovery",
      situation:
        "Your monthly disposable cashflow is ₹4,000. You want to stabilize your finances and handle any repayment obligations.",
      prompt: "How will you adjust your non-essential spending this month?",
      choices: [
        {
          key: "cut-non-essentials",
          label: "Cut ₹2,000 in non-essential subscriptions & dining",
          summary: "Free up ₹6,000 total this month to rebuild savings or pay debt faster.",
          tag: "Proactive",
          resolve: (state) => {
            const due = Number(state.flags.monthlyDue || 0);
            const paidDebt = Math.min(state.debt, due > 0 ? due : 0);
            const toSavings = 6000 - paidDebt;
            return {
              nextNodeId: "em-repayment-test",
              financialImpact: toSavings,
              savingsDelta: toSavings,
              interestDelta: 0,
              debtDelta: -paidDebt,
              scoreDelta: 25,
              immediateOutcome:
                paidDebt > 0
                  ? `You paid ₹${paidDebt.toLocaleString("en-IN")} toward debt and saved ₹${toSavings.toLocaleString("en-IN")}.`
                  : `You rebuilt ₹${toSavings.toLocaleString("en-IN")} into your emergency fund in just one month.`,
              longTermConsequence:
                "Temporary expense cuts accelerate recovery without needing new credit.",
              explanation:
                "Trimming non-essential spending is the fastest, zero-interest way to recover from an emergency.",
              updatedFlags: { cutExpenses: true },
            };
          },
        },
        {
          key: "keep-normal-spending",
          label: "Keep normal lifestyle spending (₹4,000 disposable cashflow)",
          summary: "Make no lifestyle adjustments this month.",
          tag: "Status Quo",
          resolve: (state) => {
            const due = Number(state.flags.monthlyDue || 0);
            const paidDebt = Math.min(state.debt, due);
            const leftover = 4000 - paidDebt;
            return {
              nextNodeId: "em-repayment-test",
              financialImpact: leftover,
              savingsDelta: Math.max(0, leftover),
              interestDelta: 0,
              debtDelta: -paidDebt,
              scoreDelta: 10,
              immediateOutcome:
                paidDebt > 0
                  ? `You paid ₹${paidDebt.toLocaleString("en-IN")} on your loan and kept ₹${leftover.toLocaleString("en-IN")}.`
                  : "You added ₹4,000 back to your savings.",
              longTermConsequence:
                "Recovery is slower, leaving less margin if income dips next month.",
              explanation:
                "Without trimming wants, debt repayment takes longer and leaves less room for surprises.",
              updatedFlags: { cutExpenses: false },
            };
          },
        },
      ],
    },
    "em-repayment-test": {
      id: "em-repayment-test",
      stepNumber: 3,
      title: "Month 2: Slow Freelance Month & Payment Due",
      timeframe: "Month 2 · Stress Test",
      situation:
        "A client delays payment, leaving your Month 2 disposable cashflow at only ₹1,000. If you have a loan or friend repayment due, it is tight; if you are debt-free, you only need to cover basic needs.",
      prompt: "How do you handle Month 2?",
      assumptionsHighlight:
        "Simulated default model: ₹500 late fee/month + 24% p.a. penalty interest on missed obligations.",
      choices: [
        {
          key: "pay-on-time-from-buffer",
          label: "Stay on schedule using your buffer / tight budget",
          summary: "Ensure zero missed payments and zero late fees.",
          tag: "On-Time",
          resolve: (state) => {
            const due = Math.min(state.debt, Number(state.flags.monthlyDue || 0));
            const fromSavings = Math.max(0, due - 1000);
            return {
              nextNodeId: "em-resolution",
              financialImpact: 1000 - due,
              savingsDelta: -fromSavings + Math.max(0, 1000 - due),
              interestDelta: 0,
              debtDelta: -due,
              scoreDelta: 25,
              immediateOutcome:
                due > 0
                  ? `You paid ₹${due.toLocaleString("en-IN")} on time and avoided late fees.`
                  : "With ₹0 debt, you stayed completely stress-free despite the slow freelance month.",
              longTermConsequence:
                "Your repayment record stays clean with zero penalty charges.",
              explanation:
                "Prioritizing scheduled obligations prevents penalty fees from snowballing.",
            };
          },
        },
        {
          key: "miss-payment-default",
          label: "Skip payment this month (simulate a 2-month default)",
          summary: "Hold onto your ₹1,000 cash and delay repayment for 2 months.",
          tag: "Default Scenario",
          resolve: (state) => {
            const baseOutstanding = state.debt > 0 ? state.debt : 5000;
            const defaultSim = calculateDefaultConsequences(baseOutstanding, 2, 500, 24);
            const addedCost = defaultSim.totalLateFees + defaultSim.penaltyInterest;
            return {
              nextNodeId: "em-resolution",
              financialImpact: 1000,
              savingsDelta: 0,
              interestDelta: -addedCost,
              debtDelta: state.debt > 0 ? addedCost : baseOutstanding + addedCost,
              scoreDelta: -10,
              immediateOutcome: `Missed 2 months: ₹${defaultSim.totalLateFees.toLocaleString("en-IN")} in late fees + ₹${defaultSim.penaltyInterest.toLocaleString("en-IN")} penalty interest added.`,
              longTermConsequence: `Total outstanding jumped to ₹${defaultSim.totalOutstandingAfterDefault.toLocaleString("en-IN")} and credit standing is harmed.`,
              explanation:
                "Defaulting triggers compounding late fees and penalty interest, turning a manageable balance into a much larger burden.",
              isMistake: true,
              betterAlternative:
                "Pay at least the minimum due or contact the lender early to restructure before missing a payment.",
              updatedFlags: { defaulted: true },
            };
          },
        },
      ],
    },
    "em-resolution": {
      id: "em-resolution",
      stepNumber: 4,
      title: "Month 3: Rebuilding Your Safety Net",
      timeframe: "Month 3 · Stabilization",
      situation:
        "Your delayed client invoice finally clears (+₹6,000). It is time to close out this emergency cycle.",
      prompt: "How will you use the ₹6,000 client payment?",
      choices: [
        {
          key: "clear-debt-and-save",
          label: "Clear remaining debt first, then lock the rest in savings",
          summary: "Eliminate ongoing interest/penalties and restore your buffer.",
          tag: "Debt-Free Focus",
          resolve: (state) => {
            const debtToClear = Math.min(state.debt, 6000);
            const toSavings = 6000 - debtToClear;
            return {
              nextNodeId: null,
              financialImpact: toSavings,
              savingsDelta: toSavings,
              interestDelta: 0,
              debtDelta: -debtToClear,
              scoreDelta: 20,
              immediateOutcome:
                debtToClear > 0
                  ? `You cleared ₹${debtToClear.toLocaleString("en-IN")} of debt and saved ₹${toSavings.toLocaleString("en-IN")}.`
                  : "You added the full ₹6,000 to your emergency fund.",
              longTermConsequence:
                "Eliminating high-cost debt gives you an immediate guaranteed return equal to the interest avoided.",
              explanation:
                "Paying off debt before adding to low-yield savings stops interest leakage immediately.",
            };
          },
        },
        {
          key: "spend-windfall",
          label: "Treat yourself to ₹4,000 shopping and save ₹2,000",
          summary: "Reward yourself after a stressful two months.",
          tag: "Reward",
          resolve: () => ({
            nextNodeId: null,
            financialImpact: 2000,
            savingsDelta: 2000,
            interestDelta: 0,
            debtDelta: 0,
            scoreDelta: 5,
            immediateOutcome: "You spent ₹4,000 on wants and saved ₹2,000.",
            longTermConsequence:
              "Any remaining debt continues accruing cost into future months.",
            explanation:
              "Rewarding yourself before clearing debt prolongs repayment and keeps your emergency buffer thin.",
          }),
        },
      ],
    },
  },
  buildEndingReport: (state) => {
    const defaulted = Boolean(state.flags.defaulted);
    if (!defaulted && state.debt === 0 && state.score >= 70) {
      return {
        outcomeTitle: "Crisis Absorbed Without Debt",
        outcomeBadge: "Emergency Mastered",
        summary:
          "You used your emergency savings as intended, trimmed non-essentials temporarily, and came out debt-free.",
        lessonsLearned: [
          "Emergency funds exist to prevent expensive borrowing during crises.",
          "Temporary expense cuts speed up recovery without interest costs.",
          "Avoiding missed payments protects you from late fees and penalty interest.",
        ],
        keyTakeaway:
          "Cash in an emergency fund is your cheapest, fastest, and safest form of credit.",
      };
    }
    if (defaulted) {
      return {
        outcomeTitle: "Default & Penalty Recovery",
        outcomeBadge: "High Cost Lesson",
        summary:
          "Missing scheduled repayments triggered simulated late fees and penalty interest, increasing your total cost significantly.",
        lessonsLearned: [
          "Late fees (₹500/month) and 24% p.a. penalty interest rapidly inflate small debts.",
          "Using existing savings avoids both loan interest and default risk.",
          "Proactive budgeting during slow months prevents missed obligations.",
        ],
        keyTakeaway:
          "Never ignore a due date — late fees and penalty rates make small shortfalls expensive.",
      };
    }
    return {
      outcomeTitle: "Managed Recovery",
      outcomeBadge: "Lessons Applied",
      summary:
        "You navigated the ₹10,000 shock and stayed on top of payments, though borrowing added avoidable cost.",
      lessonsLearned: [
        "Compare the interest rate on a loan (18% p.a.) against the return on your savings.",
        "Rebuilding your emergency buffer after a crisis prepares you for the next slow month.",
      ],
      keyTakeaway:
        "Rebuild your emergency fund immediately after using it so the next surprise doesn't force a loan.",
    };
  },
};
