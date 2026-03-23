import type { AnalysisExplanation, DuplicateFinding, ParsedExpense, RecurringGroup } from "@/lib/types";

function fallbackReasonSummary(finding: DuplicateFinding): string {
  if (finding.reason === "similar_merchant_overlapping_amount" && finding.merchantB) {
    return `${finding.merchantA} and ${finding.merchantB} may overlap in service.`;
  }
  if (finding.reason === "same_merchant_similar_amount") {
    return `${finding.merchantA} appears as repeated charges with similar amounts.`;
  }
  return `${finding.merchantA} shows a recurring pattern worth reviewing.`;
}

export function buildFallbackExplanation(
  expenses: ParsedExpense[],
  recurringGroups: RecurringGroup[],
  duplicateFindings: DuplicateFinding[]
): AnalysisExplanation {
  const topFindings = duplicateFindings.slice(0, 3);
  const topRecurring = recurringGroups.slice(0, 3);

  const duplicates =
    topFindings.length > 0
      ? topFindings.map((finding) => fallbackReasonSummary(finding))
      : topRecurring.map(
          (group) =>
            `${group.displayMerchant} appears ${group.count} times with an average of $${group.averageAmount.toFixed(2)}.`
        );

  const recommendations = [
    "Compare overlapping plans and keep only one service when they offer similar value.",
    "Cancel recurring charges that you no longer actively use.",
    "If two subscriptions are similar, consolidate into the lower-cost option."
  ].slice(0, duplicates.length > 0 ? 3 : 2);

  const summary =
    duplicateFindings.length > 0
      ? `Deterministic analysis found ${duplicateFindings.length} potential duplicate or overlapping recurring patterns across ${expenses.length} extracted charges.`
      : `Deterministic analysis reviewed ${expenses.length} extracted charges and highlighted recurring subscriptions to review.`;

  return {
    summary,
    duplicates: duplicates.slice(0, 6),
    recommendations
  };
}
