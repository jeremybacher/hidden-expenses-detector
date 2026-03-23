# Hidden Expenses Detector

UX-first web MVP to detect duplicate or overlapping recurring expenses from a PDF statement.

## What This App Does

1. Upload an expenses PDF.
2. Choose an AI provider (`OpenAI`, `Claude`, or `Gemini`).
3. Paste a temporary API key.
4. Run deterministic duplicate analysis.
5. Get concise recommendations focused on:
   - duplicate services,
   - overlapping subscriptions,
   - recurring charges worth reviewing.

The deterministic layer is the source of truth. AI is used only to explain findings.

## Core Principles

- English default, Spanish supported (`en`, `es`).
- Light and dark mode from day one.
- No hardcoded user-facing strings in components.
- API keys are never persisted (no localStorage/sessionStorage/cookies/DB/logging of keys).

## Tech Stack

- Next.js App Router + TypeScript
- Tailwind CSS
- shadcn-style UI components
- next-intl (i18n)
- next-themes (theming)
- Zod (validation)
- Provider adapter pattern for model calls

## Quick Start

### 1. Install

```bash
npm install
```

### 2. Run development server

```bash
npm run dev
```

App runs at:

- [http://localhost:3000](http://localhost:3000)

### 3. Quality checks

```bash
npm run lint
npm run typecheck
npm run build
```

## How Analysis Works

1. PDF text is extracted (`lib/pdf`).
2. Expenses are parsed and merchant names normalized.
3. Recurring groups and duplicate findings are generated deterministically (`lib/analysis`).
4. Selected provider adapter generates a concise explanation (`lib/ai/providers`).
5. If provider is temporarily unavailable (e.g. rate-limited), a deterministic fallback explanation is returned so the user still gets results.

## Provider Notes

- You must select a provider that matches your key type.
- The UI detects likely provider/key mismatch and blocks analysis until corrected.
- Gemini may return `429` on free-tier quota limits. The app now falls back to deterministic explanation instead of hard failing.

## Security Notes

- Keys are used only for the current analyze request.
- Keys are not stored after reset or refresh.
- Provider errors are returned as safe codes (`provider_auth_failed`, `provider_rate_limited`, etc.) without exposing secrets.

## Project Structure (High-Level)

```txt
app/
  [locale]/
  api/analyze/
components/
lib/
  pdf/
  analysis/
  ai/
messages/
  en.json
  es.json
```

## Troubleshooting

### `provider_auth_failed`

- Key does not match selected provider, or key is invalid.
- Confirm provider selection and key permissions.

### `provider_rate_limited`

- Provider quota/rate limit reached.
- Wait and retry, or increase provider quota/billing.
- App will use deterministic fallback explanation when possible.

### `no_expenses_found`

- PDF text extraction worked but no parsable expense lines were detected.
- Try a different statement format.

## License

No license file has been added yet.
