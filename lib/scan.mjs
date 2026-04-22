// Shared scanning helpers: frontmatter, headings, special sections.
// Kept small + dependency-free so both the manifest and overview can reuse it.

/**
 * Parse a YAML-ish frontmatter block at the top of a Markdown file.
 * Returns { frontmatter: {...}, body: string }.
 * Supports only flat scalars, inline lists (`tags: [a, b]`), and
 * block lists (`tags:\n  - a\n  - b`). That covers 95% of spec-doc use.
 */
export function parseFrontmatter(md) {
  if (!md.startsWith('---\n') && !md.startsWith('---\r\n')) {
    return { frontmatter: {}, body: md };
  }
  const end = md.indexOf('\n---', 4);
  if (end === -1) return { frontmatter: {}, body: md };

  const raw = md.slice(4, end).replace(/\r\n/g, '\n');
  const body = md.slice(end + 4).replace(/^\n/, '');
  const fm = {};

  const lines = raw.split('\n');
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    const m = line.match(/^([A-Za-z0-9_\-]+)\s*:\s*(.*)$/);
    if (!m) { i++; continue; }
    const [, key, rest] = m;
    const value = rest.trim();

    if (value === '') {
      // Block list: collect `  - item` lines below.
      const items = [];
      let j = i + 1;
      while (j < lines.length && /^\s*-\s+/.test(lines[j])) {
        items.push(lines[j].replace(/^\s*-\s+/, '').trim());
        j++;
      }
      if (items.length) fm[key] = items;
      i = j;
      continue;
    }

    if (value.startsWith('[') && value.endsWith(']')) {
      fm[key] = value.slice(1, -1).split(',').map(s => s.trim()).filter(Boolean);
    } else {
      fm[key] = value.replace(/^["']|["']$/g, '');
    }
    i++;
  }
  return { frontmatter: fm, body };
}

/** Extract all top-level (# and ##) headings. */
export function extractHeadings(md) {
  const headings = [];
  for (const line of md.split('\n')) {
    const m = line.match(/^(#{1,3})\s+(.+?)\s*$/);
    if (m) headings.push({ level: m[1].length, text: m[2].trim() });
  }
  return headings;
}

/** First non-empty paragraph after the title, stripped of markdown noise. */
export function firstParagraph(md) {
  const { body } = parseFrontmatter(md);
  const afterTitle = body.replace(/^#\s+.+\n+/, '');
  const blocks = afterTitle.split(/\n\s*\n/);
  for (const b of blocks) {
    const trimmed = b.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    return trimmed
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
      .replace(/[*_`]/g, '')
      .replace(/\s+/g, ' ')
      .slice(0, 280);
  }
  return '';
}

/**
 * Extract sections whose heading matches a set of labels (case-insensitive,
 * leading `##` or `###`). Returns [{ label, items: [...] }] where each item
 * is a list entry (bullet or numbered) under that heading. If the section
 * has free-form text instead of a list, the whole paragraph is returned as
 * a single item.
 */
const INTEREST_LABELS = [
  'Open Questions', 'Questions',
  'Open Decisions', 'Decisions',
  'Risks', 'Risk',
  'Assumptions',
  'Blockers', 'Blocked by',
  'TODO', 'Todo', 'To Do', 'TODOs',
];

export function extractInterestSections(md) {
  const lines = md.split('\n');
  const found = [];
  const labelRegex = new RegExp(
    '^(##+)\\s+(' + INTEREST_LABELS.map(l => l.replace(/\s+/g, '\\s+')).join('|') + ')\\s*:?\\s*$',
    'i'
  );

  for (let i = 0; i < lines.length; i++) {
    const m = lines[i].match(labelRegex);
    if (!m) continue;
    const label = canonicalLabel(m[2]);
    const items = [];
    let paragraph = [];
    let j = i + 1;
    while (j < lines.length) {
      const line = lines[j];
      if (/^##+\s+/.test(line)) break;

      const bullet = line.match(/^\s*(?:[-*]|\d+\.)\s+(.+)$/);
      if (bullet) {
        if (paragraph.length) {
          items.push({ kind: 'text', text: paragraph.join(' ').trim() });
          paragraph = [];
        }
        items.push({ kind: 'item', text: bullet[1].trim(), done: detectDone(bullet[1]) });
      } else if (line.trim() === '') {
        if (paragraph.length) {
          items.push({ kind: 'text', text: paragraph.join(' ').trim() });
          paragraph = [];
        }
      } else {
        paragraph.push(line.trim());
      }
      j++;
    }
    if (paragraph.length) {
      items.push({ kind: 'text', text: paragraph.join(' ').trim() });
    }
    if (items.length) found.push({ label, items });
    i = j - 1;
  }
  return found;
}

function canonicalLabel(raw) {
  const s = raw.replace(/\s+/g, ' ').trim();
  const key = s.toLowerCase();
  if (key.startsWith('open question') || key === 'questions') return 'Open Questions';
  if (key.startsWith('open decision') || key === 'decisions') return 'Decisions';
  if (key === 'risks' || key === 'risk') return 'Risks';
  if (key === 'assumptions') return 'Assumptions';
  if (key === 'blockers' || key === 'blocked by') return 'Blockers';
  if (key === 'todo' || key === 'todos' || key === 'to do') return 'TODOs';
  return s;
}

function detectDone(text) {
  const m = text.match(/^\[([ x])\]\s/i);
  if (!m) return null;
  return m[1].toLowerCase() === 'x';
}

export const INTEREST_ORDER = [
  'Open Questions',
  'Decisions',
  'Risks',
  'Assumptions',
  'Blockers',
  'TODOs',
];
