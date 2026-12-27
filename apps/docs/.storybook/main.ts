import { fileURLToPath } from "node:url"
import type { StorybookConfig } from "@storybook/react-vite"

const config: StorybookConfig = {
  stories: ["../src/**/*.stories.@(ts|tsx)"],
  addons: ["@storybook/addon-docs", "@storybook/addon-a11y"],
  framework: "@storybook/react-vite",
  core: { disableTelemetry: true },
  async viteFinal(config) {
    const { mergeConfig } = await import("vite")
    const { default: tailwindcss } = await import("@tailwindcss/vite")

    return mergeConfig(config, {
      plugins: [tailwindcss()],
      build: {
        rollupOptions: {
          onwarn(warning, warn) {
            if (warning.code === "MODULE_LEVEL_DIRECTIVE") return
            warn(warning)
          },
        },
      },
      resolve: {
        alias: {
          "@peajin/ui": fileURLToPath(new URL("../../../packages/ui/src/index.ts", import.meta.url)),
        },
      },
    })
  },
}

export default config
