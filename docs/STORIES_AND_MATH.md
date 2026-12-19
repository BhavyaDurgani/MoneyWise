# Stories & Financial Math

All calculations live in pure, side-effect-free TypeScript (`src/backend/finance/calculations.ts`) and are covered by Vitest (`tests/finance.test.ts`, `tests/stories.test.ts`).

## Ledger Invariants

Every story node operates on **strictly separated buckets** (`src/backend/stories/types.ts`):

- `balance` — Liquid checking / cash-in-hand wallet.
- `savings` — Dedicated emergency or goal reserve pot (never double-counted inside `balance`).
- `debt` — Outstanding borrowed principal + accrued unpaid charges.
- `netWorth` — Derived as `balance + savings - debt` at every timeline step.
- `score` — Educational resilience score clamped to `[0, 100]`.

Cumulative audit metrics tracked per run:
- `totalInterestEarned`, `totalInterestPaid`, `totalPenaltiesPaid`, `totalInflationLoss`
- `ledger[]` — Signed entries tagged by period (`START`, `M01`...) and category (`income`, `expense`, `saving`, `debt`, `repayment`, `interest`, `penalty`, `inflation`).

## Deterministic Formulas

| Function | Formula | Guardrails |
| --- | --- | --- |
| `calculateSimpleInterest(P, R, T)` | `(P × R × T) / 100` | Finite non-negative inputs |
| `calculateCompoundInterest(P, R, T, n)` | `P × (1 + R / (100n))^(nT)` | `n > 0` |
| `calculateInflationImpact(C, r, t)` | `Future = C × (1 + r)^t`, `Real = C / (1 + r)^t` | Finite non-negative inputs |
| `calculateLoanEmi(P, R, months)` | `P × r × (1+r)^n / ((1+r)^n − 1)` where `r = R/1200` | Handles `P = 0` and `R = 0`; positive integer tenure |
| `calculateSavingsGrowth(init, deposit, R, m)` | Monthly deposit + monthly compounding (`R/1200`) | Non-negative integer months |
| `calculateDefaultConsequences(P, missed, fee, penR)` | `missed × fee + P × penR × (missed/12) / 100` | Non-negative integer missed months |
| `calculateNetBalance(inc, exp, debtPay)` | `inc − exp − debtPay` | Finite non-negative inputs |

## Optimal Counterfactual Solver

`computeOptimalPath(story)` in `src/backend/stories/index.ts` performs a bounded depth-first traversal (`maxDepth = 8`) over the finite story DAG from `startNodeId`, selecting the terminal outcome with the highest `score` (tie-broken by `netWorth`). Because story decisions are deterministic and small, the exact counterfactual runs instantaneously on both client (Guest Mode) and server (Authenticated Mode).

## Chapter Catalog

| Code | Slug | Focus | Example Rates & Assumptions |
| --- | --- | --- | --- |
| `CH.01` | `the-monthly-salary` | Surplus allocation, gadget EMI, repair shock, default branch (`m4-debt-crunch`) | 6.0% p.a. savings · 18.0% p.a. EMI · 24.0% p.a. app loan · ₹500/mo late fee |
| `CH.02` | `the-unexpected-emergency` | ₹10,000 shock with ₹12,000 reserve, friend IOU vs. loan, repayment/default branches | 6.0% p.a. reserve · 18.0%–24.0% p.a. borrowing · ₹500/mo late fee |
| `CH.03` | `the-seasonal-worker` | Variable income swings (₹25k → ₹8k → ₹18k → ₹5k) vs. ₹10k essentials | 5.5%–6.0% p.a. buffer · 24.0% p.a. carrying cost on unpaid shortfall debt |
| `CH.04` | `buy-now-or-save-later` | ₹40,000 laptop: 18% EMI vs. 9-month saving vs. ₹26,000 alternative under inflation | 6.0% p.a. inflation · 7.0% p.a. goal savings · 18.0% p.a. EMI · ₹500/mo fee |

> All rates, inflation figures, and penalty schedules are **fictional educational examples** labelled visibly in the UI alongside every simulation step.
