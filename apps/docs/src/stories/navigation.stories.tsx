import type { Meta, StoryObj } from "@storybook/react-vite"
import { ChevronDown } from "lucide-react"
import {
  Button,
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@peajin/ui"

const meta = {
  title: "Components/Navigation",
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

export const TabsDefault: Story = {
  render: () => (
    <Tabs defaultValue="overview" className="w-96">
      <TabsList>
        <TabsTrigger value="overview">Overview</TabsTrigger>
        <TabsTrigger value="analytics">Analytics</TabsTrigger>
        <TabsTrigger value="settings">Settings</TabsTrigger>
      </TabsList>
      <TabsContent value="overview" className="text-sm text-muted-foreground">
        A summary of your workspace.
      </TabsContent>
      <TabsContent value="analytics" className="text-sm text-muted-foreground">
        Traffic and conversion numbers.
      </TabsContent>
      <TabsContent value="settings" className="text-sm text-muted-foreground">
        Workspace preferences.
      </TabsContent>
    </Tabs>
  ),
}

export const TabsLine: Story = {
  render: () => (
    <Tabs defaultValue="monthly">
      <TabsList variant="line">
        <TabsTrigger value="monthly">Monthly</TabsTrigger>
        <TabsTrigger value="yearly">Yearly</TabsTrigger>
      </TabsList>
      <TabsContent value="monthly" className="text-sm text-muted-foreground">
        Billed every month.
      </TabsContent>
      <TabsContent value="yearly" className="text-sm text-muted-foreground">
        Billed once a year, two months free.
      </TabsContent>
    </Tabs>
  ),
}

export const PaginationDefault: Story = {
  render: () => (
    <Pagination>
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious href="#" />
        </PaginationItem>
        <PaginationItem>
          <PaginationLink href="#">1</PaginationLink>
        </PaginationItem>
        <PaginationItem>
          <PaginationLink href="#" isActive>
            2
          </PaginationLink>
        </PaginationItem>
        <PaginationItem>
          <PaginationLink href="#">3</PaginationLink>
        </PaginationItem>
        <PaginationItem>
          <PaginationEllipsis />
        </PaginationItem>
        <PaginationItem>
          <PaginationNext href="#" />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  ),
}

export const CollapsibleSection: Story = {
  render: () => (
    <Collapsible className="w-80 rounded-lg border p-3">
      <CollapsibleTrigger asChild>
        <Button variant="ghost" className="w-full justify-between">
          Advanced options <ChevronDown />
        </Button>
      </CollapsibleTrigger>
      <CollapsibleContent className="px-3 pt-2 text-sm text-muted-foreground">
        Hidden settings live here until the user asks for them.
      </CollapsibleContent>
    </Collapsible>
  ),
}
