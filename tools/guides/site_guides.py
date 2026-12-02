#!/usr/bin/env python3
"""The thirteen tested site guides, written from what the extension read.

Each guide used to be one short template with the site's name swapped in, and
thirteen pages shared most of their words. They are now written one by one
from a run of the extension on the live site (the figures in site_guides_data.py
were recorded on 2 December 2026 with 2.1.5): the columns as the extension
names them with a value from the run, the pages of that site that were tried,
what a row's own page adds on drill-down, and what to watch for there.

    python3 tools/guides/site_guides.py          rewrites the 13 pages in place

Only <title>, the descriptions, the FAQ markup and <main> are replaced; the
head, masthead and footer of each page stay as they are.
"""
import html
import json
import os
import re
import sys

sys.path.insert(0, os.path.dirname(__file__))
from site_guides_data import SITES, TESTED  # noqa: E402

ROOT = os.path.join(os.path.dirname(__file__), '..', '..')
CHROME = 'https://chromewebstore.google.com/detail/magic-scraper-%E2%80%93-lead-web/lcdaikobgjpakcgbkdedoapnckeobbck'
EDGE = 'https://microsoftedge.microsoft.com/addons/detail/magic-scraper-%E2%80%93-lead-we/palbdbeiidhladdgdmlolckafkjackfp'
FIREFOX = 'https://addons.mozilla.org/firefox/addon/magic-scraper/'


def e(s):
    """Plain text to HTML text. The data file's own strings are HTML already and are not passed through this."""
    return html.escape(s, quote=False)


def columns_table(site, key='columns'):
    rows = ''.join(
        '<tr><td>%s</td><td>%s</td><td>%s</td></tr>' % (c, w, x)
        for c, w, x in site[key])
    return ('<table class="compare cols">'
            '<thead><tr><td>Column</td><th>What it holds</th><th>From our run</th></tr></thead>'
            '<tbody>%s</tbody></table>' % rows)


def pages_table(site):
    rows = ''.join(
        '<tr><td><a href="%s" rel="nofollow noopener" target="_blank">%s</a></td><td>%s</td><td>%s</td></tr>'
        % (html.escape(u), name, result, note)
        for name, u, result, note in site['pages'])
    return ('<table class="compare cols">'
            '<thead><tr><td>Page</td><th>Read</th><th>Note</th></tr></thead>'
            '<tbody>%s</tbody></table>' % rows)


def steps(site):
    out = []
    for i, (h, p) in enumerate(site['steps'], 1):
        out.append('      <div class="step">\n        <span class="n">%02d</span>\n        <h3>%s</h3>\n        <p>%s</p>\n      </div>' % (i, h, p))
    return '\n'.join(out)


def paras(items):
    return '\n'.join('      <p>%s</p>' % p for p in items)


def faq_html(site):
    return '\n'.join(
        '      <details>\n        <summary>%s</summary>\n        <p>%s</p>\n      </details>' % (q, a)
        for q, a in site['faq'])


def strip_tags(s):
    return html.unescape(re.sub(r'<[^>]+>', '', s))


def faq_json(site):
    return json.dumps({
        '@context': 'https://schema.org', '@type': 'FAQPage',
        'mainEntity': [{'@type': 'Question', 'name': strip_tags(q),
                        'acceptedAnswer': {'@type': 'Answer', 'text': strip_tags(a)}} for q, a in site['faq']],
    }, indent=2, ensure_ascii=False)


def stage(site):
    """The clip with its caption; a site with no clip has the run as a plain line."""
    if site.get('clip'):
        return '''    <div class="stage">
      <video src="/assets/sites/%(clip)s.mp4" poster="/assets/sites/%(clip)s.webp" width="1280" height="720" autoplay muted loop playsinline controls preload="metadata"
             aria-label="%(clip_label)s"></video>
      <p class="caption"><span>%(caption)s <a href="/assets/sites/%(clip)s.gif" download="magic-scraper-%(clip)s.gif">Download the GIF</a></span></p>
    </div>''' % site
    return '    <p class="aside">%s</p>' % site['caption']


def columns2(site):
    """A second kind of row on the same site (a thread's comments, say)."""
    if not site.get('columns2'):
        return ''
    return '\n    <h3 class="tcap">%s</h3>\n    %s' % (site['columns2_h'], columns_table(site, 'columns2'))


def main_html(site):
    related = ' &middot; '.join('<a href="/%s">%s</a>' % (slug, e(name)) for slug, name in site['related'])
    return '''<main id="main">
<div class="wrap">
  <div class="hero">
    <p class="eyebrow">Site guide &middot; tested %(tested)s</p>
    <h1>%(h1)s</h1>
    <p class="standfirst">%(standfirst)s</p>
    <div class="actions">
      <a class="btn" href="%(chrome)s" target="_blank" rel="noopener">Install for Chrome &mdash; free</a>
      <a class="btn btn-quiet" href="%(edge)s" target="_blank" rel="noopener">Install for Edge</a>
      <a class="btn btn-quiet" href="%(firefox)s" target="_blank" rel="noopener">Install for Firefox</a>
    </div>
%(stage)s
  </div>
</div>

<div class="wrap">
  <section id="columns">
    <h2>%(columns_h)s</h2>
    <p class="deck">%(columns_deck)s</p>
    %(columns_table)s%(columns2)s
  </section>

  <section id="pages">
    <h2>%(pages_h)s</h2>
    <p class="deck">%(pages_deck)s</p>
    %(pages_table)s
  </section>

  <section id="how">
    <h2>%(how_h)s</h2>
    <div class="steps">
%(steps)s
    </div>
  </section>

  <section id="detail">
    <h2>%(detail_h)s</h2>
    <div class="claim">
%(detail)s
    </div>
  </section>

  <section id="watch">
    <h2>%(watch_h)s</h2>
    <div class="claim">
%(watch)s
    </div>
  </section>

  <section id="faq">
    <h2>%(faq_h)s</h2>
    <div class="qa">
%(faq)s
    </div>
    <p class="aside">Related: %(related)s &middot; <a href="/site-guides">every site guide</a>. Whether you may collect from a site is between you and that site; see <a href="/is-it-legal-to-scrape-a-business-directory">what the law and the terms say</a>.</p>
  </section>

</div>

</main>''' % dict(
        site, tested=TESTED, chrome=CHROME, edge=EDGE, firefox=FIREFOX,
        columns_table=columns_table(site), columns2=columns2(site), stage=stage(site), pages_table=pages_table(site), steps=steps(site),
        detail=paras(site['detail']), watch=paras(site['watch']), faq=faq_html(site), related=related)


def build(site):
    path = os.path.join(ROOT, site['slug'] + '.html')
    s = open(path, encoding='utf8').read()
    title = html.escape(html.unescape(site['title']), quote=True)
    desc = html.escape(html.unescape(site['description']), quote=True)
    s, n1 = re.subn(r'<title>.*?</title>', lambda m: '<title>%s</title>' % title, s, count=1, flags=re.S)
    s, n2 = re.subn(r'(<meta name="description" content=")[^"]*(")', lambda m: m.group(1) + desc + m.group(2), s, count=1)
    s, n3 = re.subn(r'(<meta property="og:title" content=")[^"]*(")', lambda m: m.group(1) + title + m.group(2), s, count=1)
    s, n4 = re.subn(r'(<meta property="og:description" content=")[^"]*(")', lambda m: m.group(1) + desc + m.group(2), s, count=1)
    s, n5 = re.subn(r'(<script type="application/ld\+json">\n)\{\n  "@context": "https://schema.org",\n  "@type": "FAQPage".*?\n\}\n(</script>)',
                    lambda m: m.group(1) + faq_json(site) + '\n' + m.group(2), s, count=1, flags=re.S)
    s, n6 = re.subn(r'<main id="main">.*?</main>', lambda m: main_html(site), s, count=1, flags=re.S)
    assert (n1, n2, n3, n4, n5, n6) == (1, 1, 1, 1, 1, 1), (site['slug'], n1, n2, n3, n4, n5, n6)
    open(path, 'w', encoding='utf8').write(s)


if __name__ == '__main__':
    for site in SITES:
        build(site)
        print('wrote', site['slug'])
