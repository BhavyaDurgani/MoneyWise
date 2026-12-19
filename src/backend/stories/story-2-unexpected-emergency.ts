import {
  calculateDefaultConsequences,
  calculateLoanEmi,
} from "@/backend/finance/calculations";
import type { StoryDefinition } from "./types";

export const storyUnexpectedEmergency: StoryDefinition = {
  meta: {
    slug: "the-unexpected-emergency",
    chapterCode: "CH.02",
    title: "The Unexpected Emergency",
    subtitle: "Comparing reserves, friend loans, 18% credit, and missed-EMI penalties",
    description:
      "Meera has ₹12,000 saved when an urgent ₹10,000 medical and scooter bill hits. Decide how to fund it — and face a slow freelance month where missed payments trigger real default math.",
    category: "Urgent Expense & Default",
    difficulty: "Intermediate",
    estimatedDuration: "5 mins",
    characterName: "Meera",
    characterRole: "Freelance Graphic Designer",
    coreConcepts: ["Emergency", "Interest", "Default", "EMI"],
    initialBalance: 0, // Checking starts empty; entire ₹12,000 lives in savings reserve (NO double count!)
    initialSavings: 12000,
    initialDebt: 0,
    initialSetupItems: [
      { label: "Dedicated Emergency Savings", amount: 12000, type: "asset" },
      { label: "Sudden Medical + Repair Bill", amount: 10000, type: "expense" },
      { label: "Typical Monthly Disposable Cashflow", amount: 4000, type: "income" },
    ],
    learningObjectives: [
      "Understanding that emergency funds are meant to be used during real crises",
      "Comparing 0% savings draw vs. informal credit vs. 18% p.a. personal loan",
      "Seeing how expense cuts speed up debt-free recovery",
      "Quantifying the exact rupee cost of late fees and 24% p.a. penalty interest on default",
    ],
    assumptions: [
      {
        label: "Simulated Personal Loan",
        value: "18.0% p.a. for 6 months",
        note: "Example unsecured loan rate when borrowing instead of using reserves.",
      },
      {
        label: "Emergency Credit Line (if cash short)",
        value: "24.0% p.a. for 3 months",
        note: "Example short-term borrowing rate during a slow freelance month.",
      },
      {
        label: "Simulated Default Penalty",
        value: "₹500/mo late fee + 24% p.a.",
        note: "Calculated strictly on your actual remaining unpaid debt balance.",
      },
    ],
  },
  startNodeId: "em-shock",
  totalSteps: 4,
  nodes: {
    "em-shock": {
      id: "em-shock",
      stepNumber: 1,
      title: "Day 1: The ₹10,000 Emergency Bill",
      timeframe: "Day 1 · Urgent Expense",
      situation:
        "You have ₹12,000 safely parked in emergency savings (and ₹0 in checking). Suddenly, a family clinic visit and urgent scooter repair demand ₹10,000 today.",
      prompt: "How will you fund this ₹10,000 emergency?",
      assumptionsHighlight: "Simulated loan option: ₹10,000 at 18.0% p.a. over 6 months.",
      visual: {
        kind: "emergency-bar",
        highlightAmount: 10000,
        note: "Reserve: ₹12,000 · Urgent bill: ₹10,000 (83% of reserve).",
      },
      choices: [
        {
          key: "use-emergency-savings",
          label: "Pay ₹10,000 directly from emergency savings",
          summary: "Keep ₹2,000 reserve left and enter recovery with ₹0 debt.",
          tag: "Zero Interest",
          tone: "positive",
          tradeoffHint: "Reserve drops to ₹2,000 · ₹0 interest paid",
          resolve: () => ({
            nextNodeId: "em-month1-recovery",
            financialImpact: 0,
            savingsDelta: -10000,
            interestDelta: 0,
            debtDelta: 0,
            scoreDelta: 30,
            immediateOutcome:
              "You paid the full ₹10,000 bill immediately — ₹2,000 remains in savings and ₹0 debt hangs over future months.",
            longTermConsequence:
              "Every rupee of future freelance income stays yours to rebuild your safety net.",
            explanation:
              "This is the exact job of an emergency fund: protecting you from paying 18% p.a. interest during a bad week.",
            ledgerEntries: [
              { period: "D01", label: "Emergency bill paid from savings", type: "expense", amount: -10000 },
            ],
            updatedFlags: { fundingMethod: "savings", hasLoan: false },
          }),
        },
        {
          key: "borrow-from-friend",
          label: "Borrow ₹10,000 from a friend (0% interest, 4 months)",
          summary: "Keep ₹12,000 savings intact; commit to ₹2,500/mo repayment.",
          tag: "Informal IOU",
          tone: "neutral",
          tradeoffHint: "0% financial interest · Relationship obligation",
          resolve: () => ({
            nextNodeId: "em-month1-recovery",
            financialImpact: 0,
            savingsDelta: 0,
            interestDelta: 0,
            debtDelta: 10000,
            scoreDelta: 18,
            immediateOutcome:
              "Your ₹12,000 savings stays untouched, and you now owe ₹10,000 (₹2,500/month × 4).",
            longTermConsequence:
              "No interest accrues, though missing an informal repayment risks straining a close friendship.",
            explanation:
              "Zero-interest borrowing avoids rupee cost, yet it still ties up ₹2,500 of next month's cashflow.",
            ledgerEntries: [
              { period: "D01", label: "Emergency bill funded via friend loan", type: "debt", amount: 10000 },
            ],
            updatedFlags: { fundingMethod: "friend", hasLoan: true, monthlyDue: 2500 },
          }),
        },
        {
          key: "take-simulated-loan",
          label: "Take a ₹10,000 personal loan (18% p.a., 6 months)",
          summary: "Leave savings at ₹12,000 and repay via monthly EMI.",
          tag: "18% p.a. Loan",
          tone: "risk",
          tradeoffHint: "Adds ₹532 interest while cash sits idle",
          resolve: () => {
            const emi = calculateLoanEmi(10000, 18, 6);
            return {
              nextNodeId: "em-month1-recovery",
              financialImpact: 0,
              savingsDelta: 0,
              interestDelta: -emi.totalInterest,
              debtDelta: emi.totalRepayment,
              scoreDelta: 5,
              immediateOutcome:
                `Loan disbursed: ₹10,000 principal, ₹${emi.monthlyEmi.toLocaleString("en-IN")}/mo EMI, ₹${emi.totalRepayment.toLocaleString("en-IN")} total owed.`,
              longTermConsequence:
                `You committed ₹${emi.totalInterest.toLocaleString("en-IN")} extra in simulated interest even though you already had ₹12,000 cash available.`,
              explanation:
                "Holding idle cash while paying 18% p.a. loan interest creates a guaranteed loss on the interest rate gap.",
              isMistake: true,
              betterAlternative:
                "Use your ₹12,000 emergency reserve first, then rebuild it with the ₹1,755/month you would have paid in EMIs.",
              formula: {
                title: "6-Month Loan Interest Cost",
                expression: "P=₹10,000, r=1.5%/mo, n=6",
                result: `EMI ₹${emi.monthlyEmi.toLocaleString("en-IN")}/mo · Total ₹${emi.totalRepayment.toLocaleString("en-IN")} (+₹${emi.totalInterest})`,
              },
              ledgerEntries: [
                { period: "D01", label: "Personal loan total obligation (18% p.a.)", type: "debt", amount: emi.totalRepayment },
                { period: "D01", label: "Pre-committed loan interest", type: "interest", amount: -emi.totalInterest },
              ],
              updatedFlags: { fundingMethod: "loan", hasLoan: true, monthlyDue: emi.monthlyEmi },
            };
          },
        },
      ],
    },
    "em-month1-recovery": {
      id: "em-month1-recovery",
      stepNumber: 2,
      title: "Month 1: Recovery Budget & Expense Cuts",
      timeframe: "Month 1 · ₹4,000 Disposable Cashflow",
      situation:
        "After essential rent and groceries, your freelance earnings leave ₹4,000 disposable cashflow this month. Cutting non-essentials frees an extra ₹2,000.",
      prompt: "How aggressively will you recover in Month 1?",
      choices: [
        {
          key: "cut-non-essentials",
          label: "Pause ₹2,000 in subscriptions & dining (₹6,000 available)",
          summary: "Pay any monthly due immediately and rebuild your buffer faster.",
          tag: "Proactive Cut",
          tone: "positive",
          tradeoffHint: "Frees +₹2,000 extra cash without borrowing",
          resolve: (state) => {
            const due = Math.min(state.debt, Number(state.flags.monthlyDue || 0));
            const leftover = 6000 - due;
            return {
              nextNodeId: state.debt - due > 0 ? "em-repayment-test" : "em-debt-free-slow",
              financialImpact: 0,
              savingsDelta: leftover,
              interestDelta: 0,
              debtDelta: -due,
              scoreDelta: 25,
              immediateOutcome:
                due > 0
                  ? `You paid ₹${due.toLocaleString("en-IN")} on schedule and added ₹${leftover.toLocaleString("en-IN")} to savings.`
                  : `You rebuilt ₹${leftover.toLocaleString("en-IN")} back into your emergency fund in just one month!`,
              longTermConsequence:
                "Temporary lifestyle pauses deliver a zero-interest cash boost right before uncertain months.",
              explanation:
                "Short-term expense cuts are the fastest, safest lever to bounce back after a financial shock.",
              ledgerEntries: [
                { period: "M01", label: "Disposable cashflow + expense cuts", type: "income", amount: 6000 },
                ...(due > 0
                  ? [{ period: "M01", label: "Scheduled debt repayment", type: "repayment" as const, amount: -due }]
                  : []),
                { period: "M01", label: "Rebuilt into savings reserve", type: "saving", amount: leftover },
              ],
            };
          },
        },
        {
          key: "keep-normal-spending",
          label: "Keep normal lifestyle (₹4,000 available)",
          summary: "Make no temporary cuts — keep dining and subscriptions as usual.",
          tag: "Status Quo",
          tone: "neutral",
          tradeoffHint: "Slower recovery before Month 2's dip",
          resolve: (state) => {
            const due = Math.min(state.debt, Number(state.flags.monthlyDue || 0));
            const leftover = 4000 - due;
            return {
              nextNodeId: state.debt - due > 0 ? "em-repayment-test" : "em-debt-free-slow",
              financialImpact: leftover < 0 ? leftover : 0,
              savingsDelta: Math.max(0, leftover),
              interestDelta: 0,
              debtDelta: -due,
              scoreDelta: 10,
              immediateOutcome:
                due > 0
                  ? `You paid ₹${due.toLocaleString("en-IN")} on debt and saved ₹${Math.max(0, leftover).toLocaleString("en-IN")}.`
                  : "You restored ₹4,000 into your emergency fund.",
              longTermConsequence:
                "Your cushion rebuilds more slowly, leaving less slack if client income drops.",
              explanation:
                "Keeping discretionary spending unchanged lengthens how long you remain vulnerable after an emergency.",
              ledgerEntries: [
                { period: "M01", label: "Disposable cashflow", type: "income", amount: 4000 },
                ...(due > 0
                  ? [{ period: "M01", label: "Scheduled debt repayment", type: "repayment" as const, amount: -due }]
                  : []),
                ...(leftover > 0
                  ? [{ period: "M01", label: "Added to savings reserve", type: "saving" as const, amount: leftover }]
                  : []),
              ],
            };
          },
        },
      ],
    },
    "em-debt-free-slow": {
      id: "em-debt-free-slow",
      stepNumber: 3,
      title: "Month 2: Slow Client Month (₹1,000 Cashflow)",
      timeframe: "Month 2 · Debt-Free Stress Test",
      situation:
        "A client delays payment, leaving only ₹1,000 surplus this month. Because you avoided borrowing on Day 1, you have ₹0 EMI due — only a ₹2,000 household shortfall to navigate.",
      prompt: "How do you bridge the ₹2,000 slow-month gap?",
      visual: {
        kind: "emergency-bar",
        highlightAmount: 2000,
        note: "No EMI due! Only a ₹2,000 temporary dip to cover.",
      },
      choices: [
        {
          key: "bridge-from-buffer",
          label: "Cover ₹2,000 from your rebuilt emergency reserve",
          summary: "Stay debt-free and absorb the delay calmly.",
          tag: "Stress-Free",
          tone: "positive",
          tradeoffHint: "Reserve dips ₹2,000 · ₹0 interest",
          resolve: (state) => {
            const fromSavings = Math.min(state.savings, 2000);
            const fromCash = 2000 - fromSavings;
            return {
              nextNodeId: "em-resolution",
              financialImpact: -fromCash,
              savingsDelta: -fromSavings,
              interestDelta: 0,
              debtDelta: 0,
              scoreDelta: 25,
              immediateOutcome:
                "With no loan due, your reserve covered the ₹2,000 gap without a single late fee or stressed call.",
              longTermConsequence:
                "Zero debt turned a delayed client invoice into a minor speed bump instead of a default spiral.",
              explanation:
                "Avoiding Day-1 debt created a double payoff: lower cost in Month 1 and calm flexibility in Month 2.",
              ledgerEntries: [
                { period: "M02", label: "Slow-month household gap (from reserve)", type: "expense", amount: -2000 },
              ],
            };
          },
        },
        {
          key: "use-24pct-credit-line",
          label: "Put ₹2,000 on a 24% p.a. emergency credit line (3 mo)",
          summary: "Leave savings untouched and borrow short-term instead.",
          tag: "24% Credit",
          tone: "caution",
          tradeoffHint: "Adds ₹81 interest cost unnecessarily",
          resolve: () => {
            const loan = calculateLoanEmi(2000, 24, 3);
            return {
              nextNodeId: "em-resolution",
              financialImpact: 0,
              savingsDelta: 0,
              interestDelta: -loan.totalInterest,
              debtDelta: loan.totalRepayment,
              scoreDelta: 2,
              immediateOutcome:
                `You kept savings untouched and added a ₹${loan.totalRepayment.toLocaleString("en-IN")} credit obligation (₹${loan.totalInterest} interest).`,
              longTermConsequence:
                "Even small reactive credit adds interest leakage when you already hold liquid cash.",
              explanation:
                "Compare borrowing APR (24%) against your idle savings — paying interest to keep cash parked costs you net money.",
              isMistake: true,
              betterAlternative:
                "Draw ₹2,000 from your own savings reserve and repay yourself when the invoice clears.",
              ledgerEntries: [
                { period: "M02", label: "Short-term credit line (24% p.a.)", type: "debt", amount: loan.totalRepayment },
                { period: "M02", label: "Interest charged", type: "interest", amount: -loan.totalInterest },
              ],
            };
          },
        },
      ],
    },
    "em-repayment-test": {
      id: "em-repayment-test",
      stepNumber: 3,
      title: "Month 2: Slow Month With Payment Due",
      timeframe: "Month 2 · Default Stress Test",
      situation:
        "A client delays payment, leaving only ₹1,000 disposable cashflow right as your scheduled debt payment comes due.",
      prompt: "How do you handle your active repayment obligation?",
      assumptionsHighlight: "Simulated default: ₹500/mo late fee + 24% p.a. penalty on your unpaid balance.",
      visual: {
        kind: "debt-snowball",
        note: "Missing 2 months applies ₹1,000 fixed fees + 24% p.a. penalty interest on actual owed debt.",
      },
      choices: [
        {
          key: "pay-on-time-from-buffer",
          label: "Pay on time using your ₹1,000 cashflow + savings reserve",
          summary: "Avoid missed-payment penalties and protect repayment standing.",
          tag: "On-Time",
          tone: "positive",
          tradeoffHint: "Zero late fees · Keeps credit clean",
          resolve: (state) => {
            const due = Math.min(state.debt, Number(state.flags.monthlyDue || 0));
            const fromSavings = Math.min(state.savings, Math.max(0, due - 1000));
            const leftover = Math.max(0, 1000 - due);
            return {
              nextNodeId: "em-resolution",
              financialImpact: 0,
              savingsDelta: -fromSavings + leftover,
              interestDelta: 0,
              debtDelta: -due,
              scoreDelta: 22,
              immediateOutcome:
                `You paid ₹${due.toLocaleString("en-IN")} on time (₹${fromSavings.toLocaleString("en-IN")} from savings) and avoided every penalty fee.`,
              longTermConsequence:
                "Your balance stays predictable with zero late fees or penalty APR.",
              explanation:
                "Protecting scheduled due dates stops a temporary income dip from snowballing into penalty debt.",
              ledgerEntries: [
                { period: "M02", label: "Slow-month cashflow", type: "income", amount: 1000 },
                { period: "M02", label: "On-time debt payment", type: "repayment", amount: -due },
              ],
            };
          },
        },
        {
          key: "miss-payment-default",
          label: "Skip payment this month (simulate a 2-month default)",
          summary: "Hold onto ₹1,000 cash today and delay repayment for 2 months.",
          tag: "Triggers Default",
          tone: "risk",
          tradeoffHint: "Applies ₹500/mo late fee + 24% p.a. penalty",
          resolve: (state) => {
            // Strictly calculated on REAL remaining debt — zero phantom ₹5,000!
            const actualDebt = state.debt;
            const defaultSim = calculateDefaultConsequences(actualDebt, 2, 500, 24);
            const addedCost = defaultSim.totalLateFees + defaultSim.penaltyInterest;
            return {
              nextNodeId: "em-resolution",
              financialImpact: 1000,
              savingsDelta: 0,
              interestDelta: -addedCost,
              debtDelta: addedCost,
              scoreDelta: -18,
              penaltyAdded: addedCost,
              immediateOutcome:
                `2 missed months on ₹${actualDebt.toLocaleString("en-IN")} added ₹${defaultSim.totalLateFees.toLocaleString("en-IN")} late fees + ₹${defaultSim.penaltyInterest.toLocaleString("en-IN")} penalty interest.`,
              longTermConsequence:
                `Total owed jumped from ₹${actualDebt.toLocaleString("en-IN")} to ₹${defaultSim.totalOutstandingAfterDefault.toLocaleString("en-IN")}.`,
              explanation:
                "Defaulting compounds quickly: fixed fees hit hard on smaller loans, turning a ₹10k crisis far more expensive.",
              isMistake: true,
              betterAlternative:
                "Use available reserve or call the lender early to restructure before skipping a due date.",
              formula: {
                title: "2-Month Default Snowball",
                expression: `(2 × ₹500) + (₹${actualDebt.toLocaleString("en-IN")} × 24% × 2/12)`,
                result: `+₹${addedCost.toLocaleString("en-IN")} → ₹${defaultSim.totalOutstandingAfterDefault.toLocaleString("en-IN")} total owed`,
              },
              ledgerEntries: [
                { period: "M02", label: "Slow-month cash retained", type: "income", amount: 1000 },
                { period: "M02", label: "Late fees (2 missed months)", type: "penalty", amount: -defaultSim.totalLateFees },
                { period: "M02", label: "Penalty interest (24% p.a.)", type: "penalty", amount: -defaultSim.penaltyInterest },
              ],
              updatedFlags: { defaulted: true },
            };
          },
        },
      ],
    },
    "em-resolution": {
      id: "em-resolution",
      stepNumber: 4,
      title: "Month 3: Delayed Invoice Clears (+₹6,000)",
      timeframe: "Month 3 · Closing the Cycle",
      situation:
        "Your overdue freelance invoice finally arrives: +₹6,000 cash. Time to close out the emergency cycle wisely.",
      prompt: "How will you allocate the ₹6,000 client payment?",
      choices: [
        {
          key: "clear-debt-and-save",
          label: "Clear remaining debt first, move every rupee left to savings",
          summary: "Stop ongoing interest/penalties immediately and fortify your buffer.",
          tag: "Debt-First",
          tone: "positive",
          tradeoffHint: "Maximum net-worth recovery",
          resolve: (state) => {
            const debtToClear = Math.min(state.debt, 6000);
            const toSavings = 6000 - debtToClear;
            return {
              nextNodeId: null,
              financialImpact: 0,
              savingsDelta: toSavings,
              interestDelta: 0,
              debtDelta: -debtToClear,
              scoreDelta: 20,
              immediateOutcome:
                debtToClear > 0
                  ? `You cleared ₹${debtToClear.toLocaleString("en-IN")} of debt and added ₹${toSavings.toLocaleString("en-IN")} to savings.`
                  : "You added all ₹6,000 back into your emergency reserve.",
              longTermConsequence:
                "Paying down debt first locks in an instant guaranteed return equal to the interest avoided.",
              explanation:
                "Always wipe high-cost liabilities before letting surplus cash sit idle.",
              ledgerEntries: [
                { period: "M03", label: "Delayed client invoice cleared", type: "income", amount: 6000 },
                ...(debtToClear > 0
                  ? [{ period: "M03", label: "Debt cleared from invoice", type: "repayment" as const, amount: -debtToClear }]
                  : []),
                ...(toSavings > 0
                  ? [{ period: "M03", label: "Moved to emergency savings", type: "saving" as const, amount: toSavings }]
                  : []),
              ],
            };
          },
        },
        {
          key: "spend-windfall",
          label: "Spend ₹4,000 as a relief reward and save ₹2,000",
          summary: "Celebrate surviving a tough couple of months.",
          tag: "Reward Spend",
          tone: "caution",
          tradeoffHint: "Leaves debt lingering & reserve thinner",
          resolve: () => ({
            nextNodeId: null,
            financialImpact: 0,
            savingsDelta: 2000,
            interestDelta: 0,
            debtDelta: 0,
            scoreDelta: 5,
            immediateOutcome: "You spent ₹4,000 on wants and put ₹2,000 into savings.",
            longTermConsequence:
              "Any unpaid debt keeps dragging future cashflow, and your safety net takes longer to rebuild.",
            explanation:
              "Rewarding yourself before stabilizing your emergency reserve prolongs financial vulnerability.",
            ledgerEntries: [
              { period: "M03", label: "Delayed client invoice cleared", type: "income", amount: 6000 },
              { period: "M03", label: "Relief shopping reward", type: "expense", amount: -4000 },
              { period: "M03", label: "Partial savings deposit", type: "saving", amount: 2000 },
            ],
          }),
        },
      ],
    },
  },
  buildEndingReport: (state) => {
    const defaulted = Boolean(state.flags.defaulted);
    if (!defaulted && state.debt === 0 && state.score >= 80) {
      return {
        outcomeTitle: "Crisis Absorbed Without Debt",
        outcomeBadge: "Emergency Mastered",
        summary:
          "You used your emergency reserve for its true purpose, cut wants briefly, and weathered a slow month completely debt-free.",
        lessonsLearned: [
          "Emergency savings exist to be spent during crises — preventing 18%–24% loans.",
          "Temporary expense cuts speed up recovery without interest leakage.",
          "Debt-free households handle delayed income calmly instead of facing penalties.",
        ],
        keyTakeaway:
          "Your own cash reserve is the cheapest, fastest, and safest emergency line you will ever have.",
      };
    }
    if (defaulted) {
      return {
        outcomeTitle: "Default & Penalty Snowball",
        outcomeBadge: "High-Cost Lesson",
        summary: `Skipping scheduled payments added ₹${state.totalPenaltiesPaid.toLocaleString("en-IN")} in simulated late fees and penalty interest on top of your balance.`,
        lessonsLearned: [
          "Fixed late fees (₹500/mo) hurt disproportionately on small loans.",
          "24% p.a. penalty interest compounds every month payments stay overdue.",
          "Using existing cash reserves avoids both loan interest and default risk entirely.",
        ],
        keyTakeaway:
          "Never ignore a due date — negotiate early or use reserves before fees snowball.",
      };
    }
    return {
      outcomeTitle: "Managed Recovery",
      outcomeBadge: "Lessons Applied",
      summary:
        "You kept up with due dates and avoided default, though borrowing or delayed cuts left you with a thinner net position.",
      lessonsLearned: [
        "Compare borrowing APR (18% p.a.) against idle savings return before taking a loan.",
        "Rebuild your emergency buffer immediately after any crisis.",
      ],
      keyTakeaway:
        "Every rupee used from debt costs interest; prioritize debt-free reserves before lifestyle rewards.",
    };
  },
};
