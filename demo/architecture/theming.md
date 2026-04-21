# Theming

## Built-in themes

Each theme defines four things:

- **CSS variables** (`--ink`, `--bg`, `--accent`, etc.)
- **Font family** for serif, sans, and mono roles
- **Google Fonts URL** (optional — `minimal` loads zero web fonts)
- **A friendly label** shown in `--themes` output

## Customizing

The fastest way to customize is to fork `lib/themes.mjs` and tweak the variable block. A theme is just a JS object:

```js
'my-brand': {
  label: 'My Brand',
  fontsHref: 'https://fonts.googleapis.com/css2?family=Inter&display=swap',
  serif: 'Georgia, serif',
  sans: "'Inter', sans-serif",
  mono: 'ui-monospace, monospace',
  vars: `
    --ink: #111;
    --ink-soft: #555;
    --bg: #fff;
    --bg-deep: #f0f0f0;
    --rule: #e0e0e0;
    --accent: #0070f3;
    --accent-soft: #3090ff;
    --ember: var(--accent);
    --ember-soft: var(--accent-soft);
    --cream: var(--bg);
    --cream-deep: var(--bg-deep);
    --ok: #1a7f37;
    --warn: #9a6700;`,
},
```

The `--ember` / `--cream` aliases exist for legacy compatibility. The template reads `--accent`, `--ink`, `--bg`, `--bg-deep`, `--rule`, `--ink-soft`.

## Required CSS variables

If you build a custom theme, make sure you set at least these:

- `--ink` — primary text color
- `--ink-soft` — body text color
- `--bg` — page background
- `--bg-deep` — cards / sidebar background
- `--rule` — borders and dividers
- `--accent` — headings, links, chips
- `--accent-soft` — hover states
