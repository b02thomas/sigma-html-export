// Writes manifest.json at the root of the rendered site.
// Agents and tooling can read this one file to know "what docs exist" without
// parsing any HTML or walking the filesystem themselves.

import { writeFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

export function writeManifest({ root, brand, subtitle, lang, theme, layout, docs, version }) {
  const manifest = {
    schema: 'sigma-html-export/manifest.v1',
    generator: { name: 'sigma-html-export', version },
    generatedAt: new Date().toISOString(),
    brand,
    subtitle: subtitle || null,
    lang,
    theme,
    layout,
    docCount: docs.length,
    sections: aggregateSections(docs),
    tagCounts: aggregateTags(docs),
    docs: docs.map(d => ({
      path: d.rel,
      html: d.relHtml,
      title: d.title,
      section: d.section,
      words: d.words,
      tags: d.tags || [],
      headings: (d.headings || []).filter(h => h.level <= 2).map(h => h.text),
      interest: (d.interest || []).map(s => ({
        label: s.label,
        count: s.items.filter(i => i.kind === 'item').length,
      })),
      mtime: safeMtime(join(root, d.rel)),
    })),
  };
  const path = join(root, 'manifest.json');
  writeFileSync(path, JSON.stringify(manifest, null, 2) + '\n', 'utf-8');
  return path;
}

function aggregateSections(docs) {
  const counts = new Map();
  for (const d of docs) counts.set(d.section, (counts.get(d.section) || 0) + 1);
  return [...counts.entries()].map(([name, count]) => ({ name, count }));
}

function aggregateTags(docs) {
  const counts = new Map();
  for (const d of docs) {
    for (const tag of d.tags || []) {
      counts.set(tag, (counts.get(tag) || 0) + 1);
    }
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([tag, count]) => ({ tag, count }));
}

function safeMtime(path) {
  try { return new Date(statSync(path).mtimeMs).toISOString(); }
  catch { return null; }
}
