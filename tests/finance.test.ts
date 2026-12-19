import { describe, it, expect } from "vitest";
import {
  calculateSimpleInterest,
  calculateCompoundInterest,
  calculateInflationImpact,
  calculateLoanEmi,
  calculateSavingsGrowth,
  calculateDefaultConsequences,
  calculateNetBalance,
} from "@/backend/finance/calculations";

describe("MoneyWise Financial Calculation Engine", () => {
  describe("calculateSimpleInterest", () => {
    it("computes standard simple interest accurately", () => {
      const result = calculateSimpleInterest(10000, 12, 1);
      expect(result.interest).toBe(1200);
      expect(result.totalAmount).toBe(11200);
    });

    it("handles zero principal and zero rate edge cases", () => {
      expect(calculateSimpleInterest(0, 10, 2).totalAmount).toBe(0);
      expect(calculateSimpleInterest(5000, 0, 3).interest).toBe(0);
    });

    it("throws on negative inputs", () => {
      expect(() => calculateSimpleInterest(-100, 10, 1)).toThrow();
    });
  });

  describe("calculateCompoundInterest", () => {
    it("computes annual compounding accurately", () => {
      const result = calculateCompoundInterest(10000, 10, 2, 1);
      expect(result.totalAmount).toBe(12100);
      expect(result.interest).toBe(2100);
    });

    it("computes semi-annual compounding accurately", () => {
      const result = calculateCompoundInterest(10000, 10, 1, 2);
      expect(result.totalAmount).toBe(11025);
      expect(result.interest).toBe(1025);
    });

    it("throws on invalid compounding frequency", () => {
      expect(() => calculateCompoundInterest(10000, 10, 1, 0)).toThrow();
    });
  });

  describe("calculateInflationImpact", () => {
    it("computes future price using (1 + r)^t", () => {
      const result = calculateInflationImpact(40000, 6, 2);
      // 40000 * (1.06)^2 = 44944
      expect(result.futurePrice).toBe(44944);
      expect(result.priceIncrease).toBe(4944);
      expect(result.purchasingPowerOfCurrentAmount).toBeLessThan(40000);
    });

    it("handles zero years and zero inflation", () => {
      const zeroYears = calculateInflationImpact(40000, 6, 0);
      expect(zeroYears.futurePrice).toBe(40000);
      expect(zeroYears.priceIncrease).toBe(0);

      const zeroRate = calculateInflationImpact(40000, 0, 3);
      expect(zeroRate.futurePrice).toBe(40000);
    });
  });

  describe("calculateLoanEmi", () => {
    it("computes standard monthly EMI and total interest", () => {
      const result = calculateLoanEmi(40000, 18, 12);
      // 40000 at 18% p.a. for 12 months => ~3667/month, ~44006 total
      expect(result.monthlyEmi).toBe(3667);
      expect(result.totalRepayment).toBeGreaterThan(40000);
      expect(result.totalInterest).toBe(result.totalRepayment - 40000);
    });

    it("handles zero interest rate loans", () => {
      const result = calculateLoanEmi(12000, 0, 6);
      expect(result.monthlyEmi).toBe(2000);
      expect(result.totalRepayment).toBe(12000);
      expect(result.totalInterest).toBe(0);
    });

    it("handles zero principal", () => {
      const result = calculateLoanEmi(0, 15, 6);
      expect(result.monthlyEmi).toBe(0);
      expect(result.totalRepayment).toBe(0);
    });

    it("throws on non-positive tenure", () => {
      expect(() => calculateLoanEmi(10000, 12, 0)).toThrow();
    });
  });

  describe("calculateSavingsGrowth", () => {
    it("computes cumulative deposits and simulated interest", () => {
      const result = calculateSavingsGrowth(0, 5000, 6, 6);
      expect(result.totalDeposited).toBe(30000);
      expect(result.interestEarned).toBeGreaterThan(0);
      expect(result.finalBalance).toBe(result.totalDeposited + result.interestEarned);
      expect(result.monthlyBreakdown).toHaveLength(6);
    });

    it("handles zero months", () => {
      const result = calculateSavingsGrowth(5000, 1000, 6, 0);
      expect(result.finalBalance).toBe(5000);
      expect(result.interestEarned).toBe(0);
    });
  });

  describe("calculateDefaultConsequences", () => {
    it("models missed payments, late fees, and penalty interest", () => {
      const result = calculateDefaultConsequences(10000, 2, 500, 24);
      expect(result.totalLateFees).toBe(1000);
      expect(result.penaltyInterest).toBe(400);
      expect(result.totalOutstandingAfterDefault).toBe(11400);
    });

    it("returns zero penalties when no months are missed", () => {
      const result = calculateDefaultConsequences(10000, 0, 500, 24);
      expect(result.totalLateFees).toBe(0);
      expect(result.penaltyInterest).toBe(0);
      expect(result.totalOutstandingAfterDefault).toBe(10000);
    });
  });

  describe("calculateNetBalance", () => {
    it("calculates Income - Expenses - Debt Repayments", () => {
      const result = calculateNetBalance(20000, 11000, 2000);
      expect(result.netBalance).toBe(7000);
    });

    it("allows negative net balance when expenses exceed income", () => {
      const result = calculateNetBalance(8000, 10000, 1500);
      expect(result.netBalance).toBe(-3500);
    });
  });
});
