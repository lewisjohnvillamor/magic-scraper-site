"""The sandbox's category tree: a directory you have to go down to reach.

    python3 tools/tree_demo.py

demo/categories.html is the top of a business directory laid out the way
real ones are (LocateFaith, Yelp-style directories): categories, then
subcategories, sometimes specialties under those, and only at the bottom the
businesses themselves, a page of six at a time. The depth is not the same
everywhere, which is the point:

  Home Services > General Contractors > Kitchen Remodel   (three levels)
  Home Services > Plumbing                                 (two)
  Bicycles                                                 (one)

and the bottom pages carry what makes a naive "follow every link" wander off:
cards for each state the listings are in (deeper addresses, same businesses
again), related-category chips (sideways), the breadcrumb (upwards), and a
Next link. A business is listed under several specialties, so going down the
tree meets it more than once.

Everything is invented. Pages under the top one carry noindex.
"""
import html, json, os

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'demo')
PER_PAGE = 6
STATES = ['Texas', 'Ohio', 'Oregon']
TOWNS = {'Texas': ['Austin', 'Waco', 'Tyler'], 'Ohio': ['Dayton', 'Akron', 'Toledo'], 'Oregon': ['Salem', 'Eugene', 'Bend']}

# (slug, name, children or listing keys)
TREE = [
    ('home-services', 'Home Services', [
        ('general-contractors', 'General Contractors', [
            ('kitchen-remodel', 'Kitchen Remodel', 'contractor:0-7'),
            ('bathroom-remodel', 'Bathroom Remodel', 'contractor:2-6'),
            ('new-home-construction', 'New Home Construction', 'contractor:5-9'),
        ]),
        ('plumbing', 'Plumbing', 'plumber:0-7'),
        ('electricians', 'Electricians', 'electrician:0-4,plumber:7'),
        ('landscaping', 'Landscaping', 'landscaper:0-4'),
    ]),
    ('professional-services', 'Professional Services', [
        ('accountants', 'Accountants', 'accountant:0-4'),
        ('lawyers', 'Lawyers', [
            ('family-law', 'Family Law', 'lawyer:0-2'),
            ('estate-planning', 'Estate Planning', 'lawyer:1-3'),
        ]),
    ]),
    ('health-and-medical', 'Health & Medical', [
        ('dentists', 'Dentists', 'dentist:0-3'),
        ('counselors', 'Counselors', 'counselor:0-2'),
    ]),
    ('food', 'Food', [
        ('bakeries', 'Bakeries', 'baker:0-2'),
        ('caterers', 'Caterers', 'caterer:0-1,baker:2'),
    ]),
    ('bicycles', 'Bicycles', 'bikes:0'),
]

FIRST = ['Grace', 'Cornerstone', 'Shepherd', 'Harvest', 'Bethel', 'Lighthouse', 'Mustard Seed', 'Covenant',
         'Hope Street', 'Living Water', 'Morning Star', 'New Song', 'Good Ground', 'Rock Creek', 'Faithful']
KINDS = {
    'contractor': ('Builders', 10), 'plumber': ('Plumbing', 8), 'electrician': ('Electric', 5),
    'landscaper': ('Lawn & Garden', 5), 'accountant': ('Accounting', 5), 'lawyer': ('Law Office', 4),
    'dentist': ('Family Dental', 4), 'counselor': ('Counseling', 3), 'baker': ('Bakery', 3),
    'caterer': ('Catering', 2), 'bikes': ('Bike Shop', 1),
}

BIZ = {}            # key -> business
for k, (suffix, n) in KINDS.items():
    for i in range(n):
        seq = len(BIZ)
        first = FIRST[(seq * 7 + i) % len(FIRST)]
        name = f'{first} {suffix}' + (f' {i + 1}' if any(b['name'] == f'{first} {suffix}' for b in BIZ.values()) else '')
        state = STATES[seq % 3]
        town = TOWNS[state][(seq // 3) % 3]
        slug = name.lower().replace('&', 'and').replace(' ', '-')
        BIZ[f'{k}:{i}'] = {
            'key': f'{k}:{i}', 'name': name, 'slug': slug, 'state': state, 'town': town,
            'phone': f'(555) 01{seq:02d}-{2000 + seq * 37 % 7000:04d}',
            'email': f'hello@{slug.replace("-", "")}.example',
            'rating': f'{4 + (seq * 3 % 10) / 10:.1f}', 'reviews': 3 + seq * 5 % 40,
            'paths': [],
        }


def keys_of(spec):
    out = []
    for part in spec.split(','):
        kind, rng = part.split(':')
        a, _, b = rng.partition('-')
        for i in range(int(a), int(b or a) + 1):
            out.append(f'{kind}:{i}')
    return out


def esc(s):
    return html.escape(str(s), quote=True)


CSS = '''
.cards{display:grid;grid-template-columns:repeat(3,1fr);gap:14px;margin:0 0 28px}
.cards a.card{display:block;border:2px solid #2a4fa8;border-radius:8px;padding:16px 18px;text-decoration:none;color:#17150f;background:#f4f7ff}
.cards a.card b{display:block;font-size:17px}.cards a.card span{color:#5d574a;font-size:14px}
.listings{display:grid;grid-template-columns:repeat(3,1fr);gap:14px;margin:0 0 18px}
.listing{border:1px solid #e0dbd0;border-radius:10px;padding:14px 16px;background:#fffefb}
.listing h3{margin:0 0 4px;font-size:17px}.listing p{margin:2px 0;color:#5d574a;font-size:14px}
.geo{display:flex;flex-wrap:wrap;gap:8px;margin:6px 0 24px}.geo a{border:1px solid #e0dbd0;border-radius:8px;padding:8px 12px;text-decoration:none}
.chips{display:flex;flex-wrap:wrap;gap:8px}.chips a{background:#efece4;border-radius:14px;padding:6px 12px;text-decoration:none;font-size:14px}
.pager{display:flex;gap:10px;align-items:center;margin:8px 0 26px}.pager a,.pager span{padding:6px 10px}
dl.profile{display:grid;grid-template-columns:160px 1fr;gap:8px 16px}dl.profile dt{color:#6b6556}dl.profile dd{margin:0}
footer.dir{margin:40px 0 30px;padding-top:16px;border-top:1px solid #e0dbd0;font-size:14px;color:#6b6556}footer.dir a{margin-right:14px}
@media (max-width:760px){.cards,.listings{grid-template-columns:1fr}}
'''


def shell(title, body, desc='', noindex=True, canonical=''):
    meta = (f'<meta name="description" content="{esc(desc)}">' if desc else '') + \
           ('<meta name="robots" content="noindex, follow">' if noindex else '') + \
           (f'<link rel="canonical" href="https://magicscraper.app/demo/{canonical}">' if canonical else '')
    return f'''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>{esc(title)}</title>{meta}
<link rel="stylesheet" href="/demo/store.css"><style>{CSS}</style></head><body><div class="sandbox"><div class="shell"><span class="tag">Sandbox</span><b>Practice site for Magic Scraper.</b> A business directory you have to go down through: categories, subcategories, specialties, then the businesses. <a href="/demo/">All sandbox pages</a> &middot; <a href="/"><b>Get Magic Scraper free</b></a></div></div>
<header class="site"><div class="shell bar"><a class="brand" href="/" title="Magic Scraper home">Magic <b>Scraper</b> <span>Sandbox</span></a><nav><a href="/demo/categories">Categories</a><a href="/demo/directory">Directory</a><a href="/demo/catalogue">Catalogue</a><a href="/demo/">Sandbox</a></nav></div></header>
<div class="shell">{body}<footer class="dir"><a href="/demo/categories">All categories</a><a href="/privacy">Privacy</a><a href="/terms">Terms</a><a href="/support">Contact</a></footer></div></body></html>'''


def write(rel, text):
    path = os.path.join(ROOT, rel)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    open(path, 'w', encoding='utf-8').write(text)


def crumbs(trail):
    parts = ['<a href="/demo/categories">Categories</a>'] + \
            [f'<a href="{u}">{esc(n)}</a>' for n, u in trail[:-1]] + [esc(trail[-1][0])] if trail else ['Categories']
    return '<p class="crumbs">' + ' / '.join(parts) + '</p>'


def listing_card(b):
    return (f'<article class="listing"><h3><a href="/demo/listing/{b["slug"]}">{esc(b["name"])}</a></h3>'
            f'<p class="where">{esc(b["town"])}, {esc(b["state"])}</p><p class="stars">★ {b["rating"]} ({b["reviews"]})</p></article>')


def leaf_pages(url, trail, keys, siblings, sub=''):
    """A bottom page: its businesses, six at a time, with state cards and related chips."""
    bizs = [BIZ[k] for k in keys]
    pages = max(1, -(-len(bizs) // PER_PAGE))
    name = trail[-1][0]
    for p in range(1, pages + 1):
        chunk = bizs[(p - 1) * PER_PAGE:p * PER_PAGE]
        here = url if p == 1 else f'{url}/page-{p}'
        pager = ''
        if pages > 1:
            pager = '<nav class="pager" aria-label="Pages">' + \
                (f'<a href="{url if p == 2 else url + "/page-" + str(p - 1)}">‹ Previous</a>' if p > 1 else '') + \
                f'<span>Page {p} of {pages}</span>' + \
                (f'<a class="next" href="{url}/page-{p + 1}">Next ›</a>' if p < pages else '') + '</nav>'
        geo = ''
        if not sub:
            states = sorted({b['state'] for b in bizs})
            geo = '<h2>By state</h2><div class="geo">' + ''.join(
                f'<a href="{url}/{s.lower()}">{s} <span>({sum(1 for b in bizs if b["state"] == s)})</span></a>' for s in states) + '</div>'
        chips = ''
        if siblings:
            chips = '<h2>Related categories</h2><div class="chips">' + ''.join(
                f'<a href="{u}">{esc(n)}</a>' for n, u in siblings) + '</div>'
        title = f'{name}{" in " + sub if sub else ""}'
        body = (crumbs(trail + ([(sub, here)] if sub else [])) +
                f'<div class="head"><h1>{esc(title)}</h1><p>{len(bizs)} listing{"s" if len(bizs) != 1 else ""}</p></div>' +
                geo + f'<h2>Listings ({len(bizs)})</h2><div class="listings">' + ''.join(listing_card(b) for b in chunk) + '</div>' +
                pager + chips)
        write(here.replace('/demo/', '', 1) + '.html',
              shell(f'{title}, page {p} | Category tree practice' if p > 1 else f'{title} | Category tree practice', body))
    if not sub:
        for b in bizs:
            b['paths'].append([n for n, _ in trail])
        for s in sorted({b['state'] for b in bizs}):
            leaf_pages(f'{url}/{s.lower()}', trail, [b['key'] for b in bizs if b['state'] == s], siblings, sub=s)


def count(node):
    kids = node[2]
    if isinstance(kids, str):
        return set(keys_of(kids))
    out = set()
    for k in kids:
        out |= count(k)
    return out


def walk(nodes, parent_url, trail):
    for slug, name, kids in nodes:
        url = f'{parent_url}/{slug}'
        t = trail + [(name, url)]
        sibs = [(n, f'{parent_url}/{s}') for s, n, _ in nodes if s != slug][:6]
        if isinstance(kids, str):
            leaf_pages(url, t, keys_of(kids), sibs)
            continue
        cards = '<div class="cards">' + ''.join(
            f'<a class="card" href="{url}/{s}"><b>{esc(n)}</b><span>{len(count((s, n, k)))} listings</span></a>'
            for s, n, k in kids) + '</div>'
        chips = '<h2>Related categories</h2><div class="chips">' + ''.join(f'<a href="{u}">{esc(n)}</a>' for n, u in sibs) + '</div>' if sibs else ''
        body = (crumbs(t) + f'<div class="head"><h1>{esc(name)}</h1><p>{len(kids)} subcategories</p></div>' +
                '<h2>Subcategories</h2>' + cards + chips)
        write(url.replace('/demo/', '', 1) + '.html', shell(f'{name} | Category tree practice', body))
        walk(kids, url, t)


walk(TREE, '/demo/categories', [])

# the top
cards = '<div class="cards">' + ''.join(
    f'<a class="card" href="/demo/categories/{s}"><b>{esc(n)}</b><span>{len(count((s, n, k)))} listings</span></a>' for s, n, k in TREE) + '</div>'
unique = [b for b in BIZ.values() if b['paths']]
listed = sum(len(b['paths']) for b in unique)
body = ('<p class="crumbs"><a href="/demo/">Sandbox</a> / Categories</p>'
        '<div class="head"><h1>All categories</h1><p>A business directory, three levels deep in places</p></div>' + cards)
NOTES = f'''<aside class="practice-notes" id="practice-notes" style="max-width:780px;margin:40px 0 50px;padding:22px 26px;background:#fffefb;border:1px solid #e0dbd0;border-radius:12px">
<p style="font:600 11px/1 ui-monospace,monospace;letter-spacing:.12em;text-transform:uppercase;color:#b4491f">About this practice page</p>
<h2>Every business in a category tree</h2>
<p>The businesses are not on this page, or on the next one. Each category opens on its subcategories; some of those open on
specialties; only the bottom pages list businesses, six at a time with a Next link. Bicycles is the bottom already.</p>
<p>The bottom pages also link to the same businesses again by state, and sideways to related categories. A business can
be listed under several specialties.</p>
<p><b>The answer:</b> {len(unique)} businesses, listed {listed} times across 14 bottom categories. Each has a profile page with
its phone, email and address.</p>
<p><b>With Magic Scraper 2.1.11 or later:</b> open this page, open the panel, and press <i>Go down every category</i> (or tick
<i>Category tree</i> on the Crawl tab). Tick drill-down as well to read each business's profile page.</p>
</aside>'''
write('categories.html', shell('Category tree scraping: every business in a directory | Magic Scraper sandbox', body + NOTES,
      desc='Practise scraping a business directory laid out as a category tree: categories, subcategories and specialties, '
           'with the businesses only on the bottom pages, paged, and listed more than once.',
      noindex=False, canonical='categories'))

# profile pages
for b in unique:
    first = b['paths'][0]
    ld = {'@context': 'https://schema.org', '@type': 'LocalBusiness', 'name': b['name'], 'telephone': b['phone'], 'email': b['email'],
          'address': {'@type': 'PostalAddress', 'addressLocality': b['town'], 'addressRegion': b['state'], 'addressCountry': 'US'},
          'aggregateRating': {'@type': 'AggregateRating', 'ratingValue': b['rating'], 'reviewCount': b['reviews']}}
    body = (f'<p class="crumbs"><a href="/demo/categories">Categories</a> / {" / ".join(esc(p) for p in first)}</p>'
            f'<div class="head"><h1>{esc(b["name"])}</h1><p>{esc(first[-1])} in {esc(b["town"])}, {esc(b["state"])}</p></div>'
            f'<dl class="profile"><dt>Phone</dt><dd>{b["phone"]}</dd><dt>Email</dt><dd><a href="mailto:{b["email"]}">{b["email"]}</a></dd>'
            f'<dt>Address</dt><dd>{esc(b["town"])}, {esc(b["state"])}</dd><dt>Rating</dt><dd>{b["rating"]} from {b["reviews"]} reviews</dd>'
            f'<dt>Listed under</dt><dd>{"; ".join(" › ".join(p) for p in b["paths"])}</dd></dl>'
            f'<script type="application/ld+json">{json.dumps(ld)}</script>')
    write(f'listing/{b["slug"]}.html', shell(f'{b["name"]} | Category tree practice', body))

truth = {'businesses': len(unique), 'listed': listed,
         'by_business': {b['slug']: [' › '.join(p) for p in b['paths']] for b in unique}}
write('categories-answer.json', json.dumps(truth, indent=1))
print(f'written: categories tree, {len(unique)} businesses listed {listed} times')
