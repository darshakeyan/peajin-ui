import type { Meta, StoryObj } from "@storybook/react-vite"

const colorTokens = [
  ["background", "foreground"],
  ["card", "card-foreground"],
  ["popover", "popover-foreground"],
  ["primary", "primary-foreground"],
  ["secondary", "secondary-foreground"],
  ["muted", "muted-foreground"],
  ["accent", "accent-foreground"],
  ["destructive", "background"],
  ["border", "foreground"],
  ["input", "foreground"],
  ["ring", "background"],
] as const

const chartTokens = ["chart-1", "chart-2", "chart-3", "chart-4", "chart-5"]
const radii = ["sm", "md", "lg", "xl", "2xl", "4xl"]

const meta = {
  title: "Foundations/Tokens",
  parameters: { layout: "padded" },
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

export const Colors: Story = {
  render: () => (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
      {colorTokens.map(([bg, fg]) => (
        <div
          key={bg}
          className="flex h-24 flex-col justify-end rounded-lg border p-3 text-xs"
          style={{ background: `var(--${bg})`, color: `var(--${fg})` }}
        >
          <span className="font-medium">{bg}</span>
          <span className="font-mono opacity-70">--{bg}</span>
        </div>
      ))}
    </div>
  ),
}

export const ChartPalette: Story = {
  render: () => (
    <div className="flex gap-3">
      {chartTokens.map((token) => (
        <div key={token} className="flex flex-col items-center gap-2 text-xs">
          <div className="size-16 rounded-lg" style={{ background: `var(--${token})` }} />
          <span className="font-mono text-muted-foreground">--{token}</span>
        </div>
      ))}
    </div>
  ),
}

export const Radius: Story = {
  render: () => (
    <div className="flex flex-wrap gap-4">
      {radii.map((radius) => (
        <div key={radius} className="flex flex-col items-center gap-2 text-xs">
          <div className="size-16 border-2 border-primary bg-primary/10" style={{ borderRadius: `var(--radius-${radius})` }} />
          <span className="font-mono text-muted-foreground">rounded-{radius}</span>
        </div>
      ))}
    </div>
  ),
}

export const Typography: Story = {
  render: () => (
    <div className="flex max-w-xl flex-col gap-4">
      <h1 className="font-heading text-4xl font-semibold tracking-tight">Heading typeface</h1>
      <p className="text-base">Body copy uses the sans typeface. Every theme can swap fonts through its typeface tokens.</p>
      <p className="text-sm text-muted-foreground">Muted supporting text for descriptions and hints.</p>
      <code className="font-mono text-sm">font-mono: 1,23,456.78</code>
    </div>
  ),
}
