import type { ProviderInput } from "./provider-types";
import { buildAnalysisInput } from "@/lib/analysis/build-analysis-input";

export function buildExplanationPrompt(input: ProviderInput): string {
  const safePayload = buildAnalysisInput(
    input.extractedExpenses,
    input.recurringGroups,
    input.duplicateFindings
  );

  return [
    "You are an analyst assistant.",
    "Use only the provided expense data and deterministic duplicate findings.",
    "Do not invent charges, services, or categories.",
    "Focus only on duplicate or overlapping recurring charges and concise recommendations.",
    "Return JSON only with this exact shape:",
    '{"summary":"string","duplicates":["string"],"recommendations":["string"]}',
    "If there are no strong duplicate findings, still provide conservative review recommendations based on supplied findings.",
    "Data:",
    JSON.stringify(safePayload)
  ].join("\n");
}
