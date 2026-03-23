# Frontend UX Skill

Use this skill when building or modifying the user-facing product experience.

## Goal
Build a UX-first interface for a subscription / hidden expense deduplication app.

The product flow is strictly:
1. Upload an expenses PDF.
2. Choose AI provider.
3. Paste a temporary token for that provider.
4. Analyze the PDF for duplicate or overlapping recurring charges.
5. Return only deduplications and recommended changes.

Do not expand scope into credit scoring, affordability scoring, or generic financial dashboards unless the repo instructions explicitly ask for them.

## Required stack
- Next.js
- React
- TypeScript
- Tailwind CSS
- shadcn/ui

## Reference
Use shadcn/ui patterns and component ideas from:
- https://context7.com/shadcn-ui/ui

## UX principles
- UX first, logic second.
- The app should feel guided, calm, and polished.
- Minimize cognitive load.
- Prefer progressive disclosure over dense screens.
- Use strong empty states, helper text, validation, and loading feedback.
- Default to English, with Spanish supported through localization files.
- Support light and dark theme.

## Design direction
Prefer a clean fintech-style interface with:
- clear page hierarchy,
- large titles and supportive subtitles,
- card-based sections,
- step-based flow,
- clear primary call-to-action,
- readable spacing,
- strong contrast in both themes.

## Required components
Prefer shadcn/ui equivalents for:
- Card
- Button
- Input
- Label
- Textarea
- Select
- Tabs
- Badge
- Alert
- Dialog
- Drawer or Sheet when useful
- Progress
- Skeleton
- Table
- Separator
- Tooltip
- Sonner/toast pattern if present in repo

## Required screens
### 1. Welcome / intro
Must include:
- product title,
- short explanation,
- language selector,
- theme toggle,
- primary CTA.

### 2. PDF upload step
Must include:
- upload zone,
- accepted file type hint,
- selected file state,
- replace/remove file action,
- error state,
- extraction progress state.

### 3. Provider and token step
Must include:
- provider selector,
- token input,
- privacy note,
- continue button,
- token visibility toggle optional.

### 4. Analysis results step
Must include:
- duplicate findings,
- overlapping subscriptions list,
- recommended changes,
- concise summary,
- retry action,
- upload another PDF action.

## Interaction rules
- Each step should have a single obvious next action.
- Disable actions when required inputs are missing.
- Keep error messages short and actionable.
- Show loading states during parsing and AI analysis.
- Never show raw JSON to the end user.
- Prefer summary cards and bullet lists over dense paragraphs.

## PDF upload UX
- Treat PDF upload as the first-class action.
- Support drag-and-drop plus click-to-upload.
- Show filename and size after selection.
- Allow replacing the file without refreshing the page.
- Show a clear extraction-in-progress state.

## Results UX
The result should focus only on:
- deduplicated merchants/services,
- overlapping subscriptions or categories,
- recommended changes.

Do not clutter the result with unrelated metrics.

## Accessibility
- All controls must have labels.
- Keyboard navigation must work.
- Error messages must be associated with fields.
- Theme contrast must remain accessible.
- Upload area must have non-drag alternative.

## Responsive behavior
- Desktop-first polish, mobile-safe layout.
- Avoid overcrowded tables on small screens.
- Stack cards vertically on mobile.

## Definition of done
This skill is complete when the UI:
- feels guided and polished,
- uses shadcn/ui + Tailwind consistently,
- supports EN/ES,
- supports light/dark,
- makes PDF upload, provider selection, and results easy to understand.
