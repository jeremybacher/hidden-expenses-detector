# AGENTS.md

## Project mission
Build a UX-first web MVP for a Subscription & Hidden Expense Detector.

## Non-negotiables
- Prioritize UX before adding complexity.
- English is the default locale.
- Support English and Spanish from the first implementation.
- Do not hardcode user-facing strings in components.
- Support light and dark theme from day one.
- Deterministic analysis is the source of truth.
- AI only explains results; it does not compute the score.
- Support user-provided API keys for OpenAI, Claude, and Gemini.
- Never persist API keys in localStorage, sessionStorage, cookies, DBs, logs, analytics, or URLs.

## Required architecture
- Next.js + TypeScript
- Tailwind + shadcn/ui
- next-intl for i18n
- next-themes for theming
- Zod for validation
- Provider adapter pattern for model calls

## Files Codex should consult
- `BOOTSTRAP.md` for implementation order and milestones
- `skills/frontend-ux/SKILL.md` for UX and component rules
- `skills/i18n/SKILL.md` for localization rules
- `skills/provider-adapters/SKILL.md` for AI provider integration rules
- `skills/security-api-key/SKILL.md` for token handling rules

## Working style
- Build in small, testable increments.
- Keep components accessible and responsive.
- Prefer clear, maintainable code over clever abstractions.
- Add typed domain models early.
- Validate request and response bodies.
- When in doubt, preserve UX clarity and security constraints.
