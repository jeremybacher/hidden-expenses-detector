import type { AnalysisExplanation, AIProvider, DuplicateFinding, ParsedExpense, RecurringGroup } from "@/lib/types";

export type { AIProvider };

export interface ProviderInput {
  extractedExpenses: ParsedExpense[];
  duplicateFindings: DuplicateFinding[];
  recurringGroups: RecurringGroup[];
}

export interface ExplanationProvider {
  generateExplanation(input: ProviderInput, apiKey: string): Promise<AnalysisExplanation>;
}
