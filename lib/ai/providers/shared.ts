import { analysisExplanationSchema } from "@/lib/ai/response-schema";

export type ProviderErrorCode =
  | "provider_auth_failed"
  | "provider_rate_limited"
  | "provider_request_failed"
  | "provider_invalid_response"
  | "provider_timeout";

export class ProviderError extends Error {
  code: ProviderErrorCode;

  constructor(code: ProviderErrorCode) {
    super(code);
    this.code = code;
    this.name = "ProviderError";
  }
}

export async function fetchWithTimeout(
  input: RequestInfo | URL,
  init: RequestInit,
  timeoutMs = 20000
): Promise<Response> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);

  try {
    return await fetch(input, {
      ...init,
      signal: controller.signal
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      throw new ProviderError("provider_timeout");
    }
    throw new ProviderError("provider_request_failed");
  } finally {
    clearTimeout(timeout);
  }
}

export function extractJsonObject(text: string): unknown {
  const trimmed = text.trim();
  if (trimmed.startsWith("{") && trimmed.endsWith("}")) {
    return JSON.parse(trimmed);
  }

  const match = trimmed.match(/\{[\s\S]*\}/);
  if (!match) {
    throw new ProviderError("provider_invalid_response");
  }

  return JSON.parse(match[0]);
}

export function parseAndValidateExplanation(rawText: string) {
  try {
    const parsed = extractJsonObject(rawText);
    return analysisExplanationSchema.parse(parsed);
  } catch {
    throw new ProviderError("provider_invalid_response");
  }
}
