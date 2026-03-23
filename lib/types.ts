export type AIProvider = "openai" | "claude" | "gemini";

export interface ParsedExpense {
  id: string;
  merchant: string;
  merchantNormalized: string;
  amount: number;
  currency: string;
  dateRaw: string | null;
  sourceLine: string;
}

export interface RecurringGroup {
  merchantKey: string;
  displayMerchant: string;
  count: number;
  totalAmount: number;
  averageAmount: number;
  expenses: ParsedExpense[];
}

export interface DuplicateFinding {
  id: string;
  merchantA: string;
  merchantB?: string;
  reason:
    | "same_merchant_similar_amount"
    | "similar_merchant_overlapping_amount"
    | "repeated_subscription_pattern";
  confidence: number;
  recommendation: string;
  expenseIds: string[];
}

export interface AnalysisExplanation {
  summary: string;
  duplicates: string[];
  recommendations: string[];
}

export interface AnalysisResult {
  parsedExpenses: ParsedExpense[];
  recurringGroups: RecurringGroup[];
  duplicateFindings: DuplicateFinding[];
  explanation: AnalysisExplanation;
}
