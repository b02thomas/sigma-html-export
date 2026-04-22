#!/usr/bin/env node
// sigma-html-export CLI
// Usage:
//   sigma-html-export                    — render MDs in cwd, incremental
//   sigma-html-export --force            — force full rebuild
//   sigma-html-export --root ./docs      — render MDs in a subfolder
//   sigma-html-export --theme midnight   — pick a built-in theme
//   sigma-html-export --title "My Docs"  — brand name shown in header + sidebar
//   sigma-html-export --subtitle "Specs" — smaller line under the brand
//   sigma-html-export --themes           — list available themes

import { build } from '../lib/build.mjs';
import { listThemes } from '../lib/themes.mjs';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const HERE = dirname(fileURLToPath(import.meta.url));

function readPkgVersion() {
  try {
    const pkg = JSON.parse(readFileSync(join(HERE, '..', 'package.json'), 'utf-8'));
    return pkg.version;
  } catch { return '0.0.0'; }
}

function parseArgs(argv) {
  const out = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--force' || a === '-f') out.force = true;
    else if (a === '--themes') out.listThemes = true;
    else if (a === '--help' || a === '-h') out.help = true;
    else if (a === '--version' || a === '-v') out.version = true;
    else if (a.startsWith('--')) {
      const eq = a.indexOf('=');
      if (eq !== -1) {
        out[a.slice(2, eq)] = a.slice(eq + 1);
      } else if (argv[i + 1] && !argv[i + 1].startsWith('--')) {
        out[a.slice(2)] = argv[++i];
      } else {
        out[a.slice(2)] = true;
      }
    }
  }
  return out;
}

function help() {
  console.log(`sigma-html-export — turn a folder of Markdown files into a linked static HTML dashboard.

Usage:
  sigma-html-export [options]

Options:
  --root <dir>           Folder to scan for .md files (default: cwd)
  --title <string>       Brand / title shown in header
  --subtitle <string>    Optional subtitle under the brand
  --theme <name>         Built-in theme (default: cream-ember)
  --layout <name>        Layout: classic (default) or narrative (TOC + reveal + progress)
  --force, -f            Rebuild every HTML even if MD is older
  --themes               List built-in themes
  --lang <code>          HTML lang attribute (default: en)
  --no-manifest          Skip writing manifest.json
  --no-llms              Skip writing llms.txt / llms-full.txt
  --no-llms-full         Write llms.txt but skip the full concatenated bundle
  --no-overview          Skip writing overview.html
  --version, -v          Print version
  --help, -h             Show this help

Companion outputs (v0.3+, on by default):
  overview.html          Cross-doc dashboard aggregating ## Open Questions / Decisions /
                         Risks / Assumptions / Blockers / TODOs from every .md
  manifest.json          Agent-readable index: every doc with title, section, words,
                         tags, headings, mtime — read this one file to know what exists
  llms.txt               Short index for LLM context injection (title + 1st paragraph)
  llms-full.txt          Full concatenated Markdown bundle for LLM context

Config file (optional): place sigma-html-export.config.json in the root:
  {
    "title": "My Project",
    "subtitle": "Design Docs",
    "theme": "midnight",
    "lang": "de",
    "meta": { "Branch": "main", "Updated": "2026-04-21" },
    "ignore": ["drafts", "archive"]
  }

Examples:
  sigma-html-export
  sigma-html-export --root docs --title "Project X"
  sigma-html-export --theme anthropic --force
`);
}

const args = parseArgs(process.argv.slice(2));

if (args.help) { help(); process.exit(0); }
if (args.version) { console.log(readPkgVersion()); process.exit(0); }
if (args.listThemes) {
  console.log('\nAvailable themes:\n');
  console.log(listThemes());
  console.log('');
  process.exit(0);
}

try {
  build(args);
} catch (err) {
  console.error(`\n✗ sigma-html-export failed: ${err.message}`);
  if (process.env.DEBUG) console.error(err.stack);
  process.exit(1);
}
