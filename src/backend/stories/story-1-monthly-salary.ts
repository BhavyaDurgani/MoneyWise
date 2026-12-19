import {
  calculateDefaultConsequences,
  calculateLoanEmi,
  calculateSavingsGrowth,
} from "@/backend/finance/calculations";
import type { StoryDefinition } from "./types";

const MONTHLY_SURPLUS = 9000; // ₹20,000 salary - ₹11,000 fixed essentials

export const storyMonthlySalary: StoryDefinition = {
  meta: {
    slug: "the-monthly-salary",
    chapterCode: "CH.01",
    title: "The Monthly Salary",
    subtitle: "Turning a ₹9,000 monthly surplus into resilience instead of EMI drag",
    description:
      "Manage Aarav's first ₹20,000 paycheck (₹11,000 essentials, ₹9,000 surplus) across lifestyle spending, a gadget EMI temptation, a sudden phone repair, and a 6-month savings habit.",
    category: "Surplus & Savings",
    difficulty: "Beginner",
    estimatedDuration: "4 mins",
    characterName: "Aarav",
    characterRole: "Junior Operations Associate · First Job",
    coreConcepts: ["Surplus", "Interest", "EMI", "Default"],
    initialBalance: 9000, // Month 1 surplus in bank checking
    initialSavings: 0,
    initialDebt: 0,
    initialSetupItems: [
      { label: "Monthly Salary", amount: 20000, type: "income" },
      { label: "Rent & Utilities", amount: 5000, type: "expense" },
      { label: "Food & Groceries", amount: 3000, type: "expense" },
      { label: "Transport & Essentials", amount: 3000, type: "expense" },
      { label: "Month 1 Surplus Ready", amount: 9000, type: "asset" },
    ],
    learningObjectives: [
      "Separating fixed essentials (₹11,000) from flexible surplus (₹9,000)",
      "Paying yourself first before discretionary spending erodes the surplus",
      "Comparing 6% p.a. savings compounding against 18%–24% p.a. borrowing costs",
      "Absorbing sudden repairs from cash reserves instead of reactive loans",
    ],
    assumptions: [
      {
        label: "Simulated Savings Return",
        value: "6.0% p.a. (monthly compounding)",
        note: "Example rate for an accessible recurring/emergency savings account.",
      },
      {
        label: "Simulated Gadget EMI Rate",
        value: "18.0% p.a. over 6 months",
        note: "Example consumer-credit financing rate for electronics.",
      },
      {
        label: "Instant App Loan Rate",
        value: "24.0% p.a. over 3 months",
        note: "Example short-term emergency borrowing rate.",
      },
      {
        label: "Late Fee & Penalty (if missed)",
        value: "₹500/mo + 24% p.a. penalty",
        note: "Triggered only when active debt payments are skipped.",
      },
    ],
  },
  startNodeId: "m1-surplus",
  totalSteps: 4,
  nodes: {
    "m1-surplus": {
      id: "m1-surplus",
      stepNumber: 1,
      title: "Month 1: Allocate Your ₹9,000 Surplus",
      timeframe: "Month 1 · First Payday",
      situation:
        "Salary day! ₹20,000 arrived and ₹11,000 went straight to rent (₹5,000), food (₹3,000), transport (₹1,000), and utilities (₹2,000). You now hold ₹9,000 in cash surplus.",
      prompt: "How do you split Month 1's ₹9,000 before next payday?",
      assumptionsHighlight: "Savings earns 6.0% p.a. compounded monthly (example rate).",
      visual: {
        kind: "salary-split",
        highlightAmount: 9000,
        note: "₹20,000 salary → ₹11,000 essentials (55%) · ₹9,000 surplus (45%)",
      },
      choices: [
        {
          key: "save-6000-budget",
          label: "Move ₹6,000 to savings first, keep ₹1,000 buffer & spend ₹2,000",
          summary: "Pay yourself first, keep checking cash alive, and enjoy modest leisure.",
          tag: "Pay Yourself First",
          tone: "positive",
          tradeoffHint: "Saves ₹6,000 · +₹30 Month 1 interest",
          resolve: () => {
            const growth = calculateSavingsGrowth(0, 6000, 6, 1);
            return {
              nextNodeId: "m2-headphones",
              financialImpact: -8000, // ₹6,000 moved to savings + ₹2,000 leisure spent; ₹1,000 stays in cash
              savingsDelta: growth.finalBalance,
              interestDelta: growth.interestEarned,
              debtDelta: 0,
              scoreDelta: 25,
              immediateOutcome:
                `You locked ₹6,000 into savings (closing at ₹${growth.finalBalance.toLocaleString("en-IN")}), kept ₹1,000 cash in hand, and spent ₹2,000 on wants.`,
              longTermConsequence:
                "You enter Month 2 with a real emergency head start — ₹7,030 total liquidity before your next salary lands.",
              explanation:
                "Transferring savings on payday ensures routine spending only touches what remains, turning surplus into durable security.",
              formula: {
                title: "1-Month Savings Compounding",
                expression: "₹6,000 × (1 + 0.06 / 12)",
                result: `₹${growth.finalBalance.toLocaleString("en-IN")} (+₹${growth.interestEarned} interest)`,
              },
              ledgerEntries: [
                { period: "M01", label: "Transfer to savings (6% p.a.)", type: "saving", amount: 6000 },
                { period: "M01", label: "Interest earned (M01)", type: "interest", amount: growth.interestEarned },
                { period: "M01", label: "Leisure & weekend plans", type: "expense", amount: -2000 },
              ],
              updatedFlags: { savedMonth1: true, monthlySavingPlan: 6000 },
            };
          },
        },
        {
          key: "save-3000-balanced",
          label: "Save ₹3,000, keep ₹1,500 cash & spend ₹4,500 dining out",
          summary: "Build a starter cushion while giving yourself a wider social budget.",
          tag: "Balanced Split",
          tone: "neutral",
          tradeoffHint: "Saves ₹3,000 · Lower safety buffer",
          resolve: () => {
            const growth = calculateSavingsGrowth(0, 3000, 6, 1);
            return {
              nextNodeId: "m2-headphones",
              financialImpact: -7500, // ₹3,000 saved + ₹4,500 spent; ₹1,500 stays
              savingsDelta: growth.finalBalance,
              interestDelta: growth.interestEarned,
              debtDelta: 0,
              scoreDelta: 15,
              immediateOutcome:
                `You saved ₹3,000 (closing at ₹${growth.finalBalance.toLocaleString("en-IN")}), kept ₹1,500 in checking, and spent ₹4,500 on outings.`,
              longTermConsequence:
                "That ₹4,515 combined cushion helps, though a sudden ₹6,500 repair would still outpace it.",
              explanation:
                "Saving a third of your surplus builds the right habit, even if recovery from surprises takes longer.",
              formula: {
                title: "1-Month Savings Compounding",
                expression: "₹3,000 × (1 + 0.06 / 12)",
                result: `₹${growth.finalBalance.toLocaleString("en-IN")} (+₹${growth.interestEarned} interest)`,
              },
              ledgerEntries: [
                { period: "M01", label: "Transfer to savings (6% p.a.)", type: "saving", amount: 3000 },
                { period: "M01", label: "Interest earned (M01)", type: "interest", amount: growth.interestEarned },
                { period: "M01", label: "Dining & social outings", type: "expense", amount: -4500 },
              ],
              updatedFlags: { savedMonth1: true, monthlySavingPlan: 3000 },
            };
          },
        },
        {
          key: "spend-all-celebrate",
          label: "Spend all ₹9,000 celebrating your first paycheck",
          summary: "Clothes, dinners, and a weekend trip — start fresh next month.",
          tag: "Zero Saved",
          tone: "risk",
          tradeoffHint: "Cash drops to ₹0 · Zero buffer",
          resolve: () => ({
            nextNodeId: "m2-headphones",
            financialImpact: -9000,
            savingsDelta: 0,
            interestDelta: 0,
            debtDelta: 0,
            scoreDelta: 0,
            immediateOutcome:
              "You enjoyed a memorable first month — and closed Month 1 with ₹0 in cash and ₹0 in savings.",
            longTermConsequence:
              "With zero cushion, any surprise bill in Month 2 or 3 will push you straight toward high-cost borrowing.",
            explanation:
              "Spending the entire surplus creates lifestyle inflation: your cash stays empty regardless of earning ₹20,000.",
            isMistake: true,
            betterAlternative:
              "Automate ₹3,000–₹6,000 into savings on payday and celebrate guilt-free with the rest.",
            ledgerEntries: [
              { period: "M01", label: "Paycheck celebration spending", type: "expense", amount: -9000 },
            ],
            updatedFlags: { savedMonth1: false, monthlySavingPlan: 0 },
          }),
        },
      ],
    },
    "m2-headphones": {
      id: "m2-headphones",
      stepNumber: 2,
      title: "Month 2: The ₹12,000 Gadget Flash Sale",
      timeframe: "Month 2 · Payday + ₹9,000 Surplus",
      situation:
        "Month 2's ₹9,000 surplus has just been credited. A flash sale advertises wireless headphones + a smartwatch for ₹12,000 with 'easy 6-month EMI at 18% p.a.'",
      prompt: "How do you handle the flash sale while managing Month 2's ₹9,000 surplus?",
      assumptionsHighlight: "Simulated EMI: ₹12,000 at 18.0% p.a. for 6 months (example rate).",
      visual: {
        kind: "inflation-vs-emi",
        highlightAmount: 12000,
        note: "EMI adds ₹633 extra interest and locks ₹2,106/mo of future paychecks.",
      },
      choices: [
        {
          key: "skip-gadget-save",
          label: "Skip the sale — save ₹5,000 & spend ₹4,000 on routine wants",
          summary: "Keep future paychecks free of EMIs and grow your emergency buffer.",
          tag: "Debt-Free",
          tone: "positive",
          tradeoffHint: "Adds ₹5,000 + interest to reserve",
          resolve: (state) => {
            const growth = calculateSavingsGrowth(state.savings, 5000, 6, 1);
            const interestDelta = Math.max(0, growth.finalBalance - state.savings - 5000);
            return {
              nextNodeId: "m3-repair",
              financialImpact: MONTHLY_SURPLUS - 5000 - 4000, // 0 net change to prior cash; +9k in, -5k saved, -4k spent
              savingsDelta: 5000 + interestDelta,
              interestDelta,
              debtDelta: 0,
              scoreDelta: 22,
              immediateOutcome:
                `Month 2 surplus (+₹9,000) arrived; you saved ₹5,000 (earning ₹${interestDelta} interest) and spent ₹4,000.`,
              longTermConsequence:
                `Your reserve is now ₹${growth.finalBalance.toLocaleString("en-IN")} — ready for surprises without borrowing.`,
              explanation:
                "Skipping depreciating impulse bundles protects both your cash buffer and next month's income.",
              formula: {
                title: "Compounding Reserve Balance",
                expression: `(₹${state.savings.toLocaleString("en-IN")} + ₹5,000) × (1 + 0.06 / 12)`,
                result: `₹${growth.finalBalance.toLocaleString("en-IN")} (+₹${interestDelta} interest)`,
              },
              ledgerEntries: [
                { period: "M02", label: "Salary surplus credited", type: "income", amount: MONTHLY_SURPLUS },
                { period: "M02", label: "Transfer to savings (6% p.a.)", type: "saving", amount: 5000 },
                { period: "M02", label: "Interest earned (M02)", type: "interest", amount: interestDelta },
                { period: "M02", label: "Routine wants", type: "expense", amount: -4000 },
              ],
            };
          },
        },
        {
          key: "buy-budget-earphones",
          label: "Buy ₹1,500 wired earphones in cash & save ₹4,500",
          summary: "Solve the practical need cheaply, keep ₹0 debt.",
          tag: "Pragmatic",
          tone: "positive",
          tradeoffHint: "Saves ₹4,500 · Avoids ₹633 EMI interest",
          resolve: (state) => {
            const growth = calculateSavingsGrowth(state.savings, 4500, 6, 1);
            const interestDelta = Math.max(0, growth.finalBalance - state.savings - 4500);
            return {
              nextNodeId: "m3-repair",
              financialImpact: MONTHLY_SURPLUS - 1500 - 4500 - 3000,
              savingsDelta: 4500 + interestDelta,
              interestDelta,
              debtDelta: 0,
              scoreDelta: 20,
              immediateOutcome:
                `You paid ₹1,500 cash for earphones, spent ₹3,000 on wants, and saved ₹4,500 (+₹${interestDelta} interest).`,
              longTermConsequence:
                "You met your everyday need for 12% of the bundle price with zero future EMI burden.",
              explanation:
                "Choosing a lower-cost functional substitute preserves liquidity without feeling deprived.",
              ledgerEntries: [
                { period: "M02", label: "Salary surplus credited", type: "income", amount: MONTHLY_SURPLUS },
                { period: "M02", label: "Wired earphones (cash)", type: "expense", amount: -1500 },
                { period: "M02", label: "Transfer to savings (6% p.a.)", type: "saving", amount: 4500 },
                { period: "M02", label: "Interest earned (M02)", type: "interest", amount: interestDelta },
                { period: "M02", label: "Routine wants", type: "expense", amount: -3000 },
              ],
            };
          },
        },
        {
          key: "buy-emi-gadget",
          label: "Buy the ₹12,000 bundle on 6-month EMI (18% p.a.)",
          summary: "Take the gadgets today; commit ₹2,106/mo for 6 months.",
          tag: "18% p.a. EMI",
          tone: "risk",
          tradeoffHint: "Adds ₹10,527 remaining debt after EMI #1",
          resolve: (state) => {
            const emi = calculateLoanEmi(12000, 18, 6);
            const interestOnly = state.savings > 0 ? Math.round((state.savings * 0.06) / 12) : 0;
            const remainingDebt = emi.totalRepayment - emi.monthlyEmi;
            return {
              nextNodeId: "m3-repair",
              financialImpact: MONTHLY_SURPLUS - emi.monthlyEmi - 4000,
              savingsDelta: interestOnly,
              interestDelta: interestOnly - emi.totalInterest,
              debtDelta: remainingDebt,
              scoreDelta: 0,
              immediateOutcome:
                `You paid EMI #1 (₹${emi.monthlyEmi.toLocaleString("en-IN")}) and ₹4,000 wants, leaving ₹${remainingDebt.toLocaleString("en-IN")} owed over 5 months.`,
              longTermConsequence:
                `Total cost reaches ₹${emi.totalRepayment.toLocaleString("en-IN")} — ₹${emi.totalInterest.toLocaleString("en-IN")} extra in interest on depreciating gadgets.`,
              explanation:
                "Borrowing at 18% p.a. shrinks every upcoming paycheck until the loan is cleared.",
              isMistake: true,
              betterAlternative:
                "Save ₹4,000/month for 3 months to buy in cash with ₹0 interest (or pick ₹1,500 earphones).",
              formula: {
                title: "6-Month Reducing-Balance EMI",
                expression: "P=₹12,000, r=1.5%/mo, n=6 → EMI = P·r·(1+r)^n / ((1+r)^n − 1)",
                result: `₹${emi.monthlyEmi.toLocaleString("en-IN")}/mo · ₹${emi.totalInterest.toLocaleString("en-IN")} total interest`,
              },
              ledgerEntries: [
                { period: "M02", label: "Salary surplus credited", type: "income", amount: MONTHLY_SURPLUS },
                { period: "M02", label: "Gadget loan principal + interest", type: "debt", amount: emi.totalRepayment },
                { period: "M02", label: "EMI #1 paid", type: "repayment", amount: -emi.monthlyEmi },
                { period: "M02", label: "Routine wants", type: "expense", amount: -4000 },
                ...(interestOnly > 0
                  ? [{ period: "M02", label: "Existing savings interest", type: "interest" as const, amount: interestOnly }]
                  : []),
              ],
              updatedFlags: { hasGadgetEmi: true, monthlyEmi: emi.monthlyEmi },
            };
          },
        },
      ],
    },
    "m3-repair": {
      id: "m3-repair",
      stepNumber: 3,
      title: "Month 3: Sudden ₹6,500 Phone Repair",
      timeframe: "Month 3 · Urgent Expense",
      situation:
        "Month 3's ₹9,000 surplus arrived — and your work phone screen cracked. Repairs cost ₹6,500 today. Any active gadget EMI also comes due this month.",
      prompt: "How do you pay the ₹6,500 urgent repair bill?",
      visual: {
        kind: "emergency-bar",
        highlightAmount: 6500,
        note: "Emergency bill: ₹6,500 vs. cash reserves you built in Months 1–2.",
      },
      choices: [
        {
          key: "use-savings-buffer",
          label: "Pay ₹6,500 cash (from savings reserve & Month 3 surplus)",
          summary: "Absorb the shock without opening a new high-interest loan.",
          tag: "Self-Funded",
          tone: "positive",
          tradeoffHint: "0% borrowing interest · Keeps credit clean",
          resolve: (state) => {
            const existingEmi = Math.min(state.debt, Number(state.flags.monthlyEmi || 0));
            const availableCash = state.balance + MONTHLY_SURPLUS - existingEmi;
            const fromSavings = Math.min(state.savings, Math.max(0, 6500 - Math.max(0, availableCash)));
            // Prefer draining emergency reserve first when user built one
            const actualFromSavings = state.savings >= 6500 ? 6500 : fromSavings;
            const actualFromCash = 6500 - actualFromSavings;
            const netCashChange = MONTHLY_SURPLUS - existingEmi - actualFromCash;
            const willHaveDebt = state.debt - existingEmi > 0;

            return {
              nextNodeId: willHaveDebt ? "m4-debt-crunch" : "m4-six-month-plan",
              financialImpact: netCashChange,
              savingsDelta: -actualFromSavings,
              interestDelta: 0,
              debtDelta: -existingEmi,
              scoreDelta: actualFromSavings >= 6500 ? 25 : 18,
              immediateOutcome:
                actualFromSavings >= 6500
                  ? `Your emergency reserve covered the full ₹6,500 repair. Month 3 surplus kept your checking buffer strong.`
                  : `You covered ₹${actualFromSavings.toLocaleString("en-IN")} from savings and ₹${actualFromCash.toLocaleString("en-IN")} from cash surplus.`,
              longTermConsequence: willHaveDebt
                ? "You avoided a second loan, though your remaining gadget EMI still tightens Month 4."
                : "You stayed completely debt-free and avoided losing 24% p.a. to an instant app loan.",
              explanation:
                "Emergency funds exist to be spent during real shocks — replacing a 24% loan with your own 6% cash saves an 18% rate spread.",
              ledgerEntries: [
                { period: "M03", label: "Salary surplus credited", type: "income", amount: MONTHLY_SURPLUS },
                ...(existingEmi > 0
                  ? [{ period: "M03", label: "Gadget EMI #2 paid", type: "repayment" as const, amount: -existingEmi }]
                  : []),
                { period: "M03", label: "Phone screen repair (cash/reserve)", type: "expense", amount: -6500 },
              ],
            };
          },
        },
        {
          key: "borrow-instant-app",
          label: "Take a ₹6,500 instant app loan (24% p.a. for 3 months)",
          summary: "Keep today's cash untouched; add a second monthly EMI.",
          tag: "24% App Loan",
          tone: "risk",
          tradeoffHint: "Stacks high-interest debt on future paychecks",
          resolve: (state) => {
            const existingEmi = Math.min(state.debt, Number(state.flags.monthlyEmi || 0));
            const appLoan = calculateLoanEmi(6500, 24, 3);
            const remainingAppDebt = appLoan.totalRepayment - appLoan.monthlyEmi;
            return {
              nextNodeId: "m4-debt-crunch",
              financialImpact: MONTHLY_SURPLUS - existingEmi - appLoan.monthlyEmi,
              savingsDelta: 0,
              interestDelta: -appLoan.totalInterest,
              debtDelta: remainingAppDebt - existingEmi,
              scoreDelta: -5,
              immediateOutcome:
                `You paid EMI #1 (₹${appLoan.monthlyEmi.toLocaleString("en-IN")}) on the repair loan${existingEmi > 0 ? ` plus ₹${existingEmi.toLocaleString("en-IN")} gadget EMI` : ""}.`,
              longTermConsequence:
                `Borrowing at 24% p.a. costs ₹${appLoan.totalInterest.toLocaleString("en-IN")} extra interest over just 90 days.`,
              explanation:
                "Taking 24% debt while holding savings at 6% means you lose 18% net annual return on every borrowed rupee.",
              isMistake: true,
              betterAlternative:
                "Always spend your own 6% emergency reserve before taking a 24% short-term loan.",
              formula: {
                title: "3-Month Instant Loan Cost",
                expression: "P=₹6,500, r=2%/mo, n=3",
                result: `₹${appLoan.monthlyEmi.toLocaleString("en-IN")}/mo · ₹${appLoan.totalInterest.toLocaleString("en-IN")} interest`,
              },
              ledgerEntries: [
                { period: "M03", label: "Salary surplus credited", type: "income", amount: MONTHLY_SURPLUS },
                ...(existingEmi > 0
                  ? [{ period: "M03", label: "Gadget EMI #2 paid", type: "repayment" as const, amount: -existingEmi }]
                  : []),
                { period: "M03", label: "App loan (24% p.a. total due)", type: "debt", amount: appLoan.totalRepayment },
                { period: "M03", label: "App loan EMI #1 paid", type: "repayment", amount: -appLoan.monthlyEmi },
              ],
              updatedFlags: { tookAppLoan: true },
            };
          },
        },
      ],
    },
    "m4-six-month-plan": {
      id: "m4-six-month-plan",
      stepNumber: 4,
      title: "Months 4–6: Lock In Your 6-Month Habit",
      timeframe: "Months 4–6 · Debt-Free Growth",
      situation:
        "You enter Month 4 completely debt-free! Over the next 3 months, ₹27,000 in salary surplus arrives (₹9,000 × 3). Now decide how much to automate into compounding savings.",
      prompt: "Choose your 3-month savings plan to finish the half-year:",
      assumptionsHighlight: "Simulated 6.0% p.a. monthly compounding across 3 months.",
      visual: {
        kind: "salary-split",
        highlightAmount: 27000,
        note: "Debt-free bonus: all ₹27,000 surplus across Months 4–6 belongs to you.",
      },
      choices: [
        {
          key: "automate-5000-rd",
          label: "Automate ₹5,000/month into savings (₹15,000 total)",
          summary: "Enjoy ₹4,000/mo lifestyle and let compound interest build momentum.",
          tag: "Wealth Builder",
          tone: "positive",
          tradeoffHint: "Strong half-year reserve + compounding",
          resolve: (state) => {
            const growth = calculateSavingsGrowth(state.savings, 5000, 6, 3);
            const interestDelta = Math.max(0, growth.finalBalance - state.savings - 15000);
            return {
              nextNodeId: null,
              financialImpact: 3 * (MONTHLY_SURPLUS - 5000 - 4000),
              savingsDelta: 15000 + interestDelta,
              interestDelta,
              debtDelta: 0,
              scoreDelta: 28,
              immediateOutcome:
                `You automated ₹15,000 over 3 months and earned ₹${interestDelta.toLocaleString("en-IN")} more in simulated interest.`,
              longTermConsequence:
                `You finish Month 6 debt-free with ₹${growth.finalBalance.toLocaleString("en-IN")} saved — beating 1 full month of essential bills (₹11,000)!`,
              explanation:
                "Automating savings transfers turns willpower into a default system, keeping you ahead of future emergencies.",
              formula: {
                title: "3-Month Recurring Deposit Growth",
                expression: `Start ₹${state.savings.toLocaleString("en-IN")} + ₹5,000/mo @ 6% p.a. (3 mo)`,
                result: `₹${growth.finalBalance.toLocaleString("en-IN")} (+₹${interestDelta} interest)`,
              },
              ledgerEntries: [
                { period: "M04–06", label: "3 months salary surplus", type: "income", amount: 27000 },
                { period: "M04–06", label: "Automated savings (₹5k × 3)", type: "saving", amount: 15000 },
                { period: "M04–06", label: "Interest earned (6% p.a.)", type: "interest", amount: interestDelta },
                { period: "M04–06", label: "Discretionary spending", type: "expense", amount: -12000 },
              ],
            };
          },
        },
        {
          key: "save-2000-spend-rest",
          label: "Save ₹2,000/month and spend ₹7,000/month on lifestyle",
          summary: "Keep a minimal saving habit while expanding everyday spending.",
          tag: "Modest",
          tone: "neutral",
          tradeoffHint: "Slower progress toward 3-month emergency goal",
          resolve: (state) => {
            const growth = calculateSavingsGrowth(state.savings, 2000, 6, 3);
            const interestDelta = Math.max(0, growth.finalBalance - state.savings - 6000);
            return {
              nextNodeId: null,
              financialImpact: 3 * (MONTHLY_SURPLUS - 2000 - 7000),
              savingsDelta: 6000 + interestDelta,
              interestDelta,
              debtDelta: 0,
              scoreDelta: 12,
              immediateOutcome:
                `You saved ₹6,000 across 3 months and enjoyed ₹21,000 in discretionary spending.`,
              longTermConsequence:
                `Your savings ended at ₹${growth.finalBalance.toLocaleString("en-IN")} — steady, though smaller if a bigger shock hits.`,
              explanation:
                "Saving something always beats saving nothing, though higher lifestyle burn slows long-term independence.",
              ledgerEntries: [
                { period: "M04–06", label: "3 months salary surplus", type: "income", amount: 27000 },
                { period: "M04–06", label: "Automated savings (₹2k × 3)", type: "saving", amount: 6000 },
                { period: "M04–06", label: "Interest earned (6% p.a.)", type: "interest", amount: interestDelta },
                { period: "M04–06", label: "Lifestyle spending", type: "expense", amount: -21000 },
              ],
            };
          },
        },
      ],
    },
    "m4-debt-crunch": {
      id: "m4-debt-crunch",
      stepNumber: 4,
      title: "Months 4–6: Clearing Active EMIs vs. Missing Payments",
      timeframe: "Months 4–6 · Branched Debt Path",
      situation:
        "Because you still carry debt into Month 4, your upcoming ₹27,000 surplus (₹9,000 × 3) isn't fully free. You must decide whether to clear everything aggressively or delay payments.",
      prompt: "How do you manage your remaining debt across Months 4–6?",
      assumptionsHighlight: "Skipping payments triggers ₹500/mo late fee + 24% p.a. penalty interest.",
      visual: {
        kind: "debt-snowball",
        note: "Delayed repayments add flat late fees + penalty interest on top of your principal.",
      },
      choices: [
        {
          key: "clear-all-debt-first",
          label: "Dedicate surplus to clear all remaining debt & save the rest",
          summary: "Stop interest drag immediately and finish Month 6 debt-free.",
          tag: "Recovery Plan",
          tone: "positive",
          tradeoffHint: "Eliminates debt & avoids late-fee penalties",
          resolve: (state) => {
            const debtToClear = state.debt;
            const leftover = Math.max(0, 27000 - debtToClear - 9000); // keep ₹3k/mo minimal wants
            const shortfallFromCash = Math.max(0, debtToClear + 9000 - 27000);
            const growth = calculateSavingsGrowth(state.savings, Math.round(leftover / 3), 6, 3);
            const interestDelta = Math.max(0, growth.finalBalance - state.savings - leftover);
            return {
              nextNodeId: null,
              financialImpact: 27000 - debtToClear - 9000 - leftover + (shortfallFromCash > 0 ? 0 : 0),
              savingsDelta: leftover + interestDelta,
              interestDelta,
              debtDelta: -debtToClear,
              scoreDelta: 18,
              immediateOutcome:
                `You paid off all ₹${debtToClear.toLocaleString("en-IN")} of debt, budgeted ₹9,000 for 3 months of wants, and added ₹${leftover.toLocaleString("en-IN")} to savings.`,
              longTermConsequence:
                "You recovered cleanly with ₹0 debt — a solid comeback, though earlier EMIs reduced your final wealth compared to staying debt-free.",
              explanation:
                "Clearing 18%–24% debt before piling money into 6% savings delivers an instant guaranteed net return.",
              ledgerEntries: [
                { period: "M04–06", label: "3 months salary surplus", type: "income", amount: 27000 },
                { period: "M04–06", label: "Full debt payoff", type: "repayment", amount: -debtToClear },
                { period: "M04–06", label: "Minimal discretionary spend", type: "expense", amount: -9000 },
                ...(leftover > 0
                  ? [
                      { period: "M04–06", label: "Saved remaining surplus", type: "saving" as const, amount: leftover },
                      { period: "M04–06", label: "Interest earned (6% p.a.)", type: "interest" as const, amount: interestDelta },
                    ]
                  : []),
              ],
            };
          },
        },
        {
          key: "skip-emi-default",
          label: "Keep spending ₹7,000/mo & skip 2 EMI payments",
          summary: "Prioritize lifestyle now and push debt past Month 6.",
          tag: "Triggers Default",
          tone: "risk",
          tradeoffHint: "Adds ₹1,000 late fees + 24% penalty interest",
          resolve: (state) => {
            const baseDebt = Math.max(0, state.debt);
            const def = calculateDefaultConsequences(baseDebt, 2, 500, 24);
            const addedPenalty = def.totalLateFees + def.penaltyInterest;
            return {
              nextNodeId: null,
              financialImpact: 27000 - 21000, // kept ₹6,000 cash instead of paying debt
              savingsDelta: 0,
              interestDelta: -addedPenalty,
              debtDelta: addedPenalty,
              scoreDelta: -15,
              penaltyAdded: addedPenalty,
              immediateOutcome:
                `Skipping 2 months added ₹${def.totalLateFees.toLocaleString("en-IN")} in late fees and ₹${def.penaltyInterest.toLocaleString("en-IN")} in penalty interest.`,
              longTermConsequence:
                `Your unpaid debt jumped from ₹${baseDebt.toLocaleString("en-IN")} to ₹${def.totalOutstandingAfterDefault.toLocaleString("en-IN")} — and credit history takes a simulated hit.`,
              explanation:
                "Default isn't just 'paying later': lenders stack fixed late fees and higher penalty APR on your unpaid balance.",
              isMistake: true,
              betterAlternative:
                "Trim discretionary spending temporarily to pay at least the scheduled EMI and avoid compounding penalties.",
              formula: {
                title: "2-Month Default Penalty Model",
                expression: `(2 × ₹500) + (₹${baseDebt.toLocaleString("en-IN")} × 24% × 2/12)`,
                result: `+₹${addedPenalty.toLocaleString("en-IN")} penalties → ₹${def.totalOutstandingAfterDefault.toLocaleString("en-IN")} owed`,
              },
              ledgerEntries: [
                { period: "M04–06", label: "3 months salary surplus", type: "income", amount: 27000 },
                { period: "M04–06", label: "Lifestyle spending (₹7k × 3)", type: "expense", amount: -21000 },
                { period: "M04–06", label: "Late fees (2 missed months)", type: "penalty", amount: -def.totalLateFees },
                { period: "M04–06", label: "Penalty interest (24% p.a.)", type: "penalty", amount: -def.penaltyInterest },
              ],
              updatedFlags: { defaulted: true },
            };
          },
        },
      ],
    },
  },
  buildEndingReport: (state) => {
    const netWorth = state.balance + state.savings - state.debt;
    if (state.flags.defaulted) {
      return {
        outcomeTitle: "Default & Interest Spiral Lesson",
        outcomeBadge: "High-Cost Trap Observed",
        summary:
          "Lifestyle spending plus missed EMIs turned everyday wants into ₹500/mo late fees and 24% p.a. penalty interest.",
        lessonsLearned: [
          "Late fees and penalty APR turn small shortfalls into expensive debt fast.",
          "Spending 100% of surplus forces you onto reactive credit when a phone breaks.",
          "An automated payday transfer protects both liquidity and credit standing.",
        ],
        keyTakeaway:
          "Pay yourself first — every rupee buffered today blocks an expensive 18%–24% loan tomorrow.",
      };
    }
    if (state.score >= 85 && state.debt === 0) {
      return {
        outcomeTitle: "Resilient Salary Planner",
        outcomeBadge: "Debt-Free · Strong Buffer",
        summary: `You protected your ₹9,000 surplus, avoided unnecessary EMI interest, and finished with ${netWorth >= 0 ? `₹${netWorth.toLocaleString("en-IN")}` : "₹0"} net worth and ₹0 debt.`,
        lessonsLearned: [
          "Paying yourself first turns a modest ₹9,000 surplus into real emergency security.",
          "Cash reserves absorb ₹6,500 shocks with zero interest leakage.",
          "Consistent monthly deposits + 6% compounding steadily build momentum.",
        ],
        keyTakeaway:
          "A budget isn't restriction — it decides where your surplus goes before impulse choices claim it.",
      };
    }
    return {
      outcomeTitle: "Steady Recovery Earner",
      outcomeBadge: "Progress Built",
      summary:
        "You stayed clear of default and built positive savings, though earlier spending or EMI choices trimmed your final net worth.",
      lessonsLearned: [
        "Even small EMIs reduce your flexibility when an unexpected repair hits.",
        "Aim for at least 1 month of essential expenses (₹11,000) in liquid savings.",
        "Clearing 18%–24% debt beats earning 6% savings interest every time.",
      ],
      keyTakeaway:
        "Automate a fixed savings transfer on payday so emergencies never hijack your paycheck.",
    };
  },
};
