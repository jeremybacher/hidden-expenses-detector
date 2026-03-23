import type { DuplicateFinding, ParsedExpense, RecurringGroup } from "@/lib/types";

function similarity(a: string, b: string): number {
  const tokensA = new Set(a.split(" "));
  const tokensB = new Set(b.split(" "));
  const intersection = [...tokensA].filter((token) => tokensB.has(token)).length;
  const union = new Set([...tokensA, ...tokensB]).size;
  if (!union) {
    return 0;
  }
  return intersection / union;
}

function closeAmounts(expensesA: ParsedExpense[], expensesB: ParsedExpense[]): boolean {
  for (const a of expensesA) {
    for (const b of expensesB) {
      if (Math.abs(a.amount - b.amount) <= 1.5) {
        return true;
      }
    }
  }
  return false;
}

export function detectDuplicates(
  expenses: ParsedExpense[],
  recurringGroups: RecurringGroup[]
): DuplicateFinding[] {
  const findings: DuplicateFinding[] = [];
  const dedupe = new Set<string>();

  for (const group of recurringGroups) {
    const distinctAmounts = new Set(group.expenses.map((item) => item.amount.toFixed(2)));
    if (group.count >= 3 || distinctAmounts.size <= 2) {
      const id = `same-${group.merchantKey}`;
      findings.push({
        id,
        merchantA: group.displayMerchant,
        reason: "same_merchant_similar_amount",
        confidence: group.count >= 4 ? 0.93 : 0.82,
        recommendation: "review_or_cancel_repeated",
        expenseIds: group.expenses.map((item) => item.id)
      });
      dedupe.add(id);
    }
  }

  for (let i = 0; i < recurringGroups.length; i += 1) {
    for (let j = i + 1; j < recurringGroups.length; j += 1) {
      const groupA = recurringGroups[i];
      const groupB = recurringGroups[j];

      const score = similarity(groupA.merchantKey, groupB.merchantKey);
      if (score < 0.45 || !closeAmounts(groupA.expenses, groupB.expenses)) {
        continue;
      }

      const id = `similar-${groupA.merchantKey}-${groupB.merchantKey}`;
      if (dedupe.has(id)) {
        continue;
      }

      findings.push({
        id,
        merchantA: groupA.displayMerchant,
        merchantB: groupB.displayMerchant,
        reason: "similar_merchant_overlapping_amount",
        confidence: Number(Math.min(0.95, score + 0.35).toFixed(2)),
        recommendation: "consolidate_or_compare_plans",
        expenseIds: [...groupA.expenses, ...groupB.expenses].map((item) => item.id)
      });
      dedupe.add(id);
    }
  }

  if (findings.length === 0 && expenses.length > 0) {
    const topMerchant = recurringGroups[0];
    if (topMerchant) {
      findings.push({
        id: `pattern-${topMerchant.merchantKey}`,
        merchantA: topMerchant.displayMerchant,
        reason: "repeated_subscription_pattern",
        confidence: 0.65,
        recommendation: "review_subscription_need",
        expenseIds: topMerchant.expenses.map((item) => item.id)
      });
    }
  }

  return findings.slice(0, 12);
}
