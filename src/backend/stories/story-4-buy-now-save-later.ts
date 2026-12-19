import {
  calculateDefaultConsequences,
  calculateInflationImpact,
  calculateLoanEmi,
  calculateSavingsGrowth,
} from "@/backend/finance/calculations";
import type { StoryDefinition } from "./types";

export const storyBuyNowSaveLater: StoryDefinition = {
  meta: {
    slug: "buy-now-or-save-later",
    chapterCode: "CH.04",
    title: "Buy Now or Save Later",
    subtitle: "Weighing 18% EMI loans against 6% inflation and 7% savings growth",
    description:
      "Ananya needs a ₹40,000 laptop for upskilling. Compare buying today on an 18% p.a. loan, saving for 9 months at 7% p.a. as prices inflate at 6% p.a., or buying a ₹26,000 value model in 5 months.",
    category: "Inflation & EMI",
    difficulty: "Advanced",
    estimatedDuration: "5 mins",
    characterName: "Ananya",
    characterRole: "College Senior & Part-Time Intern",
    coreConcepts: ["Inflation", "EMI", "Interest", "Default"],
    initialBalance: 0, // All ₹8,000 starts in the dedicated laptop goal fund
    initialSavings: 8000,
    initialDebt: 0,
    initialSetupItems: [
      { label: "Laptop Price Today (Month 0)", amount: 40000, type: "expense" },
      { label: "Value Refurbished Alternative", amount: 26000, type: "expense" },
      { label: "Existing Laptop Fund", amount: 8000, type: "asset" },
      { label: "Monthly Saving Capacity", amount: 4000, type: "income" },
    ],
    learningObjectives: [
      "Calculating Future Cost = Current Cost × (1 + Inflation Rate)^Years",
      "Distinguishing nominal rupees from real purchasing power",
      "Comparing 18% p.a. EMI interest against 6% p.a. inflation (a 3× gap)",
      "Seeing how lower-cost value alternatives shorten waiting time and eliminate debt",
    ],
    assumptions: [
      {
        label: "Simulated Inflation Rate",
        value: "6.0% p.a.",
        note: "Example rate: Future Cost = Current Cost × (1 + 0.06)^Years.",
      },
      {
        label: "Consumer Laptop Loan Rate",
        value: "18.0% p.a. for 12 months",
        note: "Example EMI financing rate for ₹32,000 borrowed after ₹8,000 down.",
      },
      {
        label: "Goal Savings Return",
        value: "7.0% p.a. (monthly compounding)",
        note: "Example return slightly above 6% p.a. inflation.",
      },
      {
        label: "Late Fee & Penalty (if missed)",
        value: "₹500/mo + 24% p.a. penalty",
        note: "Applies on loan path if EMIs are skipped.",
      },
    ],
  },
  startNodeId: "bn-goal",
  totalSteps: 3,
  nodes: {
    "bn-goal": {
      id: "bn-goal",
      stepNumber: 1,
      title: "Month 0: Acquire Your Laptop",
      timeframe: "Month 0 · Purchase Path",
      situation:
        "You have ₹8,000 saved and can put aside ₹4,000/month. The laptop costs ₹40,000 today while prices inflate at 6% p.a. (simulated). We track liquid net position (cash + savings − debt).",
      prompt: "Which purchase strategy will you choose?",
      assumptionsHighlight: "Loan: 18% p.a. (12 mo) · Savings: 7% p.a. · Inflation: 6% p.a.",
      visual: {
        kind: "inflation-vs-emi",
        highlightAmount: 40000,
        note: "9 months of 6% inflation adds ₹1,787; a 12-month 18% loan adds ₹3,204.",
      },
      choices: [
        {
          key: "buy-now-loan",
          label: "Buy today: ₹8,000 down + ₹32,000 loan (18% p.a., 12 mo)",
          summary: "Get the laptop right away and commit ₹2,934/mo in EMIs.",
          tag: "18% p.a. EMI",
          tone: "risk",
          tradeoffHint: "Adds ₹3,204 interest · Locks ₹2,934/mo cashflow",
          resolve: () => {
            const emi = calculateLoanEmi(32000, 18, 12);
            return {
              nextNodeId: "bn-loan-stress",
              financialImpact: 0,
              savingsDelta: -8000,
              interestDelta: -emi.totalInterest,
              debtDelta: emi.totalRepayment,
              scoreDelta: 8,
              immediateOutcome:
                `You paid ₹8,000 down and borrowed ₹32,000. Monthly EMI: ₹${emi.monthlyEmi.toLocaleString("en-IN")}/mo for 12 months.`,
              longTermConsequence:
                `Total laptop cost becomes ₹${(8000 + emi.totalRepayment).toLocaleString("en-IN")} — ₹${emi.totalInterest.toLocaleString("en-IN")} paid in interest.`,
              explanation:
                "Borrowing at 18% p.a. costs 3× more per year than 6% p.a. inflation — convenience carries a measurable rupee price.",
              isMistake: true,
              betterAlternative:
                "Saving ₹4,000/mo for 9 months (or buying the ₹26,000 model in 5 months) saves ₹3,204 in interest.",
              formula: {
                title: "12-Month Laptop Loan EMI",
                expression: "P=₹32,000, r=1.5%/mo, n=12",
                result: `₹${emi.monthlyEmi.toLocaleString("en-IN")}/mo · Total ₹${emi.totalRepayment.toLocaleString("en-IN")} (+₹${emi.totalInterest})`,
              },
              ledgerEntries: [
                { period: "M00", label: "Down payment from fund", type: "expense", amount: -8000 },
                { period: "M00", label: "Laptop loan (18% p.a., 12 mo)", type: "debt", amount: emi.totalRepayment },
                { period: "M00", label: "Committed loan interest", type: "interest", amount: -emi.totalInterest },
              ],
              updatedFlags: { path: "loan", monthlyEmi: emi.monthlyEmi, totalLoan: emi.totalRepayment },
            };
          },
        },
        {
          key: "save-9-months",
          label: "Save ₹4,000/month for 9 months at 7% p.a. and buy in cash",
          summary: "Wait 9 months, beat 6% p.a. inflation, and pay ₹0 loan interest.",
          tag: "Save & Wait",
          tone: "positive",
          tradeoffHint: "Buys ₹41,787 laptop outright · Keeps surplus cash",
          resolve: () => {
            const savings = calculateSavingsGrowth(8000, 4000, 7, 9);
            const inflated = calculateInflationImpact(40000, 6, 0.75);
            const leftoverAfterBuy = savings.finalBalance - inflated.futurePrice;
            return {
              nextNodeId: "bn-inflation-check",
              financialImpact: 0,
              savingsDelta: leftoverAfterBuy - 8000, // closing fund after paying inflated cash price
              interestDelta: savings.interestEarned,
              debtDelta: 0,
              scoreDelta: 30,
              immediateOutcome:
                `After 9 months you saved ₹${savings.finalBalance.toLocaleString("en-IN")} (+₹${savings.interestEarned.toLocaleString("en-IN")} interest), bought the laptop at its inflated price of ₹${inflated.futurePrice.toLocaleString("en-IN")}, and kept ₹${leftoverAfterBuy.toLocaleString("en-IN")}!`,
              longTermConsequence:
                `Inflation added ₹${inflated.priceIncrease.toLocaleString("en-IN")}, yet earning 7% p.a. and avoiding 18% EMI left you ahead debt-free.`,
              explanation:
                "When your savings return (7%) beats inflation (6%) and you dodge an 18% loan, real purchasing power actually improves.",
              inflationLossAdded: inflated.priceIncrease,
              formula: {
                title: "9-Month Inflation vs. Savings",
                expression: "₹40,000 × (1 + 0.06)^0.75",
                result: `Future price ₹${inflated.futurePrice.toLocaleString("en-IN")} (+₹${inflated.priceIncrease.toLocaleString("en-IN")}) vs ₹${savings.finalBalance.toLocaleString("en-IN")} saved`,
              },
              ledgerEntries: [
                { period: "M01–09", label: "Monthly savings (₹4k × 9)", type: "saving", amount: 36000 },
                { period: "M01–09", label: "Interest earned (7% p.a.)", type: "interest", amount: savings.interestEarned },
                { period: "M09", label: "Inflation price rise (6% p.a.)", type: "inflation", amount: -inflated.priceIncrease },
                { period: "M09", label: "Laptop purchased outright", type: "expense", amount: -inflated.futurePrice },
              ],
              updatedFlags: { path: "save", remainingCash: leftoverAfterBuy },
            };
          },
        },
        {
          key: "buy-budget-alternative",
          label: "Buy a ₹26,000 refurbished laptop in 5 months (no loan)",
          summary: "Cut target price by ₹14,000, wait 5 months, and bank extra cash.",
          tag: "Value Choice",
          tone: "positive",
          tradeoffHint: "Owns laptop 4 months sooner · Saves ₹15k+ cash",
          resolve: () => {
            const savings = calculateSavingsGrowth(8000, 4000, 7, 5);
            const inflatedBudget = calculateInflationImpact(26000, 6, 5 / 12);
            const leftoverAfterBuy = savings.finalBalance - inflatedBudget.futurePrice;
            return {
              nextNodeId: "bn-inflation-check",
              financialImpact: 0,
              savingsDelta: leftoverAfterBuy - 8000,
              interestDelta: savings.interestEarned,
              debtDelta: 0,
              scoreDelta: 32,
              immediateOutcome:
                `In 5 months you accumulated ₹${savings.finalBalance.toLocaleString("en-IN")}, bought the value laptop at ₹${inflatedBudget.futurePrice.toLocaleString("en-IN")}, and kept ₹${leftoverAfterBuy.toLocaleString("en-IN")} unspent!`,
              longTermConsequence:
                "Lowering the target price cut both waiting time and inflation drag while keeping ₹0 debt.",
              explanation:
                "Choosing a fit-for-purpose model frees cash that compounds for future goals or emergencies.",
              inflationLossAdded: inflatedBudget.priceIncrease,
              formula: {
                title: "5-Month Inflation on Value Laptop",
                expression: "₹26,000 × (1 + 0.06)^(5/12)",
                result: `Future price ₹${inflatedBudget.futurePrice.toLocaleString("en-IN")} (+₹${inflatedBudget.priceIncrease.toLocaleString("en-IN")})`,
              },
              ledgerEntries: [
                { period: "M01–05", label: "Monthly savings (₹4k × 5)", type: "saving", amount: 20000 },
                { period: "M01–05", label: "Interest earned (7% p.a.)", type: "interest", amount: savings.interestEarned },
                { period: "M05", label: "Inflation price rise (6% p.a.)", type: "inflation", amount: -inflatedBudget.priceIncrease },
                { period: "M05", label: "Refurbished laptop (cash)", type: "expense", amount: -inflatedBudget.futurePrice },
              ],
              updatedFlags: { path: "budget", remainingCash: leftoverAfterBuy },
            };
          },
        },
      ],
    },
    "bn-loan-stress": {
      id: "bn-loan-stress",
      stepNumber: 2,
      title: "Month 6: Exam Fee Hits Mid-Loan",
      timeframe: "Month 6 · Active EMI Stress Test",
      situation:
        "You paid 6 EMIs on schedule out of your ₹4,000/mo budget (₹17,604 paid, ₹17,600 remaining). Suddenly a ₹4,500 semester exam fee is due the same week as EMI #7.",
      prompt: "How do you manage Month 6's crunch while carrying an 18% EMI?",
      assumptionsHighlight: "Missing 2 EMIs adds ₹500/mo late fee + 24% p.a. penalty on remaining debt.",
      visual: {
        kind: "debt-snowball",
        note: "Halfway through a 12-month loan, fixed EMIs leave very thin room for surprises.",
      },
      choices: [
        {
          key: "cover-exam-pay-emi",
          label: "Cut wants & work extra shifts to pay exam fee + EMI #7 on time",
          summary: "Stay current on your loan with ₹0 late fees.",
          tag: "On-Time",
          tone: "positive",
          tradeoffHint: "Protects credit · Reduces remaining balance",
          resolve: (state) => {
            const paidSoFar = Math.min(state.debt, 6 * Number(state.flags.monthlyEmi || 2934));
            const emi7 = Math.min(state.debt - paidSoFar, Number(state.flags.monthlyEmi || 2934));
            const totalCleared = paidSoFar + emi7;
            // Budget covered 6×₹4000=₹24k minus 6×EMI=₹6,396 saved cash across 6 mo minus ₹4,500 exam fee
            const surplusSaved = 24000 - paidSoFar - 4500;
            return {
              nextNodeId: "bn-loan-wrap",
              financialImpact: Math.max(0, surplusSaved + 4000 - emi7),
              savingsDelta: 0,
              interestDelta: 0,
              debtDelta: -totalCleared,
              scoreDelta: 18,
              immediateOutcome:
                `After 7 EMIs (₹${totalCleared.toLocaleString("en-IN")} paid) and the ₹4,500 exam fee, you stayed completely penalty-free.`,
              longTermConsequence:
                "Only 5 EMIs remain — discipline during tight months prevented default penalties.",
              explanation:
                "EMIs shrink monthly breathing room, so keeping a cash cushion alongside loans is vital.",
              ledgerEntries: [
                { period: "M01–06", label: "6 mo income (₹4k × 6)", type: "income", amount: 24000 },
                { period: "M01–06", label: "6 EMIs paid on schedule", type: "repayment", amount: -paidSoFar },
                { period: "M06", label: "Semester exam fee", type: "expense", amount: -4500 },
                { period: "M07", label: "EMI #7 paid on time", type: "repayment", amount: -emi7 },
              ],
            };
          },
        },
        {
          key: "miss-two-laptop-emis",
          label: "Pay the exam fee & skip 2 laptop EMIs",
          summary: "Hold onto cash now; let late fees & penalty interest accrue.",
          tag: "Triggers Default",
          tone: "risk",
          tradeoffHint: "Adds ₹1,000 late fees + 24% penalty on unpaid balance",
          resolve: (state) => {
            const paidSoFar = Math.min(state.debt, 6 * Number(state.flags.monthlyEmi || 2934));
            const remainingBalance = Math.max(0, state.debt - paidSoFar);
            const def = calculateDefaultConsequences(remainingBalance, 2, 500, 24);
            const addedPenalty = def.totalLateFees + def.penaltyInterest;
            return {
              nextNodeId: "bn-loan-wrap",
              financialImpact: Math.max(0, 24000 - paidSoFar - 4500),
              savingsDelta: 0,
              interestDelta: -addedPenalty,
              debtDelta: -paidSoFar + addedPenalty,
              scoreDelta: -15,
              penaltyAdded: addedPenalty,
              immediateOutcome:
                `Skipping 2 EMIs on ₹${remainingBalance.toLocaleString("en-IN")} added ₹${def.totalLateFees.toLocaleString("en-IN")} late fees + ₹${def.penaltyInterest.toLocaleString("en-IN")} penalty interest!`,
              longTermConsequence:
                `Remaining laptop debt jumped to ₹${def.totalOutstandingAfterDefault.toLocaleString("en-IN")}.`,
              explanation:
                "Combining a consumer loan with an unexpected fee makes default penalties pile on top of original EMI interest.",
              isMistake: true,
              betterAlternative:
                "Save ahead before buying big electronics so fixed EMIs never collide with semester fees.",
              formula: {
                title: "2-Month Default Penalty",
                expression: `(2 × ₹500) + (₹${remainingBalance.toLocaleString("en-IN")} × 24% × 2/12)`,
                result: `+₹${addedPenalty.toLocaleString("en-IN")} penalties`,
              },
              ledgerEntries: [
                { period: "M01–06", label: "6 mo income (₹4k × 6)", type: "income", amount: 24000 },
                { period: "M01–06", label: "6 EMIs paid", type: "repayment", amount: -paidSoFar },
                { period: "M06", label: "Semester exam fee", type: "expense", amount: -4500 },
                { period: "M07–08", label: "Late fees (2 missed EMIs)", type: "penalty", amount: -def.totalLateFees },
                { period: "M07–08", label: "Penalty interest (24% p.a.)", type: "penalty", amount: -def.penaltyInterest },
              ],
              updatedFlags: { defaulted: true },
            };
          },
        },
      ],
    },
    "bn-loan-wrap": {
      id: "bn-loan-wrap",
      stepNumber: 3,
      title: "Month 9: ₹18,000 Internship Stipend Bonus",
      timeframe: "Month 9 · Final Loan Settlement",
      situation:
        "Great news — your summer internship paid an ₹18,000 completion bonus! You can finally clear the remaining laptop loan balance right now.",
      prompt: "How will you use the ₹18,000 bonus?",
      choices: [
        {
          key: "prepay-entire-loan",
          label: "Pay off the remaining laptop loan in full & save every rupee left",
          summary: "Walk away debt-free with zero lingering penalty risk.",
          tag: "Debt-Free Exit",
          tone: "positive",
          tradeoffHint: "Stops all ongoing interest/penalties immediately",
          resolve: (state) => {
            const cleared = Math.min(state.debt, 18000);
            const leftoverToSave = Math.max(0, 18000 - cleared);
            return {
              nextNodeId: null,
              financialImpact: 0,
              savingsDelta: leftoverToSave,
              interestDelta: 0,
              debtDelta: -cleared,
              scoreDelta: 22,
              immediateOutcome:
                `You paid ₹${cleared.toLocaleString("en-IN")} toward debt and saved ₹${leftoverToSave.toLocaleString("en-IN")} from your bonus.`,
              longTermConsequence:
                state.debt - cleared === 0
                  ? "Loan fully settled! You now own the laptop outright with ₹0 remaining debt."
                  : `Penalty charges left ₹${(state.debt - cleared).toLocaleString("en-IN")} still owed even after your entire ₹18,000 bonus.`,
              explanation:
                "Applying lump sums to remaining high-interest balances is the fastest escape from consumer debt.",
              ledgerEntries: [
                { period: "M09", label: "Internship completion bonus", type: "income", amount: 18000 },
                { period: "M09", label: "Loan payoff from bonus", type: "repayment", amount: -cleared },
                ...(leftoverToSave > 0
                  ? [{ period: "M09", label: "Saved remainder", type: "saving" as const, amount: leftoverToSave }]
                  : []),
              ],
            };
          },
        },
        {
          key: "spend-half-bonus",
          label: "Spend ₹9,000 on accessories & put ₹9,000 toward the loan",
          summary: "Upgrade your setup now and keep paying off the balance later.",
          tag: "Delayed Payoff",
          tone: "caution",
          tradeoffHint: "Keeps debt lingering past graduation",
          resolve: (state) => {
            const paid = Math.min(state.debt, 9000);
            return {
              nextNodeId: null,
              financialImpact: 0,
              savingsDelta: Math.max(0, 9000 - paid),
              interestDelta: 0,
              debtDelta: -paid,
              scoreDelta: 4,
              immediateOutcome:
                `You spent ₹9,000 on accessories and reduced loan debt by ₹${paid.toLocaleString("en-IN")}.`,
              longTermConsequence:
                `You finish carrying ₹${Math.max(0, state.debt - paid).toLocaleString("en-IN")} in unpaid debt into next semester.`,
              explanation:
                "Spending windfalls on wants while carrying 18%–24% debt slows your path back to positive net worth.",
              ledgerEntries: [
                { period: "M09", label: "Internship completion bonus", type: "income", amount: 18000 },
                { period: "M09", label: "Laptop accessories", type: "expense", amount: -9000 },
                { period: "M09", label: "Partial loan payoff", type: "repayment", amount: -paid },
              ],
            };
          },
        },
      ],
    },
    "bn-inflation-check": {
      id: "bn-inflation-check",
      stepNumber: 2,
      title: "Year 1–2: Protect Your Remaining Cash from Inflation",
      timeframe: "Next 2 Years · Purchasing Power Test",
      situation:
        "You bought your laptop debt-free! Remember: under 6% p.a. inflation, idle ₹0-interest cash silently loses purchasing power every single year — what buys ₹40,000 today takes ₹44,944 in 2 years.",
      prompt: "Where will you keep your remaining savings over the next 2 years?",
      assumptionsHighlight: "2-year inflation drag at 6.0% p.a. = −11% real purchasing power.",
      visual: {
        kind: "inflation-vs-emi",
        highlightAmount: 40000,
        note: "Nominal balance stays flat in a drawer while real value shrinks 11% in 2 years.",
      },
      choices: [
        {
          key: "invest-above-inflation",
          label: "Keep real remaining savings in a 7% p.a. interest-bearing account",
          summary: "Outpace 6% p.a. inflation and grow real purchasing power.",
          tag: "Beats Inflation",
          tone: "positive",
          tradeoffHint: "+1% real annual return above 6% inflation",
          resolve: (state) => {
            const actualBase = state.savings; // Strictly REAL savings — zero phantom ₹4,000!
            const growth = calculateSavingsGrowth(actualBase, 0, 7, 24);
            const interestDelta = Math.max(0, growth.finalBalance - actualBase);
            return {
              nextNodeId: "bn-year2-goal",
              financialImpact: 0,
              savingsDelta: interestDelta,
              interestDelta,
              debtDelta: 0,
              scoreDelta: 25,
              immediateOutcome:
                `Over 24 months, your ₹${actualBase.toLocaleString("en-IN")} grew to ₹${growth.finalBalance.toLocaleString("en-IN")} (+₹${interestDelta.toLocaleString("en-IN")} interest).`,
              longTermConsequence:
                "Earning 7% p.a. while prices rise at 6% p.a. preserves and slightly expands what your money can actually buy.",
              explanation:
                "Beating inflation requires putting idle cash to work in accounts earning at or above the inflation rate.",
              formula: {
                title: "2-Year Compounding (7% p.a.)",
                expression: `₹${actualBase.toLocaleString("en-IN")} × (1 + 0.07/12)^24`,
                result: `₹${growth.finalBalance.toLocaleString("en-IN")} (+₹${interestDelta.toLocaleString("en-IN")} earned)`,
              },
              ledgerEntries: [
                { period: "Y01–02", label: "Savings interest (7% p.a., 24 mo)", type: "interest", amount: interestDelta },
              ],
            };
          },
        },
        {
          key: "hold-idle-cash",
          label: "Leave it idle as 0%-interest cash for convenience",
          summary: "Keep the exact same rupee note count with zero return.",
          tag: "Inflation Drag",
          tone: "risk",
          tradeoffHint: "Loses ~11% real buying power in 2 years",
          resolve: (state) => {
            const actualBase = state.savings;
            const inf = calculateInflationImpact(actualBase, 6, 2);
            const realPowerLoss = Math.max(0, actualBase - inf.purchasingPowerOfCurrentAmount);
            return {
              nextNodeId: "bn-year2-goal",
              financialImpact: 0,
              savingsDelta: 0,
              interestDelta: 0,
              debtDelta: 0,
              scoreDelta: 2,
              inflationLossAdded: realPowerLoss,
              immediateOutcome:
                `Your balance still prints ₹${actualBase.toLocaleString("en-IN")}, yet in real terms it buys only ₹${inf.purchasingPowerOfCurrentAmount.toLocaleString("en-IN")} of today's goods.`,
              longTermConsequence:
                `6% p.a. inflation silently eroded ₹${realPowerLoss.toLocaleString("en-IN")} of purchasing power over 2 years.`,
              explanation:
                "Nominal value is the number printed on the note; real value is what that note can still buy.",
              isMistake: true,
              betterAlternative:
                "Move surplus savings into an account earning at least 6%–7% p.a. to protect buying power.",
              formula: {
                title: "Purchasing Power Erosion (2 Years)",
                expression: `₹${actualBase.toLocaleString("en-IN")} / (1 + 0.06)^2`,
                result: `₹${inf.purchasingPowerOfCurrentAmount.toLocaleString("en-IN")} real value (−₹${realPowerLoss.toLocaleString("en-IN")})`,
              },
              ledgerEntries: [
                { period: "Y01–02", label: "Idle cash real-value loss (6% p.a.)", type: "inflation", amount: -realPowerLoss },
              ],
            };
          },
        },
      ],
    },
    "bn-year2-goal": {
      id: "bn-year2-goal",
      stepNumber: 3,
      title: "Year 2: Putting Your Debt-Free Edge to Work",
      timeframe: "Month 12–24 · Long-Term Habit",
      situation:
        "Because you skipped the 18% EMI, ₹1,500/month of ongoing surplus stays completely free over the next 12 months (₹18,000 total).",
      prompt: "How will you use this ₹1,500/month debt-free dividend?",
      choices: [
        {
          key: "invest-1500-monthly",
          label: "Build your next upgrade fund (₹1,500/mo @ 7% p.a., 12 mo)",
          summary: "Pre-fund your future goals so you never need an EMI again.",
          tag: "Next-Goal Habit",
          tone: "positive",
          tradeoffHint: "+₹18,690 compounding head start",
          resolve: (state) => {
            const growth = calculateSavingsGrowth(state.savings, 1500, 7, 12);
            const interestDelta = Math.max(0, growth.finalBalance - state.savings - 18000);
            return {
              nextNodeId: null,
              financialImpact: 0,
              savingsDelta: 18000 + interestDelta,
              interestDelta,
              debtDelta: 0,
              scoreDelta: 23,
              immediateOutcome:
                `You added ₹18,000 plus ₹${interestDelta.toLocaleString("en-IN")} simulated interest, lifting savings to ₹${growth.finalBalance.toLocaleString("en-IN")}.`,
              longTermConsequence:
                "Once you break the EMI cycle, you keep earning interest instead of paying it.",
              explanation:
                "Delayed gratification compounds twice: first you save loan interest, then your surplus earns returns.",
              ledgerEntries: [
                { period: "Y02", label: "Debt-free goal deposits (₹1.5k × 12)", type: "saving", amount: 18000 },
                { period: "Y02", label: "Interest earned (7% p.a.)", type: "interest", amount: interestDelta },
              ],
            };
          },
        },
        {
          key: "spend-1500-monthly",
          label: "Spend ₹1,500/month on subscriptions & upgrades",
          summary: "Keep your savings flat after completing the laptop goal.",
          tag: "Flat Savings",
          tone: "neutral",
          tradeoffHint: "No new debt, but no compounding growth",
          resolve: () => ({
            nextNodeId: null,
            financialImpact: 0,
            savingsDelta: 0,
            interestDelta: 0,
            debtDelta: 0,
            scoreDelta: 10,
            immediateOutcome:
              "You enjoyed ₹18,000 in extra lifestyle spending across the year while staying debt-free.",
            longTermConsequence:
              "Your existing savings remained intact, though your next major purchase will start from scratch.",
            explanation:
              "Keeping savings flat after reaching one goal misses the momentum of effortless monthly compounding.",
            ledgerEntries: [
              { period: "Y02", label: "Subscriptions & lifestyle (₹1.5k × 12)", type: "expense", amount: -18000 },
            ],
          }),
        },
      ],
    },
  },
  buildEndingReport: (state) => {
    const path = state.flags.path;
    if (state.flags.defaulted) {
      return {
        outcomeTitle: "EMI + Default Double Cost",
        outcomeBadge: "Interest & Penalties Observed",
        summary:
          "Financing a ₹40,000 laptop at 18% p.a. collided with an exam fee and triggered simulated late fees and 24% penalty interest.",
        lessonsLearned: [
          "18% p.a. loan interest is 3× higher than 6% p.a. inflation.",
          "Fixed EMIs reduce flexibility when unexpected semester fees arrive.",
          "Saving ahead or picking a ₹26,000 alternative eliminates both EMI and default risk.",
        ],
        keyTakeaway:
          "Always compare borrowing APR (18%) against inflation (6%) before signing an EMI.",
      };
    }
    if (path === "save" || path === "budget") {
      return {
        outcomeTitle: "Inflation-Smart Buyer",
        outcomeBadge: "Debt-Free · Beat Inflation",
        summary:
          "You avoided an 18% p.a. loan, earned 7% p.a. while prices inflated at 6% p.a., and preserved real purchasing power.",
        lessonsLearned: [
          "Future Cost = Current Cost × (1 + Inflation)^Years explains rising prices.",
          "7% p.a. savings return beats 6% p.a. inflation and crushes 18% borrowing cost.",
          "A ₹26,000 value alternative buys months of freedom and extra savings.",
        ],
        keyTakeaway:
          "Delayed gratification compounds in your favor — interest works *for* savers and *against* borrowers.",
      };
    }
    return {
      outcomeTitle: "Immediate Ownership at Higher Cost",
      outcomeBadge: "Borrowing Cost Observed",
      summary:
        "You stayed on schedule without defaulting, yet 18% p.a. loan interest cost far more than waiting under 6% inflation.",
      lessonsLearned: [
        "18% p.a. consumer loans add substantial rupee cost over 12 months.",
        "Prepaying loans with lump-sum bonuses stops further interest drag.",
      ],
      keyTakeaway:
        "Convenience today via EMI always has a measurable rupee price tomorrow.",
    };
  },
};
