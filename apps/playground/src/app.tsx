import { useEffect, useState } from "react"
import { Moon, Sun } from "lucide-react"
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  Input,
  Label,
  LabelWithTooltip,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Slider,
  Spinner,
  Switch,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Textarea,
  Toaster,
  TooltipProvider,
  toast,
} from "@peajin/ui"
import defaultTheme from "@peajin/tokens/themes/default.css?inline"
import arthvyaTheme from "@peajin/tokens/themes/arthvya.css?inline"

const themes = { default: defaultTheme, arthvya: arthvyaTheme }
type ThemeName = keyof typeof themes

const variants = ["default", "secondary", "outline", "ghost", "destructive", "link"] as const

export function App() {
  const [theme, setTheme] = useState<ThemeName>("default")
  const [dark, setDark] = useState(false)

  useEffect(() => {
    let style = document.getElementById("peajin-theme")
    if (!style) {
      style = document.createElement("style")
      style.id = "peajin-theme"
      document.head.appendChild(style)
    }
    style.textContent = themes[theme]
  }, [theme])

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark)
  }, [dark])

  return (
    <TooltipProvider>
      <div className="mx-auto flex max-w-5xl flex-col gap-10 p-8">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-heading text-2xl font-semibold">Peajin</h1>
            <p className="text-sm text-muted-foreground">Same components, any theme.</p>
          </div>
          <div className="flex items-center gap-3">
            <Select value={theme} onValueChange={(value) => setTheme(value as ThemeName)}>
              <SelectTrigger className="w-36">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.keys(themes).map((name) => (
                  <SelectItem key={name} value={name}>
                    {name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button variant="outline" size="icon" onClick={() => setDark(!dark)} aria-label="Toggle dark mode">
              {dark ? <Sun /> : <Moon />}
            </Button>
          </div>
        </header>

        <section className="flex flex-col gap-3">
          <h2 className="text-sm font-medium text-muted-foreground">Buttons</h2>
          <div className="flex flex-wrap items-center gap-2">
            {variants.map((variant) => (
              <Button key={variant} variant={variant}>
                {variant}
              </Button>
            ))}
            <Button disabled>
              <Spinner /> Loading
            </Button>
          </div>
          <div className="flex flex-wrap gap-2">
            {variants.map((variant) => (
              <Badge key={variant} variant={variant}>
                {variant}
              </Badge>
            ))}
          </div>
        </section>

        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Create account</CardTitle>
              <CardDescription>Form controls driven by tokens.</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" placeholder="you@example.com" />
              </div>
              <div className="flex flex-col gap-2">
                <LabelWithTooltip htmlFor="bio" label="Bio" tooltip="Shown on your public profile." />
                <Textarea id="bio" placeholder="A few words about you" />
              </div>
              <div className="flex items-center justify-between">
                <Label htmlFor="updates">Product updates</Label>
                <Switch id="updates" defaultChecked />
              </div>
              <Slider defaultValue={[40]} max={100} step={1} />
            </CardContent>
            <CardFooter className="gap-2">
              <Button onClick={() => toast.success("Account created")}>Create</Button>
              <Button variant="ghost">Cancel</Button>
            </CardFooter>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Overlays and tabs</CardTitle>
              <CardDescription>Behavior comes from Radix, look comes from the theme.</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <Tabs defaultValue="overview">
                <TabsList>
                  <TabsTrigger value="overview">Overview</TabsTrigger>
                  <TabsTrigger value="usage">Usage</TabsTrigger>
                </TabsList>
                <TabsContent value="overview" className="text-sm text-muted-foreground">
                  Switch the theme in the header to restyle every component.
                </TabsContent>
                <TabsContent value="usage" className="text-sm text-muted-foreground">
                  Import from @peajin/ui and pick a theme from @peajin/tokens.
                </TabsContent>
              </Tabs>
              <Dialog>
                <DialogTrigger asChild>
                  <Button variant="outline">Open dialog</Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Peajin dialog</DialogTitle>
                    <DialogDescription>Focus trap, escape to close and scroll lock come built in.</DialogDescription>
                  </DialogHeader>
                  <DialogFooter>
                    <Button>Got it</Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </CardContent>
          </Card>
        </div>
      </div>
      <Toaster theme={dark ? "dark" : "light"} />
    </TooltipProvider>
  )
}
