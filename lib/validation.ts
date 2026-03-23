import { z } from "zod";

export const providerSchema = z.enum(["openai", "claude", "gemini"]);

export const analyzeRequestSchema = z.object({
  provider: providerSchema,
  apiKey: z.string().min(8).max(300)
});

export const maxPdfBytes = 12 * 1024 * 1024;

const parsedExpenseSchema = z.object({
  id: z.string(),
  merchant: z.string(),
  merchantNormalized: z.string(),
  amount: z.number(),
  currency: z.string(),
  dateRaw: z.string().nullable(),
  sourceLine: z.string()
});

const recurringGroupSchema = z.object({
  merchantKey: z.string(),
  displayMerchant: z.string(),
  count: z.number(),
  totalAmount: z.number(),
  averageAmount: z.number(),
  expenses: z.array(parsedExpenseSchema)
});

const duplicateFindingSchema = z.object({
  id: z.string(),
  merchantA: z.string(),
  merchantB: z.string().optional(),
  reason: z.enum([
    "same_merchant_similar_amount",
    "similar_merchant_overlapping_amount",
    "repeated_subscription_pattern"
  ]),
  confidence: z.number(),
  recommendation: z.string(),
  expenseIds: z.array(z.string())
});

const analysisExplanationSchema = z.object({
  summary: z.string(),
  duplicates: z.array(z.string()),
  recommendations: z.array(z.string())
});

export const analyzeResponseSchema = z.object({
  data: z.object({
    parsedExpenses: z.array(parsedExpenseSchema),
    recurringGroups: z.array(recurringGroupSchema),
    duplicateFindings: z.array(duplicateFindingSchema),
    explanation: analysisExplanationSchema
  }),
  meta: z
    .object({
      warningCode: z.enum(["provider_fallback_used"])
    })
    .optional()
});
