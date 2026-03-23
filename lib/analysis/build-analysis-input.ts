import type { DuplicateFinding, ParsedExpense, RecurringGroup } from "@/lib/types";

export interface AnalysisInputSnapshot {
  expenses: Array<{
    merchant: string;
    amount: number;
    dateRaw: string | null;
  }>;
  recurringGroups: Array<{
    merchant: string;
    count: number;
    averageAmount: number;
  }>;
  duplicateFindings: Array<{
    merchants: string[];
    reason: string;
    confidence: number;
    recommendation: string;
  }>;
}

export function buildAnalysisInput(
  expenses: ParsedExpense[],
  recurringGroups: RecurringGroup[],
  duplicateFindings: DuplicateFinding[]
): AnalysisInputSnapshot {
  return {
    expenses: expenses.slice(0, 80).map((expense) => ({
      merchant: expense.merchant,
      amount: expense.amount,
      dateRaw: expense.dateRaw
    })),
    recurringGroups: recurringGroups.slice(0, 20).map((group) => ({
      merchant: group.displayMerchant,
      count: group.count,
      averageAmount: group.averageAmount
    })),
    duplicateFindings: duplicateFindings.slice(0, 20).map((finding) => ({
      merchants: [finding.merchantA, finding.merchantB].filter(Boolean) as string[],
      reason: finding.reason,
      confidence: finding.confidence,
      recommendation: finding.recommendation
    }))
  };
}
