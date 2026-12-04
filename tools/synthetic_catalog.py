"""The sandbox's smallest page: five rows behind a Load more button, with a known right answer.

    python3 tools/synthetic_catalog.py

Writes demo/synthetic_catalog.html and demo/synthetic_catalog-expected.csv.

The page is a three-column inventory table that starts with two rows; a Load
more button adds two more, then one more, and then takes itself away. The five
rows are chosen for what goes wrong in an export:

    MS-01  a plain row
    MS-02  a comma inside the item name, and a price in the thousands written
           the European way (1.234,56)
    MS-03  an accented letter
    MS-04  a price of zero
    MS-05  the only row of the last batch, named so that a missing one shows

Prices carry a real euro sign. The expected CSV is the table as displayed, so
it is written here from the same rows and cannot drift from the page.
"""
import csv, html, io, json, os

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'demo')
NAME = 'synthetic_catalog'
HEAD = ['SKU', 'Item', 'Price (EUR)']
BATCHES = [
    [('MS-01', 'Blue folder', '12,50 €'), ('MS-02', 'Tape, small', '1.234,56 €')],
    [('MS-03', 'Café cup', '9,00 €'), ('MS-04', 'Binder', '0,00 €')],
    [('MS-05', 'Final batch marker', '24,95 €')],
]
ROWS = [r for b in BATCHES for r in b]
NUMBERS = ['12.50', '1234.56', '9.00', '0.00', '24.95']   # what the prices are, as numbers

TITLE = 'Load more table with euro prices: a five-row export test'
DESC = ('Sandbox table of five rows behind a Load more button, with euro prices written 1.234,56 €, a comma in a name, '
        'an accent and a zero. The correct CSV is on the page to compare with.')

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


def expected_csv():
    out = io.StringIO()
    w = csv.writer(out, lineterminator='\n')
    w.writerow(HEAD)
    w.writerows(ROWS)
    return out.getvalue()


def page():
    e = html.escape
    expected = expected_csv()
    numbers = ''.join('<li><code>%s</code> &rarr; <code>%s</code></li>' % (e(r[2]), n) for r, n in zip(ROWS, NUMBERS))
    notes = '''<aside class="practice-notes" id="practice-notes" aria-label="About this practice page"><p class="kicker">About this practice page</p>
<h2>Five rows with a known right answer</h2>
<p>Most of the sandbox is there to practise on. This page is there to check an export against. It is a
three-column inventory table that opens with two rows; <b>Load more</b> adds two, then one, and then the
button goes away. Each row is one that exports get wrong: a comma inside a name, an accented letter, a price
of zero, a price in the thousands written the European way, and a last row that arrives alone and is easy to
miss.</p>
<h2>How to do it</h2>
<p>Open Magic Scraper on this page, go to <b>Crawl</b> and press <b>Start</b>. It finds the Load more button,
presses it until there is nothing left to load, and keeps each row once. Then press <b>Export CSV</b>, or the
arrow beside it for Excel.</p>
<h2>What you should get</h2>
<p>Five rows and three columns. The CSV holds the table as the page shows it, euro sign included, with the
name that contains a comma inside quotes (<a href="%(name)s-expected.csv" download>download this as a file</a>):</p>
<pre>%(expected)s</pre>
<p>Read as numbers, the prices are these, and the column adds up to <code>1281.01</code>:</p>
<ul>%(numbers)s</ul>
<p>If a tool gives you <code>1.23456</code> for the second row, or four rows, or <code>Tape</code> and
<code>small</code> in two columns, it has failed the case this page is here for.</p>
<p>The Excel file from Magic Scraper holds the same five rows. A price that carries a currency sign is kept
there as the page wrote it, so today those cells are text; the same table with no sign in the cells comes
through as numbers.</p>
<p class="cta">Try it yourself: <a href="../">get Magic Scraper free</a> and open it on this page. The same
button on a longer list: <a href="reviews.html">customer reviews</a>.</p></aside>''' % dict(
        name=NAME, expected=e(expected.rstrip('\n')), numbers=numbers)
    body = ('<p class="crumbs"><a href="index.html">Sandbox</a> / Export test</p>'
            '<div class="head"><h1>Load more table with euro prices</h1><p>Five rows in three batches. Prices in euros, written the European way.</p></div>'
            '<table class="inv" id="inventory"><caption>Inventory</caption>'
            '<thead><tr>' + ''.join('<th scope="col">%s</th>' % e(h) for h in HEAD) + '</tr></thead><tbody></tbody></table>'
            '<button id="more" type="button">Load more</button>'
            '<p id="loaded" role="status"></p>'
            '<script>' + SCRIPT % json.dumps(BATCHES, ensure_ascii=False) + '</script>'
            '<!-- practice-notes -->' + notes + '<!-- /practice-notes -->')
    return f'''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>{e(TITLE)}</title><meta name="description" content="{e(DESC)}"><link rel="canonical" href="https://magicscraper.app/demo/{NAME}"><link rel="icon" href="../assets/icon.png">
<link rel="stylesheet" href="store.css">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Magic Scraper">
<meta property="og:url" content="https://magicscraper.app/demo/{NAME}">
<meta property="og:title" content="{e(TITLE)}">
<meta property="og:description" content="{e(DESC)}">
<meta property="og:image" content="https://magicscraper.app/assets/screenshot.png">
<meta name="twitter:card" content="summary_large_image"><style>{CSS}</style></head><body><div class="sandbox"><div class="shell"><span class="tag">Sandbox</span><b>Practice site for Magic Scraper.</b> Five rows behind a Load more button, with the correct export shown below. <a href="index.html">All sandbox pages</a> &middot; <a href="../index.html"><b>Get Magic Scraper free</b></a> &middot; <a href="../privacy.html">Privacy</a></div></div>
<header class="site"><div class="shell bar"><a class="brand" href="../" title="Magic Scraper home">Magic <b>Scraper</b> <span>Sandbox</span></a><nav><a href="catalogue.html">Catalogue</a><a href="table.html">Trade list</a><a href="reviews.html">Reviews</a><a href="{NAME}.html" aria-current="page">Export test</a></nav></div></header>
<div class="shell">{body}</div></body></html>
'''


if __name__ == '__main__':
    open(os.path.join(ROOT, NAME + '.html'), 'w', encoding='utf-8').write(page())
    open(os.path.join(ROOT, NAME + '-expected.csv'), 'w', encoding='utf-8', newline='').write(expected_csv())
    print('wrote demo/%s.html and demo/%s-expected.csv' % (NAME, NAME))
