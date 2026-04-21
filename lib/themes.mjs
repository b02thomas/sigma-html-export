// Built-in themes. Each theme is a self-contained CSS variable block
// plus a Google-Fonts link. Users can pass --theme=<name>, supply a custom
// theme file via --theme-file=./my-theme.css, or override with config.

export const THEMES = {
  'cream-ember': {
    label: 'Cream · Ember (editorial, warm)',
    fontsHref: 'https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@300;400;500;600;700&family=Inter:wght@300;400;500;600&family=JetBrains+Mono:wght@400;500&display=swap',
    serif: "'Cormorant Garamond', Georgia, serif",
    sans: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
    mono: "'JetBrains Mono', ui-monospace, SFMono-Regular, monospace",
    vars: `
    --cream: #faf6f0;
    --cream-deep: #f2ebe0;
    --ink: #1c1816;
    --ink-soft: #4a423d;
    --ember: #c44a2a;
    --ember-soft: #e56d49;
    --gold: #b89968;
    --rule: #e8ddcb;
    --ok: #2f7d4a;
    --warn: #b07a1a;
    --bg: var(--cream);
    --bg-deep: var(--cream-deep);
    --accent: var(--ember);
    --accent-soft: var(--ember-soft);`,
  },

  'anthropic': {
    label: 'Anthropic-ish (paper + terracotta)',
    fontsHref: 'https://fonts.googleapis.com/css2?family=Source+Serif+4:ital,opsz,wght@0,8..60,300..700;1,8..60,400..600&family=Space+Grotesk:wght@300;400;500;600&family=Geist+Mono:wght@400;500&display=swap',
    serif: "'Source Serif 4', Georgia, serif",
    sans: "'Space Grotesk', -apple-system, sans-serif",
    mono: "'Geist Mono', ui-monospace, SFMono-Regular, monospace",
    vars: `
    --ink: #141413;
    --ink-soft: #3B3B39;
    --paper: #F5F1EB;
    --paper-2: #EFE9E0;
    --card: #FBF7F1;
    --rule: rgba(20,20,19,0.10);
    --hair: rgba(20,20,19,0.06);
    --muted: rgba(20,20,19,0.56);
    --faint: rgba(20,20,19,0.38);
    --accent: #CC785C;
    --accent-ink: #8C3F26;
    --accent-soft: #F1D7C8;
    --bg: var(--paper);
    --bg-deep: var(--paper-2);
    --ember: var(--accent);
    --ember-soft: var(--accent);
    --cream: var(--paper);
    --cream-deep: var(--paper-2);
    --ok: #4D6B3E;
    --warn: #B5432E;`,
  },

  'minimal': {
    label: 'Minimal (white + system fonts)',
    fontsHref: '',
    serif: 'Georgia, "Times New Roman", serif',
    sans: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    mono: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
    vars: `
    --ink: #1a1a1a;
    --ink-soft: #4a4a4a;
    --bg: #ffffff;
    --bg-deep: #f5f5f5;
    --rule: #e4e4e4;
    --accent: #0066cc;
    --accent-soft: #3385d6;
    --ember: var(--accent);
    --ember-soft: var(--accent-soft);
    --cream: var(--bg);
    --cream-deep: var(--bg-deep);
    --ok: #1a7f37;
    --warn: #9a6700;`,
  },

  'midnight': {
    label: 'Midnight (dark, terminal-inspired)',
    fontsHref: 'https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600&family=JetBrains+Mono:wght@400;500&display=swap',
    serif: "'Inter', sans-serif",
    sans: "'Inter', -apple-system, sans-serif",
    mono: "'JetBrains Mono', ui-monospace, monospace",
    vars: `
    --ink: #e4e4e4;
    --ink-soft: #a0a0a0;
    --bg: #0d1117;
    --bg-deep: #161b22;
    --rule: #30363d;
    --accent: #58a6ff;
    --accent-soft: #79b8ff;
    --ember: var(--accent);
    --ember-soft: var(--accent-soft);
    --cream: var(--bg);
    --cream-deep: var(--bg-deep);
    --ok: #56d364;
    --warn: #d29922;`,
  },
};

export function getTheme(name) {
  if (!name || !THEMES[name]) {
    return THEMES['cream-ember'];
  }
  return THEMES[name];
}

export function listThemes() {
  return Object.entries(THEMES).map(([key, t]) => `  ${key.padEnd(14)} ${t.label}`).join('\n');
}
