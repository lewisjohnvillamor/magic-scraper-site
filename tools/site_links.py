#!/usr/bin/env python3
"""The links section above the footer of every public page.

    python3 tools/site_links.py

Search Console listed 60 of the site's pages as "discovered, not indexed":
Google knew them from the sitemap and had never fetched one. Google fetches
first what the site itself links to most, and most guides were linked from one
or two pages. This puts every guide, site guide, comparison and fix one link
from every page, in one block that is the same everywhere.

The block sits between <!-- site-links --> and <!-- /site-links -->, just
before the page's <footer>; running this again replaces it, so edit GROUPS
here, never the pages. A page's own entry is plain text rather than a link to
itself. Pages marked noindex (thanks, goodbye, redeem and the like) and the
sandbox, which has its own shop-style chrome, are left alone.
"""
import glob
import html
import os
import re

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')

GROUPS = [
    ('Get a list', [
        ('/lead-generation', 'Lead lists'),
        ('/business-directory-scraper', 'Business directories'),
        ('/list-of-businesses-in-an-area', 'Businesses in an area'),
        ('/chamber-of-commerce-directory-scraper', 'Chamber of commerce members'),
        ('/association-member-directory-scraper', 'Association members'),
        ('/trade-show-exhibitor-list', 'Trade show exhibitors'),
        ('/track-website-price-changes', 'Track price changes'),
        ('/scrape-list-of-urls', 'A list of URLs'),
        ('/copy-table-from-website-to-excel', 'A table into Excel'),
        ('/scrape-website-to-google-sheets', 'Into Google Sheets'),
        ('/drill-down', 'The page behind each row'),
        ('/scraped-data-webhook-node-php', 'To your server by webhook'),
    ]),
    ('Site guides', [
        ('/site-guides', 'All site guides'),
        ('/yellow-pages-scraper', 'Yellow Pages'),
        ('/amazon-search-results-scraper', 'Amazon search'),
        ('/shopify-store-scraper', 'Shopify stores'),
        ('/capterra-scraper', 'Capterra'),
        ('/eventbrite-scraper', 'Eventbrite'),
        ('/we-work-remotely-scraper', 'We Work Remotely'),
        ('/yahoo-finance-scraper', 'Yahoo Finance'),
        ('/coinmarketcap-scraper', 'CoinMarketCap'),
        ('/wikipedia-table-scraper', 'Wikipedia tables'),
        ('/reddit-scraper', 'Reddit'),
        ('/hacker-news-scraper', 'Hacker News'),
        ('/stack-overflow-scraper', 'Stack Overflow'),
        ('/dev-to-scraper', 'DEV'),
        ('/hugging-face-scraper', 'Hugging Face'),
        ('/pubmed-scraper', 'PubMed'),
        ('/arxiv-scraper', 'arXiv'),
        ('/steam-scraper', 'Steam'),
        ('/rotten-tomatoes-scraper', 'Rotten Tomatoes'),
        ('/supported-sites', 'Sites read by name'),
    ]),
    ('Compare', [
        ('/best-free-web-scraper-extensions', 'Best free scraper extensions'),
        ('/scraper-challenge', 'The scraper challenge'),
        ('/instant-data-scraper-alternative', 'vs Instant Data Scraper'),
        ('/data-miner-alternative', 'vs Data Miner'),
        ('/webscraper-io-alternative', 'vs Web Scraper (webscraper.io)'),
        ('/thunderbit-alternative', 'vs Thunderbit'),
        ('/ultimate-web-scraper-alternative', 'vs Ultimate Web Scraper'),
        ('/no-code-web-scraper-alternative', 'vs No Code Web Scraper'),
        ('/web-scraper-no-subscription', 'No subscription'),
        ('/web-scraper-extension-for-edge', 'For Microsoft Edge'),
        ('/web-scraper-extension-privacy', 'Is a scraper extension safe?'),
    ]),
    ('Fix a problem', [
        ('/scraper-not-working-on-this-site', 'It finds nothing'),
        ('/scraper-only-scrapes-first-page', 'Only the first page'),
        ('/scraper-stops-after-a-few-pages', 'Stops after a few pages'),
        ('/scraper-missing-data', 'Missing rows or columns'),
        ('/scraper-duplicate-rows', 'Duplicate rows'),
        ('/scraper-column-names-object-object', 'Odd column names'),
        ('/scraper-popup-keeps-closing', 'The popup keeps closing'),
        ('/web-scraper-blocked-captcha', 'Blocked or a captcha'),
        ('/is-it-legal-to-scrape-a-business-directory', 'Is it legal?'),
        ('/support', 'Support'),
    ]),
    ('Learn', [
        ('/docs/', 'Documentation'),
        ('/how-to-use-magic-scraper', 'How to use it'),
        ('/guides', 'All guides'),
        ('/demo/', 'Practice sandbox'),
        ('/changelog', 'Changelog'),
        ('/requests', 'Feature requests'),
        ('/scrape-websites-in-other-languages', 'Sites in other languages'),
        ('/web-scraper-deutsche-websites', 'Deutsch'),
        ('/web-scraper-sites-francais', 'Français'),
        ('/web-scraper-sitios-en-espanol', 'Español'),
        ('/scraper-japanese-websites', '日本語'),
        ('/desktop', 'Desktop app'),
        ('/ai-assistants', 'Use it from Claude or ChatGPT'),
        ('/docs/extension', 'Extension manual'),
        ('/docs/desktop', 'Desktop manual'),
        ('/docs/api', 'Desktop API'),
        ('/magic-snippers', 'Magic Snippers'),
        ('/services', 'Done for you'),
    ]),
]

START, END = '<!-- site-links -->', '<!-- /site-links -->'


def address(path):
    rel = os.path.relpath(path, ROOT).replace(os.sep, '/')
    name = rel[:-5]
    return '/' if name == 'index' else '/docs/' if name == 'docs/index' else '/' + name


def block(here):
    cols = []
    for title, links in GROUPS:
        items = []
        for href, label in links:
            if href.rstrip('/') == here.rstrip('/') and here != '/':
                items.append('<li><span aria-current="page">%s</span></li>' % html.escape(label))
            else:
                items.append('<li><a href="%s">%s</a></li>' % (href, html.escape(label)))
        cols.append('<div><p class="sl-h">%s</p><ul>%s</ul></div>' % (html.escape(title), ''.join(items)))
    return '%s<nav class="site-links" aria-label="More from Magic Scraper">%s</nav>%s' % (START, ''.join(cols), END)


def pages():
    for path in sorted(glob.glob(os.path.join(ROOT, '*.html')) + glob.glob(os.path.join(ROOT, 'docs', '*.html'))):
        s = open(path, encoding='utf8').read()
        if re.search(r'<meta name="robots" content="noindex', s):
            continue
        yield path, s


def main():
    known = {address(p) for p, _ in pages()} | {'/demo/'}
    missing = [h for _, links in GROUPS for h, _ in links if h not in known]
    assert not missing, 'GROUPS links to pages that do not exist: %s' % missing
    n = 0
    for path, s in pages():
        here = address(path)
        new = block(here)
        if START in s:
            s2 = re.sub(re.escape(START) + '.*?' + re.escape(END), lambda m: new, s, count=1, flags=re.S)
        else:
            at = s.rfind('<footer')
            assert at > 0, 'no <footer> in ' + path
            line = s.rfind('\n', 0, at) + 1
            indent = s[line:at] if not s[line:at].strip() else ''
            s2 = s[:at] + new + '\n' + indent + s[at:]
        if s2 != s:
            open(path, 'w', encoding='utf8').write(s2)
            n += 1
    print('site links written on %d pages' % n)
    unlinked = sorted(known - {h for _, links in GROUPS for h, _ in links} - {'/'})
    if unlinked:
        print('public pages not in the block (linked elsewhere):', ' '.join(unlinked))


if __name__ == '__main__':
    main()
