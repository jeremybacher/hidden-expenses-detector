import { buildExplanationPrompt } from "@/lib/ai/prompt";
import type { ExplanationProvider, ProviderInput } from "@/lib/ai/provider-types";
import { fetchWithTimeout, parseAndValidateExplanation, ProviderError } from "./shared";

const GEMINI_BASES = [
  "https://generativelanguage.googleapis.com/v1beta",
  "https://generativelanguage.googleapis.com/v1"
];

const GEMINI_MODELS = ["gemini-1.5-flash", "gemini-2.0-flash", "gemini-1.5-pro"];
const GEMINI_AUTH_MODES = ["header", "query"] as const;
const MAX_RATE_LIMIT_RETRIES = 2;

function extractGeminiText(payload: Record<string, unknown>): string {
  const candidates = payload.candidates;
  if (!Array.isArray(candidates) || candidates.length === 0) {
    throw new ProviderError("provider_invalid_response");
  }

  const first = candidates[0];
  if (!first || typeof first !== "object") {
    throw new ProviderError("provider_invalid_response");
  }

  const content = (first as { content?: unknown }).content;
  if (!content || typeof content !== "object") {
    throw new ProviderError("provider_invalid_response");
  }

  const parts = (content as { parts?: unknown }).parts;
  if (!Array.isArray(parts)) {
    throw new ProviderError("provider_invalid_response");
  }

  const segments = parts.flatMap((part) => {
    if (!part || typeof part !== "object") {
      return [];
    }
    const text = (part as { text?: unknown }).text;
    return typeof text === "string" ? [text] : [];
  });

  if (segments.length === 0) {
    throw new ProviderError("provider_invalid_response");
  }

  return segments.join("\n");
}

async function readResponseErrorMessage(response: Response): Promise<string> {
  try {
    const payload = (await response.clone().json()) as Record<string, unknown>;
    const error = payload.error;
    if (error && typeof error === "object") {
      const message = (error as { message?: unknown }).message;
      if (typeof message === "string") {
        return message;
      }
    }
  } catch {}

  return "";
}

async function readResponseErrorStatus(response: Response): Promise<string> {
  try {
    const payload = (await response.clone().json()) as Record<string, unknown>;
    const error = payload.error;
    if (error && typeof error === "object") {
      const status = (error as { status?: unknown }).status;
      if (typeof status === "string") {
        return status;
      }
    }
  } catch {}

  return "";
}

function parseRetryAfterSeconds(response: Response): number | null {
  const retryAfter = response.headers.get("retry-after");
  if (!retryAfter) {
    return null;
  }

  const asNumber = Number.parseInt(retryAfter, 10);
  if (Number.isFinite(asNumber) && asNumber > 0) {
    return asNumber;
  }

  const asDate = Date.parse(retryAfter);
  if (Number.isNaN(asDate)) {
    return null;
  }

  const ms = asDate - Date.now();
  if (ms <= 0) {
    return null;
  }

  return Math.ceil(ms / 1000);
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export class GeminiProvider implements ExplanationProvider {
  async generateExplanation(input: ProviderInput, apiKey: string) {
    const prompt = buildExplanationPrompt(input);

    for (const base of GEMINI_BASES) {
      for (const model of GEMINI_MODELS) {
        for (const authMode of GEMINI_AUTH_MODES) {
          for (let retry = 0; retry <= MAX_RATE_LIMIT_RETRIES; retry += 1) {
            const endpoint =
              authMode === "query"
                ? `${base}/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`
                : `${base}/models/${model}:generateContent`;

            const response = await fetchWithTimeout(endpoint, {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                ...(authMode === "header" ? { "x-goog-api-key": apiKey } : {})
              },
              body: JSON.stringify({
                generationConfig: {
                  temperature: 0.2
                },
                contents: [
                  {
                    parts: [{ text: prompt }]
                  }
                ]
              })
            });

            if (response.ok) {
              const payload = (await response.json()) as Record<string, unknown>;
              const rawText = extractGeminiText(payload);
              return parseAndValidateExplanation(rawText);
            }

            if (response.status === 401 || response.status === 403) {
              throw new ProviderError("provider_auth_failed");
            }

            const errorMessage = await readResponseErrorMessage(response);
            const errorStatus = await readResponseErrorStatus(response);
            const hasAuthStatus =
              errorStatus === "PERMISSION_DENIED" || errorStatus === "UNAUTHENTICATED";

            const probablyAuthError =
              response.status === 400 &&
              /api key|invalid key|permission|unauthorized|auth|credential|api_key|key is not valid/i.test(
                errorMessage
              );
            if (hasAuthStatus || probablyAuthError) {
              throw new ProviderError("provider_auth_failed");
            }

            const isRateLimited =
              response.status === 429 || errorStatus === "RESOURCE_EXHAUSTED";
            if (isRateLimited) {
              if (retry < MAX_RATE_LIMIT_RETRIES) {
                const retryAfterSeconds = parseRetryAfterSeconds(response);
                const baseDelayMs = (retry + 1) * 1200;
                const waitMs = retryAfterSeconds
                  ? Math.min(retryAfterSeconds * 1000, 8000)
                  : baseDelayMs;
                await sleep(waitMs);
                continue;
              }
              throw new ProviderError("provider_rate_limited");
            }

            const probablyModelError =
              (response.status === 400 || response.status === 404) &&
              /model|not found|unsupported|not available|is not supported|method not found/i.test(
                errorMessage
              );

            if (probablyModelError) {
              break;
            }

            const likelyWrongAuthMode =
              response.status === 400 &&
              authMode === "header" &&
              /api key/i.test(errorMessage);
            if (likelyWrongAuthMode) {
              break;
            }

            throw new ProviderError("provider_request_failed");
          }
        }
      }
    }

    throw new ProviderError("provider_request_failed");
  }
}
