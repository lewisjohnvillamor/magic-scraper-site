---
title: Magic Scraper Desktop documentation
heading: Magic Scraper Desktop
description: The complete manual for Magic Scraper Desktop on Windows and Linux: finding data, following links, category trees, monitors, logins, exports, webhooks, the API, AI and licences.
sub: The complete manual for the app on Windows and Linux. Looking for the browser extension? See [Magic Scraper for Chrome, Edge and Firefox](/docs/extension).
---

> **The app is not on sale yet.** This page describes version 0.3.0 for Windows, so that you can see exactly what it does. [Ask to be told when it is ready](/desktop). The Linux edition follows it: [what differs there](#linux).

## Extension or app?

Both find lists with the same engine. The extension reads the page you are looking at. The app is given an address and reads the page itself, so it can work while you do something else.

| | Extension | App |
|---|---|---|
| Reads the page in front of you, with your sign-ins | Yes | You sign in once, in the app |
| Runs on a schedule | While the browser is open | Also with the app closed |
| Opens rows' own pages | One at a time | One at a time, or up to 5 at once |
| Follows several links from one page | One link per level | A tree of links |
| Screenshots, videos and image files | No | Yes |
| Local API | No | Yes |
| Sorting rows into labels with offline AI | No | Yes |
| Proxies | No | Yes |

They are separate products, each with its own licence.

## Install

### Windows

| Download | Use |
|---|---|
| `MagicScraper-Setup-….exe` | The installer: a Start menu entry and an uninstaller. Your data is kept in `%APPDATA%\MagicScraper` |
| `MagicScraper-Portable-….zip` | Unzip it anywhere, also on a USB stick, and run `magicscraper.exe`. Settings and the licence are kept in the `data` folder beside it |

You need Windows 10 or 11 (64-bit) and Microsoft Edge, which comes with Windows. All the numbers are under [system requirements](#system-requirements).

### Linux

See [Linux](#linux) below.

## Your first list

1. Start the app and paste a web address. No page in mind? Press **Try a sample site**.
2. Press **Find data**. The app opens the page out of sight and shows the rows it found.
3. Press **Run scrape** to collect every page.
4. Press **Export**.

![The start screen: one box for a web address](img/desk-start.webp)

## The Scrape page

![The Scrape page with the options at the left and the rows at the right](img/desk-pages.webp)

| Part | What it is for |
|---|---|
| **Scrape** and **Monitors**, at the top | The two pages of the app |
| **Connect AI** | Claude, ChatGPT and other assistants |
| **Settings** | Appearance, logins, integrations, network, licence |
| The address | One page, or many: press **+** |
| **Find data** | Shows what is on the page, without collecting |
| **Run scrape** | Collects. It becomes Stop during a run |
| **Save** | As a job, a setup or a monitor |
| **Configuration** | How to collect. Each line says how it is set |
| **Results** and **Activity** | The rows, and a log of what the run did |

The button beside *Configuration* hides it, for more room for the table.

## What to collect

| Choice | Rows are |
|---|---|
| **Auto-detect** | The best list on the page. The menu also shows the other lists found |
| **Point at it on the page** | The list you click, in a window that opens. It is found again on every run |
| **Links on the page** | The page's links, in groups, for a page without a table |
| **Every listing in a category tree** | See [category trees](#category-trees) |
| **Each start page as a row** | The addresses you pasted, one row each |
| **Write the selectors yourself** | See [your own selectors](#your-own-selectors) |

A link to a **PDF** is read like a page: its tables are the lists.

### Many start pages

Press **+** beside the address and paste addresses, one on each line, or choose **Import links from a file**. Text and CSV files work, with the addresses anywhere in them; repeats are dropped.

Every page is read with the same settings into one table. A **Source page** column says where each row came from. A page that fails is skipped and listed in Activity; after 5 failures in a row the run stops.

## Pages and speed

**Getting to the next page:** automatic, the Next button, scrolling and Load more, or only this page. If the app picks the wrong Next button, point at the right one, or name it by its text or a CSS selector.

**Max pages** is 10 to begin with. 0 reads until the end.

| Speed | Between pages | Between rows' own pages |
|---|---|---|
| Gentle | 3 to 8 seconds | 2 to 6 seconds |
| Normal | 1 to 5 seconds | 1 to 4 seconds |
| Quick | 1 to 2 seconds | 1 to 2 seconds |
| Fast | half a second to 1 second | half a second to 1 second |

You can also set your own waits.

A run that stopped, failed or reached its page limit can **Continue** from where it was, and keeps its rows.

## Follow links

Turn on **Follow links** to open each row's own page and add what is there as columns. After a run, **Get the details** does the same for the rows you already have.

![Follow links: the path at the left, one example page at the right with its fields and links](img/desk-follow.webp)

The app shows one example page:

1. Untick the fields you do not want.
2. Under **Available links**, press **Follow** on a link to go on from there: a product to its seller, and to its reviews.
3. On the next page, choose whether it is read **as one item**, or **as a list, one row each**.
4. Press **Test** to try the path on one row or a few.
5. Press **Apply path**, then **Run scrape**.

Columns end with the name of the page they came from, such as *Phone (Seller)*.

- **Every link like it** follows all links of one kind, up to 50 on a page.
- At most 200 pages are opened for one row. A page that several rows lead to is opened once.
- **Keep parent fields** repeats the row's own columns on every row of a list further down.
- **Rows to open** and **Start at row** read a part of the list.
- **Rows' pages at once** loads up to 5 of them at the same time. It is off to begin with, and goes back to one when a site objects.
- **Retry failed** opens the pages that failed again and puts their rows back in place.

## Category trees

For a directory laid out as categories, subcategories and then listings. Start on the page with the categories and turn on **Category tree**. Every category, subcategory and page of listings is read. Each listing comes out once, with *Category* and *Subcategory* columns, and *Listed under* when it is in several.

- **Only list the categories, with counts** maps the tree first, so you know its size.
- **Most pages to open**: 0 means up to 5,000. **Continue** reads the rest.

## Working with the results

- **Filter rows** keeps the rows with those words.
- **Columns** chooses which columns to keep, and renames them.
- Take rows out, and bring them back.
- **Check** tells you when columns are mostly empty or rows repeat.
- **Since the last run** says what is new, gone or changed since the last run of the same list.

Rows are saved to disk as they arrive. After a crash or a power cut, the next start offers them back.

## Exporting

| Choice | What you get |
|---|---|
| Excel workbook (.xlsx) | Also with Ctrl+E |
| CSV | With the separator your Excel expects. Change it in **Settings, General** |
| JSON, Markdown (.md) | Under **More formats** |
| Copy, Copy as Markdown | For pasting |
| Open in Google Sheets | Copies the rows and opens an empty sheet: click A1 and press Ctrl+V |
| Send to a webhook | The rows on the page, now |
| Compare with | The last run, or an earlier CSV, Excel or JSON file: what is new, gone and changed |

### Every run into a Google Sheet

A small script in your sheet receives the app's [webhooks](/docs/api#webhooks) and adds the rows.

1. In the sheet, open **Extensions, Apps Script**. Replace the code with the script below and save it.
2. **Deploy, New deployment, Web app**. Execute as: *Me*. Who has access: *Anyone*. Copy the address. Anyone with that address can add rows, so keep it private.
3. In the app: **Settings, Integrations, Add webhook**. Paste the address and choose when to send. For monitors, also tick **Include every row in monitor events**.

```javascript
// Adds each delivery's rows to the sheet named SHEET, with new columns at the end.
const SHEET = "MagicScraper";

function doPost(e) {
  const data = JSON.parse(e.postData.contents);
  const rows = data.rows || [];
  if (!rows.length) return ContentService.createTextOutput("no rows");
  const book = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = book.getSheetByName(SHEET) || book.insertSheet(SHEET);
  let header = sheet.getLastRow() ? sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0] : [];
  const columns = (data.columns || Object.keys(rows[0])).concat(["Received", "Event"]);
  for (const c of columns) if (header.indexOf(c) < 0) header.push(c);
  sheet.getRange(1, 1, 1, header.length).setValues([header]).setFontWeight("bold");
  sheet.setFrozenRows(1);
  const now = new Date();
  const values = rows.map((r) => header.map((c) =>
    c === "Received" ? now : c === "Event" ? data.event :
    (r[c] == null ? "" : Array.isArray(r[c]) ? r[c].join(" | ") : String(r[c]))));
  sheet.getRange(sheet.getLastRow() + 1, 1, values.length, header.length).setValues(values);
  return ContentService.createTextOutput("added " + values.length);
}
```

## Screenshots, videos and images

Under **More options**, the app can save a picture of each list page, of each row's own page, or both:

| Choice | What is saved |
|---|---|
| Whole page (PNG) | The page from top to bottom, with late images loaded. Very long pages are saved in parts |
| Visible area (PNG) | What fits on the screen |
| Scrolling video | At most 2 minutes; a long page scrolls faster |
| Images on the page | Each image in its best size |

For a row's page you can add its next pages, and pages inside it such as a *Specifications* tab. A link to a PDF is drawn page by page.

Files go to `Pictures\MagicScraper`, in a folder for each run, named after the row. An `_index.csv` lists them, and rows get a *Screenshot* column. Videos are `.avi`, or `.mp4` when ffmpeg is on the computer.

## Saving your work

| | What it keeps | Good for |
|---|---|---|
| **Job** (Ctrl+S, open with Ctrl+O) | The addresses and every setting, in a file | The same scrape again |
| **Setup** | How a site is read, under a name | The next site like it. Export and import them as a file |
| **Monitor** | A job with a schedule and a history | Watching a page |

The settings you last used on a site are offered when you enter its address again. **Settings, General, Remembered sites** forgets them.

## Monitors

A monitor runs a job by itself and tells you what changed.

![A monitor, showing updated, added and removed rows with the old and new values](img/desk-monitors.webp)

1. Set up the scrape and press **Create monitor**.
2. Give it a name and a schedule: every day at a time, or from every 12 hours down to every minute.
3. Under **Match rows by**, tick the columns that identify a row, such as an ID or a link.

The first run records the starting point. After that:

- **Changes** shows rows that were added, removed or updated, with the value before and after. **Export changes** saves them.
- **Data** has the latest rows.
- **History** has the last 30 runs, or two days of them for a monitor that runs often.
- A notification appears when something changed or a run failed.
- **Also save every run as a CSV file in Downloads** keeps a file for each run.

Monitors run with the app closed, as long as you are signed in to the computer. A time that was missed runs as soon as possible.

Watching a page every minute means opening it every minute. Choose the longest time that does the job.

## Sites you sign in to

**Settings, Saved logins, Add login.** Give it a name and the address of the sign-in page. A browser window opens: sign in as you always do, then press Done. Choose that login under **More options** for a scrape or a monitor. When it expires, press **Sign in again**.

The app keeps the session, not your password. Session files are stored in your own data folder without encryption, so treat that folder as private.

## When a site objects

**"Prove you are human" checks.** Many clear by themselves within ten seconds. When one does not, the app opens the page in an ordinary browser window: complete the check, and the run goes on. No solving service is used. A check passed once usually stays passed, because the browser keeps its profile.

**Other pages that are not the page.** A refusal, a sign-in page, an error and a missing page each get their own message, instead of "no list found". After a refusal, scheduled runs leave that site alone for 15 minutes.

**Cookie banners** are closed with *Reject* or *Close*, never *Accept*, when they stand in the way.

**Page loading**, under More options, is for pages that take their time: how long the page has to be still, an element to wait for, the longest wait, and an extra pause.

**Show the browser** runs in a window you can watch.

No app gets into every site, and some refuse all automated visitors. Test yours with the trial.

### Proxies

**Settings, Advanced, Network Proxy.** One on each line: `host:port`, `host:port:user:password`, or `http://user:password@host:port`. **Check proxies** shows the address websites will see. The browser takes on the time zone and language of the place the proxy is in. A job can opt out, for example for a site on your own network. Proxy passwords are kept in `settings.json` in your data folder.

## Your own selectors

**What to collect, Write the selectors yourself** is a fast engine for large sites whose pages are complete without scripts. Name each column and give it a CSS or XPath selector, the element that repeats, and the links to follow. It respects `robots.txt` unless you untick that, stays on the sites you started from, and can make several requests at once.

## Magic AI

An AI model that runs on your own computer and sorts rows into labels you choose. Nothing is sent anywhere, and there is no price per row. Download it once in **Settings, Advanced** (1.33 GB), or import the file on a computer without internet.

A **tag** is a new column. Under **Magic AI tags**, give it a name, such as *Category*; a question if you like; and two or more labels, each with a hint: *Kitchen: cookware, mugs*. Press **Try on preview** before a run.

What helps:

- **Read from** only the columns that say what the item is, such as its name. In our test on 33 products that raised correct answers from 28 to 32.
- Short hints beside the labels.
- Fewer than about ten labels.

It works well for clear categories. It is weaker on mixed reviews, and on names that say one thing and mean another. The confidence column puts the doubtful rows in order; it is not a percentage to rely on.

## Connect AI

![Integrations: ChatGPT, Claude, AI apps on this PC, webhooks and the local API](img/desk-ai.webp)

| You use | What to do |
|---|---|
| Claude or ChatGPT, on the web or your phone | **Connect**, then **Allow** in the app. ChatGPT needs a paid plan. On a phone or another computer, choose **Use pairing code** |
| Claude Code, Cursor, Copilot, Windsurf, Codex, Gemini CLI | **AI apps on this PC** finds the ones you have and connects each in one click. It needs the local API on |
| Another app | The same card has the settings to copy |

The app asks before a chat reads a new website. Chats reach it through a relay that passes requests and rows on and does not keep them. Runs started by an assistant never use your saved logins. The computer has to be on with the app running; the tray is enough.

## Webhooks and the local API

**Webhooks** send rows to Zapier, Make, n8n, Slack or your own server when a run finishes, or when a monitor runs, finds changes or fails. Each has a signing secret, and failed deliveries are tried again.

**The local API** lets other programs start a scrape or a monitor and fetch the rows. It listens on this computer only.

Both are described in full in the [API reference](/docs/api).

## Running in the background

In **Settings, General**:

- **Start with Windows**
- **Keep running in tray**, so the API and the chats stay available when the window is closed. The icon's text says what is going on.
- **Desktop status widget**: a small window with the current run, monitors, new changes and failures.
- **Appearance**: light, dark, or the same as Windows.

## Keyboard

| Keys | On the Scrape page |
|---|---|
| Ctrl+Enter or F5 | Run |
| Esc | Stop |
| Ctrl+O | Open a job |
| Ctrl+S | Save the job |
| Ctrl+E | Export to Excel |

## Trial and licence

**The trial** has every feature, never ends, and collects up to 100 rows in a run. It has one monitor, which runs once a day.

**A licence** is for one computer, with one year of updates. Every version released in that year is yours to keep. To activate it, press **Enter license** and paste the key. Installing again on the same computer does not count a second time.

The key is checked online when the app starts. Without a connection the app goes on working for up to 30 days.

**Updates** are not installed by themselves. The app tells you when there is a new version; download it and install it over the old one. Your data stays. You can turn the check off in **Settings, License & about**.

## System requirements

| | Minimum | Recommended |
|---|---|---|
| Windows | 10, 64-bit | 11, 64-bit |
| Processor | 2 cores | 4 cores or more |
| Memory | 4 GB | 8 GB |
| Disk | 1 GB free | 2 GB free, SSD |
| Browser | Microsoft Edge and WebView2. Both come with Windows 11; the installer adds WebView2 on Windows 10 | |
| Magic AI (optional) | 4 cores, 8 GB of memory, 3 GB of disk | 8 cores with AVX2 |

No graphics card is needed. **Settings, Advanced, Check this PC** compares yours with this table.

## Linux

The Linux edition is at version 0.2.1. It has its own look, made for GNOME, and does not have these parts of 0.3.0 yet: category trees, paths with several links (it follows one chain of links), Claude and ChatGPT chats, and rows' pages at once.

| Download | Use |
|---|---|
| `.deb` | Debian, Ubuntu, Mint and Pop!_OS: `sudo apt install ./magicscraper_…_amd64.deb` |
| AppImage | Any distribution: make it executable and run it. Needs WebKitGTK 4.1 and FUSE 2 |
| Portable `.tar.gz` | Unpack it anywhere and run `MagicScraper/magicscraper`. Needs WebKitGTK 4.1 |

- **Needs** x86_64 with glibc 2.35 or later (Ubuntu 22.04, Debian 12, Fedora 39), and Chrome, Chromium, Edge or Brave.
- **Data** is in `~/.local/share/magicscraper`.
- **Monitors** are systemd user timers. They run while you are signed in; `loginctl enable-linger $USER` keeps them running after you sign out.
- **The tray icon** needs the *AppIndicator* extension on plain GNOME. KDE, Xfce, Cinnamon, MATE and Ubuntu show it without.

## Privacy

Runs, rows, logins and settings stay on your computer. There are no analytics. Besides the sites you scrape and the webhooks you set up, the app contacts Gumroad to check the licence, this website to look for a new version (you can turn that off), and the relay if you connect a chat. The [privacy policy](/privacy#desktop) lists every request.

You are responsible for using it lawfully: a site's terms, its `robots.txt`, and data-protection law when rows are about people.

## Help

Email [support@magicscraper.app](mailto:support@magicscraper.app) with the address of the page and what the status line said. In **Activity**, you can copy a report of the run to paste into the email. A person reads that inbox.
