# Provider Adapters Skill

Use this skill when implementing AI provider selection and request routing.

## Goal
Support user-selected AI providers with a single normalized output contract.

Providers required:
- OpenAI
- Claude
- Gemini

## Product behavior
The user chooses one provider and pastes their temporary token.
The app sends the request to a server route.
The server route selects the correct adapter.
The adapter returns a normalized response shape.

## Required output focus
The provider response must be constrained to:
- duplicate or overlapping recurring charges,
- concise explanation,
- recommended changes.

Do not ask the model for unrelated scoring or broad financial advice.

## Required abstraction
Create a provider interface like:

```ts
export type AIProvider = "openai" | "claude" | "gemini"

export interface AnalysisExplanation {
  summary: string
  duplicates: string[]
  recommendations: string[]
}

export interface ExplanationProvider {
  generateExplanation(input: ProviderInput, apiKey: string): Promise<AnalysisExplanation>
}
```

## Required files
Suggested structure:
- `lib/ai/provider-types.ts`
- `lib/ai/provider-factory.ts`
- `lib/ai/providers/openai-provider.ts`
- `lib/ai/providers/claude-provider.ts`
- `lib/ai/providers/gemini-provider.ts`

## Route behavior
Use one route such as:
- `POST /api/analyze-explanation`

Request body should contain:
- provider
- apiKey
- extracted expense summary
- deduplication context

## Validation
- Validate provider name.
- Validate non-empty apiKey.
- Validate extracted input payload.
- Validate final model output with a schema.
- Return safe fallback errors.

## Prompting rules
The prompt must instruct the model to:
- use only the provided expense data,
- detect duplicates or overlaps,
- recommend changes,
- avoid inventing facts,
- return structured JSON only.

## Normalization
All adapters must return the same shape regardless of provider.
Do provider-specific parsing inside adapters, not in the UI.

## UI contract
The UI should not know provider-specific APIs.
The UI only sends:
- chosen provider,
- token,
- input payload.

## Definition of done
This skill is complete when switching providers does not require UI rewrites and all adapters return the same validated response format.
