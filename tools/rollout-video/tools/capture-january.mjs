const { chromium } = await import('/opt/node-tools/node_modules/playwright/index.mjs');
import { cpSync, mkdtempSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os'; import { join, extname } from 'node:path';
const SRC='/home/user/Magic-Data-Scraper-', SITE='/home/user/magic-scraper-site', OUT=process.argv[2];
const EXT=mkdtempSync(join(tmpdir(),'mds-jan-'));
cpSync(SRC,EXT,{recursive:true,filter:(p)=>!/node_modules|\.git($|\/)|dist|\/relay($|\/)|\/mcp($|\/)/.test(p)});
const mf=JSON.parse(readFileSync(join(EXT,'manifest.json'),'utf8'));
mf.permissions=[...new Set([...mf.permissions,'tabs','storage','alarms'])];mf.host_permissions=['<all_urls>'];delete mf.optional_permissions;delete mf.optional_host_permissions;
writeFileSync(join(EXT,'manifest.json'),JSON.stringify(mf));
const ctx=await chromium.launchPersistentContext(mkdtempSync(join(tmpdir(),'mds-janp-')),{headless:true,deviceScaleFactor:2,executablePath:'/opt/pw-browsers/chromium-1243/chrome-linux64/chrome',args:['--no-sandbox',`--disable-extensions-except=${EXT}`,`--load-extension=${EXT}`]});
const ty={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.webp':'image/webp','.svg':'image/svg+xml','.woff2':'font/woff2','.jpg':'image/jpeg','.png':'image/png'};
await ctx.route('https://magicscraper.app/**',(r)=>{if(r.request().url().endsWith('/demo/plain'))return r.fulfill({contentType:'text/html; charset=utf-8',body:'<!doctype html><title>Notes</title><main><h1>Notes</h1><p>One paragraph of plain writing about nothing in particular.</p></main>'});let u=new URL(r.request().url()).pathname;if(!extname(u))u+='.html';const f=SITE+u;existsSync(f)?r.fulfill({contentType:ty[extname(f)]||'application/octet-stream',body:readFileSync(f)}):r.fulfill({status:404,body:''});});
let sw=null;for(let i=0;i<40&&!sw;i++){for(const w of ctx.serviceWorkers())if(await w.evaluate(()=>!!(self.chrome&&chrome.storage&&self.MDSMcp)).catch(()=>false))sw=w;if(!sw)await new Promise(r=>setTimeout(r,250));}
const id=new URL(sw.url()).host, O='https://magicscraper.app';
await sw.evaluate((o)=>chrome.storage.local.set({mds_license:{pro:true,at:Date.now()},mds_settings:{[o]:{minDelay:'0',maxDelay:'0',drillMinDelay:'0.3',drillMaxDelay:'0.3'}}}),O);
ctx.on('page',async p=>{if(!p.url().includes('mcp-approve.html'))return;await p.waitForLoadState('domcontentloaded');await p.setViewportSize({width:460,height:430});await p.waitForTimeout(500);const h=await p.evaluate(()=>Math.ceil(document.getElementById('fine').getBoundingClientRect().bottom+22));await p.setViewportSize({width:460,height:h});await p.screenshot({path:OUT+'/schedule.png'});box.allow=await rect(p,'#allow');box.scheduleSize=[460,h];console.log('schedule window',await p.evaluate(()=>document.body.innerText.replace(/\n+/g,' | ')));await p.click('#deny').catch(()=>{});});

const box={};const rect=(p,sel)=>p.evaluate(s=>{const r=document.querySelector(s).getBoundingClientRect();return[r.left,r.top,r.width,r.height].map(Math.round)},sel);
const openPop=async(path,h)=>{const page=await ctx.newPage();await page.goto(O+path);const tab=await sw.evaluate(u=>chrome.tabs.query({}).then(t=>t.find(x=>x.url===u).id),O+path);
 const pop=await ctx.newPage();await pop.setViewportSize({width:460,height:h});await sw.evaluate(t=>chrome.tabs.update(t,{active:true}),tab);await pop.goto(`chrome-extension://${id}/popup.html`);return pop;};
const pop=await openPop('/demo/directory-3',500);await pop.waitForFunction(()=>+document.getElementById('statRows').textContent>0,null,{timeout:10000});await pop.waitForTimeout(900);await pop.bringToFront();
await pop.screenshot({path:OUT+'/d-before.png'});box.go=await rect(pop,'#drillHintGo');
await pop.click('#drillHintGo',{timeout:8000});await pop.mouse.move(4,495);
let n=0,last='';const t0=Date.now();
while(Date.now()-t0<40000){const st=await pop.evaluate(()=>document.getElementById('status').textContent.replace(/\s+/g,' ').trim());if(/^Done/.test(st))break;if(st!==last){last=st;console.log('run',n,st);await pop.screenshot({path:`${OUT}/d-run${n}.png`});n++;}await pop.waitForTimeout(60);}
box.runs=n;await pop.waitForTimeout(500);
const max=await pop.evaluate(()=>{const w=document.getElementById('previewWrap');let s=w;while(s&&s.scrollWidth<=s.clientWidth+2)s=s.parentElement;window.__s=s;s.style.scrollBehavior='auto';const th=[...w.querySelectorAll('th')].find(x=>/detail:Address/.test(x.textContent));return th.getBoundingClientRect().left-w.getBoundingClientRect().left-1+s.scrollLeft;});
const gap=()=>pop.evaluate(()=>{const w=document.getElementById('previewWrap'),s=window.__s;const th=[...w.querySelectorAll('th')].find(x=>/detail:Address/.test(x.textContent));return[Math.round(th.getBoundingClientRect().left-w.getBoundingClientRect().left-1),s.scrollLeft,s.scrollWidth,s.clientWidth,s.id||s.className,getComputedStyle(s).scrollSnapType]});
console.log('start',max,JSON.stringify(await gap()));
for(let i=0;i<=44;i++){const k=i/44,e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;for(let j=0;j<20;j++){await pop.evaluate(x=>{const w=document.getElementById('previewWrap');let s=w;while(s&&s.scrollWidth<=s.clientWidth+2)s=s.parentElement;window.__s=s;s.style.scrollBehavior='auto';s.scrollLeft=x},max*e);const g=await gap();if(Math.abs(g[1]-max*e)<2)break;await pop.waitForTimeout(40);}await pop.waitForTimeout(30);await pop.screenshot({path:`${OUT}/d-s${String(i).padStart(2,'0')}.png`});if(i%11===0)console.log(i,Math.round(max*e),JSON.stringify(await gap()));}
await pop.click('#settingsBtn');await pop.click('#mcpBtn');await pop.waitForTimeout(500);await pop.setViewportSize({width:460,height:600});await pop.mouse.move(2,2);await pop.waitForTimeout(200);
const dlg=pop.locator('dialog[open], [role=dialog]:visible, .modal:visible').first();const rel=async(loc)=>{const d=await dlg.boundingBox(),x=await loc.boundingBox();return[x.x-d.x,x.y-d.y,x.width,x.height].map(Math.round)};
await dlg.screenshot({path:OUT+'/ai0.png'});const cb=pop.getByRole('button',{name:'Claude',exact:true});box.claude=await rel(cb);box.d0=await dlg.boundingBox();
await cb.click();await pop.waitForTimeout(500);await pop.mouse.move(2,2);await pop.waitForTimeout(200);await dlg.screenshot({path:OUT+'/ai1.png'});box.connect=await rel(pop.locator('#aiConnect'));box.d1=await dlg.boundingBox();
console.log(JSON.stringify(box));await ctx.close();process.exit(0);
const q=await openPop('/demo/plain',330);await q.waitForTimeout(900);await q.screenshot({path:OUT+'/p-look.png'});console.log('plain0',await q.evaluate(()=>document.getElementById('status').innerText));
await q.waitForTimeout(11000);await q.screenshot({path:OUT+'/p-none.png'});console.log('plain1',await q.evaluate(()=>document.getElementById('status').innerText));
await sw.evaluate(({u})=>new Promise(d=>{MDSMcp.handleCall({id:1,method:'sched_create',params:{url:u,at:'05:30',name:'Prices'},via:'ChatGPT'},d,async()=>true);}),{u:O+'/demo/live'});
writeFileSync(OUT+'/box.json',JSON.stringify(box));console.log(JSON.stringify(box));await ctx.close();
