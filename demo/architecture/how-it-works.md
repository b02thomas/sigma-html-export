# How it works

## Pipeline

```
┌──────────────────┐   ┌──────────────────┐   ┌──────────────────┐
│  walk the tree   │ → │  render each MD  │ → │  write index.html│
│  (recursive)     │   │  to sibling .html│   │  (sidebar nav)   │
└──────────────────┘   └──────────────────┘   └──────────────────┘
```

## The walker

- Recurses through the root directory
- Skips `node_modules`, `.git`, `build`, `dist`, `.next`, `.cache`, `.planning`
- Skips dotfolders (except `.claude`)
- Collects every `.md` file

## The per-document renderer

For each `.md`:

1. Extract the first `# Heading` as the document title
2. Inline the raw Markdown into a `<script type="text/plain">` tag
3. In the browser, `marked.js` parses it and injects into the DOM

This means every `.html` file is **self-contained** — you can zip the folder, email it, or mount it on any static host. No fetch calls to sibling files, no server required.

## The index generator

The root `index.html` is always rewritten (it's cheap). It:

- Groups docs by top-level folder → sidebar sections
- Shows word counts as subtle count pills
- Auto-loads the first doc on open (or respects the `#hash` in the URL)
- Falls back gracefully in `file://` mode (sidebar links point at sibling HTMLs)

## Why this architecture

Every alternative adds friction:

| Alternative | Friction |
|-------------|----------|
| Docusaurus / Docsify | Needs `npm install`, config file, dev server |
| MkDocs / Sphinx | Python toolchain, theme plugins |
| GitHub Pages + Jekyll | Requires a repo, CI, custom theme work |
| Pandoc | Great but produces raw HTML without navigation |

`sigma-html-export` hits the sweet spot: **one command, no install, one master page with sidebar.** Perfect for transient spec bundles you iterate on daily.
