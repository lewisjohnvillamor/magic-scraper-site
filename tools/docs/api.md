---
title: Magic Scraper Desktop API and webhooks
heading: API and webhooks
description: Reference for Magic Scraper Desktop's webhooks and local API: events, signatures, endpoints, examples, and AI assistants over MCP.
sub: For [Magic Scraper Desktop](/docs/desktop) 0.3.0. Set it up in the app under Settings, Integrations. The browser extension has [webhooks of its own](/docs/extension#webhooks).
---

MagicScraper can send results to other apps (**webhooks**) and let other apps run it (**local API**).
Set both up under **Settings → Integrations**.

The API works while MagicScraper is running. To keep it up with the window closed,
turn on **Settings → General → Keep running in tray**: MagicScraper then keeps running in the tray, and can
start with Windows. Webhooks are sent by every run, including scheduled monitor runs, which happen
in the background even when MagicScraper is not running.

## Webhooks

When an event happens, MagicScraper sends an HTTP `POST` with a JSON body to each webhook that wants it.

| Event | When |
|---|---|
| `run.finished` | A run from the Scrape page, or one started through the API, finished |
| `monitor.changed` | A monitor run found added, removed or changed rows (not sent for the first run, which sets the baseline) |
| `monitor.failed` | A monitor run failed, for example because a login expired |
| `monitor.run` | Every monitor run, changes or not |

### Headers

| Header | Value |
|---|---|
| `Content-Type` | `application/json` |
| `X-MagicScraper-Event` | the event name |
| `X-MagicScraper-Delivery` | the event id (`evt_…`), the same on every retry |
| `X-MagicScraper-Signature` | `t=<unix time>,v1=<signature>` (see below) |

A delivery succeeds when the receiver answers with a 2xx status. Failures are retried after 5 and 30
seconds. 4xx answers other than 408 and 429 are not retried. The last 200 deliveries are listed
under Settings → Integrations → Webhooks.

### `run.finished`

```json
{
  "id": "evt_3f9c1a0b7e2d4c6a8b1e0f2d",
  "event": "run.finished",
  "created_at": "2026-10-11T08:30:00.123+00:00",
  "app": { "name": "MagicScraper", "version": "0.3.0" },
  "run": {
    "id": "run_1a2b3c4d5e6f7a8b",
    "source": "app",
    "start_urls": ["https://magicscraper.app/demo/catalogue.html"],
    "ok": true,
    "message": "Finished: 54 rows",
    "row_count": 54
  },
  "columns": ["Name", "Link", "Price"],
  "rows": [{ "Name": "Cast Iron Mug Set", "Link": "https://…/item1.html", "Price": "$239.00" }],
  "rows_truncated": false
}
```

`source` is `app` (the Scrape page), `api` or `test` (the **Send a test** button). At most 10,000
rows are sent. If a run has more, `rows_truncated` is `true`; use the API or an export to get the rest.

### Only the rows

With **Send only the rows, as a list** on, the body is just the rows, `[{ "Name": "…", "Price": "…" }, …]`,
which Zapier, Make and n8n take as one item per row. Up to 1,000 rows go in each request; more rows
come in more requests. The headers and the signature are the same. **Export → Send to <webhook>**
sends the rows on the Scrape page at any time.

### `monitor.changed`, `monitor.failed`, `monitor.run`

```json
{
  "id": "evt_…",
  "event": "monitor.changed",
  "created_at": "…",
  "app": { "name": "MagicScraper", "version": "0.3.0" },
  "monitor": { "id": "m1760171400000", "name": "Competitor prices", "start_urls": ["https://…"] },
  "run": { "id": "…", "started_at": 1760171400, "finished_at": 1760171431, "ok": true, "message": "",
           "rows": 54, "added": 1, "removed": 0, "changed": 2, "baseline": false },
  "changes": {
    "added":   [{ "Name": "New product", "Price": "$19.00" }],
    "removed": [],
    "changed": [{ "key": "https://…/item3.html",
                  "before": { "Price": "$64.00" }, "after": { "Price": "$59.00" },
                  "fields": ["Price"] }],
    "unchanged": 51
  }
}
```

Tick **Include every row in monitor events** to also receive `columns`, `rows` and `rows_truncated`.

### Checking the signature

Each webhook has a signing secret (`whsec_…`). The signature is the hex HMAC-SHA256 of
`<t>.<raw request body>` with that secret. Compare it with `v1`, and reject old timestamps to stop
replays.

```python
import hashlib, hmac, time

def verify(secret: str, header: str, body: bytes, tolerance=300) -> bool:
    parts = dict(p.split("=", 1) for p in header.split(","))
    if abs(time.time() - int(parts["t"])) > tolerance:
        return False
    expected = hmac.new(secret.encode(), f"{parts['t']}.".encode() + body, hashlib.sha256).hexdigest()
    return hmac.compare_digest(expected, parts["v1"])
```

```js
import crypto from "node:crypto";

function verify(secret, header, rawBody, tolerance = 300) {
  const parts = Object.fromEntries(header.split(",").map((p) => p.split("=")));
  if (Math.abs(Date.now() / 1000 - Number(parts.t)) > tolerance) return false;
  const expected = crypto.createHmac("sha256", secret).update(`${parts.t}.`).update(rawBody).digest("hex");
  return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(parts.v1));
}
```

## Local API

- Base address: `http://127.0.0.1:8787`. The port is set under Settings → Integrations. The API only
  listens on this PC.
- Authentication: send the API key (`msk_…`) with every request, as `Authorization: Bearer <key>`
  or `X-API-Key: <key>`. Without a valid key the API answers `401`.
- Answers are JSON. Errors look like `{"error": "…"}`.
- Unlicensed copies stop each run at the trial row limit, as in the app.

### `GET /v1/status`

```json
{ "version": "0.3.0", "licensed": true, "row_limit": null, "scrape_enabled": true, "running_scrapes": 0 }
```

### `POST /v1/scrape`

Scrapes one or more pages and answers with the rows.

```bash
curl -X POST http://127.0.0.1:8787/v1/scrape \
  -H "Authorization: Bearer msk_…" -H "Content-Type: application/json" \
  -d '{"url": "https://magicscraper.app/demo/catalogue.html", "max_items": 100}'
```

Body fields:

| Field | Default | |
|---|---|---|
| `url` or `urls` | required | The start page(s) |
| `mode` | `"auto"` | `"auto"` finds the data by itself, as in the app's Automatic mode. `"selectors"` uses `fields`, `item_selector` and `follow_selector`, as in Custom selectors mode |
| `auto` | | Automatic-mode options: `paging` (`"auto"`, `"next"`, `"scroll"` or `"none"`), `candidate` (which list on the page, from 0; left out: the best one), `keep`, `rename`, `min_delay`, `max_delay`, and the ones below |
| `auto.source` | `"list"` | Where rows come from: `"list"` (the list found on the page), `"links"` (the page's links, grouped; `candidate` picks the group) or `"pasted"` (each start page is a row), or `"tree"` (every listing under a page of categories) |
| `auto.tree` | | With `"source": "tree"`: `{"map_only": false, "max_pages": 0}`. `map_only` lists the categories instead of the listings; `max_pages` is the most pages to open (0 = 5,000) |
| `auto.next_override` | | The Next button, set by hand: `"css:a.next"` or `"text:Next page"` |
| `auto.drill` | | Open each row's own page and add what it shows: `{"enabled": true, "max_rows": 20, "start_at": 1, "fan": false, "area_sel": "", "levels": []}`. `fan` reads every row a row's page lists (one row each); `area_sel` limits reading to one part of the page; each of `levels` (`{"text": "About the maker"}` or `{"sel": "a.more"}`) opens one more page from the one before. Instead of those three, `path` follows several links per page: `{"links": [{"name": "Seller", "sel": "a.seller"}, {"name": "Reviews", "text": "Reviews", "list": true, "links": [{"name": "Reviewer", "column": "Profile Link"}]}]}`; `"keep_parents": false` leaves the row's own columns out of the rows a list gives; `"at_once": 3` loads up to that many rows' pages at the same time (at most 5; left out = one after another), and goes back to one when the site shows a check or asks for fewer |
| `auto.settle` | | When a page counts as loaded: `{"quiet_s": 0.5, "timeout_s": 15, "extra_s": 0, "wait_for": ""}` (`wait_for` is a CSS selector that must be on the page first) |
| `auto.capture` | | Screenshots: `{"list_pages": false, "items": true, "mode": "full"}`. `mode` is `"full"`, `"visible"`, `"video"` or `"images"`. Files go to `Pictures/MagicScraper/<site> <date time>` and each row gets a `Screenshot` column |
| `max_pages`, `max_items` | 10, no limit | |
| `use_proxy` | `true` | Use the proxies from Settings (when they're turned on) |
| `magic` | | Magic Tags, if Magic AI is installed: `{"tags": [{"name": "Category", "question": "What kind of product is this?", "labels": [{"name": "Kitchen", "hint": "cookware, mugs"}, {"name": "Furniture", "hint": "tables, chairs"}], "show_confidence": true, "columns": ["Name"]}], "min_confidence": 0}` adds a `Category` column (and `Category (confidence)`, 0-100) to every row. `columns` (optional) limits what the AI reads for that tag, which makes it more accurate. See [Magic AI](/docs/desktop#magic-ai) |
| `wait` | `true` | `false` answers `202` at once with the run id; get the result from `GET /v1/runs/{id}` |
| `timeout` | 300 | Seconds to wait (up to 1800). If the run takes longer, the answer is `202` with `"status": "running"` |
| `format` | `"json"` | `"csv"` answers with a CSV file, `"markdown"` with a Markdown table |

Any other job setting from a job file saved in the app can be given too. API runs never use saved
logins. Answer:

```json
{ "id": "run_…", "status": "done", "start_urls": ["…"], "started_at": 1760171400, "finished_at": 1760171409,
  "error": "", "row_count": 54, "columns": ["Name", "Link", "Price"], "rows": [ … ] }
```

`status` is `running`, `done` or `failed`. Two scrapes can run at once; a third gets `429`. The
**Allow scraping any web address** switch turns this endpoint off (`403`).

### `GET /v1/runs/{id}`

The status and rows of a run started with `POST /v1/scrape` (`?format=csv` or `?format=markdown` for those). Answers `202`
while it is running. The last 20 runs are kept until the app closes.

### `GET /v1/monitors`

The saved monitors with their latest run.

### `POST /v1/monitors/{id}/run`

Runs a monitor now, with its own settings (including its saved login). It waits for the run (pass
`?wait=false` to not wait, `?timeout=` in seconds) and answers like `/runs/latest` below. The run
also sends the monitor webhooks.

### `GET /v1/monitors/{id}/runs/latest`

```json
{ "run": { …summary… }, "changes": { "added": [], "removed": [], "changed": [], "unchanged": 54 },
  "columns": [ … ], "rows": [ … ] }
```

`?rows=false` leaves out `rows`. `?format=csv` answers with the rows as CSV.

## Claude and ChatGPT chats

**Settings → Integrations → ChatGPT** and **Claude** let a chat website use this app. Press **Connect**: the chat's own page for adding a connector opens (Claude's
is filled in, for ChatGPT the address is copied), and its sign-in page opens this app when you choose Allow.
From a phone or another computer, add `https://desktop.magicscraper.app/mcp` yourself, type the code the app shows under **Use pairing code**,
and choose Allow in the app. The local API doesn't have to be on.

- The app connects out to the relay; nothing on the PC listens for it. The relay passes requests and rows on and
  doesn't keep them. It is separate from the browser extension's relay. A chat can have both connected: the extension
  for the open tab and sites signed in to in the browser, this app for the rest.
- The app asks before a chat reads a new website, always for addresses on the PC or its own network, and
  detail pages on other sites than the one allowed are not opened.
- "The page I have open" means the table on the Scrape page: the app has no browser tab of its own.
- The PC has to be on with MagicScraper running (the tray is enough). A closed app can't be opened by a chat.

## AI assistants (MCP)

With the local API on, assistants that can connect to an MCP server at an address with a key use
MagicScraper at `http://127.0.0.1:8787/mcp`, with the header `Authorization: Bearer <key>`.
**Settings → Integrations → AI apps on this PC** finds Claude Code, Cursor, Copilot, Devin (Windsurf),
Codex and Gemini CLI and connects each with one click: MagicScraper adds itself to the app's own settings file
and keeps the file as it was beside it (`….before-magicscraper`). For any other app, the same card copies the setup, for example for Claude Code:

```bash
claude mcp add --transport http magic-scraper http://127.0.0.1:8787/mcp --header "Authorization: Bearer msk_…"
```

| Tool | What it does |
|---|---|
| `scrape_url` | Reads a list from a page or PDF; `pages` follows it on, `read_each` opens each row's page |
| `list_lists` | Shows the lists on a page, to choose one |
| `current_results` | The rows on the Scrape page |
| `scrape_category_tree` | Reads a small category tree and answers with the listings |
| `start_category_tree`, `category_tree_status`, `category_tree_results`, `stop_category_tree` | The same for a big one, in the background; it can be carried on |
| `create_schedule`, `list_schedules`, `schedule_results`, `delete_schedule` | Monitors set up by an assistant. Monitors you made can't be deleted from here |
| `magic_scraper_status` | Version, license and whether reading pages is allowed |

Runs started this way never use saved logins. The claude.ai and ChatGPT websites connect only to
servers with a sign-in page, which this one doesn't have.

## From the internet: Linux 0.2.1 only

The Linux edition 0.2.1 can also publish its API through a Cloudflare Tunnel (**Integrations, Remote access**): a quick tunnel, whose address changes every time, or your own tunnel with its token and hostname. Anyone who has the public address and the API key can run scrapes on that computer. Version 0.3.0 has no tunnel; Claude and ChatGPT chats connect through [the relay](#claude-and-chatgpt-chats) instead.
