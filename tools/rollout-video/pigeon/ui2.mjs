// The real 2.1.14 popup in its new look on the practice catalogue: found, running, done; and the rows it exports.
const { chromium } = await import('/opt/node-tools/node_modules/playwright/index.mjs');
import { mkdtempSync, readFileSync, writeFileSync, existsSync } from 'node:fs'; import { tmpdir } from 'node:os'; import { join, extname } from 'node:path';
const EXT=process.argv[2],OUT=process.argv[3],SITE='/home/user/magic-scraper-site';
const mf=JSON.parse(readFileSync(join(EXT,'manifest.json'),'utf8'));console.log('version',mf.version);
mf.permissions=[...new Set([...mf.permissions,'tabs','storage','alarms'])];mf.host_permissions=['<all_urls>'];delete mf.optional_permissions;delete mf.optional_host_permissions;writeFileSync(join(EXT,'manifest.json'),JSON.stringify(mf));
const ctx=await chromium.launchPersistentContext(mkdtempSync(join(tmpdir(),'pg-')),{headless:true,deviceScaleFactor:2.5,executablePath:'/opt/pw-browsers/chromium-1243/chrome-linux64/chrome',args:['--no-sandbox',`--disable-extensions-except=${EXT}`,`--load-extension=${EXT}`]});
const ty={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.webp':'image/webp','.svg':'image/svg+xml','.woff2':'font/woff2','.png':'image/png'};
await ctx.route('https://magicscraper.app/**',r=>{let u=new URL(r.request().url()).pathname;if(!extname(u))u+='.html';const f=SITE+u;existsSync(f)?r.fulfill({contentType:ty[extname(f)]||'application/octet-stream',body:readFileSync(f)}):r.fulfill({status:404,body:''});});
let sw=null;for(let i=0;i<60&&!sw;i++){for(const w of ctx.serviceWorkers())if(await w.evaluate(()=>!!(self.chrome&&chrome.storage)).catch(()=>false))sw=w;if(!sw)await new Promise(r=>setTimeout(r,250));}
const id=new URL(sw.url()).host,O='https://magicscraper.app';
await sw.evaluate(o=>chrome.storage.local.set({mds_settings:{[o]:{minDelay:'0.35',maxDelay:'0.4'}}}),O);
await ctx.addInitScript(()=>{if(location.protocol==='chrome-extension:')localStorage.setItem('mds_look','new')});
const page=await ctx.newPage();await page.setViewportSize({width:460,height:600});await page.goto(O+'/demo/catalogue');
const tab=await sw.evaluate(u=>chrome.tabs.query({}).then(t=>t.find(x=>x.url===u).id),O+'/demo/catalogue');
const p=await ctx.newPage();await p.setViewportSize({width:460,height:600});await sw.evaluate(t=>chrome.tabs.update(t,{active:true}),tab);await p.goto(`chrome-extension://${id}/popup.html`);
await p.waitForFunction(()=>+document.getElementById('statRows').textContent>0);await p.waitForTimeout(1200);await p.bringToFront();
const b=await p.evaluate(()=>{const x=document.getElementById('startCrawl').getBoundingClientRect();return[x.left,x.top,x.width,x.height]});
await p.screenshot({path:OUT+'/found.png'});await p.evaluate(()=>document.getElementById('startCrawl').click());
const seen=[];for(let i=0;i<80;i++){const n=await p.evaluate(()=>+document.getElementById('statRows').textContent);if(!seen.includes(n)){seen.push(n);await p.click('.tab[data-tab="data"]').catch(()=>{});await p.screenshot({path:`${OUT}/run-${n}.png`});}if(await p.evaluate(()=>/^Done/.test(document.getElementById('status').textContent)))break;await p.waitForTimeout(40);}
await p.click('.tab[data-tab="data"]');await p.waitForTimeout(300);await p.screenshot({path:OUT+'/done.png'});
const e=await p.evaluate(()=>{const x=document.getElementById('exportMore').getBoundingClientRect(),c=document.getElementById('exportCsv').getBoundingClientRect();return{more:[x.left,x.top,x.width,x.height],csv:[c.left,c.top,c.width,c.height]}});
await p.click('#exportMore');await p.waitForTimeout(200);await p.screenshot({path:OUT+'/menu.png'});
const x=await p.evaluate(()=>{const r=document.getElementById('exportXlsx').getBoundingClientRect();return[r.left,r.top,r.width,r.height]});
await p.keyboard.press('Escape');const [dl]=await Promise.all([p.waitForEvent('download'),p.click('#exportCsv')]);await dl.saveAs(OUT+'/rows.csv');
writeFileSync(OUT+'/box.json',JSON.stringify({start:b,...e,xlsx:x,seen}));console.log(JSON.stringify({b,e,x,seen}));await ctx.close();process.exit(0);
