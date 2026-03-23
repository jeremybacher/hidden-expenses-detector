import { buildExplanationPrompt } from "@/lib/ai/prompt";
import type { ExplanationProvider, ProviderInput } from "@/lib/ai/provider-types";
import { fetchWithTimeout, parseAndValidateExplanation, ProviderError } from "./shared";

function extractClaudeText(payload: Record<string, unknown>): string {
  const content = payload.content;
  if (!Array.isArray(content)) {
    throw new ProviderError("provider_invalid_response");
  }

  const segments = content.flatMap((item) => {
    if (!item || typeof item !== "object") {
      return [];
    }
    const text = (item as { text?: unknown }).text;
    return typeof text === "string" ? [text] : [];
  });

  if (segments.length === 0) {
    throw new ProviderError("provider_invalid_response");
  }

  return segments.join("\n");
}

export class ClaudeProvider implements ExplanationProvider {
  async generateExplanation(input: ProviderInput, apiKey: string) {
    const prompt = buildExplanationPrompt(input);
    const response = await fetchWithTimeout("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01"
      },
      body: JSON.stringify({
        model: "claude-3-5-sonnet-latest",
        max_tokens: 900,
        temperature: 0.2,
        messages: [
          {
            role: "user",
            content: prompt
          }
        ]
      })
    });

    if (!response.ok) {
      if (response.status === 401 || response.status === 403) {
        throw new ProviderError("provider_auth_failed");
      }
      if (response.status === 429) {
        throw new ProviderError("provider_rate_limited");
      }
      throw new ProviderError("provider_request_failed");
    }

    const payload = (await response.json()) as Record<string, unknown>;
    const rawText = extractClaudeText(payload);
    return parseAndValidateExplanation(rawText);
  }
}
