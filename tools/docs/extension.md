---
title: Magic Scraper extension documentation
heading: Magic Scraper for Chrome, Edge and Firefox
description: Every feature of the Magic Scraper browser extension, step by step: lists, pages, details, schedules, exports, AI assistants, permissions and limits.
sub: The complete manual for the browser extension, version 2.1.14. Looking for the app? See [Magic Scraper Desktop](/docs/desktop).
---

## Install

| Browser | Where to get it |
|---|---|
| Chrome, Brave, Opera, Vivaldi, Arc | [Chrome Web Store](https://chromewebstore.google.com/detail/magic-scraper-%E2%80%93-lead-web/lcdaikobgjpakcgbkdedoapnckeobbck) |
| Microsoft Edge | [Edge Add-ons](https://microsoftedge.microsoft.com/addons/detail/magic-scraper-%E2%80%93-lead-we/palbdbeiidhladdgdmlolckafkjackfp) |
| Firefox 140 or later | [Firefox Add-ons](https://addons.mozilla.org/en-US/firefox/addon/magic-scraper/) |

There is no account to make. After installing, pin the icon: click the puzzle piece in the browser's toolbar, then the pin beside Magic Scraper. Updates arrive by themselves, and keep your licence, connections, setups and schedules.

## Your first list

1. Open a page with a table, a product grid, a directory or search results on it. To practise, use the [card catalogue](/demo/catalogue).
2. Click the Magic Scraper icon. The rows it found are outlined on the page and shown as a table.
3. If the list goes on over more pages, press **Start crawling**.
4. Press **Export CSV**, or the arrow beside it for Excel and the other formats.

![The popup on the practice catalogue: nine rows found, with a line saying the list has more pages](img/ext-found.webp){narrow}

That is all most jobs need. The rest of this page explains each part.

## The popup

| Part | What it is for |
|---|---|
| Rows and pages, at the top | How much has been collected |
| Pin | Keeps Magic Scraper open beside the page, in the browser's side panel (Firefox: the sidebar) |
| Gear | Its own window, saved setups, saving and exporting, AI assistants, suggesting a feature, rating, a diagnostic report, and clearing a site |
| The status line | What is happening, and buttons for the next step |
| **Data** | The rows, the filter, the exports, and the way to another list |
| **Crawl** | More pages, speed, drill-down and lists of pages |
| **Changes** | What is different from the last run, or from a file of yours |
| The footer | **Didn't find your data?**, the version, the switch to the new look, and the setup or schedule in force on this site |

### Keep it open

A popup closes as soon as you click the page. Every extension's does. Two ways round it:

- **The pin** opens the same thing in the side panel. It follows the tab in front and reads a new page when the tab loads one.
- **Gear, Open in its own window** gives it a window that belongs to the tab you opened it from.

A run does not need the popup. Close it, come back later, and the rows and the progress are there.

### The new look

**Try the new look**, in the footer, changes the popup to the interface of [Magic Scraper Desktop](/docs/desktop). Press the switch again to go back. Your rows, settings and runs are the same in both, and switching during a run is fine. The new look follows your browser's light or dark mode.

![The new look in a window of its own: options at the left, rows at the right](img/ext-window.webp)

Some things have other names there:

| The look you know | The new look |
|---|---|
| Data | Results |
| Crawl | Options |
| Start crawling | Run scrape, always in sight; it becomes Stop during a run |
| Drill-down | Follow links |
| Next pages and Speed | Pages and speed |
| Gear, AI assistants | Connect AI, at the top |
| (not there) | Find data: looks at the page again |

In the side panel dragged wide, or in a window of its own, the options stand beside the rows. On a list that has no more pages, **Run scrape** with **Follow links** on goes straight to the rows' own pages.

## Finding the right list

Magic Scraper looks at a page in this order:

1. **Sites it knows by name**: Amazon search results, Reddit, Hacker News, PubMed and arXiv have columns of their own. All of them are on [Sites read by name](/supported-sites).
2. **Data the page carries for search engines** (schema.org), which gives clean columns such as Price, Rating and Availability.
3. **Tables and repeated blocks**: tables, product cards, search results, definition lists, also inside web components and frames from the same site.

It offers the page's own list first, not a calendar, a filter or a menu above it. A page that draws its list late is looked at again for about nine seconds.

### When it took the wrong list

Two buttons above the rows:

- **Another table** goes to the next list on the page. Beside it you see which one you are on, such as *List 2 of 12*, and **‹** goes back.
- **Pick manually** lets you click one of the rows on the page. Hold Shift and click anything else to add it as a column: a price inside each row, or a heading that applies to all of them. Press Enter when done, or Esc to cancel.

Rows from a run, or from rows' own pages, are not replaced without asking.

None of them right? **Didn't find your data? Send the address**, in the footer, opens a form on this website with the page's address in it. Nothing is sent until you press Send. Every report is read, and it decides what gets fixed next.

### When it finds nothing

The status line offers **Pick it myself**. Other messages you may see:

| Message | What to do |
|---|---|
| The site refused this page | The site turned the request down, and there is nothing to answer. Try later, or sign in if the page needs it. **Email support about this site** writes an email with the address and the site's words, for you to read and send. Whether such a site can be read is something we can only tell after looking. |
| The site is showing a check | Answer the check in the tab yourself, then open Magic Scraper again |
| This is the site's sign-in page | Sign in, then open the page with the list |
| The table is shown from another site in a frame | Press **Open it on its own** |
| The table is drawn as a picture (a canvas) | No scraper can read text from it. Use the site's own export |
| This page is a file on your computer | Allow access to file URLs in the browser's extension settings; the button takes you there |

More help: [when a scraper finds nothing](/scraper-not-working-on-this-site).

### PDFs

Open a PDF in a tab and click the icon: the tables in it are read like a page's. Scanned pages have no text to read.

## Tidying the table

- **Click a column's name** to leave it out, and again to bring it back. With the keyboard: Tab to it, then Enter or Space.
- **Double-click a column's name** to rename it.
- **✕ on a row** removes it. A line says how many are removed, with a way to bring them back.
- **Filter rows** keeps only rows with those words in them.

Exports contain what you see: the columns you kept and the rows that match the filter. A note points out columns that came back mostly empty and rows that repeat.

These choices are remembered for each site (the 200 most recent), so next week's list needs no setting up. **Gear, Clear everything for this site** forgets them.

## Getting every page

Press **Start crawling** on the status line, or on the Crawl tab. There is no limit on pages, and it is free. Magic Scraper finds the way on by itself: a Next button in more than a hundred languages, an arrow, page numbers, or a Load more button.

![The Crawl tab with its four steps](img/ext-crawl.webp){narrow}

### Step 1: Next pages

- **Auto-detect "Next"** looks for the button again and flashes it on the page.
- **Pick "Next" manually** lets you click it yourself, on a site with an unusual one.
- **Infinite scroll instead** is for pages that load more as you scroll. When a page looks like one, the status line offers it.
- **Category tree** is for directories laid out as categories, subcategories and then listings. See [below](#category-trees).

### Step 2: Speed

| Speed | Between pages | Between rows' own pages |
|---|---|---|
| Gentle | 3 to 8 seconds | 2 to 6 seconds |
| Normal | 1 to 5 seconds | 1 to 4 seconds |
| Fast | up to 1 second | up to 1 second |

Each wait is a random time in that range. **Set the delays myself** gives you the four numbers. **Max pages** stops a run early; 0 means all of them.

When a site answers that it gets too many requests, the run waits as long as the site asks and tries again, a few times over. When a site asks you to prove you are human, the run stops and gives you the tab. Magic Scraper never tries to get past such a check. See [collecting politely](/web-scraper-blocked-captcha).

### Why it stopped

Every run ends with the reason: no further Next button, the pages only repeated rows it already had, the page limit, you stopped it, or the site stopped answering. Rows that repeat are kept once.

Some sites draw their next pages with a script. Those pages have to be opened in a tab for a moment each, one at a time. Magic Scraper asks once for access to that site: **Open and read them**.

### If the browser closes

Rows are written down as they arrive. If the tab dies or the power goes out, open Magic Scraper on that site again: it offers to **Recover** the rows. Free.

### Category trees

For a directory such as *22 categories, 705 subcategories, then the businesses*:

1. Open the page with the top categories.
2. Press **Go down every category** if the status line offers it. Otherwise tick **Category tree** in step 1 and press **Start crawling**.

It opens every category, goes down to the listings and reads every page of them. Each listing comes out once, with columns for its category and subcategory, and *Listed under* when it is in several. A big directory takes hours; stop it when you like, and **Resume the category tree** carries on from there. Try it on the [practice directory](/demo/categories): 50 businesses, some of them listed more than once.

## Details from each row's own page

The list has a name and a price. The phone number, the SKU and the opening hours are on each row's own page. Magic Scraper opens those pages for you and adds what is there as columns. This is called **drill-down**.

**The quick way.** When rows link to pages of their own, a line above the table says so. Press **Get the details**. Or press **Crawl with details** on the status line to get every page of the list and every row's details in one run.

![A directory after Get the details: the phone, address and other fields added as columns](img/ext-details.webp){narrow}

Free adds the first 3 rows of a run, so you can see what comes back. Pro does every row; details you already have are kept, and **Get the rest** adds the others.

The first time, the browser asks for access to open pages in tabs. Decline, and everything else keeps working.

### Choosing what to take

**Choose what to take** opens step 3 of the Crawl tab:

1. **Link column**: which link to follow. Magic Scraper picks the likely one and says how many rows have it.
2. **Preview the first link** opens one page and shows what it found.
3. **Another area**, or **Point at it**, if you want a different part of that page.
4. **Use this for all rows**.

New columns start with `detail:`, so you can see where they came from.

### One row for each line of a table

If a row's page has a table (price breaks, branches, sizes), tick **Every row of its table, one row each**. The list's own columns are repeated on each.

### Going deeper

In the preview, choose a link under **Then follow** and press **Add another level**: a product, then its maker, then where they buy their wood. There is no limit on levels. **Every link like it** opens all links of that kind on the page, for example every review, with at most 200 pages for one row. Columns of deeper levels start with `detail2:`, `detail3:` and so on.

### When pages fail

Pages that could not be read are listed with the reason, and the other rows go on. **Resume** carries on a run that was stopped. The [drill-down guide](/drill-down) goes through a whole example.

## One setup over a list of pages

Step 4 on the Crawl tab reads many addresses with the same setup: every category, every town, every search.

1. Set up the page you are on.
2. Tick **Run this on a list of pages** and paste the addresses. A column copied from a spreadsheet works.
3. Press **Start crawl across … pages**.

The addresses are read one after another, each in a tab of its own. The rows come back as one table with a **List** column that says where each came from. Free reads the first 2 addresses; Pro reads all of them. More: [scrape a list of URLs](/scrape-list-of-urls).

## Exporting

**Export CSV** saves the file. The arrow beside it has the rest:

| Choice | What you get |
|---|---|
| Excel (.xlsx) | A real workbook. Prices and numbers are numbers; codes with leading zeros or more than 15 digits stay text. Up to 1,048,575 rows |
| JSON | A list with one object for each row |
| Markdown (.md) | A table for notes or an AI chat, with the page's title and address |
| Copy to clipboard | Paste straight into Excel, Google Sheets or an email |
| Copy as Markdown | Only the table |
| Paste into a new Google Sheet | Copies the rows and opens an empty sheet: press Ctrl+V |
| Send to Google Sheets (Pro) | Writes the rows into a sheet in your own Google account. Chrome and Edge |
| Send to webhook (Pro) | Posts the rows to an address you set |

Files are named after the site, the number of rows and the date. To choose the folder each time, open **Gear, Saving and exporting** and tick **Ask where to save each export**. In a CSV, a cell that a spreadsheet would run as a formula gets an apostrophe in front, so a web page cannot put a formula in your file.

Images and videos are collected as their web addresses, not as files.

### Webhooks

**Gear, Saving and exporting, Send rows to another app (webhook).** Paste the address from Zapier, Make, n8n or your own server, and press **Save and test**. It must start with `https://`; `http://` works only for localhost.

Rows are sent as JSON in batches of up to 1,000:

```json
{
  "source": "magic-scraper",
  "version": "2.1.14",
  "event": "rows",
  "trigger": "manual",
  "page": { "url": "https://…", "title": "Card catalogue" },
  "sent_at": "2027-01-05T08:30:00.000Z",
  "batch": { "index": 1, "count": 1 },
  "total_rows": 54,
  "columns": ["Title", "Price"],
  "rows": [{ "Title": "Cast Iron Mug Set, Oat", "Price": "$239.00" }]
}
```

- **One item per row (Zapier)** sends only the list of rows, which Zapier takes one at a time.
- If you set a **secret**, it is sent in the `X-Magic-Scraper-Secret` header, so your receiver can refuse anything else.
- **Save and test** sends the same shape with `"event": "test"`.

Ready-made receivers for [Node.js and PHP](/scraped-data-webhook-node-php), and more on [Google Sheets](/scrape-website-to-google-sheets).

## What changed

The **Changes** tab compares this run with the last one of the same list and shows each row that is **new**, **changed** (old value beside the new) or **gone**. Pro.

- **Match rows on** is the column that identifies a row, such as a SKU or a link. Magic Scraper chooses one; change it if needed.
- **Compare with a file** uses a CSV, Excel or JSON file instead of the last run. Load last month's list, or your CRM's export: the rows marked new are the ones you do not have yet. The file is read on your computer and not sent anywhere.
- **Export the changes** saves only the differences.

The last five runs of each list are kept.

## Saved setups

A setup is everything you chose for a site: pages, speed, columns, names, the link to follow. **Gear, Saved setups** keeps it under a name (Pro). Apply it to the next site like it, or **Export all** to a file and send it to a colleague, who can **Import** it. A setup never contains rows.

## Schedules

A saved setup can run by itself (Pro). In **Saved setups**, press **Schedule** beside it and choose:

- every few minutes, from 1 to 720
- every few hours, from 1 to 168
- once a day, at a time you set

Each run opens the page in a background tab, reads it, saves a CSV in your Downloads folder, and closes the tab. It can also add the rows to a Google Sheet or send them to your webhook. The footer shows when it last ran and how it went.

**The browser has to be running.** A run that was due while it was closed happens shortly after you open it. For schedules that run without a browser open, use the [desktop app](/docs/desktop#monitors).

If your browser asks where to save every download, a scheduled run cannot finish by itself: turn that off in the browser's download settings. Magic Scraper tells you when it notices.

## AI assistants

Ask Claude, ChatGPT or an automation tool for a list in your own words, and Magic Scraper reads it in your browser, with your sign-ins (Pro). It only reads pages; it does not fill in forms or press buttons on websites, apart from the ones that lead to the next page.

Open **Gear, AI assistants** and choose what you use:

| You use | What to do |
|---|---|
| Claude (web, desktop or phone) | **Connect Claude**. Claude opens with everything filled in: press Add, then Allow in the window Magic Scraper opens |
| ChatGPT (needs a paid plan) | **Connect ChatGPT**. The address is copied and ChatGPT opens: add a custom MCP server, paste it, choose OAuth, then Allow |
| n8n, Zapier, OpenAI, a script | **Make an access key**, name it, Allow, and paste the key and the address into the other app |
| An app on this computer: Claude Desktop, Claude Code, Cursor, VS Code, Codex | Switch it on, choose the app, and follow its one step |

![The AI assistants screen asking what you use](img/ext-ai.webp){narrow}

Things to ask for:

- "Read the list on the tab I have open."
- "Get every page of this directory, with each business's phone number."
- "Read these ten addresses and put them in one table."
- "Read this page every day at 5:30." It runs in your browser from then on, and you can ask later what it found.

**What it asks you.** Before each new website, a window asks you to allow it. **Allow a website ahead of time** is for when nobody will be at the computer. **Let assistants read any website** stops the questions; it includes sites you are signed in to, such as your email, so it is off until you choose it. Schedules, and pages on your own network, are always asked about.

**Where the rows go.** Apps on your computer talk to the browser directly. Chat websites and automation tools reach it through the Magic Scraper relay, which passes requests and rows on and does not keep them.

The browser has to be open. The details for every app are on [Use Magic Scraper from your AI assistant](/ai-assistants).

## Free and Pro

| | Free | Pro |
|---|---|---|
| Finding lists, picking by hand, renaming, filtering | Yes | Yes |
| Pages in a run | No limit | No limit |
| Export to CSV, Excel, JSON, Markdown, clipboard | Yes | Yes |
| Recovering a run | Yes | Yes |
| Details from each row's own page | First 3 rows of a run | Every row, any number of levels |
| A list of pages | First 2 addresses | All |
| Saved setups and schedules | No | Yes |
| What changed, and Compare with a file | No | Yes |
| Send to Google Sheets and to a webhook | No | Yes |
| AI assistants | No | Yes |

Pro is one payment, with no subscription: see [the price](/#price).

**To activate it,** press **Upgrade to Pro** in the footer, paste the key from your Gumroad receipt and press **Activate**. Bought on AppSumo? Paste your AppSumo code in the same place. The key works on every browser and computer you use. There is nothing to deactivate when you change machine.

## Permissions

At install the browser shows no warning about reading your data on all websites, because Magic Scraper does not ask for that. It can read the tab you click it on. Everything else is asked for when you first use the feature that needs it:

| When you use | The browser asks for | Because |
|---|---|---|
| Details, lists of pages, schedules, category trees, AI assistants | Tabs and access to websites | It opens those pages in tabs |
| A run that has to be kept | Storage | Rows survive the popup closing |
| Schedules | Alarms | The timer |
| Pro | api.gumroad.com | To check the key, once |
| Send to Google Sheets | Your Google account, for files this extension makes | To write the rows |
| A webhook | That one address | To send the rows |

Say no, and the rest keeps working. You can take a permission back in the browser's extension settings at any time.

## Privacy

There is no account and no analytics. Rows stay in your browser and go only where you send them. Everything the extension keeps is deleted when you remove it. The [privacy policy](/privacy) lists each thing it stores and each request it makes. For a private network, see [is a scraper extension safe?](/web-scraper-extension-privacy)

## What it cannot do

- **Get past a "prove you are human" check, or into a site you have no access to.** You answer the check yourself in the tab.
- **Read text that is not there**: a table drawn as a picture, a scanned PDF, or parts of a page that are closed to extensions.
- **Run while the browser is closed.** The [desktop app](/docs/desktop) can.
- **Read the browser's own pages**, such as settings, new tabs and the extension stores.
- **Promise a particular site.** Sites change, and some refuse every automated visitor. Try yours with the free version first.

Whether you may collect from a site depends on its terms and on the law where you are, especially for data about people. [Is it legal?](/is-it-legal-to-scrape-a-business-directory) explains it for directories.

## When something goes wrong

| What you see | Where to look |
|---|---|
| Nothing is found | [It finds nothing](/scraper-not-working-on-this-site) |
| Only the first page | [Only the first page](/scraper-only-scrapes-first-page) |
| It stops after a few pages | [Stops after a few pages](/scraper-stops-after-a-few-pages) |
| Rows or columns are missing, or phone numbers lost their zeros | [Missing data](/scraper-missing-data) |
| The same rows again and again | [Duplicate rows](/scraper-duplicate-rows) |
| Strange column names | [Odd column names](/scraper-column-names-object-object) |
| The popup closes | [The popup keeps closing](/scraper-popup-keeps-closing) |
| Blocked, or a captcha | [Blocked or a captcha](/web-scraper-blocked-captcha) |
| The key does not activate | Email [support](/support) the key and the exact words of the message you saw |

Still stuck? Email [support@magicscraper.app](mailto:support@magicscraper.app) with the address of the page. **Gear, Copy a diagnostic report** copies what happened, without rows, page addresses or your key, for you to paste into the email.
