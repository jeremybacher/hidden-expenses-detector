import { buildExplanationPrompt } from "@/lib/ai/prompt";
import type { ExplanationProvider, ProviderInput } from "@/lib/ai/provider-types";
import { fetchWithTimeout, parseAndValidateExplanation, ProviderError } from "./shared";

function extractOpenAIText(payload: Record<string, unknown>): string {
  const outputText = payload.output_text;
  if (typeof outputText === "string" && outputText.length > 0) {
    return outputText;
  }

  const output = payload.output;
  if (Array.isArray(output)) {
    const textChunks = output.flatMap((item) => {
      if (!item || typeof item !== "object") {
        return [];
      }
      const content = (item as { content?: unknown }).content;
      if (!Array.isArray(content)) {
        return [];
      }
      return content.flatMap((entry) => {
        if (!entry || typeof entry !== "object") {
          return [];
        }
        const text = (entry as { text?: unknown }).text;
        return typeof text === "string" ? [text] : [];
      });
    });

    if (textChunks.length > 0) {
      return textChunks.join("\n");
    }
  }

  throw new ProviderError("provider_invalid_response");
}

export class OpenAIProvider implements ExplanationProvider {
  async generateExplanation(input: ProviderInput, apiKey: string) {
    const prompt = buildExplanationPrompt(input);
    const response = await fetchWithTimeout("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        input: prompt,
        temperature: 0.2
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
    const rawText = extractOpenAIText(payload);
    return parseAndValidateExplanation(rawText);
  }
}
