# Usage

## Quick start

```bash
# From inside a folder containing .md files
npx sigma-html-export
```

That's it. You'll get:

- A sibling `.html` next to every `.md`
- An `index.html` at the root with a sidebar grouping docs by folder

Open `index.html` in your browser. If you double-click it (file:// mode), sidebar clicks load the pre-rendered sibling HTMLs. If you serve it (`python3 -m http.server`), sidebar clicks render inline with a fetch.

## Common flags

| Flag | What it does |
|------|--------------|
| `--force` | Rebuild every HTML even if the MD hasn't changed |
| `--root ./docs` | Scan a subfolder instead of the current directory |
| `--title "My Project"` | Brand name shown in the header |
| `--subtitle "Specs"` | Smaller subtitle under the brand |
| `--theme midnight` | Switch theme (see below) |
| `--themes` | List available themes |
| `--lang de` | HTML `lang` attribute |

## Themes

Four built-ins ship with the package:

- **cream-ember** — warm editorial (default). Cormorant Garamond + Inter + JetBrains Mono.
- **anthropic** — paper + terracotta. Source Serif 4 + Space Grotesk + Geist Mono.
- **minimal** — white + system fonts. Zero web font load.
- **midnight** — dark mode, Inter + JetBrains Mono.

Switch with `--theme <name>` or set `"theme"` in the config file.

## Config file

Drop a `sigma-html-export.config.json` next to your docs to lock in the settings:

```json
{
  "title": "Project X",
  "subtitle": "Design Docs",
  "theme": "anthropic",
  "lang": "de",
  "meta": {
    "Branch": "main",
    "Updated": "2026-04-21",
    "Owner": "team-x"
  },
  "ignore": ["drafts", "archive"]
}
```

Flags override config values, so CI can still override with `--force`.

## Wiring into a workflow

In a spec-driven workflow you typically want the HTMLs regenerated after every step that writes Markdown. Example git hook or Sigma-step script:

```bash
# Run after every spec write
cd docs/specs/my-project
npx sigma-html-export
git add '*.html'
```

The tool is incremental — it only touches files whose MD is newer than the HTML, so hooking it into a pre-commit or post-step script is cheap.
