import type { Meta, StoryObj } from "@storybook/react-vite"
import { Bold, Italic } from "lucide-react"
import {
  Input,
  Label,
  LabelWithTooltip,
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
  Slider,
  Switch,
  Textarea,
  Toggle,
} from "@peajin/ui"

const meta = {
  title: "Components/Form controls",
  parameters: { layout: "padded" },
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

export const TextInputs: Story = {
  render: () => (
    <div className="flex max-w-sm flex-col gap-5">
      <div className="flex flex-col gap-2">
        <Label htmlFor="email">Email</Label>
        <Input id="email" type="email" placeholder="you@example.com" />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="invalid">Invalid input</Label>
        <Input id="invalid" aria-invalid defaultValue="not-an-email" />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="disabled">Disabled</Label>
        <Input id="disabled" disabled placeholder="Can't edit this" />
      </div>
      <div className="flex flex-col gap-2">
        <LabelWithTooltip htmlFor="bio" label="Bio" tooltip="Shown on your public profile." />
        <Textarea id="bio" placeholder="A few words about you" />
      </div>
    </div>
  ),
}

export const SelectMenu: Story = {
  render: () => (
    <Select defaultValue="monthly">
      <SelectTrigger className="w-48">
        <SelectValue placeholder="Billing cycle" />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          <SelectLabel>Billing</SelectLabel>
          <SelectItem value="monthly">Monthly</SelectItem>
          <SelectItem value="quarterly">Quarterly</SelectItem>
          <SelectItem value="yearly">Yearly</SelectItem>
        </SelectGroup>
      </SelectContent>
    </Select>
  ),
}

export const SwitchAndSlider: Story = {
  render: () => (
    <div className="flex w-72 flex-col gap-6">
      <div className="flex items-center justify-between">
        <Label htmlFor="updates">Product updates</Label>
        <Switch id="updates" defaultChecked />
      </div>
      <div className="flex items-center justify-between">
        <Label htmlFor="marketing">Marketing emails</Label>
        <Switch id="marketing" />
      </div>
      <Slider defaultValue={[40]} max={100} step={1} aria-label="Volume" />
      <Slider defaultValue={[20, 80]} max={100} step={1} thumbLabels={["Minimum", "Maximum"]} />
    </div>
  ),
}

export const Toggles: Story = {
  render: () => (
    <div className="flex gap-2">
      <Toggle aria-label="Bold">
        <Bold />
      </Toggle>
      <Toggle variant="outline" aria-label="Italic" defaultPressed>
        <Italic />
      </Toggle>
    </div>
  ),
}
