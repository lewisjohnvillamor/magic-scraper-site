"""The sandbox's smallest pages: five rows behind a Load more button, with a known right answer.

    python3 tools/synthetic_catalog.py

Writes two pages and the CSV a correct export of each gives:

    demo/synthetic_catalog.html        prices as bare figures under a "Price (EUR)" header
    demo/synthetic_catalog_euro.html   the same rows with a euro sign in every price cell

The page is a three-column inventory table that starts with two rows; a Load
more button adds two more, then one more, and then takes itself away. The five
rows are chosen for what goes wrong in an export:

    MS-01  a plain row
    MS-02  a comma inside the item name, and a price in the thousands written
           the European way (1.234,56)
    MS-03  an accented letter
    MS-04  a price of zero
    MS-05  the only row of the last batch, named so that a missing one shows

The expected CSV is the table as displayed, so it is written here from the same
rows and cannot drift from the page. The second page is noindex: it is the
first with a sign added, there for the one thing the sign changes.
"""
import csv, html, io, json, os

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'demo')
NAME = 'synthetic_catalog'
HEAD = ['SKU', 'Item', 'Price (EUR)']
BATCHES = [
    [('MS-01', 'Blue folder', '12,50'), ('MS-02', 'Tape, small', '1.234,56')],
    [('MS-03', 'Café cup', '9,00'), ('MS-04', 'Binder', '0,00')],
    [('MS-05', 'Final batch marker', '24,95')],
]


def batches(sign):
    return [[(sku, item, price + (' €' if sign else '')) for sku, item, price in b] for b in BATCHES]


def rows(sign):
    return [r for b in batches(sign) for r in b]


NUMBERS = ['12.50', '1234.56', '9.00', '0.00', '24.95']   # what the prices are, as numbers

TITLE = 'Load more table with European prices: a five-row export test'
DESC = ('Sandbox table of five rows behind a Load more button, with prices written 1.234,56, a comma in a name, '
        'an accent and a zero. The correct CSV is on the page to compare with.')
TITLE_EURO = 'The five-row export test, with a euro sign in each price'

CSS = '''
table.inv{border-collapse:collapse;width:100%;max-width:620px;font-size:16px}
table.inv caption{text-align:left;font-weight:700;font-size:18px;padding:0 0 8px}
table.inv th{text-align:left;padding:9px 12px;border-bottom:2px solid #17150f}
table.inv td{padding:9px 12px;border-bottom:1px solid #e0dbd0}
table.inv th:last-child,table.inv td:last-child{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}
#more{margin:16px 0 0;padding:10px 18px;font:inherit;font-weight:600;border:1px solid #17150f;border-radius:8px;background:#17150f;color:#fff;cursor:pointer}
#loaded{color:#5d574a;font-size:14px;margin:10px 0 0}
.practice-notes{max-width:780px;margin:44px 0 56px;padding:24px 28px;background:#fffefb;border:1px solid #e0dbd0;border-radius:12px;color:#2a2720;font-size:15.5px;line-height:1.6}
.practice-notes .kicker{font:600 11px/1 ui-monospace,monospace;letter-spacing:.12em;text-transform:uppercase;color:#b4491f;margin:0 0 10px}
.practice-notes h2{font-size:21px;margin:22px 0 6px}.practice-notes h2:first-of-type{margin-top:4px}.practice-notes p{margin:0 0 10px}
.practice-notes pre{background:#17150f;color:#f3efe6;padding:12px 14px;border-radius:8px;overflow:auto;font-size:13px;line-height:1.5}
.practice-notes code{font-size:.92em}.practice-notes .cta{margin-top:16px;font-weight:600}
.practice-notes ul{margin:0 0 10px;padding-left:20px}.practice-notes li{margin:0 0 4px}
'''

# The rows are not in the page's HTML: the script adds each batch, the first as the page opens.
SCRIPT = '''(function () {
  var batches = %s;
  var body = document.querySelector('#inventory tbody');
  var more = document.getElementById('more');
  var loaded = document.getElementById('loaded');
  var next = 0;
  function addBatch() {
    batches[next++].forEach(function (cells) {
      var tr = body.insertRow();
      cells.forEach(function (text) { tr.insertCell().textContent = text; });
    });
    loaded.textContent = body.rows.length + ' rows loaded';
    if (next >= batches.length) more.remove();
  }
  more.addEventListener('click', addBatch);
  addBatch();
})();'''


def expected_csv(sign):
    out = io.StringIO()
    w = csv.writer(out, lineterminator='\n')
    w.writerow(HEAD)
    w.writerows(rows(sign))
    return out.getvalue()


def page(sign):
    e = html.escape
    name = NAME + ('_euro' if sign else '')
    expected = expected_csv(sign)
    numbers = ''.join('<li><code>%s</code> &rarr; <code>%s</code></li>' % (e(r[2]), n) for r, n in zip(rows(sign), NUMBERS))
    if sign:
        intro = ('<p>This is the <a href="%s.html">five-row export test</a> with one thing changed: every price cell carries '
                 'a euro sign, <code>1.234,56 &euro;</code>, the way most shops in Europe print it. The rows, the batches '
                 'and the button are the same.</p>' % NAME)
        shows = 'as the page shows it, euro sign included,'
        excel = ('<p>The sign is what this page is for. A spreadsheet reads <code>12,50 &euro;</code> as text, and text does '
                 'not add up. From version 2.1.7, Magic Scraper&rsquo;s Excel file holds each of these prices as a number '
                 'with the euro sign in the cell&rsquo;s format, so the cell still reads <code>12.50 &euro;</code> and the '
                 'column sums to <code>1281.01</code>. Earlier versions keep the cell as text.</p>')
        other = 'The same table without the sign: <a href="%s.html">the five-row export test</a>.' % NAME
    else:
        intro = ('<p>Most of the sandbox is there to practise on. This page is there to check an export against. It is a '
                 'three-column inventory table that opens with two rows; <b>Load more</b> adds two, then one, and then the '
                 'button goes away. Each row is one that exports get wrong: a comma inside a name, an accented letter, a price '
                 'of zero, a price in the thousands written the European way, and a last row that arrives alone and is easy to '
                 'miss.</p>')
        shows = 'as the page shows it,'
        excel = ('<p>In Magic Scraper&rsquo;s Excel file the Price column holds those numbers, not text, so it adds up as '
                 'it is. The same table with a euro sign in every price cell is on '
                 '<a href="%s_euro.html">a second page</a>.</p>' % NAME)
        other = 'The same button on a longer list: <a href="reviews.html">customer reviews</a>.'
    notes = '''<aside class="practice-notes" id="practice-notes" aria-label="About this practice page"><p class="kicker">About this practice page</p>
<h2>%(h2)s</h2>
%(intro)s
<h2>How to do it</h2>
<p>Open Magic Scraper on this page, go to <b>Crawl</b> and press <b>Start</b>. It finds the Load more button,
presses it until there is nothing left to load, and keeps each row once. Then press <b>Export CSV</b>, or the
arrow beside it for Excel.</p>
<h2>What you should get</h2>
<p>Five rows and three columns, every SKU once. The CSV holds the table %(shows)s with the
name that contains a comma inside quotes (<a href="%(name)s-expected.csv" download>download this as a file</a>):</p>
<pre>%(expected)s</pre>
<p>Read as numbers, the prices are these, and the column adds up to <code>1281.01</code>:</p>
<ul>%(numbers)s</ul>
<p>If a tool gives you <code>1.23456</code> for the second row, or four rows, or <code>Tape</code> and
<code>small</code> in two columns, it has failed the case this page is here for.</p>
%(excel)s
<p class="cta">Try it yourself: <a href="../">get Magic Scraper free</a> and open it on this page. %(other)s</p></aside>''' % dict(
        name=name, expected=e(expected.rstrip('\n')), numbers=numbers, intro=intro, shows=shows, excel=excel, other=other,
        h2='The same five rows, with the sign' if sign else 'Five rows with a known right answer')
    body = ('<p class="crumbs"><a href="index.html">Sandbox</a> / Export test</p>'
            '<div class="head"><h1>%s</h1><p>Five rows in three batches. Prices in euros, written the European way%s.</p></div>'
            % (('Load more table with a euro sign in each price', ', with the sign') if sign else ('Load more table with European prices', '')) +
            '<table class="inv" id="inventory"><caption>Inventory</caption>'
            '<thead><tr>' + ''.join('<th scope="col">%s</th>' % e(h) for h in HEAD) + '</tr></thead><tbody></tbody></table>'
            '<button id="more" type="button">Load more</button>'
            '<p id="loaded" role="status"></p>'
            '<script>' + SCRIPT % json.dumps(batches(sign), ensure_ascii=False) + '</script>'
            '<!-- practice-notes -->' + notes + '<!-- /practice-notes -->')
    title = TITLE_EURO if sign else TITLE
    if sign:      # the first page with a sign added: kept out of the index
        meta = '<meta name="robots" content="noindex, follow">'
    else:
        meta = f'''<meta name="description" content="{e(DESC)}"><link rel="canonical" href="https://magicscraper.app/demo/{NAME}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Magic Scraper">
<meta property="og:url" content="https://magicscraper.app/demo/{NAME}">
<meta property="og:title" content="{e(TITLE)}">
<meta property="og:description" content="{e(DESC)}">
<meta property="og:image" content="https://magicscraper.app/assets/screenshot.png">
<meta name="twitter:card" content="summary_large_image">'''
    return f'''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>{e(title)}</title>{meta}<link rel="icon" href="../assets/icon.png">
<link rel="stylesheet" href="store.css"><style>{CSS}</style></head><body><div class="sandbox"><div class="shell"><span class="tag">Sandbox</span><b>Practice site for Magic Scraper.</b> Five rows behind a Load more button, with the correct export shown below. <a href="index.html">All sandbox pages</a> &middot; <a href="../index.html"><b>Get Magic Scraper free</b></a> &middot; <a href="../privacy.html">Privacy</a></div></div>
<header class="site"><div class="shell bar"><a class="brand" href="../" title="Magic Scraper home">Magic <b>Scraper</b> <span>Sandbox</span></a><nav><a href="catalogue.html">Catalogue</a><a href="table.html">Trade list</a><a href="reviews.html">Reviews</a><a href="{name}.html" aria-current="page">Export test</a></nav></div></header>
<div class="shell">{body}</div></body></html>
'''


if __name__ == '__main__':
    for sign in (False, True):
        name = NAME + ('_euro' if sign else '')
        open(os.path.join(ROOT, name + '.html'), 'w', encoding='utf-8').write(page(sign))
        open(os.path.join(ROOT, name + '-expected.csv'), 'w', encoding='utf-8', newline='').write(expected_csv(sign))
        print('wrote demo/%s.html and demo/%s-expected.csv' % (name, name))
