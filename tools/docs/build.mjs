#!/usr/bin/env node
/*
 * The documentation: docs/*.html, from the Markdown beside this file.
 *
 *   npm i --no-save marked@14 && node tools/docs/build.mjs
 *   python3 tools/site_links.py && python3 tools/make_redirects.py
 *
 * Edit the .md, never the .html. Each file starts with title, heading,
 * description and sub. Headings make the contents at the left; a picture is
 * ![what it shows](img/name.webp), with {narrow} after it for a tall one.
 * The top of the page is copied from support.html, so the menu is the site's.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const { marked } = await import(process.env.MARKED || 'marked');

const HERE = dirname(fileURLToPath(import.meta.url)), ROOT = join(HERE, '..', '..');
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const slug = (s) => s.toLowerCase().replace(/<[^>]+>|&[a-z#0-9]+;|['\u2019]/g, '').replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '');
const masthead = /<header class="wrap">[\s\S]*?<\/header>/.exec(readFileSync(join(ROOT, 'support.html'), 'utf8'))[0];
const PAGES = [['index', 'Overview'], ['extension', 'Browser extension'], ['desktop', 'Desktop app'], ['api', 'Desktop API']];

// A WebP's size, from its header, so the page does not jump as pictures load.
function size(file) {
  const b = readFileSync(file), kind = b.toString('latin1', 12, 16);
  if (kind === 'VP8X') return [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)];
  if (kind === 'VP8L') { const n = b.readUInt32LE(21); return [(n & 0x3fff) + 1, ((n >> 14) & 0x3fff) + 1]; }
  return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
}

for (const [name, label] of PAGES) {
  const src = readFileSync(join(HERE, name + '.md'), 'utf8');
  const m = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(src);
  const meta = Object.fromEntries(m[1].split('\n').map((l) => [l.slice(0, l.indexOf(':')), l.slice(l.indexOf(':') + 1).trim()]));
  const url = 'https://magicscraper.app/docs/' + (name === 'index' ? '' : name);
  const seen = {}, toc = [];
  const r = new marked.Renderer();
  r.heading = function ({ tokens, depth }) {
    const html = this.parser.parseInline(tokens);
    let id = slug(html); seen[id] = (seen[id] || 0) + 1; if (seen[id] > 1) id += '-' + seen[id];
    if (depth <= 3) toc.push({ depth, id, html: html.replace(/<\/?a[^>]*>/g, '') });
    return `<h${depth} id="${id}">${html} <a class="anchor" href="#${id}" aria-label="Link to this part">#</a></h${depth}>\n`;
  };
  r.link = function ({ href, tokens }) {
    const out = /^https?:/.test(href) && !href.startsWith('https://magicscraper.app');
    return `<a href="${esc(href)}"${out ? ' target="_blank" rel="noopener"' : ''}>${this.parser.parseInline(tokens)}</a>`;
  };
  r.code = ({ text, lang }) => `<div class="code"><pre tabindex="0"${lang ? ` data-lang="${lang}"` : ''}><code>${esc(text)}</code></pre></div>\n`;
  r.table = function (t) {
    const cell = (c, tag) => `<${tag}>${this.parser.parseInline(c.tokens)}</${tag}>`;
    return `<table${t.header.length > 2 ? ' class="many"' : ''}><thead><tr>${t.header.map((c) => c.text ? cell(c, 'th') : '<td></td>').join('')}</tr></thead><tbody>${t.rows.map((row) => `<tr>${row.map((c) => cell(c, 'td')).join('')}</tr>`).join('')}</tbody></table>\n`;
  };
  let body = marked.parse(m[2], { renderer: r, gfm: true });
  body = body.replace(/<p><img src="([^"]+)" alt="([^"]*)">(\{narrow\})?<\/p>/g, (_, s, alt, narrow) => {
    const [w, h] = size(join(ROOT, 'docs', s));
    return `<figure${narrow ? ' class="narrow-shot"' : ''}><img src="/docs/${s}" alt="${alt}" width="${w / 2}" height="${h / 2}" loading="lazy" /></figure>`;
  });
  const nav = PAGES.map(([p, l]) => { const h = '/docs/' + (p === 'index' ? '' : p); return p === name ? `<b aria-current="page">${l}</b>` : `<a href="${h}">${l}</a>`; }).join('');
  let list = '', open = false;
  for (const t of toc) {
    if (t.depth === 2) { list += (open ? '</ul>' : '') + (list ? '</li>' : '') + `<li><a href="#${t.id}">${t.html}</a>`; open = false; }
    else if (t.depth === 3) { if (!open) { list += '<ul>'; open = true; } list += `<li><a href="#${t.id}">${t.html}</a></li>`; }
  }
  list += (open ? '</ul>' : '') + '</li>';
  const ld = { '@context': 'https://schema.org', '@type': 'TechArticle', headline: meta.title, description: meta.description, url,
    isPartOf: { '@type': 'WebSite', name: 'Magic Scraper', url: 'https://magicscraper.app/' } };
  const crumbs = { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Magic Scraper', item: 'https://magicscraper.app/' },
    { '@type': 'ListItem', position: 2, name: 'Documentation', item: 'https://magicscraper.app/docs/' },
    ...(name === 'index' ? [] : [{ '@type': 'ListItem', position: 3, name: meta.heading, item: url }])] };
  // The links block and the footer are site_links.py's; keep what is there.
  const file = join(ROOT, 'docs', name + '.html');
  let links = '';
  try { links = (/<!-- site-links -->[\s\S]*?<!-- \/site-links -->\n/.exec(readFileSync(file, 'utf8')) || [''])[0]; } catch (e) { /* a new page */ }
  writeFileSync(file, `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${esc(meta.title)}</title>
<meta name="description" content="${esc(meta.description)}" />
<link rel="canonical" href="${url}" />
<link rel="icon" href="/assets/icon.png" />
<link rel="preload" as="font" type="font/woff2" href="/assets/fonts/fraunces-var.woff2" crossorigin />
<link rel="preload" as="font" type="font/woff2" href="/assets/fonts/archivo-var.woff2" crossorigin />
<link rel="stylesheet" href="/style.css" />
<link rel="stylesheet" href="/docs/docs.css" />
<script>document.documentElement.classList.add('js');</script>
<meta property="og:type" content="article" />
<meta property="og:url" content="${url}" />
<meta property="og:title" content="${esc(meta.title)}" />
<meta property="og:description" content="${esc(meta.description)}" />
<meta property="og:image" content="https://magicscraper.app/assets/og.jpg" />
<meta property="og:image:width" content="1200" />
<meta property="og:image:height" content="630" />
<meta name="twitter:card" content="summary_large_image" />
<script type="application/ld+json">${JSON.stringify(ld)}</script>
<script type="application/ld+json">${JSON.stringify(crumbs)}</script>
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<!-- Made by tools/docs/build.mjs from tools/docs/${name}.md: edit that. -->
${masthead}

<div class="wrap docs">
  <aside>
    <nav class="docs-pages" aria-label="Documentation">${nav}</nav>
    <details class="toc" open>
      <summary>On this page</summary>
      <input type="search" class="toc-find" placeholder="Find a topic" aria-label="Find a topic on this page" hidden />
      <nav aria-label="On this page"><ul>${list}</ul></nav>
      <p class="toc-none" hidden>Nothing with those words.</p>
    </details>
  </aside>
  <main id="main" class="doc">
<h1>${meta.heading}</h1>
<p class="sub">${marked.parseInline(meta.sub)}</p>
${body}
  </main>
</div>

<div class="wrap">
  ${links}  <footer><a href="/">Magic Scraper</a> <a href="/docs/">Documentation</a> <a href="/desktop">Desktop</a> <a href="/guides">Guides</a> <a href="/privacy">Privacy</a> <a href="/support">Support</a></footer>
</div>
<script src="/nav.js" defer></script>
<script src="/docs/docs.js" defer></script>
</body>
</html>
`);
  console.log(`docs/${name}.html: ${toc.length} headings, ${m[2].split(/\s+/).length} words`);
}
