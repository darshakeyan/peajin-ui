---
name: peajin-review
description: Visually and accessibility-review every Peajin Storybook story across all themes and light/dark modes using `pnpm review` (Playwright screenshots, contact sheets, console errors, axe), then triage and fix findings. Use after adding or changing components, stories or theme tokens, before releasing Peajin, or when the user asks to check that the design system looks and works properly.
---

# Peajin review

## Run it

From the repo root:

```bash
pnpm review                      # every story x every theme x light/dark
pnpm review --story overlays     # regex on story id or title
pnpm review --themes arthvya --modes dark
pnpm review --build              # force a fresh static Storybook build
pnpm review --no-fail            # don't exit 1 on findings
```

- Uses the Storybook dev server at `http://127.0.0.1:6006` if it's running, otherwise builds and serves `apps/docs/dist` itself.
- Themes are discovered from `packages/tokens/src/themes/*.css`; new themes are included automatically.
- First run on a machine: `pnpm --filter @peajin/docs exec playwright install chromium`.
- Output in `apps/docs/.review/` (git-ignored): `summary.md`, `report.json`, `shots/`, and one `sheet-<section>.png` per Storybook section.
- Exits 1 when there are console/runtime errors or unexplained serious/critical axe findings.

## Review workflow

```
- [ ] 1. Run `pnpm review` (or a filtered run for the area that changed)
- [ ] 2. Read summary.md: errors, axe findings, tokens per combo
- [ ] 3. Open every contact sheet with the Read tool and inspect it visually
- [ ] 4. Classify each finding (table below) and fix it at the right layer
- [ ] 5. Re-run until clean, then run `pnpm typecheck && pnpm build`
```

Automated checks miss visual inconsistencies, so step 3 is required. In the sheets, each row is a story and each column a theme/mode. Look for:

- Elements of the same kind rendering at different sizes or weights (e.g. one label larger than the others)
- A theme column that looks identical to another (theme not applied)
- Text or borders that disappear in one mode
- Overlays that didn't open, or are clipped
- The `font` in "Tokens per combo" showing a fallback (`ui-sans-serif`) for a theme that names a custom font

## Classify and fix

| Finding | Layer | Fix |
|---|---|---|
| Wrong styling or missing a11y attribute in a component | Component, `packages/ui/src/components/` | Fix the component so every app benefits. Keep callers' `className` overrides working (`cn(defaults, className)`). |
| Color contrast below 4.5:1 on real component text | Token, `packages/tokens/src/themes/*.css` | Adjust only the OKLCH **lightness** of the token (keep chroma and hue), in every theme that shares the value, in the mode that fails. See "Contrast fixes". |
| Problem only exists because of how the story is written (missing `TabsContent`, `opacity-*` on text, bad color pairing in a swatch) | Story, `apps/docs/src/stories/` | Fix the story, not the component. |
| Theme names a font that isn't loaded | Storybook | Import the font in `apps/docs/.storybook/preview.tsx` (`@fontsource/...`). |
| Behavior of Radix, react-day-picker or another dependency, harmless to users | Known | Add to `knownViolations` in `apps/docs/review.config.mjs` with a specific `reason`. Only after confirming the cause is the library, never to silence a Peajin bug. |

## Overlays need an interaction

Dialogs, menus, selects, popovers, tooltips and toasts are closed on load. When adding such a story, add an entry to `interactions` in `apps/docs/review.config.mjs` keyed by story id (e.g. `components-overlays--dialog-form`) that opens it:

```js
"components-overlays--account-menu": (page) => page.getByRole("button", { name: "Account" }).click(),
```

Story ids are listed in `apps/docs/.review/report.json` or Storybook's `index.json`.

## Contrast fixes

Compute the smallest lightness change that passes, rather than guessing. Composite translucent backgrounds (e.g. `bg-destructive/10`) over the surface they sit on:

```bash
cd /tmp && npm i -s culori --registry=https://registry.npmjs.org/ >/dev/null && node -e '
const { parse, wcagContrast, interpolate } = require("culori")
const surface = parse("oklch(1 0 0)")                       // card/background it sits on
for (const L of [0.577, 0.55, 0.53]) {
  const fg = parse(`oklch(${L} 0.245 27.325)`)             // token being adjusted
  const bg = interpolate([surface, fg], "rgb")(0.1)          // bg-<token>/10
  console.log(L, wcagContrast(fg, bg).toFixed(2))
}'
```

Aim for at least 4.6:1 to leave margin, then re-run the review to confirm.

## Report back

Summarize for the user: what was rendered (stories x combos), what was fixed at each layer with before/after contrast where relevant, what remains as known library behavior and why, and any visible change apps will notice.
