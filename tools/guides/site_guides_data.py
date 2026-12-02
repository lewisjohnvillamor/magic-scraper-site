"""What each of the thirteen tested sites gave, and the guide written from it.

Every figure, column name and example value here was read by the extension
(2.1.5) on the live site on 2 December 2026. The clips on the pages are from
the first run, on 4 November 2026.

Column tuples: (name as the extension gives it, what it holds, value from the run).
Page tuples:   (what the page is, its address, what was read, a note).
"""

TESTED = '2 December 2026'

SITES = []

# --------------------------------------------------------------------------
SITES.append(dict(
    slug='yellow-pages-scraper', clip='yellowpages',
    clip_label='Magic Scraper reading plumbers in Austin on Yellow Pages',
    title='Yellow Pages scraper: business names, phones and addresses to Excel, free',
    description='Scrape Yellow Pages search results to Excel or CSV, free. Tested 2 December 2026: 30 businesses a page with phone, address, hours and rating; 90 over 3 pages in 38 seconds.',
    h1='Scrape <i>Yellow Pages</i> into a lead list.',
    standfirst='Search Yellow Pages for a trade and a town, click the icon, and each business is a row: name, phone, street, city, state, ZIP, opening hours, rating and review count. Start crawling follows Next through the result pages.',
    caption='Clip recorded 4 November 2026 on <a href="https://www.yellowpages.com/search?search_terms=plumber&amp;geo_location_terms=Austin%2C+TX" rel="nofollow noopener" target="_blank">plumbers in Austin, TX</a>. Run again 2 December 2026 with version 2.1.5: <b>30 rows and 11 columns</b> on the first page, <b>90 rows over 3 pages</b> in 38 seconds.',
    columns_h='The eleven columns of a Yellow Pages search',
    columns_deck='The names are the extension&rsquo;s own. The values are from the Austin plumbers run; where a column was not filled on every row, the count says so.',
    columns=[
        ('Name', 'The business name', 'Clarke Kent Plumbing'),
        ('Link', 'The listing&rsquo;s own page on Yellow Pages', 'yellowpages.com/austin-tx/mip/clarke-kent-plumbing-10674347'),
        ('Phone', 'The number shown on the result', '(512) 766-0970'),
        ('Street', 'Street address. Businesses that only list a service area have none', '1408 W Ben White Blvd (23 of 30 rows)'),
        ('City', 'Town', 'Austin'),
        ('Region', 'State, as two letters', 'TX'),
        ('Postal Code', 'ZIP code', '78704'),
        ('Country', 'The same on every row of a US search', 'US'),
        ('Opening Hours', 'Days and times in short form', 'Mo-Fr 09:00-17:00 (24 of 30 rows)'),
        ('Rating', 'The Yellow Pages star rating, as a number', '2.87 (12 of 30 rows)'),
        ('Reviews', 'How many reviews the rating is from', '15 (12 of 30 rows)'),
    ],
    pages_h='The searches we ran',
    pages_deck='Two trades in two cities. The columns were the same on both; how many rows have a street, hours or a rating depends on what the businesses told Yellow Pages.',
    pages=[
        ('Plumbers in Austin, TX', 'https://www.yellowpages.com/search?search_terms=plumber&geo_location_terms=Austin%2C+TX', '30 rows, 11 columns; 90 rows over 3 pages', 'Seven of thirty had no street: plumbers who list a service area instead.'),
        ('Dentists in Chicago, IL', 'https://www.yellowpages.com/search?search_terms=dentist&geo_location_terms=Chicago%2C+IL', '30 rows, 11 columns', 'Every row had a street; 25 had hours and 18 a rating.'),
    ],
    how_h='From a search to a spreadsheet',
    steps=[
        ('Search as you normally would', 'A trade and a town on yellowpages.com. Thirty results come back on each page.'),
        ('Click the Magic Scraper icon', 'The thirty businesses are found and the columns named. The status line says it found a Next button.'),
        ('Press Start crawling', 'It clicks Next for you. We set a limit of three pages and it read 90 businesses in 38 seconds; leave the limit off and it goes to the last page.'),
        ('Drop what you don&rsquo;t need, then export', 'Click the <b>Country</b> header to leave that column out, since it says US on every row. Then CSV, Excel, JSON, or paste into a new Google Sheet.'),
    ],
    detail_h='What a listing&rsquo;s own page adds',
    detail=[
        'The results page has no description, no services and no payment methods. Those are on each listing&rsquo;s page, and drill-down opens every row&rsquo;s link and adds what it finds there as more columns.',
        'On the first listing in our run, ARS Rescue Rooter, it found 35 fields. The useful ones: <b>General Info</b> (the business&rsquo;s description), <b>Services/Products</b>, <b>Brands</b>, <b>Payment method</b> (Visa, Amex, Master Card), <b>Categories</b>, the full opening hours (Mon - Sun: Open 24 Hours), the logo and photo addresses, and the rating with its review count (3.5 from 113).',
        'There was no email address among them. Yellow Pages does not print one on the listing we opened, so don&rsquo;t expect an email column from this site.',
        'Free runs drill-down on three rows, which is enough to see which of those fields you want before buying Pro for the rest.',
    ],
    watch_h='What to know about Yellow Pages data',
    watch=[
        '<b>Blank cells are Yellow Pages&rsquo; blanks.</b> In Austin, 18 of 30 plumbers had no rating and 7 had no street. Those businesses have no reviews or list a service area; nothing was missed.',
        '<b>Hours come in short form.</b> &ldquo;Mo-Fr 09:00-17:00&rdquo; and &ldquo;Mo-Su&rdquo; are how the page states them to search engines, which is what the extension reads. The spelled-out hours are on the listing&rsquo;s own page.',
        '<b>The same business can appear in two searches.</b> If you run plumbers and then drain cleaning, expect overlap. With Pro, <a href="/lead-generation">Compare with a file</a> marks the rows you don&rsquo;t already have.',
        '<b>If a &ldquo;verify you&rsquo;re human&rdquo; page appears,</b> the run stops and hands you the tab. Magic Scraper never tries to get past one.',
    ],
    faq_h='Questions about scraping Yellow Pages',
    faq=[
        ('Does it get email addresses from Yellow Pages?', 'No. The results page has no emails, and the listing page we opened had none among its 35 fields. You get phone, address, hours and rating from the results, and the description, services and payment methods from each listing with drill-down.'),
        ('How many businesses can it collect in one go?', 'Thirty a page, for as many pages as the search has. We stopped at three pages (90 businesses, 38 seconds) because we set that limit. Crawling pages is free and has no cap.'),
        ('Why do some rows have no address?', 'Because Yellow Pages shows none for them. Trades that travel to the customer often list a service area and not a street: 7 of our 30 Austin plumbers did.'),
        ('Can I keep only the businesses I don&rsquo;t already have?', 'Yes, with Pro: Compare with a file takes your CRM export or last month&rsquo;s list and marks the new rows.'),
    ],
    related=[('business-directory-scraper', 'Business directories'), ('chamber-of-commerce-directory-scraper', 'Chamber of commerce lists'), ('lead-generation', 'Lead lists')],
))

# --------------------------------------------------------------------------
SITES.append(dict(
    slug='coinmarketcap-scraper', clip='coinmarketcap',
    clip_label='Magic Scraper reading the CoinMarketCap front page',
    title='CoinMarketCap scraper: coin prices and market caps to Excel, free',
    description='Scrape CoinMarketCap to Excel or CSV, free. Tested 2 December 2026: 100 coins a page with price, 1h, 24h and 7d change, market cap, volume and supply; 300 over 3 pages. Scroll first: here is why.',
    h1='Scrape <i>CoinMarketCap</i> into a spreadsheet.',
    standfirst='Open the ranking, scroll to the bottom once, click the icon, and each coin is a row: rank, name, price, the 1-hour, 24-hour and 7-day change, market cap, volume and circulating supply. Start crawling follows Next page.',
    caption='Clip recorded 4 November 2026 on <a href="https://coinmarketcap.com/" rel="nofollow noopener" target="_blank">the front page</a>. Run again 2 December 2026 with version 2.1.5: <b>100 rows and 14 columns</b> on the first page, <b>300 rows over 3 pages</b> in 8 seconds.',
    columns_h='The fourteen columns of the ranking',
    columns_deck='The names are CoinMarketCap&rsquo;s own table headers. The values are Bitcoin&rsquo;s row as it stood when we ran it.',
    columns=[
        ('#', 'Rank by market cap', '1'),
        ('Name', 'Coin name, ticker and the word Buy, run together as the page prints them', 'BitcoinBTCBuy'),
        ('Name Link', 'The coin&rsquo;s own page', 'coinmarketcap.com/currencies/bitcoin/'),
        ('Name Image', 'The coin&rsquo;s logo address', 's2.coinmarketcap.com/static/img/coins/64x64/1.gif'),
        ('Price', 'Price in US dollars', '$59,794.81'),
        ('1h %', 'Change in the last hour', '0.04%'),
        ('24h %', 'Change in the last day', '1.24%'),
        ('7d %', 'Change in the last week', '1.14%'),
        ('Market Cap', 'Shortened, as shown', '$1.2T'),
        ('Volume(24h)', 'Traded in the last day', '$26.84B'),
        ('Volume(24h) Link', 'The coin&rsquo;s markets page', 'coinmarketcap.com/currencies/bitcoin/#markets'),
        ('Circulating Supply', 'Coins in circulation, with the ticker', '20.11M BTC'),
        ('Sentiment', 'CoinMarketCap&rsquo;s own label', 'Neutral'),
        ('7d Price%', 'The address of the little 7-day chart image', 's3.coinmarketcap.com/generated/sparklines/&hellip;'),
    ],
    pages_h='Which CoinMarketCap pages we ran',
    pages_deck='The ranking and a category page read the same way. The exchanges page is a different kind of list.',
    pages=[
        ('The front page ranking', 'https://coinmarketcap.com/', '100 rows, 14 columns; 300 rows over 3 pages', 'Without scrolling first, only the top 25 rows had every column filled.'),
        ('The same page, scrolled to the bottom first', 'https://coinmarketcap.com/', '100 rows, 14 columns, all filled', 'Every one of the 100 rows had all 14 columns.'),
        ('A category: DeFi tokens', 'https://coinmarketcap.com/view/defi/', '100 rows, 13 columns', 'Same columns without Sentiment. The same scrolling rule applies.'),
        ('Exchanges by volume', 'https://coinmarketcap.com/rankings/exchanges/', '216 rows, 4 columns', 'Only the exchange name, its link and its number of markets came out; the volume figures did not.'),
    ],
    how_h='From the ranking to a spreadsheet',
    steps=[
        ('Open the ranking or a category', 'The front page, or any category such as DeFi, AI or Memes.'),
        ('Scroll to the bottom, then back up', 'CoinMarketCap only fills in a row when it nears the screen. Rows you have not scrolled past carry a name, link and price and nothing else.'),
        ('Click the icon', 'One hundred coins, fourteen columns. The status line says it found a Next page button.'),
        ('Start crawling, then export', 'Three pages took 8 seconds in our run. Export to CSV, Excel or JSON, or paste into a new Google Sheet.'),
    ],
    detail_h='What a coin&rsquo;s own page adds',
    detail=[
        'Drill-down opens each coin&rsquo;s page and adds its fields as columns. On Bitcoin it found 19, including figures the ranking does not show: <b>FDV</b> ($1.25T), <b>Vol/Mkt Cap (24h)</b> (2.22%), <b>Total supply</b> and <b>Max. supply</b> (21M BTC), <b>Treasury Holdings</b> (1.36M BTC), the CertiK rating (4.9) and the first block explorer.',
        'The Website field came out as the words &ldquo;Website; Whitepaper&rdquo;, the labels of two buttons, not the addresses behind them. If you need each project&rsquo;s site, that is one this page does not give cleanly.',
        'Free runs drill-down on three coins so you can check the fields first.',
    ],
    watch_h='What to know about CoinMarketCap data',
    watch=[
        '<b>Scroll before you scrape.</b> This is the one that catches people. In our first run 75 of the 100 rows had only Name, Name Link and Price, because the page had not drawn the rest yet. After scrolling to the bottom, all 100 were complete. On pages two and three of a crawl, check the lower rows the same way.',
        '<b>The Name column needs a tidy.</b> The page prints name, ticker and a Buy button in one cell, so you get &ldquo;BitcoinBTCBuy&rdquo; and &ldquo;EthereumETHBuy&rdquo;. In Excel, remove the trailing &ldquo;Buy&rdquo; with Find and Replace; the ticker is also in Circulating Supply (&ldquo;20.11M BTC&rdquo;) if you need it on its own.',
        '<b>Figures are shortened.</b> Market cap comes as $1.2T and volume as $26.84B, the way the table shows them. The coin&rsquo;s own page has the same figures to more places.',
        '<b>Prices are a snapshot</b> of the moment you clicked. For a price history, see Compare a run with the last one, or put the setup on a schedule (both Pro).',
    ],
    faq_h='Questions about scraping CoinMarketCap',
    faq=[
        ('Why are most of my rows half empty?', 'Because you clicked before scrolling. CoinMarketCap fills in each row only as it approaches the screen. Scroll to the bottom of the page once, then click the icon: in our run that took the complete rows from 25 of 100 to all 100.'),
        ('Can it read more than the top 100?', 'Yes. Start crawling follows the Next page button; three pages gave 300 coins in 8 seconds, and there is no cap on pages in the free version.'),
        ('Does it work on category pages?', 'Yes. The DeFi category gave 100 rows and 13 columns, the same as the front page without Sentiment.'),
        ('Can I track prices over time?', 'With Pro, a scheduled run reads the page while your browser is open and Compare shows what changed since the last run. For exact historical prices, CoinMarketCap&rsquo;s own historical data page for each coin is the better source.'),
    ],
    related=[('yahoo-finance-scraper', 'Yahoo Finance'), ('track-website-price-changes', 'Tracking price changes'), ('scrape-website-to-google-sheets', 'Straight to Google Sheets')],
))
