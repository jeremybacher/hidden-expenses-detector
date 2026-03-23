import { NextResponse } from "next/server";
import { analyzeRequestSchema, maxPdfBytes } from "@/lib/validation";
import { extractPdfText } from "@/lib/pdf/extract-text";
import { parseExpensesFromText } from "@/lib/pdf/parse-expenses";
import { detectRecurring } from "@/lib/analysis/detect-recurring";
import { detectDuplicates } from "@/lib/analysis/detect-duplicates";
import { buildFallbackExplanation } from "@/lib/analysis/build-fallback-explanation";
import { createProvider } from "@/lib/ai/provider-factory";
import { ProviderError } from "@/lib/ai/providers/shared";

type AnalyzeErrorCode =
  | "invalid_input"
  | "missing_file"
  | "invalid_file_type"
  | "file_too_large"
  | "pdf_parse_failed"
  | "no_expenses_found"
  | "provider_auth_failed"
  | "provider_rate_limited"
  | "provider_request_failed"
  | "provider_invalid_response"
  | "provider_timeout"
  | "analysis_failed";

type AnalyzeWarningCode = "provider_fallback_used";

function errorResponse(code: AnalyzeErrorCode, status = 400) {
  return NextResponse.json(
    {
      error: { code }
    },
    { status }
  );
}

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const providerRaw = formData.get("provider");
    const apiKeyRaw = formData.get("apiKey");
    const fileRaw = formData.get("file");

    const validated = analyzeRequestSchema.safeParse({
      provider: providerRaw,
      apiKey: typeof apiKeyRaw === "string" ? apiKeyRaw.trim() : ""
    });

    if (!validated.success) {
      return errorResponse("invalid_input");
    }

    if (!(fileRaw instanceof File) || fileRaw.size === 0) {
      return errorResponse("missing_file");
    }

    if (fileRaw.size > maxPdfBytes) {
      return errorResponse("file_too_large", 413);
    }

    const isPdf =
      fileRaw.type === "application/pdf" || fileRaw.name.toLowerCase().endsWith(".pdf");
    if (!isPdf) {
      return errorResponse("invalid_file_type");
    }

    let extractedText = "";
    try {
      const fileBuffer = Buffer.from(await fileRaw.arrayBuffer());
      extractedText = await extractPdfText(fileBuffer);
    } catch {
      return errorResponse("pdf_parse_failed", 422);
    }

    const parsedExpenses = parseExpensesFromText(extractedText);
    if (parsedExpenses.length === 0) {
      return errorResponse("no_expenses_found", 422);
    }

    const recurringGroups = detectRecurring(parsedExpenses);
    const duplicateFindings = detectDuplicates(parsedExpenses, recurringGroups);

    const provider = createProvider(validated.data.provider);
    let explanation;
    let warningCode: AnalyzeWarningCode | null = null;

    try {
      explanation = await provider.generateExplanation(
        {
          extractedExpenses: parsedExpenses,
          duplicateFindings,
          recurringGroups
        },
        validated.data.apiKey
      );
    } catch (error) {
      if (error instanceof ProviderError) {
        if (error.code === "provider_auth_failed") {
          throw error;
        }

        if (
          error.code === "provider_rate_limited" ||
          error.code === "provider_request_failed" ||
          error.code === "provider_invalid_response" ||
          error.code === "provider_timeout"
        ) {
          explanation = buildFallbackExplanation(
            parsedExpenses,
            recurringGroups,
            duplicateFindings
          );
          warningCode = "provider_fallback_used";
        } else {
          throw error;
        }
      } else {
        throw error;
      }
    }

    return NextResponse.json({
      data: {
        parsedExpenses,
        recurringGroups,
        duplicateFindings,
        explanation
      },
      ...(warningCode ? { meta: { warningCode } } : {})
    });
  } catch (error) {
    if (error instanceof ProviderError) {
      if (error.code === "provider_auth_failed") {
        return errorResponse("provider_auth_failed", 401);
      }
      if (error.code === "provider_rate_limited") {
        return errorResponse("provider_rate_limited", 429);
      }
      if (error.code === "provider_timeout") {
        return errorResponse("provider_timeout", 504);
      }
      if (error.code === "provider_invalid_response") {
        return errorResponse("provider_invalid_response", 502);
      }
      return errorResponse("provider_request_failed", 502);
    }

    return errorResponse("analysis_failed", 500);
  }
}
