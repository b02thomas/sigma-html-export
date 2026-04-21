# Introduction

Welcome to the **sigma-html-export** demo.

This folder shows what a typical spec / doc bundle looks like after running the tool. Each `.md` file has a sibling `.html` rendered next to it, and the `index.html` at the root is an auto-generated dashboard with a sidebar pointing at every document.

## What this tool solves

When you're running a multi-step design or spec workflow — whether it's [Sigma Protocol](https://github.com/b02thomas/sigma-html-export), Shape Up pitches, PRDs, or ADRs — you end up with a growing pile of Markdown files. GitHub renders them one-by-one. VS Code renders them one-by-one. But when you want to *show* someone the whole thing (a co-founder, a client, a reviewer) you need:

- A single entry point with a sidebar
- Consistent typography
- Offline-stable (no dev server needed)
- Zero build friction

`sigma-html-export` gives you exactly that in **one command**.

## Who it's for

- Founders shipping spec-heavy planning
- Consultants preparing client-facing doc bundles
- Engineering teams using doc-driven development
- Anyone who wants `npx` → good-looking static docs

## Design philosophy

1. **Zero dependencies.** The builder is pure Node stdlib. `marked.js` loads via CDN in the browser, cached after first load.
2. **Markdown is the source of truth.** HTML is a view. Never edit the `.html` files directly.
3. **Incremental by default.** Only re-renders MDs whose mtime is newer than the HTML.
4. **Themeable.** Pick from 4 built-in themes or drop in your own CSS variables.
