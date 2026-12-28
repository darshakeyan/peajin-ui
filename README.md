# Peajin

Peajin (Peafowl + Genie) is a private React design system. Every app gets the same components with the same behavior, and each app picks its own look through a theme.

- **Behavior** comes from [Radix](https://www.radix-ui.com/): keyboard navigation, focus management, screen reader support.
- **Look** comes from design tokens (CSS variables). Components only use semantic classes such as `bg-primary` and `text-muted-foreground`, so swapping the theme restyles everything.
- **Styling** uses Tailwind CSS v4.

| Package | What it contains |
|---|---|
| `@peajin/ui` | 23 components, plus `cn()` and `toast()` |
| `@peajin/tokens` | Token-to-Tailwind mapping, state variants, base styles, and theme files (`themes/default.css`, `themes/arthvya.css`) |

Requirements: React 19, Tailwind CSS v4. Works with Next.js (App Router, including Server Components) and Vite.

---

## Use Peajin in an app

### 1. Install

Both packages are published on the public npm registry:

```bash
pnpm add @peajin/ui @peajin/tokens
```

If your machine's global `~/.npmrc` points to a private or work registry, add a project `.npmrc` so `@peajin` packages always come from npm:

```ini
@peajin:registry=https://registry.npmjs.org/
```

Your app also needs Tailwind CSS v4 set up: `@tailwindcss/postcss` for Next.js, or `@tailwindcss/vite` for Vite.

### 2. Add the styles

In your global CSS file (for Next.js usually `app/globals.css`):

```css
@import "tailwindcss";
@import "@peajin/ui/styles.css";
@import "@peajin/tokens/themes/default.css";
```

- `@peajin/ui/styles.css` brings in the tokens and tells Tailwind to generate the classes Peajin's components use.
- The third line picks the theme. Use exactly one theme file.

Keep the order: Tailwind first, then Peajin, then the theme.

### 3. Add the providers

Wrap your app once, typically in the root layout:

```tsx
import { Toaster, TooltipProvider } from "@peajin/ui"
import "./globals.css"

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <TooltipProvider>
          {children}
          <Toaster />
        </TooltipProvider>
      </body>
    </html>
  )
}
```

- `TooltipProvider` is required for `Tooltip` and `InfoTooltip`.
- `Toaster` is required for `toast()` notifications.

### 4. Use components

```tsx
import { Button, Card, CardContent, CardHeader, CardTitle, toast } from "@peajin/ui"

export function SaveCard() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Settings</CardTitle>
      </CardHeader>
      <CardContent>
        <Button onClick={() => toast.success("Saved")}>Save</Button>
      </CardContent>
    </Card>
  )
}
```

You can also import a single component by path, for example `import { Slider } from "@peajin/ui/slider"`.

In Next.js you can import Peajin components directly into Server Components. Interactive components already carry `"use client"`, and no `transpilePackages` setting is needed.

### 5. Load the theme's fonts

Themes name their fonts but don't download them. The `arthvya` theme uses Geist (body), Outfit (headings) and IBM Plex Mono.

With Next.js, load them with `next/font` and expose the variables the theme looks for:

```tsx
import { Geist, IBM_Plex_Mono, Outfit } from "next/font/google"

const geist = Geist({ subsets: ["latin"], variable: "--font-geist" })
const outfit = Outfit({ subsets: ["latin"], variable: "--font-outfit" })
const plexMono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-ibm-plex-mono" })

// <html className={`${geist.variable} ${outfit.variable} ${plexMono.variable}`}>
```

Don't name a `next/font` variable `--font-sans`, `--font-heading` or `--font-mono`; Peajin's tokens already use those names.

In other setups, load the fonts by family name, for example with `@fontsource/geist`, `@fontsource/outfit` and `@fontsource/ibm-plex-mono`.

The `default` theme uses system fonts and needs nothing.

### 6. Dark mode

Dark mode turns on when the `<html>` element has the `dark` class. With [next-themes](https://github.com/pacocoursey/next-themes), wrap the app in `<ThemeProvider attribute="class" defaultTheme="system" enableSystem>` and pass the resolved mode to `Toaster`, since Peajin doesn't depend on any theme library:

```tsx
"use client"

import { useTheme } from "next-themes"
import { Toaster } from "@peajin/ui"

export function ThemedToaster() {
  const { resolvedTheme } = useTheme()
  return <Toaster theme={resolvedTheme === "dark" ? "dark" : "light"} />
}
```

Use `<ThemedToaster />` in place of `<Toaster />` in the root layout.

Without a library, toggle the class yourself: `document.documentElement.classList.toggle("dark", isDark)`.

---

## Theming

### Create a theme for a new product

1. Copy `packages/tokens/src/themes/default.css` to `packages/tokens/src/themes/<product>.css`.
2. Change the values. Each theme defines `:root` (light) and `.dark` (dark):
   - **Colors:** `--primary`, `--secondary`, `--muted`, `--accent`, `--destructive`, `--background`, `--foreground`, `--card`, `--popover`, `--border`, `--input`, `--ring`, `--chart-1` to `--chart-5`, `--sidebar-*`. Each surface color has a matching `-foreground` for text on it.
   - **Shape:** `--radius`. The other radius sizes are calculated from it.
   - **Fonts:** `--typeface-sans`, `--typeface-heading`, `--typeface-mono`.
3. Keep text contrast at 4.5:1 or higher. `pnpm review` checks this in every theme.
4. Use it in the app with `@import "@peajin/tokens/themes/<product>.css";`.

New theme files appear in Storybook's theme switcher and in `pnpm review` automatically.

### Override a few tokens in one app

Add your overrides after the theme import:

```css
@import "@peajin/tokens/themes/default.css";

:root {
  --primary: oklch(0.55 0.2 150);
  --radius: 0.75rem;
}
```

### Customize one component instance

Every component accepts `className`, and Peajin merges it with its own classes, so your classes win:

```tsx
<Button className="w-full rounded-md">Continue</Button>
```

Variants are exported too (`buttonVariants`, `badgeVariants`, `toggleVariants`, `tabsListVariants`) for styling other elements, such as a link, the same way.

---

## Components

| Group | Components |
|---|---|
| Actions | `Button`, `Toggle` |
| Forms | `Input`, `Textarea`, `Label`, `LabelWithTooltip`, `Select`, `Switch`, `Slider`, `Calendar` |
| Overlays | `Dialog`, `AlertDialog`, `DropdownMenu`, `Tooltip`, `InfoTooltip`, `Toaster` with `toast()` |
| Layout and navigation | `Card`, `Tabs`, `Collapsible`, `Pagination` |
| Data display | `Table`, `Badge`, `Chart` (Recharts), `Spinner` |

Browse every component, variant and theme in Storybook (`pnpm dev`, below).

---

## Developing Peajin

```text
peajin/
  packages/
    ui/       @peajin/ui: components (src/components), compiled to dist/
    tokens/   @peajin/tokens: index.css, variants.css, themes/
    config/   shared TypeScript settings
  apps/
    docs/     Storybook, plus the review script
```

| Command | What it does |
|---|---|
| `pnpm install` | Install dependencies |
| `pnpm dev` | Start Storybook at http://localhost:6006, with Theme and Mode switchers in the toolbar |
| `pnpm build` | Build `@peajin/ui` and the static Storybook |
| `pnpm typecheck` | Type-check all packages |
| `pnpm review` | Render every story in every theme and mode; report errors and accessibility issues; save screenshots to `apps/docs/.review/` |

The first time you run `pnpm review` on a machine, install the browser it uses:

```bash
pnpm --filter @peajin/docs exec playwright install chromium
```

### Add a component

1. Add `packages/ui/src/components/<name>.tsx`. Use only token classes (`bg-primary`, never raw colors), end relative imports with `.js` (`"../lib/utils.js"`), keep `"use client"` on interactive components, and don't import framework-specific packages such as `next/*` or `next-themes`.
2. Export it from `packages/ui/src/index.ts`.
3. Add stories in `apps/docs/src/stories/`. If the component opens an overlay, add an interaction for it in `apps/docs/review.config.mjs`.
4. Run `pnpm typecheck`, `pnpm build` and `pnpm review`.

### Release a version

Versions are managed with [Changesets](https://github.com/changesets/changesets):

```bash
pnpm changeset            # describe the change and pick patch / minor / major
pnpm version-packages     # apply version bumps and changelogs
pnpm build
```

Then publish. pnpm replaces `workspace:*` with real versions when it packs, and publishing needs your 2FA code. Publish `@peajin/tokens` before `@peajin/ui`, because `@peajin/ui` depends on it:

```bash
mkdir -p /tmp/peajin-pub
(cd packages/tokens && pnpm pack --pack-destination /tmp/peajin-pub)
(cd packages/ui && pnpm pack --pack-destination /tmp/peajin-pub)
npm publish /tmp/peajin-pub/peajin-tokens-<version>.tgz --access public --userconfig="$HOME/.npmrc-personal"
npm publish /tmp/peajin-pub/peajin-ui-<version>.tgz --access public --userconfig="$HOME/.npmrc-personal"
```

`--userconfig` keeps the personal npm login separate from any work npm config in `~/.npmrc`. Then run `pnpm update @peajin/ui @peajin/tokens` in your apps.

### Repo setup notes

- This repo's `.npmrc` points to the public npm registry, so installs don't go through any global or work registry.
- The GitHub repository uses the SHA-256 git object format, so clone it with a recent version of git.

## License

[MIT](./LICENSE)
