// Core builder: walks MD files, renders each to sibling .html, writes master index.html.
// v0.3 also emits manifest.json, llms.txt, llms-full.txt, and overview.html.

import { readdirSync, readFileSync, writeFileSync, statSync, mkdirSync, existsSync } from 'node:fs';
import { join, relative, dirname, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderDocHtml, renderNarrativeDocHtml, renderIndexHtml } from './template.mjs';
import { getTheme } from './themes.mjs';
import { parseFrontmatter, extractHeadings, extractInterestSections } from './scan.mjs';
import { writeManifest } from './manifest.mjs';
import { writeLlmsTxt, writeLlmsFullTxt, addFirstParagraphs } from './llms.mjs';
import { writeOverviewHtml } from './overview.mjs';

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

function readPkgVersion() {
  try {
    const here = dirname(fileURLToPath(import.meta.url));
    const pkg = JSON.parse(readFileSync(join(here, '..', 'package.json'), 'utf-8'));
    return pkg.version;
  } catch { return '0.0.0'; }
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

function asTagArray(fmTags) {
  if (!fmTags) return [];
  if (Array.isArray(fmTags)) return fmTags.map(t => String(t).trim()).filter(Boolean);
  return String(fmTags).split(',').map(s => s.trim()).filter(Boolean);
}

export function build(opts = {}) {
  const root = opts.root ? join(process.cwd(), opts.root) : process.cwd();
  const config = { ...loadConfig(root), ...opts };

  const brand = config.brand || config.title || basename(root);
  const subtitle = config.subtitle || '';
  const lang = config.lang || 'en';
  const force = !!config.force;
  const themeName = config.theme || 'cream-ember';
  const theme = getTheme(themeName);
  const ignore = [...DEFAULT_IGNORE, ...(config.ignore || [])];
  const meta = config.meta || null;
  const layout = config.layout === 'narrative' ? 'narrative' : 'classic';
  const renderer = layout === 'narrative' ? renderNarrativeDocHtml : renderDocHtml;
  const version = readPkgVersion();

  // Feature toggles — default on; users can opt out.
  const noManifest = config.noManifest === true || config['no-manifest'] === true;
  const noLlms = config.noLlms === true || config['no-llms'] === true;
  const noOverview = config.noOverview === true || config['no-overview'] === true;
  const noLlmsFull = config.noLlmsFull === true || config['no-llms-full'] === true;

  console.log(`\n  sigma-html-export  ·  ${brand}  ·  v${version}`);
  console.log(`  root:   ${root}`);
  console.log(`  theme:  ${themeName}`);
  console.log(`  layout: ${layout}`);
  console.log('');

  let rendered = 0, skipped = 0;
  const docs = [];

  for (const mdPath of walk(root, ignore)) {
    const htmlPath = mdPath.replace(/\.md$/, '.html');
    const md = readFileSync(mdPath, 'utf-8');
    const { frontmatter, body } = parseFrontmatter(md);
    const title = frontmatter.title || firstHeading(body) || basename(mdPath, '.md');
    const relPath = relative(root, mdPath);
    const relHtml = relPath.replace(/\.md$/, '.html');

    docs.push({
      rel: relPath,
      relHtml,
      title,
      section: frontmatter.section || inferSection(relPath),
      words: wordCount(body),
      tags: asTagArray(frontmatter.tags),
      headings: extractHeadings(body),
      interest: extractInterestSections(body),
      frontmatter,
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

  // Sort once — everything downstream consumes the sorted list.
  docs.sort((a, b) => {
    if (a.section !== b.section) return a.section.localeCompare(b.section);
    return a.rel.localeCompare(b.rel);
  });

  // Master index.html (always rewritten — cheap).
  const interestTotal = docs.reduce((n, d) => n + (d.interest?.length || 0), 0);
  const indexPath = join(root, 'index.html');
  writeFileSync(indexPath, renderIndexHtml({
    brand,
    subtitle,
    meta,
    docs,
    theme,
    lang,
    overviewAvailable: !noOverview && interestTotal > 0,
  }), 'utf-8');

  const extras = [];

  if (!noOverview) {
    const result = writeOverviewHtml({ root, brand, subtitle, meta, docs, theme, lang });
    extras.push(`overview.html  (${result.grandTotal} item${result.grandTotal === 1 ? '' : 's'} across ${Object.values(result.totals).filter(Boolean).length} buckets)`);
  }

  if (!noManifest) {
    writeManifest({ root, brand, subtitle, lang, theme: themeName, layout, docs, version });
    extras.push('manifest.json');
  }

  if (!noLlms) {
    addFirstParagraphs(root, docs);
    writeLlmsTxt({ root, brand, subtitle, docs });
    extras.push('llms.txt');
    if (!noLlmsFull) {
      writeLlmsFullTxt({ root, brand, subtitle, docs });
      extras.push('llms-full.txt');
    }
  }

  console.log('');
  console.log(`  done: ${rendered} rendered · ${skipped} skipped · ${docs.length} indexed`);
  if (extras.length) console.log(`  also: ${extras.join(' · ')}`);
  console.log(`  open: ${relative(process.cwd(), indexPath)}`);
  if (!rendered && !force) {
    console.log(`  tip:  --force to rebuild everything`);
  }
  console.log('');

  return { rendered, skipped, indexed: docs.length, indexPath };
}
