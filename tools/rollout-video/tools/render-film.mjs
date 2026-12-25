// Makes the film: draws each frame on one canvas and saves it, then joins them
// with the music. Give frame numbers to make only those (stills).
//   PLAYWRIGHT=... CHROME=... node tools/render-january.mjs <frames folder> [out.mp4 | 100,200,300]
import { createServer } from 'node:http';
import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { build } from 'esbuild';
const { chromium } = await import(process.env.PLAYWRIGHT || 'playwright');
// FILM=christmas SIZE=1080x1920 FRAMES=648 for the others.
const { FILM = 'january', SIZE = '1920x1080', FRAMES = '1260' } = process.env, [FW, FH] = SIZE.split('x');
const [dir, what = 'out/january.mp4'] = process.argv.slice(2), ROOT = new URL('..', import.meta.url).pathname;
mkdirSync(dir, { recursive: true });
const js = (await build({ entryPoints: [ROOT + `src/${FILM}.ts`], bundle: true, write: false, format: 'iife', globalName: 'Film' })).outputFiles[0].text;
const srv = createServer((q, r) => { const p = q.url.split('?')[0]; if (p === '/') { r.writeHead(200, { 'content-type': 'text/html' }); return r.end('<!doctype html><canvas id=c width=' + FW + ' height=' + FH + '></canvas>'); }
  const f = join(ROOT, 'public', p); if (!existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200); r.end(readFileSync(f)); });
await new Promise((r) => srv.listen(0, '127.0.0.1', r));
const url = `http://127.0.0.1:${srv.address().port}/`, all = /^[\d,]+$/.test(what) ? what.split(',').map(Number) : Array.from({ length: +FRAMES }, (_, i) => i);
const todo = all.filter((n) => !existsSync(join(dir, `${String(n).padStart(5, '0')}.jpg`))), jobs = Math.min(4, todo.length), t0 = Date.now();
await Promise.all(Array.from({ length: jobs }, async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage(); p.on('pageerror', (e) => { console.error(e); process.exit(1); });
  await p.goto(url); await p.addScriptTag({ content: js });
  await p.evaluate(async () => {
    for (const [n, f] of [['Fraunces', 'fraunces-var.woff2'], ['Archivo', 'archivo-var.woff2']]) document.fonts.add(await new FontFace(n, `url(/${f})`, { weight: '100 900' }).load());
    if (Film.loadPictures) await Film.loadPictures((s) => '/' + s); window.ctx = document.getElementById('c').getContext('2d', { willReadFrequently: true });
  });
  for (let n; (n = todo.shift()) !== undefined; ) {
    const d = await p.evaluate((n) => { Film.drawFrame(ctx, n); return ctx.canvas.toDataURL('image/jpeg', 0.96); }, n);
    writeFileSync(join(dir, `${String(n).padStart(5, '0')}.jpg`), Buffer.from(d.split(',')[1], 'base64'));
  }
  await b.close();
}));
srv.close(); console.log(`${all.length} frames, ${Math.round((Date.now() - t0) / 1000)} s`);
if (/\.mp4$/.test(what)) { const r = spawnSync('ffmpeg', ['-y', '-v', 'error', '-framerate', '30', '-i', join(dir, '%05d.jpg'), '-i', ROOT + `public/${FILM}.mp3`, '-t', String(FRAMES / 30), '-c:v', 'libx264', '-preset', 'slow', '-crf', '17', '-pix_fmt', 'yuv420p', '-vf', 'scale=in_range=full:out_range=tv:out_color_matrix=bt709', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-c:a', 'aac', '-b:a', '256k', '-movflags', '+faststart', what], { stdio: 'inherit' }); process.exit(r.status); }
