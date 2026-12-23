// node render.mjs <out dir> <w> <h> <frames: a,b,c | from-to> [step] [offset]
import { createServer } from 'node:http'; import { readFileSync, existsSync, mkdirSync, writeFileSync, renameSync } from 'node:fs'; import { extname, join } from 'node:path';
const { chromium } = await import(process.env.PLAYWRIGHT || '/opt/node-tools/node_modules/playwright/index.mjs');
const [dir, w, h, spec, step = 1, off = 0] = process.argv.slice(2), R = import.meta.dirname; mkdirSync(dir, { recursive: true });
const T = { '.html': 'text/html', '.js': 'text/javascript', '.woff2': 'font/woff2' };
const s = createServer((q, r) => { const f = join(R, decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (!f.startsWith(R) || !existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': T[extname(f)] || 'application/octet-stream' }); r.end(readFileSync(f)); }).listen(0, '127.0.0.1');
await new Promise((r) => s.once('listening', r));
let list = []; if (spec.includes('-')) { const [a, b] = spec.split('-').map(Number); for (let i = a + +off; i <= b; i += +step) list.push(i); } else list = spec.split(',').map(Number);
const name = (n) => join(dir, String(n).padStart(5, '0') + '.jpg'); list = list.filter((n) => !existsSync(name(n)));
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage();
p.on('console', (m) => { if (['error', 'warning'].includes(m.type())) console.log(m.text().slice(0, 600)); }); p.on('pageerror', (e) => console.log('PAGE', String(e).slice(0, 600)));
await p.goto(`http://127.0.0.1:${s.address().port}/index.html?w=${w}&h=${h}&dir=${process.env.DIR || 'sh'}&credit=${encodeURIComponent(process.env.CREDIT || '')}`); await p.waitForFunction(() => window.ready, null, { timeout: 60000 });
const t0 = Date.now(); let k = 0;
for (const n of list) { const d = await p.evaluate((n) => window.frame(n), n); writeFileSync(name(n) + '.tmp', Buffer.from(d, 'base64')); renameSync(name(n) + '.tmp', name(n)); k++; if (k <= 4 || k % 25 === 0) console.log(n, ((Date.now() - t0) / k / 1000).toFixed(2) + ' s/frame'); }
await b.close(); s.close();
