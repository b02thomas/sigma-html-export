// HTML template for a single rendered Markdown document.

export function renderNarrativeDocHtml({ title, brand, subtitle, relHome, mdContent, relPath, theme, lang = 'en' }) {
  const fontsLink = theme.fontsHref
    ? `<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="${theme.fontsHref}" rel="stylesheet" />`
    : '';

  return `<!DOCTYPE html>
<html lang="${escapeHtml(lang)}">
<head>
<meta charset="UTF-8" />
<title>${escapeHtml(title)} · ${escapeHtml(brand)}</title>
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
${fontsLink}
<script src="https://cdn.jsdelivr.net/npm/marked/marked.min.js"></script>
<style>
  :root {${theme.vars}
  }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html { scroll-behavior: smooth; }
  body {
    font-family: ${theme.sans};
    background: var(--bg);
    color: var(--ink);
    font-size: 15px; line-height: 1.6;
    -webkit-font-smoothing: antialiased;
    min-height: 100vh;
    display: grid;
    grid-template-columns: 280px 1fr;
  }
  aside.toc {
    background: var(--bg-deep);
    border-right: 1px solid var(--rule);
    padding: 2rem 1.5rem;
    position: sticky; top: 0;
    height: 100vh;
    overflow-y: auto;
    display: flex; flex-direction: column;
  }
  aside.toc .crumb {
    font-family: ${theme.mono};
    font-size: 0.7rem; color: var(--ink-soft);
    letter-spacing: 0.08em; text-transform: uppercase;
    margin-bottom: 0.8rem;
  }
  aside.toc .crumb a { color: var(--accent); text-decoration: none; }
  aside.toc .crumb a:hover { text-decoration: underline; }
  aside.toc h1.brand {
    font-family: ${theme.serif};
    font-size: 1.4rem; font-weight: 500;
    color: var(--accent);
    margin-bottom: 0.2rem; line-height: 1.2;
  }
  aside.toc .doc-title {
    font-size: 0.78rem; color: var(--ink-soft);
    letter-spacing: 0.08em; text-transform: uppercase;
    margin-bottom: 1.5rem;
    padding-bottom: 1rem;
    border-bottom: 1px solid var(--rule);
  }
  aside.toc nav { flex: 1; overflow-y: auto; }
  aside.toc nav ol { list-style: none; counter-reset: step; }
  aside.toc nav li {
    counter-increment: step;
    margin: 0.15rem 0;
  }
  aside.toc nav a {
    display: flex; gap: 0.8rem;
    padding: 0.55rem 0.7rem;
    color: var(--ink-soft);
    text-decoration: none;
    font-size: 0.88rem;
    border-radius: 4px;
    transition: all 0.15s;
    border-left: 2px solid transparent;
    line-height: 1.3;
  }
  aside.toc nav a::before {
    content: counter(step, decimal-leading-zero);
    font-family: ${theme.mono};
    font-size: 0.68rem;
    color: var(--ink-soft);
    opacity: 0.55;
    letter-spacing: 0.04em;
    padding-top: 2px;
    flex-shrink: 0;
  }
  aside.toc nav a:hover {
    background: var(--bg);
    color: var(--ink);
  }
  aside.toc nav a.active {
    background: var(--bg);
    color: var(--accent);
    border-left-color: var(--accent);
    font-weight: 500;
  }
  aside.toc nav a.active::before { color: var(--accent); opacity: 1; }
  aside.toc nav a.done::before { content: "✓"; color: var(--accent); opacity: 0.7; }
  .progress-wrap {
    margin-top: 1rem;
    padding-top: 1rem;
    border-top: 1px solid var(--rule);
    font-family: ${theme.mono};
    font-size: 0.68rem;
    color: var(--ink-soft);
    letter-spacing: 0.06em;
    text-transform: uppercase;
  }
  .progress-bar {
    height: 2px;
    background: var(--rule);
    border-radius: 2px;
    margin-top: 0.5rem;
    overflow: hidden;
  }
  .progress-bar-fill {
    height: 100%;
    background: var(--accent);
    width: 0%;
    transition: width 0.3s ease-out;
  }
  main { padding: 4rem 4rem 8rem; max-width: 820px; }
  article h1 {
    font-family: ${theme.serif};
    font-size: 3rem; font-weight: 500;
    color: var(--accent);
    margin-bottom: 2rem;
    letter-spacing: -0.02em; line-height: 1.05;
  }
  article > p.lead, article > p:first-of-type {
    font-size: 1.1rem;
    color: var(--ink);
    margin-bottom: 2.5rem;
    font-family: ${theme.serif};
    font-style: italic;
    font-weight: 400;
    line-height: 1.5;
  }
  article .step {
    padding: 3rem 0;
    border-top: 1px solid var(--rule);
    opacity: 0;
    transform: translateY(24px);
    transition: opacity 0.7s ease-out, transform 0.7s ease-out;
  }
  article .step.reveal { opacity: 1; transform: none; }
  article .step:first-of-type { border-top: none; padding-top: 0; }
  article .step-num {
    font-family: ${theme.mono};
    font-size: 0.7rem;
    color: var(--accent);
    letter-spacing: 0.14em;
    text-transform: uppercase;
    margin-bottom: 0.3rem;
    display: block;
  }
  article h2 {
    font-family: ${theme.serif};
    font-size: 2.1rem; font-weight: 500;
    color: var(--ink);
    margin-bottom: 1.2rem;
    letter-spacing: -0.015em;
    line-height: 1.15;
  }
  article h3 { font-size: 1.1rem; font-weight: 600; margin: 1.6rem 0 0.4rem; color: var(--ink); }
  article h4 { font-size: 0.95rem; font-weight: 600; margin: 1.2rem 0 0.3rem; color: var(--ink); }
  article p { margin-bottom: 1rem; color: var(--ink-soft); }
  article em { font-family: ${theme.serif}; font-style: italic; color: var(--accent); }
  article ul, article ol { margin-left: 1.5rem; margin-bottom: 1rem; color: var(--ink-soft); }
  article li { margin-bottom: 0.3rem; }
  article code { font-family: ${theme.mono}; font-size: 0.86em; background: var(--bg-deep); padding: 1px 6px; border-radius: 3px; color: var(--accent); }
  article pre { background: var(--ink); color: var(--bg); padding: 1.1rem 1.3rem; border-radius: 6px; overflow-x: auto; margin: 1rem 0; font-size: 0.85rem; line-height: 1.5; }
  article pre code { background: transparent; color: var(--bg); padding: 0; }
  article table { width: 100%; border-collapse: collapse; margin: 1rem 0; font-size: 0.9rem; }
  article th, article td { padding: 0.6rem 0.9rem; text-align: left; border-bottom: 1px solid var(--rule); vertical-align: top; }
  article th { background: var(--bg-deep); font-weight: 600; font-size: 0.72rem; letter-spacing: 0.06em; text-transform: uppercase; color: var(--ink); font-family: ${theme.mono}; }
  article tr:hover td { background: var(--bg-deep); }
  article blockquote { border-left: 3px solid var(--accent); padding: 0.6rem 1.2rem; margin: 1.2rem 0; background: var(--bg-deep); color: var(--ink); font-style: italic; }
  article a { color: var(--accent); text-decoration: underline; text-underline-offset: 3px; }
  article a:hover { color: var(--accent-soft); }
  article hr { border: none; border-top: 1px solid var(--rule); margin: 2rem 0; }
  footer { margin-top: 4rem; padding-top: 1.5rem; border-top: 1px solid var(--rule); color: var(--ink-soft); font-size: 0.72rem; font-family: ${theme.mono}; letter-spacing: 0.04em; }
  @media (prefers-reduced-motion: reduce) {
    html { scroll-behavior: auto; }
    article .step { opacity: 1; transform: none; transition: none; }
  }
  @media (max-width: 900px) {
    body { grid-template-columns: 1fr; }
    aside.toc { position: relative; height: auto; border-right: none; border-bottom: 1px solid var(--rule); max-height: 40vh; }
    main { padding: 2rem 1.5rem 5rem; }
    article h1 { font-size: 2.1rem; }
    article h2 { font-size: 1.6rem; }
  }
</style>
</head>
<body>
  <aside class="toc">
    <div class="crumb"><a href="${escapeHtml(relHome)}">← ${escapeHtml(brand)}</a></div>
    <h1 class="brand">${escapeHtml(title)}</h1>
    <div class="doc-title">${escapeHtml(relPath)}</div>
    <nav><ol id="toc-list"></ol></nav>
    <div class="progress-wrap">
      <span id="progress-label">Progress · 0%</span>
      <div class="progress-bar"><div class="progress-bar-fill" id="progress-fill"></div></div>
    </div>
  </aside>
  <main>
    <article id="viewer"></article>
    <footer>Generated: ${new Date().toISOString()} · Source: <code>${escapeHtml(relPath)}</code></footer>
  </main>
  <script id="md-src" type="text/plain">${mdContent.replace(/<\/script>/g, '<\\/script>')}</script>
  <script>
    marked.setOptions({ gfm: true, breaks: false, headerIds: false, mangle: false });
    const md = document.getElementById('md-src').textContent;
    const article = document.getElementById('viewer');
    article.innerHTML = marked.parse(md);

    // —— Split article content by h2 into .step sections ——
    const children = Array.from(article.children);
    const h2s = children.filter(el => el.tagName === 'H2');

    if (h2s.length > 0) {
      // Wrap h1 + intro (before first h2) into step 0
      const newContent = document.createDocumentFragment();
      const h1 = children.find(el => el.tagName === 'H1');
      if (h1) newContent.appendChild(h1);

      let currentStep = null;
      let stepCount = 0;
      for (const el of children) {
        if (el.tagName === 'H1') continue;
        if (el.tagName === 'H2') {
          if (currentStep) newContent.appendChild(currentStep);
          stepCount++;
          currentStep = document.createElement('section');
          currentStep.className = 'step';
          currentStep.id = 'step-' + stepCount;
          const num = document.createElement('span');
          num.className = 'step-num';
          num.textContent = 'Step ' + String(stepCount).padStart(2, '0');
          currentStep.appendChild(num);
          currentStep.appendChild(el);
        } else if (currentStep) {
          currentStep.appendChild(el);
        } else {
          // Content before first h2 — keep at top level (lead / intro)
          newContent.appendChild(el);
        }
      }
      if (currentStep) newContent.appendChild(currentStep);
      article.innerHTML = '';
      article.appendChild(newContent);

      // —— Build sidebar TOC ——
      const tocList = document.getElementById('toc-list');
      const steps = article.querySelectorAll('section.step');
      steps.forEach(step => {
        const h2 = step.querySelector('h2');
        if (!h2) return;
        const li = document.createElement('li');
        const a = document.createElement('a');
        a.href = '#' + step.id;
        a.dataset.stepId = step.id;
        a.textContent = h2.textContent;
        li.appendChild(a);
        tocList.appendChild(li);
      });

      // —— Observe sections for active-state + reveal ——
      const tocLinks = tocList.querySelectorAll('a');
      const visited = new Set();
      const total = steps.length;

      const io = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('reveal');
            const id = entry.target.id;
            visited.add(id);
            tocLinks.forEach(l => l.classList.remove('active'));
            const link = tocList.querySelector('a[data-step-id="' + id + '"]');
            if (link) link.classList.add('active');
            // Mark earlier steps as done
            let passed = false;
            steps.forEach(s => {
              if (s.id === id) passed = true;
              if (!passed) {
                const l = tocList.querySelector('a[data-step-id="' + s.id + '"]');
                if (l) l.classList.add('done');
              }
            });
            // Progress
            const pct = Math.round((visited.size / total) * 100);
            document.getElementById('progress-fill').style.width = pct + '%';
            document.getElementById('progress-label').textContent = 'Progress · ' + pct + '%';
          }
        });
      }, { rootMargin: '-30% 0px -55% 0px', threshold: 0 });

      steps.forEach(step => io.observe(step));

      // First step visible immediately
      if (steps[0]) steps[0].classList.add('reveal');
    }
  </script>
</body>
</html>
`;
}

export function renderDocHtml({ title, brand, subtitle, relHome, mdContent, relPath, theme, lang = 'en' }) {
  const fontsLink = theme.fontsHref
    ? `<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="${theme.fontsHref}" rel="stylesheet" />`
    : '';

  return `<!DOCTYPE html>
<html lang="${escapeHtml(lang)}">
<head>
<meta charset="UTF-8" />
<title>${escapeHtml(title)} · ${escapeHtml(brand)}</title>
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
${fontsLink}
<script src="https://cdn.jsdelivr.net/npm/marked/marked.min.js"></script>
<style>
  :root {${theme.vars}
  }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    font-family: ${theme.sans};
    background: var(--bg);
    color: var(--ink);
    font-size: 15px; line-height: 1.55;
    -webkit-font-smoothing: antialiased;
    min-height: 100vh;
    padding: 2rem;
  }
  .wrap {
    max-width: 860px;
    margin: 0 auto;
    background: var(--bg-deep);
    border: 1px solid var(--rule);
    border-radius: 8px;
    padding: 3rem 3.5rem;
    box-shadow: 0 2px 14px rgba(0, 0, 0, 0.04);
  }
  .brand {
    font-family: ${theme.mono};
    font-size: 11px; color: var(--accent); font-weight: 500;
    letter-spacing: 0.08em; text-transform: uppercase;
    margin-bottom: 0.25rem;
    display: inline-flex; align-items: center; gap: 10px;
  }
  .brand::before { content: ""; width: 24px; height: 1px; background: var(--accent); }
  .crumb { font-family: ${theme.mono}; font-size: 0.75rem; color: var(--ink-soft); margin-bottom: 2rem; letter-spacing: 0.02em; }
  .crumb a { color: var(--accent); text-decoration: none; }
  .crumb a:hover { text-decoration: underline; }
  article h1 { font-family: ${theme.serif}; font-size: 2.6rem; font-weight: 500; color: var(--accent); margin-bottom: 0.3rem; letter-spacing: -0.01em; line-height: 1.08; }
  article h2 { font-family: ${theme.serif}; font-size: 1.7rem; font-weight: 500; color: var(--ink); margin-top: 2.5rem; margin-bottom: 0.6rem; padding-bottom: 0.3rem; border-bottom: 1px solid var(--rule); letter-spacing: -0.01em; }
  article h3 { font-size: 1.05rem; font-weight: 600; margin-top: 1.5rem; margin-bottom: 0.4rem; color: var(--ink); }
  article h4 { font-size: 0.95rem; font-weight: 600; margin-top: 1.2rem; margin-bottom: 0.3rem; color: var(--ink); }
  article p { margin-bottom: 1rem; color: var(--ink-soft); }
  article em { font-family: ${theme.serif}; font-style: italic; color: var(--accent); font-weight: 400; }
  article ul, article ol { margin-left: 1.5rem; margin-bottom: 1rem; color: var(--ink-soft); }
  article li { margin-bottom: 0.3rem; }
  article code { font-family: ${theme.mono}; font-size: 0.86em; background: var(--bg); padding: 1px 6px; border-radius: 3px; color: var(--accent); }
  article pre { background: var(--ink); color: var(--bg); padding: 1rem 1.2rem; border-radius: 6px; overflow-x: auto; margin: 1rem 0; font-size: 0.85rem; line-height: 1.5; }
  article pre code { background: transparent; color: var(--bg); padding: 0; }
  article table { width: 100%; border-collapse: collapse; margin: 1rem 0; font-size: 0.9rem; }
  article th, article td { padding: 0.6rem 0.9rem; text-align: left; border-bottom: 1px solid var(--rule); vertical-align: top; }
  article th { background: var(--bg); font-weight: 600; font-size: 0.72rem; letter-spacing: 0.06em; text-transform: uppercase; color: var(--ink); font-family: ${theme.mono}; }
  article tr:hover td { background: var(--bg); }
  article blockquote { border-left: 3px solid var(--accent); padding: 0.4rem 1rem; margin: 1rem 0; background: var(--bg); color: var(--ink); font-style: italic; }
  article a { color: var(--accent); text-decoration: underline; text-underline-offset: 3px; text-decoration-thickness: 1px; }
  article a:hover { color: var(--accent-soft); }
  article hr { border: none; border-top: 1px solid var(--rule); margin: 2rem 0; }
  footer { margin-top: 3rem; padding-top: 1rem; border-top: 1px solid var(--rule); color: var(--ink-soft); font-size: 0.72rem; font-family: ${theme.mono}; letter-spacing: 0.02em; }
</style>
</head>
<body>
  <div class="wrap">
    <div class="brand">${escapeHtml(subtitle || brand)}</div>
    <div class="crumb">
      <a href="${escapeHtml(relHome)}">← Index</a>
      &nbsp;·&nbsp; ${escapeHtml(relPath)}
    </div>
    <article id="viewer"></article>
    <footer>Generated: ${new Date().toISOString()} · Source: <code>${escapeHtml(relPath)}</code></footer>
  </div>
  <script id="md-src" type="text/plain">${mdContent.replace(/<\/script>/g, '<\\/script>')}</script>
  <script>
    marked.setOptions({ gfm: true, breaks: false, headerIds: false, mangle: false });
    const md = document.getElementById('md-src').textContent;
    document.getElementById('viewer').innerHTML = marked.parse(md);
  </script>
</body>
</html>
`;
}

export function renderIndexHtml({ brand, subtitle, meta, docs, theme, lang = 'en', overviewAvailable = false }) {
  const fontsLink = theme.fontsHref
    ? `<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="${theme.fontsHref}" rel="stylesheet" />`
    : '';

  const sections = groupDocsBySection(docs);
  const sidebarHtml = Object.entries(sections).map(([section, items]) => `
  <h3>${escapeHtml(section)}</h3>
  <ul>
${items.map(d => `    <li><a data-doc="${escapeHtml(d.rel)}" href="${escapeHtml(d.relHtml)}">${escapeHtml(d.title)}<span class="count">${d.words}w</span></a></li>`).join('\n')}
  </ul>`).join('\n');

  const metaHtml = meta
    ? `<div class="meta">${Object.entries(meta).map(([k, v]) => `${escapeHtml(k)}: ${escapeHtml(String(v))}`).join('<br>')}</div>`
    : '';

  const firstDoc = docs[0]?.rel || '';

  return `<!DOCTYPE html>
<html lang="${escapeHtml(lang)}">
<head>
<meta charset="UTF-8" />
<title>${escapeHtml(brand)}${subtitle ? ' — ' + escapeHtml(subtitle) : ''}</title>
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
${fontsLink}
<script src="https://cdn.jsdelivr.net/npm/marked/marked.min.js"></script>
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
    margin-bottom: 2rem;
  }
  aside .overview-link {
    margin: -0.5rem 0 1.5rem;
    padding-bottom: 1rem;
    border-bottom: 1px solid var(--rule);
  }
  aside .overview-link a {
    font-family: ${theme.mono};
    font-size: 0.78rem;
    color: var(--accent);
    text-decoration: none;
    display: block;
    padding: 0.5rem 0.6rem;
    border-radius: 4px;
    margin: 0 -0.6rem;
    transition: background 0.15s;
  }
  aside .overview-link a:hover { background: var(--bg); }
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
    cursor: pointer;
  }
  aside li a:hover { background: var(--bg); color: var(--accent); }
  aside li a.active { background: var(--accent); color: var(--bg); font-weight: 500; }
  aside li a .count {
    font-family: ${theme.mono};
    font-size: 0.68rem;
    padding: 2px 6px;
    border-radius: 3px;
    background: rgba(0,0,0,0.06);
    color: var(--ink-soft);
  }
  aside li a.active .count { background: rgba(255,255,255,0.22); color: var(--bg); }
  aside .meta {
    font-size: 0.72rem;
    color: var(--ink-soft);
    margin-top: 2rem;
    padding-top: 1rem;
    border-top: 1px solid var(--rule);
    font-family: ${theme.mono};
    line-height: 1.6;
  }
  main { padding: 3rem 4rem; max-width: 900px; }
  article { display: none; }
  article.active { display: block; }
  article h1 { font-family: ${theme.serif}; font-size: 2.6rem; font-weight: 500; color: var(--accent); margin-bottom: 0.3rem; letter-spacing: -0.01em; }
  article h2 { font-family: ${theme.serif}; font-size: 1.6rem; font-weight: 600; color: var(--ink); margin-top: 2.5rem; margin-bottom: 0.6rem; padding-bottom: 0.3rem; border-bottom: 1px solid var(--rule); }
  article h3 { font-size: 1.1rem; font-weight: 600; margin-top: 1.5rem; margin-bottom: 0.4rem; color: var(--ink); }
  article p { margin-bottom: 1rem; color: var(--ink-soft); }
  article ul, article ol { margin-left: 1.5rem; margin-bottom: 1rem; color: var(--ink-soft); }
  article li { margin-bottom: 0.3rem; }
  article code { font-family: ${theme.mono}; font-size: 0.86em; background: var(--bg-deep); padding: 1px 6px; border-radius: 3px; color: var(--accent); }
  article pre { background: var(--ink); color: var(--bg); padding: 1rem 1.2rem; border-radius: 6px; overflow-x: auto; margin: 1rem 0; font-size: 0.85rem; line-height: 1.5; }
  article pre code { background: transparent; color: var(--bg); padding: 0; }
  article table { width: 100%; border-collapse: collapse; margin: 1rem 0; font-size: 0.9rem; }
  article th, article td { padding: 0.6rem 0.9rem; text-align: left; border-bottom: 1px solid var(--rule); }
  article th { background: var(--bg-deep); font-weight: 600; font-size: 0.8rem; letter-spacing: 0.06em; text-transform: uppercase; color: var(--ink); }
  article blockquote { border-left: 3px solid var(--accent); padding: 0.4rem 1rem; margin: 1rem 0; background: var(--bg-deep); color: var(--ink); font-style: italic; }
  article a { color: var(--accent); text-decoration: underline; }
  article hr { border: none; border-top: 1px solid var(--rule); margin: 2rem 0; }
  .loading { color: var(--ink-soft); font-style: italic; padding: 2rem 0; }
  @media (max-width: 900px) {
    body { grid-template-columns: 1fr; }
    aside { position: relative; height: auto; border-right: none; border-bottom: 1px solid var(--rule); }
    main { padding: 2rem 1.5rem; }
    article h1 { font-size: 2rem; }
  }
</style>
</head>
<body>
<aside>
  <div class="brand">${escapeHtml(brand)}</div>
  ${subtitle ? `<div class="subtitle">${escapeHtml(subtitle)}</div>` : ''}
  ${overviewAvailable ? `<div class="overview-link"><a href="./overview.html">↗ Open decisions · questions · risks</a></div>` : ''}
${sidebarHtml}
  ${metaHtml}
</aside>

<main>
  <article id="viewer" class="active">
    <div class="loading">Loading document…</div>
  </article>
</main>

<script>
  marked.setOptions({ gfm: true, breaks: false, headerIds: false, mangle: false });
  const viewer = document.getElementById('viewer');
  const links = document.querySelectorAll('aside li a');

  const isFile = location.protocol === 'file:';

  async function load(doc) {
    viewer.innerHTML = '<div class="loading">Loading ' + doc + '…</div>';
    try {
      const res = await fetch(doc, { cache: 'no-cache' });
      if (!res.ok) {
        viewer.innerHTML = '<h1>Not found yet</h1><p>Document <code>' + doc + '</code> has not been generated yet.</p>';
        return;
      }
      const md = await res.text();
      viewer.innerHTML = marked.parse(md);
    } catch (err) {
      viewer.innerHTML = '<h1>file:// mode detected</h1><p>Click a sidebar entry to open the static HTML copy. For inline rendering with sidebar nav, run <code>python3 -m http.server</code> in this folder.</p>';
    }
  }

  links.forEach(a => {
    a.addEventListener('click', (e) => {
      if (isFile) return;
      e.preventDefault();
      links.forEach(l => l.classList.remove('active'));
      a.classList.add('active');
      const doc = a.getAttribute('data-doc');
      load(doc);
      history.replaceState(null, '', '#' + doc);
    });
  });

  if (isFile) {
    viewer.innerHTML = '<h1>${escapeHtml(brand)}</h1><p>Click a sidebar entry to open the static HTML version of that document.</p><p style="color:var(--ink-soft);font-size:0.9em;">For inline rendering with sidebar navigation, run <code>python3 -m http.server 8765</code> in this folder.</p>';
  }
  const initial = (location.hash || '').replace(/^#/, '') || ${JSON.stringify(firstDoc)};
  if (initial) {
    const matching = Array.from(links).find(a => a.getAttribute('data-doc') === initial);
    if (matching) {
      links.forEach(l => l.classList.remove('active'));
      matching.classList.add('active');
    }
    if (!isFile) load(initial);
  }
</script>
</body>
</html>
`;
}

function groupDocsBySection(docs) {
  const out = {};
  for (const d of docs) {
    const section = d.section || 'Documents';
    if (!out[section]) out[section] = [];
    out[section].push(d);
  }
  return out;
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, ch => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[ch]);
}
