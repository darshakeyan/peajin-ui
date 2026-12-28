# @peajin/ui

React components for the Peajin design system: accessible behavior from Radix, look from [`@peajin/tokens`](https://www.npmjs.com/package/@peajin/tokens) themes. Requires React 19 and Tailwind CSS v4.

```bash
pnpm add @peajin/ui @peajin/tokens
```

```css
@import "tailwindcss";
@import "@peajin/ui/styles.css";
@import "@peajin/tokens/themes/default.css";
```

```tsx
import { Button, toast } from "@peajin/ui"

<Button onClick={() => toast.success("Saved")}>Save</Button>
```

Wrap the app in `TooltipProvider` and render `<Toaster />` once. See the [full guide](https://github.com/darshakeyan/peajin-ui#readme) for setup, theming and dark mode.
