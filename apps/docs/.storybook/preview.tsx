import { useEffect, type ReactNode } from "react"
import type { Preview } from "@storybook/react-vite"
import { Toaster, TooltipProvider } from "@peajin/ui"
import defaultTheme from "@peajin/tokens/themes/default.css?inline"
import arthvyaTheme from "@peajin/tokens/themes/arthvya.css?inline"
import "@fontsource/geist/400.css"
import "@fontsource/geist/500.css"
import "@fontsource/geist/600.css"
import "@fontsource/outfit/500.css"
import "@fontsource/outfit/600.css"
import "@fontsource/ibm-plex-mono/400.css"
import "@fontsource/ibm-plex-mono/500.css"
import "./preview.css"

const themes: Record<string, string> = { default: defaultTheme, arthvya: arthvyaTheme }

function ThemeFrame({ theme, mode, children }: { theme: string; mode: string; children: ReactNode }) {
  useEffect(() => {
    let style = document.getElementById("peajin-theme")
    if (!style) {
      style = document.createElement("style")
      style.id = "peajin-theme"
      document.head.appendChild(style)
    }
    style.textContent = themes[theme] ?? defaultTheme
  }, [theme])

  useEffect(() => {
    document.documentElement.classList.toggle("dark", mode === "dark")
  }, [mode])

  return (
    <TooltipProvider>
      {children}
      <Toaster theme={mode === "dark" ? "dark" : "light"} />
    </TooltipProvider>
  )
}

const preview: Preview = {
  globalTypes: {
    theme: {
      description: "Peajin theme",
      toolbar: {
        title: "Theme",
        icon: "paintbrush",
        items: Object.keys(themes),
        dynamicTitle: true,
      },
    },
    mode: {
      description: "Color mode",
      toolbar: {
        title: "Mode",
        icon: "mirror",
        items: [
          { value: "light", title: "Light", icon: "sun" },
          { value: "dark", title: "Dark", icon: "moon" },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: {
    theme: "default",
    mode: "light",
  },
  decorators: [
    (Story, context) => (
      <ThemeFrame theme={context.globals.theme} mode={context.globals.mode}>
        <Story />
      </ThemeFrame>
    ),
  ],
  parameters: {
    layout: "centered",
    backgrounds: { disable: true },
    controls: { expanded: true },
    a11y: { test: "todo" },
  },
}

export default preview
