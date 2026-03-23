import type { ExplanationProvider } from "./provider-types";
import type { AIProvider } from "@/lib/types";
import { OpenAIProvider } from "./providers/openai-provider";
import { ClaudeProvider } from "./providers/claude-provider";
import { GeminiProvider } from "./providers/gemini-provider";

export function createProvider(provider: AIProvider): ExplanationProvider {
  switch (provider) {
    case "openai":
      return new OpenAIProvider();
    case "claude":
      return new ClaudeProvider();
    case "gemini":
      return new GeminiProvider();
    default:
      throw new Error("unsupported_provider");
  }
}
