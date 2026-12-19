import {
  calculateSavingsGrowth,
  calculateSimpleInterest,
} from "@/backend/finance/calculations";
import type { StoryDefinition } from "./types";

export const storySeasonalWorker: StoryDefinition = {
  meta: {
    slug: "the-seasonal-worker",
    chapterCode: "CH.03",
    title: "The Seasonal Worker",
    subtitle: "Smoothing 5× income swings across boom festivals and lean months",
    description:
      "Rohan's event income swings ₹25,000 → ₹8,000 → ₹18,000 → ₹5,000 while fixed essentials stay ₹10,000/month. Build a seasonal reserve in peak months so lean dips don't force 24% debt.",
    category: "Seasonal Dips",
    difficulty: "Intermediate",
    estimatedDuration: "5 mins",
    characterName: "Rohan",
    characterRole: "Seasonal Event & Tourism Technician",
    coreConcepts: ["Seasonal Dips", "Surplus", "Interest", "Default"],
    initialBalance: 15000, // Month 1 net cash surplus ready to allocate (₹25k income - ₹10k essentials)
    initialSavings: 0,
    initialDebt: 0,
    initialSetupItems: [
      { label: "Month 1 Peak Income", amount: 25000, type: "income" },
      { label: "Month 2 Off-Season Income", amount: 8000, type: "income" },
      { label: "Month 3 Recovery Income", amount: 18000, type: "income" },
      { label: "Month 4 Lean Income", amount: 5000, type: "income" },
      { label: "Monthly Fixed Essentials", amount: 10000, type: "expense" },
    ],
    learningObjectives: [
      "Living off baseline essentials (₹10,000) rather than peak income (₹25,000)",
      "Understanding why cashflow timing matters even when total income beats total bills",
      "Using peak surpluses to self-fund off-season shortfalls",
      "Avoiding 24% p.a. informal debt during predictable slow months",
    ],
    assumptions: [
      {
        label: "Monthly Fixed Essentials",
        value: "₹10,000 / month",
        note: "Constant housing, food, and utility cost across all 4 months.",
      },
      {
        label: "Seasonal Reserve Return",
        value: "5.5% p.a. (liquid savings)",
        note: "Example return for an accessible reserve account.",
      },
      {
        label: "Informal Short-Term Credit",
        value: "24.0% p.a. simple interest",
        note: "Example cost when bridging seasonal shortfalls via quick loans.",
      },
    ],
  },
  startNodeId: "sw-month1",
  totalSteps: 4,
  nodes: {
    "sw-month1": {
      id: "sw-month1",
      stepNumber: 1,
      title: "Month 1: Peak Festival Windfall (₹25,000)",
      timeframe: "Month 1 · +₹15,000 Surplus",
      situation:
        "Peak festival work brought ₹25,000. After paying ₹10,000 in essential bills, ₹15,000 sits in your checking account — but the off-season is right around the corner.",
      prompt: "How much of your ₹15,000 peak surplus do you set aside?",
      assumptionsHighlight: "Reserve earns 5.5% p.a. (example). Lean months ahead drop to ₹8k & ₹5k.",
      visual: {
        kind: "seasonal-wave",
        activeMonth: 1,
        note: "Total 4-mo income ₹56,000 vs ₹40,000 bills — timing makes all the difference.",
      },
      choices: [
        {
          key: "reserve-10000-cash-2000",
          label: "Lock ₹10,000 in reserve, keep ₹2,000 cash & spend ₹3,000",
          summary: "Save 80% of the windfall across reserve + checking buffer.",
          tag: "Income Smoother",
          tone: "positive",
          tradeoffHint: "₹12,000+ ready for Months 2 & 4",
          resolve: () => {
            const growth = calculateSavingsGrowth(0, 10000, 5.5, 1);
            return {
              nextNodeId: "sw-month2",
              financialImpact: -13000, // ₹10,000 moved to reserve + ₹3,000 spent; ₹2,000 remains in cash
              savingsDelta: growth.finalBalance,
              interestDelta: growth.interestEarned,
              debtDelta: 0,
              scoreDelta: 30,
              immediateOutcome:
                `You reserved ₹10,000 (now ₹${growth.finalBalance.toLocaleString("en-IN")}), kept ₹2,000 liquid cash, and spent ₹3,000.`,
              longTermConsequence:
                "With ₹12,046 ready across cash and reserve, you can easily weather upcoming off-season dips.",
              explanation:
                "Treating peak-season cash as future months' salary turns erratic work into a steady paycheck.",
              formula: {
                title: "1-Month Reserve Interest",
                expression: "₹10,000 × (1 + 0.055 / 12)",
                result: `₹${growth.finalBalance.toLocaleString("en-IN")} (+₹${growth.interestEarned} interest)`,
              },
              ledgerEntries: [
                { period: "M01", label: "Festival surplus (₹25k − ₹10k)", type: "income", amount: 0, note: "Reflected in opening balance" },
                { period: "M01", label: "Moved to Seasonal Reserve", type: "saving", amount: 10000 },
                { period: "M01", label: "Interest earned (5.5% p.a.)", type: "interest", amount: growth.interestEarned },
                { period: "M01", label: "Family treat & wants", type: "expense", amount: -3000 },
              ],
            };
          },
        },
        {
          key: "reserve-5000",
          label: "Save ₹5,000, keep ₹1,000 cash & spend ₹9,000 on upgrades",
          summary: "Keep a moderate cushion while enjoying most of the peak season.",
          tag: "Moderate",
          tone: "neutral",
          tradeoffHint: "Thin buffer if both lean months hit hard",
          resolve: () => {
            const growth = calculateSavingsGrowth(0, 5000, 5.5, 1);
            return {
              nextNodeId: "sw-month2",
              financialImpact: -14000,
              savingsDelta: growth.finalBalance,
              interestDelta: growth.interestEarned,
              debtDelta: 0,
              scoreDelta: 14,
              immediateOutcome:
                `You moved ₹5,000 into reserve (₹${growth.finalBalance.toLocaleString("en-IN")}), kept ₹1,000 cash, and spent ₹9,000.`,
              longTermConsequence:
                "Your ₹6,023 buffer covers Month 2's dip, but leaves less room for Month 4's deeper slump.",
              explanation:
                "Seasonal workers often face back-to-back slow months — saving only a third leaves margins tight.",
              ledgerEntries: [
                { period: "M01", label: "Moved to Seasonal Reserve", type: "saving", amount: 5000 },
                { period: "M01", label: "Interest earned (5.5% p.a.)", type: "interest", amount: growth.interestEarned },
                { period: "M01", label: "Gifts & home upgrades", type: "expense", amount: -9000 },
              ],
            };
          },
        },
        {
          key: "spend-entire-15000",
          label: "Spend all ₹15,000 assuming peak season will keep going",
          summary: "Match your lifestyle to ₹25,000/month and start Month 2 at ₹0.",
          tag: "Boom-Bust Risk",
          tone: "risk",
          tradeoffHint: "Cash drops to ₹0 · Exposed to Month 2 dip",
          resolve: () => ({
            nextNodeId: "sw-month2",
            financialImpact: -15000,
            savingsDelta: 0,
            interestDelta: 0,
            debtDelta: 0,
            scoreDelta: 0,
            immediateOutcome:
              "You spent all ₹15,000 — checking cash and reserve both read ₹0.",
            longTermConsequence:
              "The very next slow month will force either harsh cuts or 24% short-term loans.",
            explanation:
              "Budgeting around your best month instead of your baseline makes every normal dip feel like a crisis.",
            isMistake: true,
            betterAlternative:
              "Save 65–80% of peak-month surplus before upgrading lifestyle spending.",
            ledgerEntries: [
              { period: "M01", label: "Peak-month lifestyle spending", type: "expense", amount: -15000 },
            ],
          }),
        },
      ],
    },
    "sw-month2": {
      id: "sw-month2",
      stepNumber: 2,
      title: "Month 2: Off-Season Dip (₹8,000 Income)",
      timeframe: "Month 2 · −₹2,000 Shortfall",
      situation:
        "Bookings drop steeply. You earn ₹8,000 against ₹10,000 essential bills — a ₹2,000 gap to cover.",
      prompt: "How do you bridge Month 2's ₹2,000 shortfall?",
      visual: {
        kind: "seasonal-wave",
        activeMonth: 2,
        note: "Income dipped ₹2,000 below your ₹10,000 essential floor.",
      },
      choices: [
        {
          key: "draw-seasonal-reserve",
          label: "Cover the ₹2,000 gap from checking cash / Seasonal Reserve",
          summary: "Self-fund the dip with zero interest (or tighten food if empty).",
          tag: "Debt-Free Bridge",
          tone: "positive",
          tradeoffHint: "0% borrowing cost",
          resolve: (state) => {
            const fromCash = Math.min(state.balance, 2000);
            const remainingGap = 2000 - fromCash;
            const fromSavings = Math.min(state.savings, remainingGap);
            const uncovered = remainingGap - fromSavings;
            const interestLeft = state.savings - fromSavings > 0
              ? Math.round(((state.savings - fromSavings) * 0.055) / 12)
              : 0;

            if (uncovered === 0) {
              return {
                nextNodeId: "sw-month3",
                financialImpact: -fromCash,
                savingsDelta: -fromSavings + interestLeft,
                interestDelta: interestLeft,
                debtDelta: 0,
                scoreDelta: 25,
                immediateOutcome:
                  `Covered smoothly: ₹${fromCash.toLocaleString("en-IN")} from cash and ₹${fromSavings.toLocaleString("en-IN")} from reserve.`,
                longTermConsequence:
                  "Zero borrowing, zero interest — your essential bills stayed fully paid.",
                explanation:
                  "This is income smoothing in action: Month 1's surplus quietly paid Month 2's rent.",
                ledgerEntries: [
                  { period: "M02", label: "Off-season income", type: "income", amount: 8000 },
                  { period: "M02", label: "Essential bills", type: "expense", amount: -10000 },
                  { period: "M02", label: "Gap covered by cash/reserve", type: "saving", amount: -fromSavings },
                  ...(interestLeft > 0
                    ? [{ period: "M02", label: "Reserve interest (5.5% p.a.)", type: "interest" as const, amount: interestLeft }]
                    : []),
                ],
              };
            }

            return {
              nextNodeId: "sw-month3",
              financialImpact: -fromCash,
              savingsDelta: -fromSavings,
              interestDelta: 0,
              debtDelta: 0,
              scoreDelta: 12,
              immediateOutcome:
                `With reserves empty, you cut ₹${uncovered.toLocaleString("en-IN")} tightly from groceries and utilities to avoid a loan.`,
              longTermConsequence:
                "You dodged 24% debt this month, though harsh cutbacks aren't sustainable in deeper slumps.",
              explanation:
                "Without peak-month savings, even a modest ₹2,000 dip squeezes everyday essentials.",
              ledgerEntries: [
                { period: "M02", label: "Off-season income", type: "income", amount: 8000 },
                { period: "M02", label: "Essentials cut to fit ₹8k", type: "expense", amount: -8000 },
              ],
            };
          },
        },
        {
          key: "borrow-short-term",
          label: "Borrow ₹2,000 at 24% p.a. simple interest (3 months)",
          summary: "Preserve cash for now and carry a repayment into recovery.",
          tag: "24% p.a. Loan",
          tone: "risk",
          tradeoffHint: "Adds ₹120 interest obligation",
          resolve: (state) => {
            const si = calculateSimpleInterest(2000, 24, 0.25);
            const interestLeft = state.savings > 0 ? Math.round((state.savings * 0.055) / 12) : 0;
            return {
              nextNodeId: "sw-month3",
              financialImpact: 0,
              savingsDelta: interestLeft,
              interestDelta: interestLeft - si.interest,
              debtDelta: si.totalAmount,
              scoreDelta: -2,
              immediateOutcome:
                `You borrowed ₹2,000, adding ₹${si.totalAmount.toLocaleString("en-IN")} due (₹${si.interest} interest).`,
              longTermConsequence:
                "Month 3's recovery earnings will now leak toward paying back routine Month 2 bills.",
              explanation:
                "Borrowing at 24% p.a. for groceries and rent eats into your next good month before it starts.",
              isMistake: true,
              betterAlternative:
                "Draw from your 5.5% Seasonal Reserve instead of paying 24% p.a. short-term interest.",
              formula: {
                title: "Simple Interest Cost",
                expression: "SI = (₹2,000 × 24 × 0.25) / 100",
                result: `₹${si.interest} interest → ₹${si.totalAmount.toLocaleString("en-IN")} owed`,
              },
              ledgerEntries: [
                { period: "M02", label: "Short-term loan (24% p.a.)", type: "debt", amount: si.totalAmount },
                { period: "M02", label: "Simple interest accrued", type: "interest", amount: -si.interest },
              ],
            };
          },
        },
      ],
    },
    "sw-month3": {
      id: "sw-month3",
      stepNumber: 3,
      title: "Month 3: Recovery Bookings (₹18,000 Income)",
      timeframe: "Month 3 · +₹8,000 Surplus",
      situation:
        "Work rebounds to ₹18,000 against ₹10,000 essentials — an ₹8,000 surplus! Month 4 is historically the slowest month of the year (around ₹5,000).",
      prompt: "How do you deploy Month 3's ₹8,000 recovery surplus?",
      visual: {
        kind: "seasonal-wave",
        activeMonth: 3,
        note: "Last chance to replenish your reserve before Month 4 drops to ₹5,000.",
      },
      choices: [
        {
          key: "clear-debt-save-rest",
          label: "Clear any debt first, reserve ₹5,000 & keep remainder in cash",
          summary: "Prioritize getting debt-free and fortifying Month 4's buffer.",
          tag: "Prepared",
          tone: "positive",
          tradeoffHint: "Protects against Month 4's ₹5,000 shortfall",
          resolve: (state) => {
            const debtPaid = Math.min(state.debt, 8000);
            const afterDebt = 8000 - debtPaid;
            const toReserve = Math.min(5000, afterDebt);
            const toCash = afterDebt - toReserve;
            const growth = calculateSavingsGrowth(state.savings, toReserve, 5.5, 1);
            const interestDelta = Math.max(0, growth.finalBalance - state.savings - toReserve);
            return {
              nextNodeId: "sw-month4",
              financialImpact: toCash,
              savingsDelta: toReserve + interestDelta,
              interestDelta,
              debtDelta: -debtPaid,
              scoreDelta: 25,
              immediateOutcome:
                debtPaid > 0
                  ? `You cleared ₹${debtPaid.toLocaleString("en-IN")} debt, reserved ₹${toReserve.toLocaleString("en-IN")}, and kept ₹${toCash.toLocaleString("en-IN")} in cash.`
                  : `You added ₹${toReserve.toLocaleString("en-IN")} to reserve (+₹${interestDelta} interest) and ₹${toCash.toLocaleString("en-IN")} to cash.`,
              longTermConsequence:
                "You enter the leanest month of the year calm, prepared, and debt-free.",
              explanation:
                "Recovery months exist to refill your buffer and kill lingering debt before the next dip arrives.",
              ledgerEntries: [
                { period: "M03", label: "Recovery surplus (₹18k − ₹10k)", type: "income", amount: 8000 },
                ...(debtPaid > 0
                  ? [{ period: "M03", label: "Cleared Month 2 debt", type: "repayment" as const, amount: -debtPaid }]
                  : []),
                { period: "M03", label: "Added to Seasonal Reserve", type: "saving", amount: toReserve },
                { period: "M03", label: "Interest earned (5.5% p.a.)", type: "interest", amount: interestDelta },
              ],
            };
          },
        },
        {
          key: "spend-recovery-surplus",
          label: "Spend ₹6,000 on wants & save only ₹2,000 (carry debt if any)",
          summary: "Treat the rebound as bonus spending money.",
          tag: "Under-Prepared",
          tone: "caution",
          tradeoffHint: "Debt accrues carrying penalty if unpaid",
          resolve: (state) => {
            const growth = calculateSavingsGrowth(state.savings, 2000, 5.5, 1);
            const interestDelta = Math.max(0, growth.finalBalance - state.savings - 2000);
            // If user ignored existing debt, apply 1-month penalty interest honestly
            const carryingPenalty = state.debt > 0 ? Math.round((state.debt * 0.24) / 12) : 0;
            return {
              nextNodeId: "sw-month4",
              financialImpact: 0,
              savingsDelta: 2000 + interestDelta,
              interestDelta: interestDelta - carryingPenalty,
              debtDelta: carryingPenalty,
              scoreDelta: 5,
              penaltyAdded: carryingPenalty,
              immediateOutcome:
                carryingPenalty > 0
                  ? `You spent ₹6,000 and saved ₹2,000 — while unpaid debt picked up ₹${carryingPenalty} extra interest.`
                  : "You spent ₹6,000 celebrating and reserved ₹2,000.",
              longTermConsequence:
                "Month 4's ₹5,000 gap will now test whether your cushion is big enough.",
              explanation:
                "Under-saving during rebounds repeats the boom-bust cycle every single season.",
              ledgerEntries: [
                { period: "M03", label: "Recovery surplus (₹18k − ₹10k)", type: "income", amount: 8000 },
                { period: "M03", label: "Added to Seasonal Reserve", type: "saving", amount: 2000 },
                { period: "M03", label: "Discretionary spending", type: "expense", amount: -6000 },
                ...(carryingPenalty > 0
                  ? [{ period: "M03", label: "Carrying interest on unpaid debt (24% p.a.)", type: "penalty" as const, amount: -carryingPenalty }]
                  : []),
              ],
            };
          },
        },
      ],
    },
    "sw-month4": {
      id: "sw-month4",
      stepNumber: 4,
      title: "Month 4: Deep Off-Season (₹5,000 Income)",
      timeframe: "Month 4 · −₹5,000 Shortfall",
      situation:
        "Bookings hit their yearly low: ₹5,000 income against ₹10,000 fixed bills — a ₹5,000 shortfall.",
      prompt: "How do you get through Month 4?",
      visual: {
        kind: "seasonal-wave",
        activeMonth: 4,
        note: "Deepest dip of the year: income is half your monthly essentials.",
      },
      choices: [
        {
          key: "use-reserve-bridge",
          label: "Draw cash + Seasonal Reserve to cover the ₹5,000 gap",
          summary: "Borrow only if cash + reserve fall short of ₹5,000.",
          tag: "Stabilized",
          tone: "positive",
          tradeoffHint: "Uses your own buffer first before 24% loans",
          resolve: (state) => {
            const fromCash = Math.min(state.balance, 5000);
            const afterCash = 5000 - fromCash;
            const fromSavings = Math.min(state.savings, afterCash);
            const shortfall = afterCash - fromSavings;

            if (shortfall === 0) {
              return {
                nextNodeId: null,
                financialImpact: -fromCash,
                savingsDelta: -fromSavings,
                interestDelta: 0,
                debtDelta: 0,
                scoreDelta: 25,
                immediateOutcome:
                  `Your cash (₹${fromCash.toLocaleString("en-IN")}) and reserve (₹${fromSavings.toLocaleString("en-IN")}) covered the entire ₹5,000 dip!`,
                longTermConsequence:
                  "Across 5× income swings (₹25k → ₹5k), every single essential bill was paid on time.",
                explanation:
                  "Total 4-month earnings (₹56,000) beat total essentials (₹40,000) by ₹16,000 — saving early unlocked that surplus.",
                ledgerEntries: [
                  { period: "M04", label: "Deep off-season income", type: "income", amount: 5000 },
                  { period: "M04", label: "Essential bills paid", type: "expense", amount: -10000 },
                  ...(fromSavings > 0
                    ? [{ period: "M04", label: "Drawn from Seasonal Reserve", type: "saving" as const, amount: -fromSavings }]
                    : []),
                ],
              };
            }

            const si = calculateSimpleInterest(shortfall, 24, 0.5);
            return {
              nextNodeId: null,
              financialImpact: -fromCash,
              savingsDelta: -fromSavings,
              interestDelta: -si.interest,
              debtDelta: si.totalAmount,
              scoreDelta: 4,
              immediateOutcome:
                `Your buffer covered ₹${(fromCash + fromSavings).toLocaleString("en-IN")}; you had to borrow the remaining ₹${shortfall.toLocaleString("en-IN")} at 24% p.a.`,
              longTermConsequence:
                `You end the 4-month cycle owing ₹${(state.debt + si.totalAmount).toLocaleString("en-IN")} despite earning ₹16,000 above total bills.`,
              explanation:
                "Even when annual income beats expenses, poor cashflow timing forces high-interest debt during the leanest month.",
              isMistake: true,
              betterAlternative:
                "Saving ₹10,000+ in Month 1 and ₹5,000 in Month 3 eliminates Month 4 borrowing completely.",
              formula: {
                title: "Forced Shortfall Loan (6 mo)",
                expression: `SI = (₹${shortfall.toLocaleString("en-IN")} × 24 × 0.5) / 100`,
                result: `₹${si.interest} interest → ₹${si.totalAmount.toLocaleString("en-IN")} owed`,
              },
              ledgerEntries: [
                { period: "M04", label: "Deep off-season income", type: "income", amount: 5000 },
                { period: "M04", label: "Buffer exhausted", type: "saving", amount: -fromSavings },
                { period: "M04", label: "Forced shortfall loan (24% p.a.)", type: "debt", amount: si.totalAmount },
                { period: "M04", label: "Loan interest (6 mo)", type: "interest", amount: -si.interest },
              ],
            };
          },
        },
        {
          key: "borrow-month4",
          label: "Keep savings untouched & borrow ₹5,000 at 24% p.a. (6 mo)",
          summary: "Finance the entire ₹5,000 gap using expensive short-term credit.",
          tag: "24% Debt",
          tone: "risk",
          tradeoffHint: "Adds ₹600 interest cost unnecessarily",
          resolve: () => {
            const si = calculateSimpleInterest(5000, 24, 0.5);
            return {
              nextNodeId: null,
              financialImpact: 0,
              savingsDelta: 0,
              interestDelta: -si.interest,
              debtDelta: si.totalAmount,
              scoreDelta: -5,
              immediateOutcome:
                `You borrowed ₹5,000 at 24% p.a., creating a ₹${si.totalAmount.toLocaleString("en-IN")} debt (₹${si.interest} interest).`,
              longTermConsequence:
                "Holding 5.5% savings while paying 24% borrowing interest loses 18.5% net per year.",
              explanation:
                "Never keep routine cash parked at 5.5% while funding recurring bills with 24% credit.",
              isMistake: true,
              betterAlternative:
                "Use your Seasonal Reserve first to eliminate ₹600 of unnecessary interest.",
              formula: {
                title: "Simple Interest Cost (6 mo)",
                expression: "SI = (₹5,000 × 24 × 0.5) / 100",
                result: `₹${si.interest} interest → ₹${si.totalAmount.toLocaleString("en-IN")} owed`,
              },
              ledgerEntries: [
                { period: "M04", label: "Shortfall loan (24% p.a.)", type: "debt", amount: si.totalAmount },
                { period: "M04", label: "Interest cost (6 mo)", type: "interest", amount: -si.interest },
              ],
            };
          },
        },
      ],
    },
  },
  buildEndingReport: (state) => {
    if (state.debt === 0 && state.score >= 85) {
      return {
        outcomeTitle: "Master of Income Smoothing",
        outcomeBadge: "Stable Through 5× Volatility",
        summary:
          "Income swung from ₹25,000 down to ₹5,000 — yet you funded every essential bill without borrowing a single rupee.",
        lessonsLearned: [
          "Anchor lifestyle to baseline essentials (₹10,000), never peak months (₹25,000).",
          "Total 4-month income (₹56,000) beat total essentials (₹40,000) by ₹16,000 — saving early unlocked it.",
          "Your own reserve replaces 24% p.a. emergency loans completely.",
        ],
        keyTakeaway:
          "With irregular income, your savings reserve is your personal payroll department.",
      };
    }
    return {
      outcomeTitle: "Volatile Cashflow Lesson",
      outcomeBadge: "Buffer Needs Strengthening",
      summary:
        "You experienced how predictable off-season dips force expensive 24% loans whenever peak-month surpluses aren't reserved.",
      lessonsLearned: [
        "Even when total income (₹56,000) exceeds bills (₹40,000), bad timing creates debt.",
        "Borrowing at 24% p.a. while holding 5.5% savings loses 18.5% net.",
      ],
      keyTakeaway:
        "Save 65–80% of peak-month surplus so lean months feel routine instead of urgent.",
    };
  },
};
