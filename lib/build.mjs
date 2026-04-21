// Core builder: walks MD files, renders each to sibling .html, writes master index.html.

import { readdirSync, readFileSync, writeFileSync, statSync, mkdirSync, existsSync } from 'node:fs';
import { join, relative, dirname, basename } from 'node:path';
import { renderDocHtml, renderNarrativeDocHtml, renderIndexHtml } from './template.mjs';
import { getTheme } from './themes.mjs';

const DEFAULT_IGNORE = ['node_modules', '.git', 'build', 'dist', '.next', '.cache', '.planning'];

function loadConfig(root) {
  const configPath = join(root, 'sigma-html-export.config.json');
  if (!existsSync(configPath)) return {};
  try {
    return JSON.parse(readFileSync(configPath, 'utf-8'));
  } catch (err) {
    console.warn(`⚠  Failed to parse ${configPath}: ${err.message}`);
    return {};
  }
}

function* walk(dir, ignore) {
  for (const entry of readdirSync(dir)) {
    if (ignore.includes(entry)) continue;
    if (entry.startsWith('.') && !['.claude'].includes(entry)) continue;
    const full = join(dir, entry);
    const s = statSync(full);
    if (s.isDirectory()) {
      yield* walk(full, ignore);
    } else if (entry.endsWith('.md')) {
      yield full;
    }
  }
}

function firstHeading(md) {
  const m = md.match(/^#\s+(.+)$/m);
  return m ? m[1].trim() : '';
}

function wordCount(md) {
  return md.replace(/```[\s\S]*?```/g, '').split(/\s+/).filter(Boolean).length;
}

function inferSection(relPath) {
  const parts = relPath.split('/');
  if (parts.length === 1) return 'Root';
  const dir = parts[0];
  return dir.replace(/[-_]/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
}

function relHomeOf(root, mdPath) {
  const rel = relative(dirname(mdPath), root);
  return (rel === '' ? '.' : rel) + '/index.html';
}

export function build(opts = {}) {
  const root = opts.root ? join(process.cwd(), opts.root) : process.cwd();
  const config = { ...loadConfig(root), ...opts };

  const brand = config.brand || config.title || basename(root);
  const subtitle = config.subtitle || '';
  const lang = config.lang || 'en';
  const force = !!config.force;
  const theme = getTheme(config.theme);
  const ignore = [...DEFAULT_IGNORE, ...(config.ignore || [])];
  const meta = config.meta || null;
  const layout = config.layout === 'narrative' ? 'narrative' : 'classic';
  const renderer = layout === 'narrative' ? renderNarrativeDocHtml : renderDocHtml;

  console.log(`\n  sigma-html-export  ·  ${brand}`);
  console.log(`  root:   ${root}`);
  console.log(`  theme:  ${config.theme || 'cream-ember'}`);
  console.log(`  layout: ${layout}`);
  console.log('');

  let rendered = 0, skipped = 0;
  const docs = [];

  for (const mdPath of walk(root, ignore)) {
    const htmlPath = mdPath.replace(/\.md$/, '.html');
    const md = readFileSync(mdPath, 'utf-8');
    const title = firstHeading(md) || basename(mdPath, '.md');
    const relPath = relative(root, mdPath);
    const relHtml = relPath.replace(/\.md$/, '.html');

    docs.push({
      rel: relPath,
      relHtml,
      title,
      section: inferSection(relPath),
      words: wordCount(md),
    });

    if (!force) {
      try {
        const mdStat = statSync(mdPath);
        const htmlStat = statSync(htmlPath);
        if (htmlStat.mtimeMs >= mdStat.mtimeMs) {
          skipped++;
          continue;
        }
      } catch { /* html missing — render */ }
    }

    mkdirSync(dirname(htmlPath), { recursive: true });
    writeFileSync(htmlPath, renderer({
      title,
      brand,
      subtitle: subtitle || brand,
      relHome: relHomeOf(root, mdPath),
      mdContent: md,
      relPath,
      theme,
      lang,
    }), 'utf-8');

    rendered++;
    console.log(`  ✓  ${relPath}  →  ${relHtml}`);
  }

  // Master index.html (always rewritten — cheap).
  docs.sort((a, b) => {
    if (a.section !== b.section) return a.section.localeCompare(b.section);
    return a.rel.localeCompare(b.rel);
  });

  const indexPath = join(root, 'index.html');
  writeFileSync(indexPath, renderIndexHtml({
    brand,
    subtitle,
    meta,
    docs,
    theme,
    lang,
  }), 'utf-8');

  console.log('');
  console.log(`  done: ${rendered} rendered · ${skipped} skipped · ${docs.length} indexed`);
  console.log(`  open: ${relative(process.cwd(), indexPath)}`);
  if (!rendered && !force) {
    console.log(`  tip:  --force to rebuild everything`);
  }
  console.log('');

  return { rendered, skipped, indexed: docs.length, indexPath };
}
