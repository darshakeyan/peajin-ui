import { useState } from "react"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { Bar, BarChart, CartesianGrid, XAxis } from "recharts"
import {
  Badge,
  Calendar,
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  Spinner,
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  type ChartConfig,
} from "@peajin/ui"

const meta = {
  title: "Components/Data display",
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

const invoices = [
  { id: "INV-001", status: "Paid", method: "UPI", amount: "₹2,500" },
  { id: "INV-002", status: "Pending", method: "Card", amount: "₹1,200" },
  { id: "INV-003", status: "Failed", method: "Net banking", amount: "₹4,800" },
]

const statusVariant = { Paid: "secondary", Pending: "outline", Failed: "destructive" } as const

export const DataTable: Story = {
  render: () => (
    <Table className="w-[520px]">
      <TableCaption>Recent invoices</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>Invoice</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Method</TableHead>
          <TableHead className="text-right">Amount</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {invoices.map((invoice) => (
          <TableRow key={invoice.id}>
            <TableCell className="font-medium">{invoice.id}</TableCell>
            <TableCell>
              <Badge variant={statusVariant[invoice.status as keyof typeof statusVariant]}>{invoice.status}</Badge>
            </TableCell>
            <TableCell>{invoice.method}</TableCell>
            <TableCell className="text-right tabular-nums">{invoice.amount}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  ),
}

const chartData = [
  { month: "Jan", revenue: 186, costs: 80 },
  { month: "Feb", revenue: 305, costs: 200 },
  { month: "Mar", revenue: 237, costs: 120 },
  { month: "Apr", revenue: 273, costs: 190 },
  { month: "May", revenue: 209, costs: 130 },
  { month: "Jun", revenue: 314, costs: 140 },
]

const chartConfig = {
  revenue: { label: "Revenue", color: "var(--chart-2)" },
  costs: { label: "Costs", color: "var(--chart-4)" },
} satisfies ChartConfig

export const BarChartStory: Story = {
  name: "Chart",
  render: () => (
    <ChartContainer config={chartConfig} className="h-64 w-[520px]">
      <BarChart data={chartData}>
        <CartesianGrid vertical={false} />
        <XAxis dataKey="month" tickLine={false} axisLine={false} />
        <ChartTooltip content={<ChartTooltipContent />} />
        <ChartLegend content={<ChartLegendContent />} />
        <Bar dataKey="revenue" fill="var(--color-revenue)" radius={4} />
        <Bar dataKey="costs" fill="var(--color-costs)" radius={4} />
      </BarChart>
    </ChartContainer>
  ),
}

function CalendarDemo() {
  const [date, setDate] = useState<Date | undefined>(new Date())
  return <Calendar mode="single" selected={date} onSelect={setDate} className="rounded-lg border" />
}

export const CalendarStory: Story = {
  name: "Calendar",
  render: () => <CalendarDemo />,
}

export const Spinners: Story = {
  render: () => (
    <div className="flex items-center gap-4 text-primary">
      <Spinner className="size-4" />
      <Spinner className="size-6" />
      <Spinner className="size-8" />
    </div>
  ),
}
