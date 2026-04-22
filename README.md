# sigma-html-export

> Turn a folder of Markdown files into a linked static HTML dashboard. Zero build step. Works offline. Incremental.

![license](https://img.shields.io/badge/license-MIT-green) ![node](https://img.shields.io/badge/node-%E2%89%A518-blue) ![dependencies](https://img.shields.io/badge/deps-zero-brightgreen)

---

## What it does

You have a folder full of Markdown files — a spec bundle, a pile of PRDs, a design-doc dump from a planning workflow. You want to show them to someone without making them clone the repo or open GitHub 12 times.

`sigma-html-export` reads the folder recursively and produces:

1. A sibling `.html` next to every `.md` (self-contained, CDN-rendered, themed)
2. A master `index.html` with a sidebar grouping docs by folder, word counts, and offline-friendly navigation

No dev server. No `npm install` in your doc folder. No config required. One command.

## Install

Zero install — run with `npx`:

```bash
cd path/to/your/markdown/folder
npx sigma-html-export
```

Or install globally:

```bash
npm install -g sigma-html-export
sigma-html-export
```

Or add as a dev dependency:

```bash
npm install --save-dev sigma-html-export
```

Then in your `package.json`:

```json
{
  "scripts": {
    "docs": "sigma-html-export --root docs"
  }
}
```

## Usage

From inside a folder containing `.md` files:

```bash
npx sigma-html-export                       # incremental build
npx sigma-html-export --force               # rebuild everything
npx sigma-html-export --root ./docs         # scan a subfolder
npx sigma-html-export --title "Project X"   # custom brand
npx sigma-html-export --theme midnight      # dark mode
npx sigma-html-export --themes              # list themes
```

Open `index.html` in your browser. Done.

### All flags

| Flag | Default | Description |
|------|---------|-------------|
| `--root <dir>` | `.` | Folder to scan for `.md` files |
| `--title <string>` | folder name | Brand / title shown in header |
| `--subtitle <string>` | — | Optional subtitle under the brand |
| `--theme <name>` | `cream-ember` | Built-in theme |
| `--layout <name>` | `classic` | `classic` or `narrative` (see below) |
| `--force`, `-f` | `false` | Rebuild every HTML even if MD is older |
| `--themes` | — | List built-in themes |
| `--lang <code>` | `en` | HTML `lang` attribute |
| `--no-manifest` | off | Skip writing `manifest.json` |
| `--no-llms` | off | Skip writing `llms.txt` and `llms-full.txt` |
| `--no-llms-full` | off | Write `llms.txt` but skip `llms-full.txt` |
| `--no-overview` | off | Skip writing `overview.html` |
| `--version`, `-v` | — | Print version |
| `--help`, `-h` | — | Show help |

## Companion outputs (v0.3+)

Every build now emits four extra files at the root, alongside `index.html`:

| File | Purpose |
|------|---------|
| `overview.html` | Cross-document dashboard — aggregates every `## Open Questions`, `## Decisions`, `## Risks`, `## Assumptions`, `## Blockers`, and `## TODOs` section from every `.md` into one scannable view. A link appears in the sidebar of `index.html` whenever at least one such section is detected. |
| `manifest.json` | Machine-readable index. One JSON file listing every doc with title, section, word count, frontmatter tags, top-level headings, counts of detected interest sections, and mtime. Read this file to give an agent or tool a complete picture of what's in the bundle without parsing any HTML. |
| `llms.txt` | Follows the [llmstxt.org](https://llmstxt.org) convention — title + first-paragraph per doc, grouped by section. Short index optimized for LLM context injection. |
| `llms-full.txt` | Full concatenated Markdown bundle with per-doc metadata comments — drop into an LLM prompt when you want it to see everything. |

Turn any of them off with `--no-manifest`, `--no-llms`, `--no-llms-full`, or `--no-overview`.

### Frontmatter

The scanner understands a small YAML frontmatter block at the top of each `.md`:

```markdown
---
title: Landing Page PRD
tags: [prd, step-9, lyra]
section: Specs
---

# Landing Page PRD
...
```

Keys currently read: `title` (overrides the first `#` heading), `tags` (inline `[a, b]` or block list), and `section` (overrides the folder-based section inference).

### Interest sections

Sections the overview dashboard picks up (case-insensitive, any `##` or `###` heading level):

- `Open Questions` / `Questions`
- `Open Decisions` / `Decisions`
- `Risks` / `Risk`
- `Assumptions`
- `Blockers` / `Blocked by`
- `TODO` / `TODOs` / `To Do`

Markdown task-list items like `- [ ] thing` and `- [x] done` render as open/done checkbox markers in the overview (currently read-only — the source of truth stays in the `.md`).

### Config file

Drop a `sigma-html-export.config.json` in your doc root to lock the settings in:

```json
{
  "title": "Project X",
  "subtitle": "Design Docs",
  "theme": "anthropic",
  "lang": "de",
  "meta": {
    "Branch": "main",
    "Updated": "2026-04-21"
  },
  "ignore": ["drafts", "archive"]
}
```

CLI flags override config values.

## Layouts

Two layouts ship in the box — pick via `--layout` or set `"layout"` in the config.

### `classic` (default)

Each `.md` renders as a single clean article page. A master `index.html` at the root lists every document in a grouped sidebar. Good for reference docs, spec dumps, documentation bundles.

### `narrative`

Each `.md` renders as a **step-by-step learning experience**:

- The sidebar becomes a table of contents built from every `## Heading` in the document, numbered `01`, `02`, `03`…
- As you scroll, the TOC auto-highlights the current step and marks earlier steps with ✓
- Each step fades in as it enters the viewport (scroll-triggered reveal)
- A progress bar shows how far through the document you are
- Respects `prefers-reduced-motion` — no animations if the user opted out

Perfect for:

- Product walkthroughs (pricing → architecture → implementation)
- Tutorials with linear flow
- Design decisions explained in sequence
- Pitch / sales bundles you want people to read in order

```bash
npx sigma-html-export --layout narrative
```

Authoring: just write normal Markdown with `## Heading` for each step. The tool handles splitting, numbering, and reveal logic at render-time in the browser — no frontmatter required, no framework, still self-contained.

## Themes

| Name | Look | Fonts |
|------|------|-------|
| `cream-ember` | Warm editorial, terracotta accent | Cormorant Garamond + Inter + JetBrains Mono |
| `anthropic` | Paper + terracotta, Claude-ish | Source Serif 4 + Space Grotesk + Geist Mono |
| `minimal` | White + system fonts, zero web-font load | system |
| `midnight` | Dark mode, terminal-inspired | Inter + JetBrains Mono |

Custom themes: fork `lib/themes.mjs`, add your block, done. See `demo/architecture/theming.md` after running the demo.

## How it works

```
┌──────────────────┐   ┌──────────────────┐   ┌──────────────────┐
│  walk the tree   │ → │  render each MD  │ → │  write index.html│
│  (recursive)     │   │  to sibling .html│   │  (sidebar nav)   │
└──────────────────┘   └──────────────────┘   └──────────────────┘
```

- Recursive walk, skips `node_modules`, `.git`, `build`, `dist`, `.next`, `.cache`, `.planning`, dotfolders
- Each `.md` → `.html` in the same folder, only if MD is newer (unless `--force`)
- Every HTML inlines the Markdown source as a `<script type="text/plain">` block and renders it with [marked.js](https://marked.js.org/) loaded from jsDelivr — browser-cached after first load → offline-stable
- Master `index.html` is rewritten each run (cheap), groups docs by top-level folder as sidebar sections

## Try the demo

```bash
git clone https://github.com/b02thomas/sigma-html-export.git
cd sigma-html-export
npm run demo
open demo/index.html
```

## Wiring into a spec workflow

This tool was extracted from a [Sigma Protocol](https://en.wikipedia.org/wiki/Sigma_protocol)-style product design workflow where every step writes more Markdown. The integration pattern:

```bash
# After every step that writes .md files
cd docs/specs/my-project
npx sigma-html-export
git add '*.html' index.html
```

Since the build is incremental and zero-config, it's cheap to run on every commit or as a pre-push hook.

Plays nicely with:

- PRDs / ADRs / RFCs
- [Shape Up pitches](https://basecamp.com/shapeup)
- Design-doc directories
- Handwritten spec bundles

## Design rules

1. **Zero dependencies in the builder.** Pure Node stdlib. `marked.js` is only ever loaded by the browser, from a CDN.
2. **Markdown is the source of truth.** HTML is a view. Do not edit `.html` files directly — they'll be overwritten.
3. **Incremental by default.** Only re-render MDs whose mtime is newer than their HTML.
4. **Offline-stable.** After first page load, CDN assets are cached by the browser. The HTMLs have no fetch dependencies on sibling files.
5. **Self-contained HTMLs.** You can zip the folder, email it, upload it to a static host — every file works on its own.

## Contributing

Bug reports and PRs welcome. Please:

1. Keep the zero-dep promise intact — no new runtime dependencies
2. If you're adding a theme, drop it in `lib/themes.mjs` and add a row to the README table
3. Run `npm run demo` to smoke-test locally

## License

[MIT](./LICENSE) © 2026 Benedikt

## Related

- [marked.js](https://marked.js.org/) — the underlying Markdown renderer
- [Sigma Protocol](https://github.com/b02thomas/sigma-html-export) — the spec workflow this tool was built for
