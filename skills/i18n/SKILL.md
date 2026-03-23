# Internationalization Skill

Use this skill whenever touching user-facing copy, labels, messages, validation text, or navigation.

## Goal
Ensure the app supports English and Spanish with English as the default locale.

## Required rules
- Default locale: `en`
- Supported locales: `en`, `es`
- Nothing user-facing should be hardcoded in components.
- All strings must come from locale/message files.
- Validation, helper text, empty states, upload text, provider text, and result text must all be localized.

## Recommended approach
- Use `next-intl` or the repo standard i18n layer.
- Keep messages in dedicated files such as:
  - `messages/en.json`
  - `messages/es.json`

## Required coverage
Localize all of the following:
- page titles,
- subtitles,
- buttons,
- form labels,
- placeholders,
- upload instructions,
- file errors,
- provider selector labels,
- token privacy note,
- loading states,
- empty states,
- analysis headings,
- deduplication labels,
- recommendations labels,
- retry / reset actions.

## Translation style
### English
- concise,
- friendly,
- professional.

### Spanish
- natural Latin-American-friendly neutral Spanish unless repo says otherwise,
- concise,
- professional.

## Do not
- Mix translated and hardcoded text.
- Inline strings into JSX.
- Leave validation messages untranslated.
- Use locale logic scattered across many components.

## Good patterns
- Centralize keys by feature.
- Reuse shared button/action labels.
- Keep naming stable and descriptive.

## Required QA
- Switch locales without broken layout.
- English loads by default.
- Missing key errors are resolved before merge.
- Long Spanish strings do not break layout.

## Definition of done
This skill is complete when all user-facing strings are sourced from locale files and both EN/ES flows are usable.
