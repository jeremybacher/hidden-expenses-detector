# Security API Key Skill

Use this skill whenever handling provider tokens, request payloads, logging, or analysis routes.

## Goal
Allow the user to paste a temporary provider token without persisting it anywhere.

## Non-negotiable rules
The token must never be stored in:
- database,
- localStorage,
- sessionStorage,
- cookies,
- URL params,
- analytics,
- crash reports,
- server logs,
- client logs.

## Allowed behavior
- Token is entered into a password-style field.
- Token lives only in memory for the current request.
- Token is sent only when the user triggers analysis.
- Server route uses it once.
- Route returns normalized analysis output.
- Token is discarded.
- Refresh clears the token.

## Required UI copy
Include a localized privacy note near the token field equivalent to:
- EN: "Your token is used only for this request and is not stored."
- ES: equivalent translated copy.

## Required implementation rules
- Do not prefill tokens.
- Do not persist tokens between refreshes.
- Do not echo tokens back in responses.
- Do not print request bodies containing tokens.
- Do not include auth headers in error details.

## Server route rules
- Strip sensitive fields from logs.
- Return generic provider errors.
- Time out safely.
- Validate request body before provider call.

## Client rules
- Keep token in ephemeral component or store state only.
- Clear token on successful reset flow.
- Clear token on page refresh naturally by avoiding persistence.

## Threat-aware behavior
Assume users may paste real provider credentials.
Design to minimize accidental exposure.

## Definition of done
This skill is complete when the token is used only transiently and there is no persistence path in client or server behavior.
