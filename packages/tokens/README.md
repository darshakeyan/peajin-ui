# @peajin/tokens

Design tokens for the Peajin design system: the Tailwind CSS v4 mapping for semantic colors, radius and fonts, the component state variants, base styles, and theme files.

```css
@import "tailwindcss";
@import "@peajin/ui/styles.css";            /* includes @peajin/tokens */
@import "@peajin/tokens/themes/default.css"; /* pick one theme */
```

Themes: `themes/default.css` (neutral) and `themes/arthvya.css`. Each sets the color, radius and font tokens for light (`:root`) and dark (`.dark`). See the [full guide](https://github.com/darshakeyan/peajin-ui#readme) for creating your own theme.
