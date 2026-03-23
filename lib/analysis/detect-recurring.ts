import type { ParsedExpense, RecurringGroup } from "@/lib/types";

export function detectRecurring(expenses: ParsedExpense[]): RecurringGroup[] {
  const groups = new Map<string, ParsedExpense[]>();

  for (const expense of expenses) {
    const key = expense.merchantNormalized;
    const current = groups.get(key) ?? [];
    current.push(expense);
    groups.set(key, current);
  }

  const recurringGroups: RecurringGroup[] = [];

  for (const [merchantKey, groupedExpenses] of groups.entries()) {
    if (groupedExpenses.length < 2) {
      continue;
    }

    const totalAmount = groupedExpenses.reduce((total, item) => total + item.amount, 0);
    const averageAmount = totalAmount / groupedExpenses.length;

    recurringGroups.push({
      merchantKey,
      displayMerchant: groupedExpenses[0]?.merchant ?? merchantKey,
      count: groupedExpenses.length,
      totalAmount: Number(totalAmount.toFixed(2)),
      averageAmount: Number(averageAmount.toFixed(2)),
      expenses: groupedExpenses
    });
  }

  return recurringGroups.sort((a, b) => b.totalAmount - a.totalAmount);
}
