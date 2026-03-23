# BOOTSTRAP.md

Use this file as the execution brief for Codex.

Before writing code, read:
1. `AGENTS.md`
2. `skills/frontend-ux/SKILL.md`
3. `skills/provider-adapters/SKILL.md`
4. `skills/security-api-key/SKILL.md`
5. `skills/i18n/SKILL.md`

## Product direction

Build a **UX-first web app** using:
- **Next.js + TypeScript**
- **Tailwind CSS**
- **shadcn/ui**

The UI should feel like a polished consumer finance tool, not an admin dashboard.

## Primary user flow

The app must focus on this exact flow:

1. **Upload an expenses PDF** containing card expense information.
2. **Choose a preferred AI provider** and paste a temporary token/key.
3. **Analyze the uploaded expenses**.
4. **Return only recommendations about possible changes**, with:
   - duplicated or overlapping charges highlighted,
   - unnecessary repeated subscriptions highlighted,
   - concise suggestions to reduce duplication,
   - no unnecessary scoring system in the first version.

The response should stay tightly focused on **deduplications and recommended changes**.

## Scope rules

### Build now
- PDF upload UI
- PDF extraction/parsing pipeline
- provider selector: OpenAI / Claude / Gemini
- temporary API key input
- deterministic duplicate detection layer
- AI explanation focused on recommended changes
- polished results UI
- light/dark theme
- EN/ES localization with EN default

### Do not build now
- account creation
- saved history
- dashboards with many metrics
- risk score or compliance score
- bank integrations
- persistent API keys
- extra financial advice outside the uploaded expenses

## UX requirements

The app must be built around **friendly, guided steps** using shadcn components.

### Required screens

#### 1. Welcome screen
Use a simple, modern intro with:
- app title
- short explanation
- upload CTA
- language selector
- theme toggle

#### 2. Upload step
Use a clear upload surface with drag-and-drop support.
Suggested shadcn patterns:
- `Card`
- `Button`
- `Input`
- `Alert`
- `Progress`

Show:
- selected filename
- upload status
- parse status
- error states

#### 3. Provider step
Use a friendly provider selection section.
Suggested shadcn patterns:
- `Tabs` or `RadioGroup`
- `Card`
- `Input`
- `Tooltip`
- `AlertDescription`

Show:
- provider choice
- password-style token input
- helper copy explaining token is used once and not stored

#### 4. Analysis step
Show a clear loading experience while parsing and analyzing.
Suggested shadcn patterns:
- `Skeleton`
- `Progress`
- `Card`
- `Badge`

#### 5. Results step
This is the main value screen.
Suggested shadcn patterns:
- `Card`
- `Badge`
- `Accordion`
- `Separator`
- `Alert`
- `Table`
- `ScrollArea`

Show:
- extracted expenses summary
- grouped recurring charges
- possible duplicates / overlaps
- recommendations to cancel, review, or consolidate
- provider-generated summary

Do **not** clutter the results with unrelated financial metrics.

## Component guidance

Use **full UX-friendly shadcn components** and avoid raw HTML-looking layouts.

Preferred components:
- `Card` for every main section
- `Button` for all actions
- `Input` / `Textarea` / `Label` for fields
- `Tabs` or `Stepper-like layout` for guided flow
- `Dialog` only if needed for details
- `Accordion` for grouped findings
- `Badge` for duplicate markers
- `Alert` for warnings/errors
- `Skeleton` for loading
- `Tooltip` for provider/token help
- `Toaster` for small success/error feedback

Use Tailwind utility classes for spacing, responsive layout, and visual hierarchy.

## Information architecture

Use a step-based flow in this order:

1. `Upload PDF`
2. `Choose Provider`
3. `Analyze`
4. `Recommendations`

The app should feel obvious without needing instructions.

## Technical direction

### Frontend
- Next.js App Router
- TypeScript
- Tailwind CSS
- shadcn/ui
- next-themes
- next-intl
- React Hook Form + Zod where forms are needed

### PDF handling
Implement a parsing pipeline that:
- accepts PDF upload,
- extracts visible expense text,
- normalizes merchant names,
- identifies recurring candidates,
- groups possible duplicates.

Keep parsing modular so it can be improved later.

### AI usage
The model should only do this:
- summarize likely duplicate charges,
- explain which charges look redundant,
- recommend what to review, merge, or cancel,
- return a concise user-facing answer.

The model should **not** invent expenses or expand beyond the uploaded data.

### Output focus
The final answer should center on:
- duplicate services
- overlapping merchants/categories
- repeated charges worth reviewing
- simple recommendations

## Provider architecture

Support these providers behind one route:
- OpenAI
- Claude
- Gemini

Request body shape should look like:

```ts
{
  provider: "openai" | "claude" | "gemini",
  apiKey: string,
  extractedExpenses: ParsedExpense[],
  duplicateFindings: DuplicateFinding[]
}
```

The key must be used for one request only and never stored.

## Localization

Requirements:
- default locale: English
- secondary locale: Spanish
- no hardcoded UI strings in components
- all labels, errors, helper text, empty states, and button text must come from message files

Files:
- `messages/en.json`
- `messages/es.json`

## Theming

Requirements:
- support light and dark mode from day one
- all surfaces, borders, muted text, and badges must remain readable in both themes
- use semantic Tailwind classes and shadcn tokens

## Suggested folder structure

```txt
app/
  [locale]/
    page.tsx
    layout.tsx
  api/
    analyze/
      route.ts
components/
  app-shell.tsx
  language-switcher.tsx
  theme-toggle.tsx
  upload-card.tsx
  provider-selector.tsx
  token-input.tsx
  analysis-progress.tsx
  extracted-expenses-table.tsx
  duplicate-findings-list.tsx
  recommendations-panel.tsx
  empty-state.tsx
  error-state.tsx
messages/
  en.json
  es.json
lib/
  pdf/
    extract-text.ts
    parse-expenses.ts
    normalize-merchant.ts
  analysis/
    detect-recurring.ts
    detect-duplicates.ts
    build-analysis-input.ts
  ai/
    provider-factory.ts
    providers/
      openai-provider.ts
      claude-provider.ts
      gemini-provider.ts
    prompt.ts
    response-schema.ts
  validation.ts
  types.ts
```

## Recommended implementation phases

### Phase 1 — foundation
- scaffold Next.js app
- install Tailwind
- install shadcn/ui
- add next-themes
- add next-intl
- create app shell

### Phase 2 — UX shell
- create welcome screen
- build language switcher
- build theme toggle
- build upload card
- build step layout

### Phase 3 — PDF pipeline
- implement PDF upload handling
- extract text from expense PDF
- parse merchant / amount / recurrence candidates
- validate extracted result

### Phase 4 — duplicate analysis
- normalize merchant names
- group similar merchants
- detect repeated subscriptions and overlaps
- prepare deterministic findings

### Phase 5 — provider flow
- build provider selector
- build token input
- create server route
- add OpenAI/Claude/Gemini adapters
- ensure token is never persisted

### Phase 6 — recommendations UI
- show extracted items
- highlight duplicates
- show recommended changes
- render provider-generated summary

### Phase 7 — polish
- better loading states
- better empty states
- translated copy pass
- theme pass
- mobile pass

## Definition of done

This bootstrap is complete when:
- a user can upload an expenses PDF,
- the app extracts expense information,
- the user can choose OpenAI, Claude, or Gemini,
- the user can paste a temporary token,
- the app analyzes likely duplicates,
- the results focus on recommended changes only,
- duplicated charges are clearly marked,
- the UX feels polished in light and dark mode,
- the UI supports EN and ES with EN default,
- no API key is stored.

## First prompt to give Codex

Use this exact starting instruction:

> Read `AGENTS.md` and all `skills/*/SKILL.md` files first. Then scaffold a Next.js + TypeScript app with Tailwind CSS and shadcn/ui. Build a UX-first step-based interface with these steps: Upload PDF, Choose Provider, Analyze, Recommendations. Support EN default plus ES, light/dark mode, and no hardcoded strings. The app must let the user upload an expenses PDF, choose OpenAI/Claude/Gemini, paste a temporary token, analyze duplicated or overlapping recurring expenses, and return only concise recommended changes.
