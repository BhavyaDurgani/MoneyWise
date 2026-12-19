/**
 * MoneyWise Financial Calculation Engine
 * Educational simulation utilities only — all rates and outcomes are simulated
 * and labelled as educational assumptions.
 */

export interface SimpleInterestResult {
  principal: number;
  annualRatePercent: number;
  timeYears: number;
  interest: number;
  totalAmount: number;
}

export interface CompoundInterestResult {
  principal: number;
  annualRatePercent: number;
  timeYears: number;
  compoundingPerYear: number;
  interest: number;
  totalAmount: number;
}

export interface InflationResult {
  currentPrice: number;
  annualInflationPercent: number;
  years: number;
  futurePrice: number;
  priceIncrease: number;
  purchasingPowerOfCurrentAmount: number;
}

export interface EmiResult {
  principal: number;
  annualRatePercent: number;
  tenureMonths: number;
  monthlyEmi: number;
  totalRepayment: number;
  totalInterest: number;
}

export interface SavingsGrowthResult {
  initialBalance: number;
  monthlyDeposit: number;
  annualInterestPercent: number;
  months: number;
  totalDeposited: number;
  interestEarned: number;
  finalBalance: number;
  monthlyBreakdown: Array<{
    month: number;
    deposited: number;
    interest: number;
    balance: number;
  }>;
}

export interface DefaultSimulationResult {
  outstandingPrincipal: number;
  missedMonths: number;
  lateFeePerMissedMonth: number;
  penaltyAnnualRatePercent: number;
  totalLateFees: number;
  penaltyInterest: number;
  totalOutstandingAfterDefault: number;
}

export interface BalanceSummary {
  income: number;
  expenses: number;
  debtRepayments: number;
  netBalance: number;
}

function assertNonNegative(value: number, name: string): void {
  if (!Number.isFinite(value) || value < 0) {
    throw new Error(`${name} must be a finite non-negative number.`);
  }
}

/**
 * Simple Interest: SI = (P * R * T) / 100
 */
export function calculateSimpleInterest(
  principal: number,
  annualRatePercent: number,
  timeYears: number
): SimpleInterestResult {
  assertNonNegative(principal, "Principal");
  assertNonNegative(annualRatePercent, "Annual rate");
  assertNonNegative(timeYears, "Time in years");

  const interest = Math.round((principal * annualRatePercent * timeYears) / 100);
  const totalAmount = Math.round(principal + interest);

  return {
    principal,
    annualRatePercent,
    timeYears,
    interest,
    totalAmount,
  };
}

/**
 * Compound Interest: A = P * (1 + R / (100 * n))^(n * T)
 * Defaults to annual compounding (n = 1): A = P * (1 + R/100)^T
 */
export function calculateCompoundInterest(
  principal: number,
  annualRatePercent: number,
  timeYears: number,
  compoundingPerYear = 1
): CompoundInterestResult {
  assertNonNegative(principal, "Principal");
  assertNonNegative(annualRatePercent, "Annual rate");
  assertNonNegative(timeYears, "Time in years");
  if (!Number.isFinite(compoundingPerYear) || compoundingPerYear <= 0) {
    throw new Error("Compounding frequency must be a positive number.");
  }

  const ratePerPeriod = annualRatePercent / (100 * compoundingPerYear);
  const totalPeriods = compoundingPerYear * timeYears;
  const totalAmount = Math.round(principal * Math.pow(1 + ratePerPeriod, totalPeriods));
  const interest = Math.max(0, totalAmount - Math.round(principal));

  return {
    principal,
    annualRatePercent,
    timeYears,
    compoundingPerYear,
    interest,
    totalAmount,
  };
}

/**
 * Educational Inflation Calculation:
 * Future Cost = Current Cost * (1 + Inflation Rate)^Years
 */
export function calculateInflationImpact(
  currentPrice: number,
  annualInflationPercent: number,
  years: number
): InflationResult {
  assertNonNegative(currentPrice, "Current price");
  assertNonNegative(annualInflationPercent, "Annual inflation rate");
  assertNonNegative(years, "Years");

  const rate = annualInflationPercent / 100;
  const factor = Math.pow(1 + rate, years);
  const futurePrice = Math.round(currentPrice * factor);
  const priceIncrease = futurePrice - Math.round(currentPrice);
  const purchasingPowerOfCurrentAmount = factor > 0 ? Math.round(currentPrice / factor) : Math.round(currentPrice);

  return {
    currentPrice,
    annualInflationPercent,
    years,
    futurePrice,
    priceIncrease,
    purchasingPowerOfCurrentAmount,
  };
}

/**
 * Standard Monthly EMI Calculator:
 * EMI = P * r * (1 + r)^n / ((1 + r)^n - 1)
 */
export function calculateLoanEmi(
  principal: number,
  annualRatePercent: number,
  tenureMonths: number
): EmiResult {
  assertNonNegative(principal, "Principal");
  assertNonNegative(annualRatePercent, "Annual rate");
  if (!Number.isInteger(tenureMonths) || tenureMonths <= 0) {
    throw new Error("Tenure months must be a positive integer.");
  }

  if (principal === 0) {
    return {
      principal: 0,
      annualRatePercent,
      tenureMonths,
      monthlyEmi: 0,
      totalRepayment: 0,
      totalInterest: 0,
    };
  }

  const monthlyRate = annualRatePercent / (12 * 100);

  if (monthlyRate === 0) {
    const monthlyEmi = Math.round(principal / tenureMonths);
    return {
      principal,
      annualRatePercent,
      tenureMonths,
      monthlyEmi,
      totalRepayment: Math.round(principal),
      totalInterest: 0,
    };
  }

  const growthFactor = Math.pow(1 + monthlyRate, tenureMonths);
  const rawEmi = (principal * monthlyRate * growthFactor) / (growthFactor - 1);
  const monthlyEmi = Math.round(rawEmi);
  const totalRepayment = Math.round(rawEmi * tenureMonths);
  const totalInterest = Math.max(0, totalRepayment - Math.round(principal));

  return {
    principal,
    annualRatePercent,
    tenureMonths,
    monthlyEmi,
    totalRepayment,
    totalInterest,
  };
}

/**
 * Cumulative Savings Growth with monthly deposits and simulated monthly compounding
 */
export function calculateSavingsGrowth(
  initialBalance: number,
  monthlyDeposit: number,
  annualInterestPercent: number,
  months: number
): SavingsGrowthResult {
  assertNonNegative(initialBalance, "Initial balance");
  assertNonNegative(monthlyDeposit, "Monthly deposit");
  assertNonNegative(annualInterestPercent, "Annual interest rate");
  if (!Number.isInteger(months) || months < 0) {
    throw new Error("Months must be a non-negative integer.");
  }

  const monthlyRate = annualInterestPercent / (12 * 100);
  let balance = initialBalance;
  let totalInterestEarned = 0;
  const monthlyBreakdown: SavingsGrowthResult["monthlyBreakdown"] = [];

  for (let month = 1; month <= months; month++) {
    balance += monthlyDeposit;
    const interest = balance * monthlyRate;
    balance += interest;
    totalInterestEarned += interest;
    monthlyBreakdown.push({
      month,
      deposited: Math.round(initialBalance + monthlyDeposit * month),
      interest: Math.round(totalInterestEarned),
      balance: Math.round(balance),
    });
  }

  const totalDeposited = Math.round(initialBalance + monthlyDeposit * months);
  const finalBalance = Math.round(balance);
  const interestEarned = Math.max(0, finalBalance - totalDeposited);

  return {
    initialBalance,
    monthlyDeposit,
    annualInterestPercent,
    months,
    totalDeposited,
    interestEarned,
    finalBalance,
    monthlyBreakdown,
  };
}

/**
 * Simulated Loan Default Model:
 * Models missed EMI months, flat late fees per missed month, and penalty interest.
 */
export function calculateDefaultConsequences(
  outstandingPrincipal: number,
  missedMonths: number,
  lateFeePerMissedMonth: number,
  penaltyAnnualRatePercent: number
): DefaultSimulationResult {
  assertNonNegative(outstandingPrincipal, "Outstanding principal");
  if (!Number.isInteger(missedMonths) || missedMonths < 0) {
    throw new Error("Missed months must be a non-negative integer.");
  }
  assertNonNegative(lateFeePerMissedMonth, "Late fee per missed month");
  assertNonNegative(penaltyAnnualRatePercent, "Penalty annual rate");

  if (outstandingPrincipal === 0 || missedMonths === 0) {
    return {
      outstandingPrincipal,
      missedMonths,
      lateFeePerMissedMonth,
      penaltyAnnualRatePercent,
      totalLateFees: 0,
      penaltyInterest: 0,
      totalOutstandingAfterDefault: Math.round(outstandingPrincipal),
    };
  }

  const totalLateFees = Math.round(missedMonths * lateFeePerMissedMonth);
  const penaltyInterest = Math.round(
    (outstandingPrincipal * penaltyAnnualRatePercent * (missedMonths / 12)) / 100
  );
  const totalOutstandingAfterDefault = Math.round(
    outstandingPrincipal + totalLateFees + penaltyInterest
  );

  return {
    outstandingPrincipal,
    missedMonths,
    lateFeePerMissedMonth,
    penaltyAnnualRatePercent,
    totalLateFees,
    penaltyInterest,
    totalOutstandingAfterDefault,
  };
}

/**
 * Net Financial Balance: Income - Expenses - Debt Repayments
 */
export function calculateNetBalance(
  income: number,
  expenses: number,
  debtRepayments = 0
): BalanceSummary {
  assertNonNegative(income, "Income");
  assertNonNegative(expenses, "Expenses");
  assertNonNegative(debtRepayments, "Debt repayments");

  return {
    income,
    expenses,
    debtRepayments,
    netBalance: Math.round(income - expenses - debtRepayments),
  };
}
