import { createServer } from 'node:http'; import { readFileSync, existsSync } from 'node:fs'; import { extname, join } from 'node:path';
const { chromium } = await import('/opt/node-tools/node_modules/playwright/index.mjs'); const R = import.meta.dirname, T = { '.html': 'text/html', '.js': 'text/javascript' };
const s = createServer((q, r) => { const f = join(R, new URL(q.url, 'http://x').pathname); if (!existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': T[extname(f)] || 'application/octet-stream' }); r.end(readFileSync(f)); }).listen(0, '127.0.0.1'); await new Promise((r) => s.once('listening', r));
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage(); p.on('pageerror', (e) => console.log(String(e)));
for (const [w, h] of [[320, 180], [180, 320]]) {
  await p.goto(`http://127.0.0.1:${s.address().port}/index.html?w=${w}&h=${h}`); await p.waitForFunction(() => window.ready, null, { timeout: 60000 });
  const d = await p.evaluate(() => Array.from({ length: 1130 }, (_, n) => window.probe(n)));
  const dist = (a, c) => Math.hypot(a[0] - c[0], a[1] - c[1], a[2] - c[2]); const v = [], a = [], tl = [];
  for (let n = 1; n < d.length; n++) { v[n] = [dist(d[n][0], d[n - 1][0]), Math.acos(Math.min(1, d[n][1].reduce((x, y, i) => x + y * d[n - 1][1][i], 0))) * 57.3, dist(d[n][2], d[n - 1][2])]; let m = 0; d[n][3].forEach((t, i) => { m = Math.max(m, dist(t, d[n - 1][3][i])); }); tl[n] = m; if (n > 1) a[n] = [Math.abs(v[n][0] - v[n - 1][0]), Math.abs(v[n][1] - v[n - 1][1])]; }
  const top = (f, l) => l.map((x, n) => [n, f(x)]).filter((x) => x[1] !== undefined).sort((x, y) => y[1] - x[1]).slice(0, 5).map((x) => `${x[0]}:${x[1].toFixed(2)}`).join(' ');
  console.log(w > h ? 'wide' : 'tall', '\n speed  ', top((x) => x && x[0], v), '\n turn   ', top((x) => x && x[1], v), '\n jerk m ', top((x) => x && x[0], a), '\n jerk ° ', top((x) => x && x[1], a), '\n tiles  ', top((x) => x, tl), '\n spark  ', top((x) => x && x[2], v));
}
await b.close(); s.close();
