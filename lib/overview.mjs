// Renders overview.html — a cross-document dashboard that aggregates
// Open Questions, Decisions, Risks, Assumptions, Blockers, and TODOs from
// every .md in the bundle. Useful at the end of a Sigma run so you can
// see every unresolved thread in one view.

import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { INTEREST_ORDER } from './scan.mjs';

export function writeOverviewHtml({ root, brand, subtitle, meta, docs, theme, lang = 'en' }) {
  const buckets = new Map(INTEREST_ORDER.map(l => [l, []]));
  for (const d of docs) {
    for (const section of d.interest || []) {
      if (!buckets.has(section.label)) buckets.set(section.label, []);
      buckets.get(section.label).push({ doc: d, section });
    }
  }

  const totals = {};
  for (const [label, entries] of buckets) {
    totals[label] = entries.reduce((sum, e) => sum + e.section.items.filter(i => i.kind === 'item').length, 0);
  }
  const grandTotal = Object.values(totals).reduce((a, b) => a + b, 0);

  const fontsLink = theme.fontsHref
    ? `<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="${theme.fontsHref}" rel="stylesheet" />`
    : '';

  const bucketSections = [...buckets.entries()]
    .filter(([, entries]) => entries.length > 0)
    .map(([label, entries]) => renderBucket(label, entries, totals[label]))
    .join('\n');

  const metaHtml = meta
    ? `<div class="meta">${Object.entries(meta)
        .map(([k, v]) => `${escapeHtml(k)}: ${escapeHtml(String(v))}`)
        .join('<br>')}</div>`
    : '';

  const html = `<!DOCTYPE html>
<html lang="${escapeHtml(lang)}">
<head>
<meta charset="UTF-8" />
<title>Overview · ${escapeHtml(brand)}</title>
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
${fontsLink}
<style>
  :root {${theme.vars}
  }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    font-family: ${theme.sans};
    background: var(--bg);
    color: var(--ink);
    font-size: 15px; line-height: 1.55;
    min-height: 100vh;
    display: grid;
    grid-template-columns: 300px 1fr;
  }
  aside {
    background: var(--bg-deep);
    border-right: 1px solid var(--rule);
    padding: 2rem 1.5rem;
    position: sticky; top: 0;
    height: 100vh;
    overflow-y: auto;
  }
  aside .brand {
    font-family: ${theme.serif};
    font-size: 1.8rem; font-weight: 500;
    color: var(--accent);
    margin-bottom: 0.25rem; line-height: 1.1;
  }
  aside .subtitle {
    font-size: 0.78rem; color: var(--ink-soft);
    letter-spacing: 0.12em; text-transform: uppercase;
    margin-bottom: 1.5rem;
  }
  aside .back {
    font-family: ${theme.mono};
    font-size: 0.78rem; color: var(--ink-soft);
    margin-bottom: 1.5rem;
    padding-bottom: 1rem;
    border-bottom: 1px solid var(--rule);
  }
  aside .back a { color: var(--accent); text-decoration: none; }
  aside .back a:hover { text-decoration: underline; }
  aside h3 {
    font-family: ${theme.serif};
    font-size: 0.9rem; font-weight: 600; color: var(--ink);
    text-transform: uppercase; letter-spacing: 0.14em;
    margin: 1.75rem 0 0.5rem;
    padding-bottom: 0.4rem;
    border-bottom: 1px solid var(--rule);
  }
  aside ul { list-style: none; }
  aside li a {
    display: flex; justify-content: space-between; align-items: center;
    padding: 0.45rem 0.6rem;
    color: var(--ink-soft);
    text-decoration: none;
    font-size: 0.88rem;
    border-radius: 4px;
    margin: 0.1rem -0.6rem;
    transition: all 0.15s;
  }
  aside li a:hover { background: var(--bg); color: var(--accent); }
  aside li a .count {
    font-family: ${theme.mono};
    font-size: 0.68rem;
    padding: 2px 6px;
    border-radius: 3px;
    background: rgba(0,0,0,0.06);
    color: var(--ink-soft);
  }
  aside .meta {
    font-size: 0.72rem;
    color: var(--ink-soft);
    margin-top: 2rem;
    padding-top: 1rem;
    border-top: 1px solid var(--rule);
    font-family: ${theme.mono};
    line-height: 1.6;
  }
  main { padding: 3rem 4rem; max-width: 980px; }
  h1.page-title { font-family: ${theme.serif}; font-size: 2.6rem; font-weight: 500; color: var(--accent); margin-bottom: 0.2rem; letter-spacing: -0.01em; }
  .lede { color: var(--ink-soft); margin-bottom: 2.5rem; font-size: 1rem; }
  .summary {
    display: flex; flex-wrap: wrap; gap: 0.6rem;
    margin-bottom: 2rem;
  }
  .summary .pill {
    font-family: ${theme.mono};
    font-size: 0.78rem;
    padding: 0.35rem 0.8rem;
    border: 1px solid var(--rule);
    border-radius: 999px;
    color: var(--ink-soft);
    background: var(--bg-deep);
  }
  .summary .pill strong { color: var(--accent); margin-right: 0.3rem; }
  section.bucket {
    margin: 2.5rem 0;
    border: 1px solid var(--rule);
    border-radius: 8px;
    background: var(--bg-deep);
    overflow: hidden;
  }
  section.bucket > header {
    padding: 1rem 1.5rem;
    border-bottom: 1px solid var(--rule);
    display: flex; align-items: baseline; justify-content: space-between;
  }
  section.bucket h2 {
    font-family: ${theme.serif};
    font-size: 1.4rem; font-weight: 600; color: var(--ink);
  }
  section.bucket .count-badge {
    font-family: ${theme.mono};
    font-size: 0.78rem;
    color: var(--accent);
    padding: 0.25rem 0.75rem;
    border: 1px solid var(--accent);
    border-radius: 999px;
  }
  .doc-block {
    padding: 1rem 1.5rem;
    border-bottom: 1px solid var(--rule);
  }
  .doc-block:last-child { border-bottom: none; }
  .doc-block .source {
    font-family: ${theme.mono};
    font-size: 0.78rem;
    color: var(--ink-soft);
    margin-bottom: 0.6rem;
  }
  .doc-block .source a {
    color: var(--accent);
    text-decoration: none;
    font-weight: 500;
  }
  .doc-block .source a:hover { text-decoration: underline; }
  .doc-block ul { list-style: none; margin-left: 0; }
  .doc-block li {
    padding: 0.45rem 0;
    border-top: 1px solid var(--rule);
    color: var(--ink);
    display: flex; gap: 0.65rem;
    align-items: flex-start;
  }
  .doc-block li:first-child { border-top: none; }
  .doc-block .marker {
    display: inline-block;
    width: 16px; height: 16px;
    border-radius: 3px;
    margin-top: 3px;
    flex-shrink: 0;
  }
  .doc-block .marker.bullet {
    background: var(--accent);
    opacity: 0.35;
    width: 6px; height: 6px;
    margin-top: 9px;
    border-radius: 50%;
  }
  .doc-block .marker.open { border: 1.5px solid var(--accent); background: var(--bg); }
  .doc-block .marker.done { background: var(--accent); border: 1.5px solid var(--accent); position: relative; }
  .doc-block .marker.done::after {
    content: "✓"; color: var(--bg);
    position: absolute; inset: 0;
    display: flex; align-items: center; justify-content: center;
    font-size: 11px; font-weight: bold;
    line-height: 1;
  }
  .doc-block .item-text { flex: 1; }
  .doc-block .item-text.done { color: var(--ink-soft); text-decoration: line-through; }
  .doc-block .free-text {
    color: var(--ink-soft);
    font-style: italic;
    padding: 0.45rem 0;
    border-top: 1px solid var(--rule);
  }
  .doc-block .free-text:first-child { border-top: none; }
  footer.page {
    margin-top: 4rem;
    padding-top: 1.5rem;
    border-top: 1px solid var(--rule);
    color: var(--ink-soft);
    font-family: ${theme.mono};
    font-size: 0.78rem;
  }
  .empty {
    padding: 3rem 1.5rem;
    text-align: center;
    color: var(--ink-soft);
  }
  @media (max-width: 900px) {
    body { grid-template-columns: 1fr; }
    aside { position: relative; height: auto; border-right: none; border-bottom: 1px solid var(--rule); }
    main { padding: 2rem 1.5rem; }
    h1.page-title { font-size: 2rem; }
  }
</style>
</head>
<body>
<aside>
  <div class="brand">${escapeHtml(brand)}</div>
  ${subtitle ? `<div class="subtitle">${escapeHtml(subtitle)}</div>` : ''}
  <div class="back"><a href="./index.html">← Back to index</a></div>
  <h3>On this page</h3>
  <ul>
${[...buckets.entries()]
      .filter(([, entries]) => entries.length > 0)
      .map(([label]) => `    <li><a href="#${slugify(label)}">${escapeHtml(label)}<span class="count">${totals[label]}</span></a></li>`)
      .join('\n')}
  </ul>
  ${metaHtml}
</aside>

<main>
  <h1 class="page-title">Overview</h1>
  <p class="lede">Cross-document dashboard — every open thread from every ${docs.length} document, in one view.</p>

  <div class="summary">
    <span class="pill"><strong>${grandTotal}</strong> total items</span>
${INTEREST_ORDER
      .filter(l => totals[l])
      .map(l => `    <span class="pill"><strong>${totals[l]}</strong> ${escapeHtml(l.toLowerCase())}</span>`)
      .join('\n')}
  </div>

  ${bucketSections || '<div class="empty">No open questions, decisions, risks, or TODOs were detected in any document.</div>'}

  <footer class="page">Generated: ${new Date().toISOString()} · sigma-html-export overview</footer>
</main>
</body>
</html>
`;

  const path = join(root, 'overview.html');
  writeFileSync(path, html, 'utf-8');
  return { path, grandTotal, totals };
}

function renderBucket(label, entries, total) {
  const blocks = entries.map(({ doc, section }) => renderDocBlock(doc, section)).join('\n');
  return `
  <section class="bucket" id="${slugify(label)}">
    <header>
      <h2>${escapeHtml(label)}</h2>
      <span class="count-badge">${total}</span>
    </header>
${blocks}
  </section>`;
}

function renderDocBlock(doc, section) {
  const items = section.items.map(renderItem).join('\n');
  return `    <div class="doc-block">
      <div class="source">→ <a href="${escapeHtml(doc.relHtml)}">${escapeHtml(doc.title)}</a> <span style="opacity:0.7">· ${escapeHtml(doc.rel)}</span></div>
      <ul>
${items}
      </ul>
    </div>`;
}

function renderItem(item) {
  if (item.kind === 'text') {
    return `        <li class="free-text">${escapeHtml(item.text)}</li>`;
  }
  let marker = 'bullet';
  let textClass = '';
  if (item.done === false) marker = 'open';
  else if (item.done === true) { marker = 'done'; textClass = ' done'; }
  const cleanText = item.text.replace(/^\[[ x]\]\s*/i, '');
  return `        <li><span class="marker ${marker}"></span><span class="item-text${textClass}">${renderInline(cleanText)}</span></li>`;
}

function renderInline(text) {
  // Bare-minimum inline: escape, then revive `code`, **bold**, *italic*
  let out = escapeHtml(text);
  out = out.replace(/`([^`]+)`/g, '<code>$1</code>');
  out = out.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  out = out.replace(/(^|[^*])\*([^*]+)\*/g, '$1<em>$2</em>');
  return out;
}

function slugify(s) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, ch => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[ch]);
}
