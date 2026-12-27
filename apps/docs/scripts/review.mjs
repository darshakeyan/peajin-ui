#!/usr/bin/env node
// Renders every Storybook story in every theme x mode, then reports console errors,
// accessibility violations (axe), token values, screenshots and per-section contact sheets.
//
// Usage: pnpm review [--story <regex>] [--themes a,b] [--modes light,dark]
//                    [--url http://127.0.0.1:6006] [--build] [--concurrency 4] [--no-fail]

import fs from "node:fs"
import http from "node:http"
import path from "node:path"
import { execSync } from "node:child_process"
import { fileURLToPath } from "node:url"
import { parseArgs } from "node:util"
import { chromium } from "playwright"
import { disabledAxeRules, interactions, knownViolations } from "../review.config.mjs"

const docsDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
const themesDir = path.resolve(docsDir, "../../packages/tokens/src/themes")
const outDir = path.join(docsDir, ".review")
const shotsDir = path.join(outDir, "shots")

const { values: args } = parseArgs({
  options: {
    story: { type: "string" },
    themes: { type: "string" },
    modes: { type: "string", default: "light,dark" },
    url: { type: "string", default: "http://127.0.0.1:6006" },
    build: { type: "boolean", default: false },
    concurrency: { type: "string", default: "4" },
    "no-fail": { type: "boolean", default: false },
  },
})

const allThemes = fs
  .readdirSync(themesDir)
  .filter((f) => f.endsWith(".css"))
  .map((f) => f.replace(/\.css$/, ""))
const themes = args.themes ? args.themes.split(",") : allThemes
const modes = args.modes.split(",")
const combos = themes.flatMap((theme) => modes.map((mode) => ({ theme, mode })))

async function reachable(url) {
  try {
    return (await fetch(`${url}/index.json`)).ok
  } catch {
    return false
  }
}

function serveStatic(root) {
  const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".woff": "font/woff" }
  const server = http.createServer((req, res) => {
    const urlPath = decodeURIComponent(new URL(req.url, "http://x").pathname)
    let file = path.join(root, urlPath === "/" ? "index.html" : urlPath)
    if (!file.startsWith(root) || !fs.existsSync(file)) {
      res.writeHead(404).end()
      return
    }
    if (fs.statSync(file).isDirectory()) file = path.join(file, "index.html")
    res.writeHead(200, { "content-type": types[path.extname(file)] ?? "application/octet-stream" })
    fs.createReadStream(file).pipe(res)
  })
  return new Promise((resolve) => server.listen(0, "127.0.0.1", () => resolve(server)))
}

let base = args.url
let server
if (args.build || !(await reachable(base))) {
  const dist = path.join(docsDir, "dist")
  if (args.build || !fs.existsSync(path.join(dist, "index.json"))) {
    console.log("Building static Storybook...")
    execSync("pnpm build", { cwd: docsDir, stdio: "inherit" })
  }
  server = await serveStatic(dist)
  base = `http://127.0.0.1:${server.address().port}`
  console.log(`Storybook dev server not reachable; serving apps/docs/dist at ${base}`)
}

const index = await (await fetch(`${base}/index.json`)).json()
const storyFilter = args.story ? new RegExp(args.story, "i") : null
const stories = Object.values(index.entries).filter(
  (e) => e.type === "story" && (!storyFilter || storyFilter.test(e.id) || storyFilter.test(e.title))
)
if (!stories.length) {
  console.error("No stories matched.")
  process.exit(1)
}

fs.rmSync(outDir, { recursive: true, force: true })
fs.mkdirSync(shotsDir, { recursive: true })

const axeSource = fs.readFileSync(
  path.join(path.dirname(fileURLToPath(import.meta.resolve("axe-core"))), "axe.min.js"),
  "utf8"
)

let browser
try {
  browser = await chromium.launch()
} catch (error) {
  console.error("Could not launch Chromium. Install it once with: pnpm --filter @peajin/docs exec playwright install chromium")
  throw error
}

async function renderOne(story, { theme, mode }) {
  const page = await browser.newPage({ viewport: { width: 900, height: 640 } })
  const errors = []
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()))
  page.on("pageerror", (e) => errors.push(String(e)))

  await page.goto(`${base}/iframe.html?id=${story.id}&viewMode=story&globals=theme:${theme};mode:${mode}`, {
    waitUntil: "networkidle",
  })
  await page.waitForSelector("#storybook-root > *", { timeout: 10000 }).catch(() => errors.push("story never rendered"))
  await page.evaluate(() => document.fonts.ready)
  await page.waitForTimeout(250)

  const interact = interactions[story.id]
  if (interact) {
    await interact(page).catch((e) => errors.push(`interaction failed: ${e.message}`))
    await page.waitForTimeout(700)
  }

  const tokens = await page.evaluate(() => {
    const root = getComputedStyle(document.documentElement)
    return {
      primary: root.getPropertyValue("--primary").trim(),
      background: getComputedStyle(document.body).backgroundColor,
      dark: document.documentElement.classList.contains("dark"),
      font: getComputedStyle(document.body).fontFamily.split(",")[0],
    }
  })

  await page.addScriptTag({ content: axeSource })
  const violations = await page.evaluate(async (disabled) => {
    const result = await window.axe.run(document, {
      resultTypes: ["violations"],
      rules: Object.fromEntries(disabled.map((rule) => [rule, { enabled: false }])),
    })
    return result.violations
      .filter((v) => v.impact === "serious" || v.impact === "critical")
      .map((v) => ({
        rule: v.id,
        impact: v.impact,
        nodes: v.nodes.length,
        target: v.nodes[0]?.target?.join(" "),
        detail: v.nodes[0]?.failureSummary?.replace(/\s+/g, " ").trim(),
      }))
  }, disabledAxeRules)

  const file = path.join(shotsDir, `${story.id}__${theme}-${mode}.png`)
  await page.screenshot({ path: file })
  await page.close()

  const known = []
  const axe = []
  for (const v of violations) {
    const match = knownViolations.find((k) => k.rule === v.rule && k.when(story.id))
    if (match) known.push({ ...v, reason: match.reason })
    else axe.push(v)
  }
  return { id: story.id, title: story.title, name: story.name, theme, mode, errors, axe, known, tokens, file }
}

const jobs = stories.flatMap((story) => combos.map((combo) => () => renderOne(story, combo)))
const report = []
const workers = Array.from({ length: Number(args.concurrency) }, async () => {
  while (jobs.length) report.push(await jobs.shift()())
})
await Promise.all(workers)
report.sort((a, b) => a.id.localeCompare(b.id) || a.theme.localeCompare(b.theme) || a.mode.localeCompare(b.mode))

const sheets = []
for (const title of [...new Set(report.map((r) => r.title))]) {
  const rows = [...new Set(report.filter((r) => r.title === title).map((r) => r.id))]
  const html = `<html><body style="margin:0;font:13px sans-serif;background:#777;color:#fff">${rows
    .map((id) => {
      const cells = report.filter((r) => r.id === id)
      return `<div style="padding:6px"><b>${id}</b><div style="display:grid;grid-template-columns:repeat(${combos.length},1fr);gap:4px">${cells
        .map(
          (c) =>
            `<div><div>${c.theme} / ${c.mode}${c.errors.length || c.axe.length ? " ⚠" : ""}</div><img style="width:100%;border:1px solid #222" src="data:image/png;base64,${fs
              .readFileSync(c.file)
              .toString("base64")}"/></div>`
        )
        .join("")}</div></div>`
    })
    .join("")}</body></html>`
  const page = await browser.newPage({ viewport: { width: 450 * combos.length, height: 400 } })
  await page.setContent(html)
  const file = path.join(outDir, `sheet-${title.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}.png`)
  await page.screenshot({ path: file, fullPage: true })
  await page.close()
  sheets.push(file)
}

await browser.close()
server?.close()

const groupBy = (items, key) =>
  items.reduce((acc, item) => {
    ;(acc[key(item)] ??= []).push(item)
    return acc
  }, {})

const errorRenders = report.filter((r) => r.errors.length)
const axeFindings = report.flatMap((r) => r.axe.map((v) => ({ ...v, id: r.id, combo: `${r.theme}/${r.mode}` })))
const knownFindings = report.flatMap((r) => r.known.map((v) => ({ ...v, id: r.id, combo: `${r.theme}/${r.mode}` })))
const tokensByCombo = Object.fromEntries(report.map((r) => [`${r.theme}/${r.mode}`, r.tokens]))

const lines = [
  `# Peajin review`,
  ``,
  `Rendered ${report.length} (${stories.length} stories x ${combos.length} theme/mode combos: ${combos.map((c) => `${c.theme}/${c.mode}`).join(", ")})`,
  ``,
  `## Console and runtime errors: ${errorRenders.length}`,
  ...errorRenders.map((r) => `- ${r.id} [${r.theme}/${r.mode}]: ${r.errors.slice(0, 3).join(" | ").slice(0, 400)}`),
  ``,
  `## Accessibility findings to fix: ${axeFindings.length}`,
  ...Object.entries(groupBy(axeFindings, (f) => `${f.id} :: ${f.rule}`)).map(
    ([key, items]) => `- ${key} [${items.map((i) => i.combo).join(", ")}]\n  - target: \`${items[0].target}\`\n  - ${items[0].detail}`
  ),
  ``,
  `## Known library findings (not failing): ${knownFindings.length}`,
  ...Object.entries(groupBy(knownFindings, (f) => `${f.id} :: ${f.rule}`)).map(
    ([key, items]) => `- ${key} [${items.length} renders]: ${items[0].reason}`
  ),
  ``,
  `## Tokens per combo`,
  ...Object.entries(tokensByCombo).map(([combo, t]) => `- ${combo}: primary ${t.primary}, background ${t.background}, dark=${t.dark}, font ${t.font}`),
  ``,
  `## Contact sheets (one row per story, one column per theme/mode)`,
  ...sheets.map((s) => `- ${s}`),
]
const summary = lines.join("\n")
fs.writeFileSync(path.join(outDir, "summary.md"), summary + "\n")
fs.writeFileSync(path.join(outDir, "report.json"), JSON.stringify(report, null, 2))
console.log(summary)
console.log(`\nFull report: ${path.join(outDir, "report.json")}`)

const failed = errorRenders.length > 0 || axeFindings.length > 0
if (failed && !args["no-fail"]) process.exit(1)
